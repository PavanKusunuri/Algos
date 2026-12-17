// Reference solution: Longest Palindromic Substring
// Method: Expand around each centre. For every index try an odd-length centre
//   (i, i) and an even-length centre (i, i + 1), growing outward while the
//   ends match.
// Brute force: Check every substring to see if it is a palindrome: O(n³).
// Time: O(n²): 2n - 1 centres, each expanding up to n characters.
// Space: O(1) extra: only indexes are kept (the result is a slice at the
//   end).

function longestpalindrome(str) {
  let start = 0;
  let length = 0;

  function expand(left, right) {
    while (left >= 0 && right < str.length && str[left] === str[right]) {
      left--;
      right++;
    }
    const found = right - left - 1;        // length of the palindrome we just grew
    if (found > length) {
      length = found;
      start = left + 1;
    }
  }

  for (let i = 0; i < str.length; i++) {
    expand(i, i);       // odd length, e.g. "aba"
    expand(i, i + 1);   // even length, e.g. "abba"
  }
  return str.slice(start, start + length);
}

// Manacher's algorithm does it in O(n), but it is rarely expected in interviews.

module.exports = longestpalindrome;
