// Reference solution: Unique Elements of an Array
// Method: Pass the array through a Set, which stores each value once and
//   remembers insertion order.
// Brute force: For each item, check whether it is already in the result with
//   includes or indexOf: O(n²).
// Time: O(n): one pass, O(1) average Set operations.
// Space: O(k) for the Set and the result (k distinct values).

function uniquearray(arr) {
  return [...new Set(arr)];
}

// The manual version (what an interviewer may ask you to write):
//   const seen = new Set();
//   const out = [];
//   for (const x of arr) if (!seen.has(x)) { seen.add(x); out.push(x); }
//   return out;
// "Brute force" with indexOf is O(n²): arr.filter((x, i) => arr.indexOf(x) === i)

module.exports = uniquearray;
