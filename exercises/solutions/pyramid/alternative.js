// Another way: decide for every column whether it is inside the pyramid.
// Time: O(n²).
// Space: O(n) per row.
// How to choose: counting the spaces and the # signs is shorter. This
// version needs no formula for the counts, only a distance from the middle,
// so it adapts more easily to other shapes such as a diamond.
function pyramid(n) {
  const middle = n - 1;                      // each row has 2n - 1 columns
  for (let row = 0; row < n; row++) {
    let line = '';
    for (let col = 0; col < 2 * n - 1; col++) line += Math.abs(col - middle) <= row ? '#' : ' ';
    console.log(line);
  }
}

module.exports = pyramid;
