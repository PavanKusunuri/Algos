// Another way: reverse the string and compare.
// Time: O(n).
// Space: O(n) for the reversed copy.
// How to choose: this is the shortest correct answer, and a fine first one.
// Finish with two pointers: no copy, and they stop at the first difference.
function palindrome(str) {
  return str === [...str].reverse().join('');
}

module.exports = palindrome;
