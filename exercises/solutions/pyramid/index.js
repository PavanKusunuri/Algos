// Reference solution: print a centred pyramid of N levels.
// Each row is 2n - 1 characters wide. Row r (0-based) has 2r + 1 '#'
// in the middle and n - 1 - r spaces on each side.
// Time: O(n^2)  Space: O(n) per row string.
function pyramid(n) {
  for (let row = 0; row < n; row++) {
    const sides = ' '.repeat(n - 1 - row);
    console.log(sides + '#'.repeat(2 * row + 1) + sides);
  }
}

module.exports = pyramid;
