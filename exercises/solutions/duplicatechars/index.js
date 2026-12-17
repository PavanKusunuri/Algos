// Reference solution: Find Duplicate Characters
// Method: Count characters in a Map, then collect the characters whose count
//   is above 1. A Map keeps first-seen order.
// Brute force: Nested loops comparing every pair, plus a check to avoid
//   listing a character twice: O(n²).
// Time: O(n) to count plus O(k) to collect, so O(n).
// Space: O(k) for the Map and the result.

function duplicatechars(str) {
  const count = new Map();
  for (const ch of str) count.set(ch, (count.get(ch) || 0) + 1);

  const out = [];
  for (const [ch, n] of count) {      // Map iterates in first-seen order
    if (n > 1) out.push(ch);
  }
  return out;
}

module.exports = duplicatechars;
