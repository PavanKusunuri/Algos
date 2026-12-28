// Another way: buckets. A value that appears c times goes into bucket c.
// Time: O(n).
// Space: O(n).
// How to choose: sorting the distinct values is shorter, and fast enough
// almost always. Buckets are the answer to "can you do it in O(n)?". They
// work because a count can never be larger than the length of the array.
function sortbyfrequency(arr) {
  const count = new Map();
  for (const x of arr) count.set(x, (count.get(x) || 0) + 1);

  const buckets = Array.from({ length: arr.length + 1 }, () => []);
  for (const [value, c] of count) buckets[c].push(value);    // first-seen order inside a bucket

  const out = [];
  for (let c = arr.length; c > 0; c--)
    for (const value of buckets[c]) for (let i = 0; i < c; i++) out.push(value);
  return out;
}

module.exports = sortbyfrequency;
