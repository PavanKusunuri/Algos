// Reference solution: Character Frequency
// Method: Loop once and increment a counter in a plain object (or Map) for
//   each character: the frequency-map pattern.
// Brute force: For each character count it by scanning the string again:
//   O(n²).
// Time: O(n): one pass, O(1) average per update.
// Space: O(k) for k distinct characters.

function charfrequency(str) {
  const freq = {};
  for (const ch of str) {
    freq[ch] = (freq[ch] || 0) + 1;     // missing key counts as 0
  }
  return freq;
}

// This pattern (count things in an object) solves anagrams, most common
// character, first unique character, top-k and many more.

module.exports = charfrequency;
