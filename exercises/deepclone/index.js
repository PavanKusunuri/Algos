// --- Directions
// Return a deep copy of a value made of primitives, arrays, plain objects and
// Date objects. Changing the copy must never change the original.
// Do not use JSON.parse(JSON.stringify(...)) or structuredClone.
// Level: Intermediate
// Seen in: Very common JavaScript interview question ("write deep clone without JSON.parse / structuredClone").
// --- Examples
//   const c = deepclone({ a: { b: [1, 2] } });
//   c.a.b.push(3);   // the original still has [1, 2]

function deepclone(value) {}

module.exports = deepclone;
