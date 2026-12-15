// Entrypoint wrapper: the real implementation lives in main.mjs as plain
// JavaScript, so Node runs it directly with no TypeScript compile step
// in the timed path. This file only forwards execution to that module.
import "./main.mjs";
