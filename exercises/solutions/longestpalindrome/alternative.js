// Another way: a table that says which substrings are palindromes, short
// ones first.
// Time: O(n²).
// Space: O(n²) for the table.
// How to choose: expanding around the centre is as fast, needs no table, and
// is shorter: give that one. The table is worth learning because the same
// idea (long answers from short ones) solves many harder string questions.
function longestpalindrome(str) {
  const n = str.length;
  const isPal = Array.from({ length: n }, () => new Array(n).fill(false));
  let start = 0, best = 0;
  for (let len = 1; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1;
      // The ends match, and the inside is empty, one character, or a known palindrome.
      isPal[i][j] = str[i] === str[j] && (len <= 2 || isPal[i + 1][j - 1]);
      if (isPal[i][j] && len > best) { best = len; start = i; }
    }
  }
  return str.slice(start, start + best);
}

module.exports = longestpalindrome;
