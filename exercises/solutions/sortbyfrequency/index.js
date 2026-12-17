// Reference solution: Sort by Frequency
// Method: Count with a Map (it keeps first-seen order), sort the distinct
//   values by count descending (the sort is stable), then repeat each value
//   count times.
// Brute force: For every element count its frequency again inside the sort
//   comparator: O(n² log n).
// Time: O(n + k log k): counting is O(n); sorting the k distinct values is
//   O(k log k); output is O(n). In the worst case k = n, giving O(n log n).
// Space: O(n): the Map and the output.

function sortbyfrequency(arr) {
  const count = new Map();
  for (const x of arr) count.set(x, (count.get(x) || 0) + 1);   // insertion order = first appearance

  const values = [...count.keys()].sort((a, b) => count.get(b) - count.get(a));   // stable sort

  const out = [];
  for (const v of values) for (let i = 0; i < count.get(v); i++) out.push(v);
  return out;
}

// Bucket-sort idea for O(n): put values into buckets indexed by frequency (0..n),
// then read the buckets from the highest frequency down.

module.exports = sortbyfrequency;
