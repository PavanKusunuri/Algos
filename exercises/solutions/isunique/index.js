// Reference solution: Are All Characters Unique?
// Method: Walk the string with a Set. If a character is already in the Set,
//   stop and return false.
// Brute force: Compare every pair of characters: O(n²) time, O(1) space.
// Time: O(n), and it can stop early at the first repeat. With a fixed
//   alphabet it is at most that alphabet size.
// Space: O(k) for the Set (k distinct characters).

function isunique(str) {
  const seen = new Set();
  for (const ch of str) {
    if (seen.has(ch)) return false;   // early exit on the first repeat
    seen.add(ch);
  }
  return true;
}

// Short version: a Set drops repeats, so the sizes match only if all were unique.
//   return new Set(str).size === [...str].length;

module.exports = isunique;
