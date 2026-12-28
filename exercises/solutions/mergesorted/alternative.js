// Another way: put them together and sort.
// Time: O((n + m) log(n + m)).
// Space: O(n + m).
// How to choose: say this first in one sentence, then say what it wastes:
// the inputs are already sorted. That leads to two pointers, which is the
// answer to give. Merging is also the heart of merge sort.
function mergesorted(a, b) {
  return [...a, ...b].sort((x, y) => x - y); // without the comparator, 10 would come before 2
}

module.exports = mergesorted;
