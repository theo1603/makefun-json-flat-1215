# makefun-json-flat-1215

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/theo1603/makefun-json-flat-1215/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/theo1603/makefun-json-flat-1215/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested JSON flattener to dotted CSV in plain Node: one `JSON.parse`, one flattening pass that stores every cell once as a (column id, rendered field) pair, columns sorted in JavaScript's default string order, sparse rows written from comma runs instead of per-empty-column work, and the whole table written in a single call. Nested objects become dotted columns, arrays stay compact JSON, null and missing fields are empty cells, and fields are quoted exactly when they hold a comma, a quote, LF or CR.

## Run it

```sh
node main.ts
```

Reads the one JSON file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the CSV table to the matching `.out` file in `/output` (or `$MAKEFUN_OUTPUT_DIR`). `main.ts` is a one-line import of `main.mjs`, where the program lives, so Node does not pay to strip types from the whole file.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rheoteho16&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
