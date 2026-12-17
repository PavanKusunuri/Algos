// Reference solution: Word Frequency
// Method: Normalise (lower case, strip punctuation), split into words, then
//   count with an object: the frequency-map pattern.
// Brute force: For each distinct word re-scan the list to count it: O(n²).
// Time: O(n): one pass to clean and split, one pass to count.
// Space: O(w) where w is the number of distinct words.

function wordfrequency(str) {
  const words = str.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  const freq = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  return freq;
}

// Careful: a word like "constructor" can collide with Object.prototype in a plain {}.
// For untrusted input use Object.create(null) or a Map.

module.exports = wordfrequency;
