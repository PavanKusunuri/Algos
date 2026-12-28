// Another way: keep the distinct values that appear again later.
// Time: O(n²) in the worst case.
// Space: O(k).
// How to choose: the count map is the answer to give: O(n), and it knows how
// often. This version is short and good enough for small arrays. If memory
// is tight and you may change the array, sort it and compare neighbours.
function findduplicates(arr) {
  return [...new Set(arr)].filter((x) => arr.indexOf(x) !== arr.lastIndexOf(x));
}

module.exports = findduplicates;
