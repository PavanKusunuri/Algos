// Another way: sort the characters and measure each run.
// Time: O(n log n).
// Space: O(n).
// How to choose: counting in an object is simpler and faster, so it is the
// one to give. Sorting is worth knowing for data that is already sorted:
// then you need only one pass and no map.
function charfrequency(str) {
  const chars = [...str].sort(), freq = {};
  for (let start = 0, end = 0; start < chars.length; start = end) {
    while (end < chars.length && chars[end] === chars[start]) end++;
    freq[chars[start]] = end - start;        // length of this run
  }
  return freq;
}

module.exports = charfrequency;
