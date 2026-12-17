// --- Directions
// Given an array of objects and the name of a property, return an object whose
// keys are the values of that property and whose values are arrays of the objects
// that share it. Keep the original order inside each group.
// Level: Intermediate
// Seen in: Classic JavaScript interview question (the idea behind lodash groupBy and the new Object.groupBy).
// --- Examples
//   groupby([{ n: 'a', c: 'x' }, { n: 'b', c: 'y' }, { n: 'c', c: 'x' }], 'c')
//     --> { x: [{ n: 'a', c: 'x' }, { n: 'c', c: 'x' }], y: [{ n: 'b', c: 'y' }] }

function groupby(items, key) {}

module.exports = groupby;
