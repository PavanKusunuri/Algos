// Another way: visit the nodes in order (left, node, right). In a valid tree
// the values never go down.
// Time: O(n).
// Space: O(h) for the call stack.
// How to choose: choose the one you can explain best. The range version says
// exactly which rule was broken. The in-order version is a good base for
// other questions, such as "find the k-th smallest".
function validate(root) {
  let previous = -Infinity;
  return (function walk(node) {
    if (!node) return true;
    if (!walk(node.left)) return false;
    if (node.data < previous) return false;
    previous = node.data;
    return walk(node.right);
  })(root);
}

module.exports = validate;
