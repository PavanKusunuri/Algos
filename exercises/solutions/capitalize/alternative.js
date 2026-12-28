// Another way: split into words, fix each one, join.
// Time: O(n).
// Space: O(n).
// How to choose: split and join reads like the question, so it is a good
// default. The character loop makes one pass with no list of words, and is
// easier to adapt when words can end at other characters.
function capitalize(str) {
  return str.split(' ').map((word) => word.slice(0, 1).toUpperCase() + word.slice(1)).join(' ');
}

module.exports = capitalize;
