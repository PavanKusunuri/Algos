// Another way: hold one item from each queue, and never peek.
// Time: O(n + m).
// Space: O(n + m) for the new queue.
// How to choose: the peek version shows the condition more clearly. This one
// calls each method less often, and works even with a queue that has no
// peek.
const Queue = require('./queue');

function weave(sourceOne, sourceTwo) {
  const q = new Queue();
  let a = sourceOne.remove(), b = sourceTwo.remove();
  while (a !== undefined || b !== undefined) {
    if (a !== undefined) { q.add(a); a = sourceOne.remove(); }
    if (b !== undefined) { q.add(b); b = sourceTwo.remove(); }
  }
  return q;
}

module.exports = weave;
