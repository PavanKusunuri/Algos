// Another way: collect the nodes in an array and take the middle one.
// Time: O(n).
// Space: O(n).
// How to choose: this is easy to check, so use it to test your answer. The
// directions do not allow a counter or size(), and an array is close to one,
// so fast and slow pointers are the answer to give.
function midpoint(list) {
  const nodes = [];
  for (let node = list.getFirst(); node; node = node.next) nodes.push(node);
  return nodes.length ? nodes[Math.floor((nodes.length - 1) / 2)] : null;   // end of the first half
}

module.exports = midpoint;
