// Reference solution: most frequent character.
// Time: O(n)  Space: O(k), where k is the number of distinct characters.
// Pattern: frequency map, then one pass to find the maximum.
function maxChar(str) {
  const counts = {};
  let best = '';
  let bestCount = 0;
  for (const char of str) {
    counts[char] = (counts[char] || 0) + 1;
    if (counts[char] > bestCount) {
      bestCount = counts[char];
      best = char;
    }
  }
  return best;
}

module.exports = maxChar;
