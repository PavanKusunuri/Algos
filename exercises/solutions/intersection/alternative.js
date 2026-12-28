// Another way: filter one list by the other.
// Time: O(n · m).
// Space: O(n) for the output.
// How to choose: this reads almost like the question, and is fine for short
// lists. For long ones the Set makes each lookup O(1). If both arrays are
// sorted, two pointers need no extra memory.
function intersection(a, b) {
  return [...new Set(a)].filter((x) => b.includes(x));
}

module.exports = intersection;
