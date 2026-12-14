// Reference solution: count vowels, case-insensitive.
// Time: O(n)  Space: O(1) (the vowel set has a fixed size of 5).
function vowels(str) {
  const vowelSet = new Set(['a', 'e', 'i', 'o', 'u']);
  let count = 0;
  for (const char of str.toLowerCase()) {
    if (vowelSet.has(char)) count++;
  }
  return count;
}

// Regex alternative:
//   const matches = str.match(/[aeiou]/gi);
//   return matches ? matches.length : 0;

module.exports = vowels;
