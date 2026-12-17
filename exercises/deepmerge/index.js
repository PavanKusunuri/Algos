// --- Directions
// Return a new object that merges b into a. Values in b win.
// When both values are plain objects, merge them recursively. Arrays and
// other values from b replace the ones from a. Do not change a or b.
// Level: Intermediate
// Seen in: Classic JavaScript interview question (the idea behind lodash merge and config-overrides).
// --- Examples
//   deepmerge({ a: 1, b: { c: 2 } }, { b: { d: 3 }, e: 4 }) --> { a: 1, b: { c: 2, d: 3 }, e: 4 }
//   deepmerge({ a: [1] }, { a: [2] }) --> { a: [2] }

function deepmerge(a, b) {}

module.exports = deepmerge;
