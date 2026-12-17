// Reference solution: Deep Merge
// Method: Copy a, then for each key in b: if both sides are plain objects
//   recurse, otherwise take the value from b.
// Brute force: Object.assign or spread only merge one level and overwrite
//   nested objects wholesale.
// Time: O(n + m) for the total number of keys visited in a and b.
// Space: O(n + m) for the new object plus recursion depth.

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function deepmerge(a, b) {
  const out = { ...a };                                   // copy a so it is not mutated
  for (const key of Object.keys(b)) {
    if (isPlain(out[key]) && isPlain(b[key])) out[key] = deepmerge(out[key], b[key]);
    else out[key] = b[key];                               // arrays / primitives: b wins
  }
  return out;
}

module.exports = deepmerge;
