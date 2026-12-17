// Reference solution: Missing Number
// Method: Math: the sum of 1..n is n(n+1)/2. Subtract the sum of the array to
//   get the missing number.
// Brute force: Put the values in a Set and test 1..n for the missing one:
//   O(n) time but O(n) space. Sorting also works at O(n log n).
// Time: O(n): one pass to add up the array.
// Space: O(1): only a few numbers.

function missingnumber(arr) {
  const n = arr.length + 1;                 // numbers run from 1..n
  const expected = (n * (n + 1)) / 2;       // sum of 1..n
  let actual = 0;
  for (const x of arr) actual += x;
  return expected - actual;
}

// XOR alternative (no overflow worries in other languages):
//   xor all of 1..n and all array values; what is left is the missing number.

module.exports = missingnumber;
