// Another way: look at every key that is in either object, and build the
// result from nothing.
// Time: O(n + m).
// Space: O(n + m).
// How to choose: copying a first is shorter. Building from all the keys
// makes the three cases visible (both, only a, only b), which helps when the
// rules get more complex, for example when arrays should be joined.
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function deepmerge(a, b) {
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((key) => {
    if (!has(b, key)) return [key, a[key]];                                // only in a
    if (has(a, key) && isPlain(a[key]) && isPlain(b[key])) return [key, deepmerge(a[key], b[key])];
    return [key, b[key]];                                                  // b wins
  }));
}

module.exports = deepmerge;
