// Another way: find the distinct keys, then filter once per key.
// Time: O(n · k) for k different keys.
// Space: O(n).
// How to choose: one pass is better, and no harder to write. This version is
// easy to follow and fine for two or three groups, but it reads the whole
// list again for each one.
function groupby(items, key) {
  const keys = [...new Set(items.map((item) => item[key]))];
  return Object.fromEntries(keys.map((k) => [k, items.filter((item) => item[key] === k)]));
}

module.exports = groupby;
