// Another way: a regular expression.
// Time: O(n).
// Space: O(n), because match builds a list of every vowel.
// How to choose: the regex is the shortest, and good in everyday code. The
// loop with a Set uses no extra memory, and is easier to change, for example
// to count each vowel separately.
function vowels(str) {
  const found = str.match(/[aeiou]/gi);
  return found ? found.length : 0;           // match returns null when there are none
}

module.exports = vowels;
