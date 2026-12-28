// Another way: depth-first, counting the nodes at each depth.
// Time: O(n).
// Space: O(h) for the call stack.
// How to choose: breadth-first matches the words of the question, so give
// that one. Depth-first is just as fast, and uses less memory when the tree
// is wide and not deep.
function levelWidth(root) {
  const widths = [];
  (function walk(node, depth) {
    widths[depth] = (widths[depth] || 0) + 1;
    for (const child of node.children) walk(child, depth + 1);
  })(root, 0);
  return widths;
}

module.exports = levelWidth;
