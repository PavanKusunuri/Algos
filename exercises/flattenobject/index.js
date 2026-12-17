// --- Directions
// Flatten a nested object so every key is the dot-joined path to the value.
// Arrays and other non-plain values are kept as values and are not flattened.
// Level: Intermediate
// Seen in: Classic JavaScript interview question ("flatten a nested object into dot notation").
// --- Examples
//   flattenobject({ a: { b: 1, c: { d: 2 } }, e: 3 }) --> { 'a.b': 1, 'a.c.d': 2, e: 3 }
//   flattenobject({ a: [1, 2] }) --> { a: [1, 2] }

function flattenobject(obj) {}

module.exports = flattenobject;
