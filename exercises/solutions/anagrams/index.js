// Reference solution: are two strings anagrams? Ignore case, spaces and punctuation.
// Time: O(n + m)  Space: O(k), where k is the number of distinct characters.
// Pattern: frequency count. Order doesn't matter, only how many of each character.
function anagrams(stringA, stringB) {
  const a = cleanString(stringA);
  const b = cleanString(stringB);
  if (a.length !== b.length) return false;

  const counts = {};
  for (const char of a) counts[char] = (counts[char] || 0) + 1;
  for (const char of b) {
    if (!counts[char]) return false; // b has a character a doesn't (or has too many)
    counts[char]--;
  }
  return true;
}

function cleanString(str) {
  return str.replace(/[^\w]/g, '').toLowerCase();
}

// Sorting alternative, O(n log n) time:
//   return cleanString(stringA).split('').sort().join('') ===
//          cleanString(stringB).split('').sort().join('');

module.exports = anagrams;
