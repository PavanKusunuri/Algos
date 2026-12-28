// Another way: sort the letters of both strings and compare.
// Time: O(n log n).
// Space: O(n).
// How to choose: sorting is the quickest to write and hard to get wrong.
// Counting is O(n), so say how you would improve it, and give the count if
// the strings can be long.
function anagrams(stringA, stringB) {
  const sorted = (s) => [...s.replace(/[^\w]/g, '').toLowerCase()].sort().join('');
  return sorted(stringA) === sorted(stringB);
}

module.exports = anagrams;
