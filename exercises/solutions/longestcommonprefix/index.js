// Reference solution: Longest Common Prefix
// Method: Take the first string as the candidate prefix and shorten it until
//   every other string starts with it. (Or compare column by column.)
// Brute force: Generate every prefix of the first string and test each
//   against all strings: O(S · m) where it re-checks many prefixes.
// Time: O(S): S is the total number of characters across all strings (each
//   character is compared at most once).
// Space: O(1) extra, apart from the result.

function longestcommonprefix(strs) {
  if (strs.length === 0) return '';
  let prefix = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);       // shorten until it fits
      if (prefix === '') return '';
    }
  }
  return prefix;
}

module.exports = longestcommonprefix;
