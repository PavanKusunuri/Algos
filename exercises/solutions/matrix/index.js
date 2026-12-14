// Reference solution: build an N x N spiral matrix.
// Time: O(n^2)  Space: O(n^2) for the output.
// Keep four boundaries and shrink one after filling each side.
function matrix(n) {
  const result = Array.from({ length: n }, () => new Array(n));
  let counter = 1;
  let startRow = 0, endRow = n - 1;
  let startCol = 0, endCol = n - 1;

  while (startRow <= endRow && startCol <= endCol) {
    for (let c = startCol; c <= endCol; c++) result[startRow][c] = counter++; // top row
    startRow++;
    for (let r = startRow; r <= endRow; r++) result[r][endCol] = counter++;   // right column
    endCol--;
    for (let c = endCol; c >= startCol; c--) result[endRow][c] = counter++;   // bottom row
    endRow--;
    for (let r = endRow; r >= startRow; r--) result[r][startCol] = counter++; // left column
    startCol++;
  }
  return result;
}

module.exports = matrix;
