// Another way: drop repeats, sort, take the second.
// Time: O(n log n).
// Space: O(n).
// How to choose: this is easy to write and hard to get wrong, so it is a
// good first answer. One pass with two variables is faster. For "the k-th
// largest", sorting grows better, and a heap is better still.
function secondlargest(arr) {
  const distinct = [...new Set(arr)].sort((a, b) => b - a);
  return distinct.length > 1 ? distinct[1] : null;
}

module.exports = secondlargest;
