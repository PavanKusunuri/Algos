// Reference solution: Rotate an Array
// Method: Reduce k with k % length (rotating by the length changes nothing),
//   then slice the tail and put it in front.
// Brute force: Rotate one step at a time k times with pop and unshift:
//   O(n·k).
// Time: O(n): slice and concat touch each element once.
// Space: O(n) for the new array. (In place with O(1) space: reverse the whole
//   array, then reverse the two parts.)

function rotatearray(arr, k) {
  if (arr.length === 0) return [];
  const shift = k % arr.length;          // rotating by the length changes nothing
  if (shift === 0) return arr.slice();
  return arr.slice(-shift).concat(arr.slice(0, -shift));
}

module.exports = rotatearray;
