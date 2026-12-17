// Reference solution: Reverse the Words
// Method: Split on whitespace, drop empty pieces, reverse the array and join
//   with a single space.
// Brute force: Build the answer by repeatedly prepending words to a string:
//   O(n²) because each prepend copies the string.
// Time: O(n): split, reverse and join each touch every character once.
// Space: O(n) for the array of words and the new string.

function reversewords(str) {
  return str
    .split(/\s+/)          // split on runs of whitespace
    .filter(Boolean)        // drop the empty strings from leading/trailing spaces
    .reverse()
    .join(' ');
}

// Interview follow-up: "do it in place with O(1) extra space" (for a mutable char array):
// reverse the whole array, then reverse each word back.

module.exports = reversewords;
