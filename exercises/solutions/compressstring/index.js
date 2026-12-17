// Reference solution: String Compression
// Method: Scan once, counting the current run. When the character changes (or
//   the string ends) append char + count. Compare lengths at the end.
// Brute force: Using repeated string concatenation in a loop in some
//   languages is O(n²); collect pieces in an array and join once.
// Time: O(n): one pass.
// Space: O(n) for the output pieces.

function compressstring(str) {
  if (str.length === 0) return str;
  const parts = [];
  let count = 1;
  for (let i = 1; i <= str.length; i++) {
    if (str[i] === str[i - 1]) {
      count++;
    } else {
      parts.push(str[i - 1] + count);   // the run just ended
      count = 1;
    }
  }
  const compressed = parts.join('');
  return compressed.length < str.length ? compressed : str;
}

module.exports = compressstring;
