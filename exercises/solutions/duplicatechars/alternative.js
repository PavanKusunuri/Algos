// Another way: keep the distinct characters that appear again later.
// Time: O(n · k), where k is the number of distinct characters.
// Space: O(k).
// How to choose: the count map is better in general, and also tells you how
// often each one appears. This version is short and fine when the text or
// the alphabet is small.
function duplicatechars(str) {
  const chars = [...str];
  return [...new Set(chars)].filter((ch) => chars.indexOf(ch) !== chars.lastIndexOf(ch));
}

module.exports = duplicatechars;
