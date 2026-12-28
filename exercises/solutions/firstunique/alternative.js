// Another way: a character is unique if its first and last positions are the
// same.
// Time: O(n · k): indexOf searches the string, but only once for each
// distinct character here.
// Space: O(k).
// How to choose: counting is the standard answer, and O(n) for any alphabet.
// This one is short, and quite fast when there are few different characters,
// such as lowercase letters.
function firstunique(str) {
  const chars = [...str];
  for (const ch of new Set(chars)) {         // distinct characters, in order of appearance
    if (chars.indexOf(ch) === chars.lastIndexOf(ch)) return ch;
  }
  return null;
}

module.exports = firstunique;
