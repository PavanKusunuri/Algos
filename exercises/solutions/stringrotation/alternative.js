// Another way: try every rotation.
// Time: O(n²).
// Space: O(n).
// How to choose: start here if you do not see the trick: it is clear and
// correct. Then notice that all the rotations sit inside a + a, which gives
// the one-line answer.
function stringrotation(a, b) {
  if (a.length !== b.length) return false;
  if (a === b) return true;
  for (let i = 1; i < a.length; i++) if (a.slice(i) + a.slice(0, i) === b) return true;
  return false;
}

module.exports = stringrotation;
