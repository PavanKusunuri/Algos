// Reference solution: is this a valid binary search tree?
// Time: O(n)  Space: O(h) for the recursion.
// Checking only a node's direct children is not enough: every value in the
// left subtree must be smaller than the node, and every value in the right
// subtree larger. So each call passes down the allowed range (min, max).
function validate(node, min = null, max = null) {
  if (!node) return true; // an empty tree is a valid BST
  if (max !== null && node.data > max) return false;
  if (min !== null && node.data < min) return false;
  if (node.left && !validate(node.left, min, node.data)) return false;
  if (node.right && !validate(node.right, node.data, max)) return false;
  return true;
}

module.exports = validate;
