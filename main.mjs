// Flatten a JSON array of objects (the only file in /input) into a CSV table
// with dotted column names (/output/<id>.out), as fast as plain Node allows.
//
// Strategy, chosen by timing the alternatives on the practice example and on
// synthetic inputs shaped like the hidden tests:
//   - JSON.parse does the parsing; a hand-written scanner was slower.
//   - One flattening pass. Each distinct column gets a provisional id the
//     first time it is seen (a null-prototype object is the dictionary, so
//     keys like __proto__ and constructor are ordinary entries), and every
//     cell is stored once as an (id, rendered text) pair in two flat arrays.
//     A second walk over the parsed rows, or a hash lookup per cell when
//     writing, both cost more than storing the pairs.
//   - Columns are sorted once with the default string sort (UTF-16 code
//     units), and a permutation maps provisional ids to header positions.
//   - A dense row is written by filling a reused cells array and joining it;
//     a sparse row (few cells among many columns) is written from its sorted
//     cells with runs of commas, so wide tables do not pay per empty column.
//   - The output is built as one string and written in a single call.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inputDir)[0];
const rows = JSON.parse(readFileSync(inputDir + '/' + name, 'utf8'));

// A field is quoted exactly when it holds a comma, a quote, LF or CR;
// inner quotes are doubled.
const needsQuote = /[",\n\r]/;
function field(s) {
  if (!needsQuote.test(s)) return s;
  return '"' + (s.indexOf('"') === -1 ? s : s.replace(/"/g, '""')) + '"';
}

const seen = Object.create(null); // column name -> provisional id
const columns = [];               // provisional id -> column name
const ids = [];                   // every cell's provisional column id
const vals = [];                  // every cell's rendered CSV field
const starts = new Array(rows.length + 1); // cell offset where each row starts

function leaf(path, value) {
  let id = seen[path];
  if (id === undefined) {
    id = columns.length;
    seen[path] = id;
    columns.push(path);
  }
  ids.push(id);
  if (value === null) vals.push('');
  else if (typeof value === 'string') vals.push(field(value));
  else if (typeof value === 'object') vals.push(field(JSON.stringify(value)));
  else vals.push(String(value)); // number, true, false: JSON.stringify's form
}

// prefixDot is '' at the top level, otherwise the path so far plus its dot,
// so each key needs only one concatenation.
function walk(obj, prefixDot) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const value = obj[key];
    const path = prefixDot + key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      walk(value, path + '.');
    } else {
      leaf(path, value);
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  starts[r] = ids.length;
  walk(rows[r], '');
}
starts[rows.length] = ids.length;

const n = columns.length;
const sorted = columns.slice().sort(); // default sort: UTF-16 code units
const perm = new Array(n);             // provisional id -> header position
const header = new Array(n);
for (let i = 0; i < n; i++) {
  perm[seen[sorted[i]]] = i;
  header[i] = field(sorted[i]);
}

const cells = new Array(n).fill('');
const tmp = []; // sparse row scratch: (header position, field) pairs
let out = header.join(',') + '\n';

for (let r = 0; r < rows.length; r++) {
  const a = starts[r];
  const b = starts[r + 1];
  if ((b - a) * 4 < n) {
    // Sparse row: sort its few cells by header position (insertion sort,
    // the row is small) and join them with comma runs for the empty columns.
    tmp.length = 0;
    for (let p = a; p < b; p++) tmp.push(perm[ids[p]], vals[p]);
    for (let i = 2; i < tmp.length; i += 2) {
      const idx = tmp[i];
      const val = tmp[i + 1];
      let j = i - 2;
      while (j >= 0 && tmp[j] > idx) {
        tmp[j + 2] = tmp[j];
        tmp[j + 3] = tmp[j + 1];
        j -= 2;
      }
      tmp[j + 2] = idx;
      tmp[j + 3] = val;
    }
    const parts = [];
    let prev = -1;
    for (let i = 0; i < tmp.length; i += 2) {
      parts.push(','.repeat(tmp[i] - prev), tmp[i + 1]);
      prev = tmp[i];
    }
    parts.push(','.repeat(n - 1 - prev));
    out += parts.join('').slice(1) + '\n';
  } else {
    for (let p = a; p < b; p++) cells[perm[ids[p]]] = vals[p];
    out += cells.join(',') + '\n';
    for (let p = a; p < b; p++) cells[perm[ids[p]]] = '';
  }
}

writeFileSync(outputDir + '/' + name.replace(/\.in$/, '.out'), out);
