// Another way: a list of pairs still to compare, in place of recursion.
// Time: O(n), and it stops at the first difference.
// Space: O(n) for the list in the worst case.
// How to choose: recursion follows the shape of the data and is easier to
// explain. The list is safe for very deep data. Comparing JSON.stringify
// results is tempting, but it fails when the keys are in a different order.
function deepequal(first, second) {
  const pairs = [[first, second]];
  while (pairs.length) {
    const [a, b] = pairs.pop();
    if (a === b) continue;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    if (keys.length !== Object.keys(b).length) return false;
    for (const key of keys) {
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
      pairs.push([a[key], b[key]]);
    }
  }
  return true;
}

module.exports = deepequal;
