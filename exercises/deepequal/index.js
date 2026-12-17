// --- Directions
// Return true if two values are deeply equal. Primitives compare with ===.
// Arrays are equal if they have the same items in the same order. Objects are
// equal if they have the same keys with deeply equal values (key order does not matter).
// Level: Intermediate
// Seen in: Very common JavaScript interview question ("compare two objects for equality").
// --- Examples
//   deepequal({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 }) --> true
//   deepequal([1, 2], [2, 1]) --> false
//   deepequal({}, []) --> false

function deepequal(a, b) {}

module.exports = deepequal;
