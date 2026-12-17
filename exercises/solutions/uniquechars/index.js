// Reference solution: Unique Characters
// Method: One pass with a Set of characters already seen. Append a character
//   only if it is new.
// Brute force: For each character, scan the result so far (or use indexOf) to
//   see if it is already there: O(n²).
// Time: O(n): each character is checked once and Set lookups are O(1) on
//   average.
// Space: O(k): the Set and the result hold at most k distinct characters (k
//   <= n).

function uniquechars(str) {
  const seen = new Set();
  let out = '';
  for (const ch of str) {          // for...of walks code points, so emoji stay whole
    if (!seen.has(ch)) {
      seen.add(ch);
      out += ch;
    }
  }
  return out;
}

// One-liner: a Set remembers insertion order, so this is the same O(n):
//   return [...new Set(str)].join('');
// Slower O(n²) version:
//   return [...str].filter((c, i) => str.indexOf(c) === i).join('');

module.exports = uniquechars;
