// Another way: compare column by column, and stop at the first difference.
// Time: O(S), where S is the total number of characters. It often stops much
// earlier.
// Space: O(1), apart from the result.
// How to choose: both are good answers. Column by column stops as soon as
// one string differs, so it wins when a short string is at the end of the
// list. Shortening the prefix is a little easier to write.
function longestcommonprefix(strs) {
  if (strs.length === 0) return '';
  for (let i = 0; i < strs[0].length; i++) {
    if (strs.some((s) => s[i] !== strs[0][i])) return strs[0].slice(0, i); // a string that is too short gives undefined
  }
  return strs[0];
}

module.exports = longestcommonprefix;
