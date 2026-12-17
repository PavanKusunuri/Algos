// Reference solution: Longest Word
// Method: Strip punctuation, split into words, then keep the longest seen so
//   far. Use > (not >=) so the first of a tie wins.
// Brute force: Sort all words by length and take the first: O(n log n).
//   Correct but slower than a single scan.
// Time: O(n): one pass to clean and split, one pass over the words.
// Space: O(n) for the list of words.

function longestword(str) {
  const words = str.replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  let best = '';
  for (const w of words) {
    if (w.length > best.length) best = w;   // strict > keeps the first in a tie
  }
  return best;
}

module.exports = longestword;
