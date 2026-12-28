// Another way: walk forward, and turn right whenever the next cell is
// outside or already filled.
// Time: O(n²).
// Space: O(n²) for the output, nothing more.
// How to choose: the four boundaries are the usual answer. Walking is easier
// to invent under pressure, because it copies what your finger does on
// paper. Pick whichever you can write without off-by-one mistakes.
function matrix(n) {
  const result = Array.from({ length: n }, () => new Array(n));
  let row = 0, col = 0, dr = 0, dc = 1;      // start by moving right
  for (let value = 1; value <= n * n; value++) {
    result[row][col] = value;
    if (result[row + dr] === undefined || col + dc < 0 || col + dc >= n || result[row + dr][col + dc] !== undefined) {
      [dr, dc] = [dc, -dr];                  // turn right
    }
    row += dr;
    col += dc;
  }
  return result;
}

module.exports = matrix;
