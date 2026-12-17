// Reference solution: Deep Equality
// Method: Recursion: if both are objects, compare key counts then recurse on
//   every key; otherwise compare with ===.
// Brute force: JSON.stringify(a) === JSON.stringify(b) is quick but breaks
//   when key order differs and for undefined/functions/Dates.
// Time: O(n) for n values in the smaller structure (it can stop at the first
//   difference).
// Space: O(d) recursion depth.

function deepequal(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;      // {} is not []

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepequal(a[key], b[key])) return false;               // recurse; stop at first difference
  }
  return true;
}

module.exports = deepequal;
