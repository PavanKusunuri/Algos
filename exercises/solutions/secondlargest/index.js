// Reference solution: Second Largest Number
// Method: Single pass keeping two variables: the largest and the second
//   largest seen so far.
// Brute force: Sort descending and pick the second distinct value: O(n log
//   n).
// Time: O(n): one pass with constant work per element.
// Space: O(1): only two variables.

function secondlargest(arr) {
  let first = -Infinity;
  let second = -Infinity;
  for (const x of arr) {
    if (x > first) {
      second = first;      // the old maximum becomes second
      first = x;
    } else if (x < first && x > second) {
      second = x;          // strictly between, so it is a new distinct second
    }
  }
  return second === -Infinity ? null : second;
}

module.exports = secondlargest;
