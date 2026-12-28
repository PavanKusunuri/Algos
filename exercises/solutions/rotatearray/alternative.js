// Another way: three reversals.
// Time: O(n).
// Space: O(1) extra, apart from the copy that keeps the input unchanged.
// How to choose: slicing is the clearest way to return a new array. Choose
// the reversals when the question says "in place". Remember k % length
// first, in both.
function rotatearray(arr, k) {
  const out = [...arr];
  if (out.length === 0) return out;
  const shift = k % out.length;
  const reverse = (l, r) => { for (; l < r; l++, r--) [out[l], out[r]] = [out[r], out[l]]; };
  reverse(0, out.length - 1);                // everything
  reverse(0, shift - 1);                     // the part that moved to the front
  reverse(shift, out.length - 1);            // the rest
  return out;
}

module.exports = rotatearray;
