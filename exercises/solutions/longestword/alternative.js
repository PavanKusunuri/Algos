// Another way: sort the words by length and take the first.
// Time: O(n + w log w) for w words.
// Space: O(n).
// How to choose: you need only the largest, so sorting everything does too
// much work: give the single scan. Sorting is the right choice when they ask
// for the three longest words.
function longestword(str) {
  const words = str.replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  words.sort((a, b) => b.length - a.length); // the sort is stable, so the first of a tie stays first
  return words[0] || '';
}

module.exports = longestword;
