// Another way: sort, then compare neighbours.
// Time: O(n log n).
// Space: O(n) for the array of characters.
// How to choose: the Set is faster and can stop early. Sorting is the answer
// to "what if you may not use extra data structures?", and with an array you
// may change, it needs almost no extra memory.
function isunique(str) {
  const chars = [...str].sort();
  return chars.every((ch, i) => i === 0 || ch !== chars[i - 1]);
}

module.exports = isunique;
