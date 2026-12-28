// Another way: two pointers on an array of characters.
// Time: O(n), with n / 2 swaps.
// Space: O(n) for the array, because strings cannot be changed in place.
// How to choose: the loop that builds a new string is easiest to say out
// loud. Know this one too: interviewers often give you an array of
// characters and ask for O(1) extra space, and then only the swaps work.
function reverse(str) {
  const chars = [...str];
  for (let l = 0, r = chars.length - 1; l < r; l++, r--) [chars[l], chars[r]] = [chars[r], chars[l]];
  return chars.join('');
}

module.exports = reverse;
