// Reference solution: Deep Clone
// Method: Recursion: copy primitives as they are; for arrays and objects
//   create a new container and deep-clone every child.
// Brute force: JSON.parse(JSON.stringify(x)) is short but loses Dates (they
//   become strings), undefined, functions, Map/Set and fails on cycles.
// Time: O(n) for n values in the structure.
// Space: O(n) for the copy plus O(d) recursion depth. (A cyclic structure
//   needs a Map of already-cloned objects.)

function deepclone(value) {
  if (value === null || typeof value !== 'object') return value;   // primitives (and functions) as they are
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.map(deepclone);

  const copy = {};
  for (const key of Object.keys(value)) copy[key] = deepclone(value[key]);
  return copy;
}

// Follow-up: circular references. Keep a Map from original -> clone and return the clone
// when you meet an object again. structuredClone(x) is the modern built-in.

module.exports = deepclone;
