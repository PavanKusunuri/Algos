// Another way: recursion that adds one character at a time.
// Time: O(n²).
// Space: O(n²) for the call stack, one call per character.
// How to choose: the loop is clearer and should be your answer. Practise
// this one because "now do it with recursion" is a common follow-up. Name
// the two base cases: all rows printed, and row complete.
function steps(n, row = 0, stair = '') {
  if (row === n) return;                                  // every row is printed
  if (stair.length === n) {                               // this row is complete
    console.log(stair);
    return steps(n, row + 1);
  }
  steps(n, row, stair + (stair.length <= row ? '#' : ' '));
}

module.exports = steps;
