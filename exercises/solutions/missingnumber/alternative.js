// Another way: XOR. A number XORed with itself disappears.
// Time: O(n).
// Space: O(1).
// How to choose: the sum formula is easier to explain. XOR has the same cost
// and can never overflow, which matters in Java or C++. If several numbers
// can be missing, use a Set.
function missingnumber(arr) {
  let x = arr.length + 1;                    // the largest number, n
  arr.forEach((value, i) => { x ^= value ^ (i + 1); });
  return x;                                  // every number but the missing one appeared twice
}

module.exports = missingnumber;
