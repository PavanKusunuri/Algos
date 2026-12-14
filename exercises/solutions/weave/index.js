// Reference solution: interleave two queues into a new one.
// Time: O(n + m)  Space: O(n + m) for the new queue.
// Only the public add/remove/peek API is used, as the directions require.
// `peek() !== undefined` tells us a queue still has items, so a shorter queue
// never puts `undefined` into the result.
const Queue = require('./queue');

function weave(sourceOne, sourceTwo) {
  const q = new Queue();
  while (sourceOne.peek() !== undefined || sourceTwo.peek() !== undefined) {
    if (sourceOne.peek() !== undefined) q.add(sourceOne.remove());
    if (sourceTwo.peek() !== undefined) q.add(sourceTwo.remove());
  }
  return q;
}

module.exports = weave;
