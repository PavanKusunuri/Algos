// Reference solution: First Non-Repeating Character
// Method: Two passes. Pass 1 counts every character in a Map. Pass 2 returns
//   the first character whose count is 1.
// Brute force: For each character scan the whole string to count it: O(n²).
// Time: O(n): two linear passes.
// Space: O(k): the count map holds one entry per distinct character.

function firstunique(str) {
  const count = new Map();
  for (const ch of str) count.set(ch, (count.get(ch) || 0) + 1);   // pass 1: count

  for (const ch of str) {                                         // pass 2: first with count 1
    if (count.get(ch) === 1) return ch;
  }
  return null;
}

// Why two passes? A character that looks unique early can repeat later,
// so you must finish counting before you can decide.

module.exports = firstunique;
