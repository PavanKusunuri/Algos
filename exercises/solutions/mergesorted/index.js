// Reference solution: Merge Two Sorted Arrays
// Method: Two pointers, one per array. Repeatedly take the smaller front
//   value, then append whatever is left.
// Brute force: Concatenate and sort: O(n + m) log(n + m). It ignores that the
//   inputs are already sorted.
// Time: O(n + m): each element is visited once.
// Space: O(n + m) for the output array (O(1) extra beyond the result).

function mergesorted(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);   // <= keeps the merge stable
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);   // leftovers from a
  while (j < b.length) out.push(b[j++]);   // leftovers from b
  return out;
}

module.exports = mergesorted;
