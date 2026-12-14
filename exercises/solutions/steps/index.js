// Reference solution: print a staircase of N levels.
// Time: O(n^2) (n rows of n characters)  Space: O(n) per row string.
function steps(n) {
  for (let row = 1; row <= n; row++) {
    console.log('#'.repeat(row) + ' '.repeat(n - row));
  }
}

// Recursive alternative (a common follow-up):
//   function steps(n, row = 0, stair = '') {
//     if (row === n) return;
//     if (stair.length === n) { console.log(stair); return steps(n, row + 1); }
//     steps(n, row, stair + (stair.length <= row ? '#' : ' '));
//   }

module.exports = steps;
