// Another way: remember every node, and stop at one you have seen before.
// Time: O(n).
// Space: O(n) for the Set.
// How to choose: say this first, because it is obviously correct, and it
// also tells you where the loop starts. Then give fast and slow pointers for
// O(1) space.
function circular(list) {
  const seen = new Set();
  for (let node = list.getFirst(); node; node = node.next) {
    if (seen.has(node)) return true;         // the node itself, not its value
    seen.add(node);
  }
  return false;
}

module.exports = circular;
