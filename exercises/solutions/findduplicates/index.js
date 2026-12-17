// Reference solution: Find Duplicates in an Array
// Method: Count occurrences in a Map, then collect the values whose count is
//   greater than 1.
// Brute force: Compare every pair of elements: O(n²) time, O(1) extra space.
// Time: O(n): one counting pass and one pass over the distinct values.
// Space: O(k) for the count map.

function findduplicates(arr) {
  const count = new Map();
  for (const x of arr) count.set(x, (count.get(x) || 0) + 1);

  const out = [];
  for (const [value, n] of count) if (n > 1) out.push(value);
  return out;
}

// Trade-off to mention: sorting first makes duplicates adjacent, giving O(n log n)
// time and O(1) extra space if you may modify the array.

module.exports = findduplicates;
