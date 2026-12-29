// Linked list and tree nodes, and the helpers that turn them into arrays and back.
// The tests on the site use these, so you can write [1, 2, 3] instead of building nodes by hand.
class ListNode {
  constructor(val = 0, next = null) { this.val = val; this.next = next; }
}

class TreeNode {
  constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}

/** [1, 2, 3] -> 1 -> 2 -> 3 */
function toList(values) {
  const dummy = new ListNode();
  let tail = dummy;
  for (const v of values) tail = tail.next = new ListNode(v);
  return dummy.next;
}

/** 1 -> 2 -> 3 -> [1, 2, 3] */
function fromList(head) {
  const out = [];
  for (let node = head; node; node = node.next) {
    if (out.length > 10000) throw new Error('This list never ends: its nodes form a cycle.');
    out.push(node.val);
  }
  return out;
}

/** Level by level, with null for a missing child: [1, 2, 3, null, 4]. */
function toTree(values) {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]), queue = [root];
  let i = 1;
  for (const node of queue) {
    if (i >= values.length) break;
    for (const side of ['left', 'right']) {
      const v = values[i++];
      if (v !== null && v !== undefined) queue.push(node[side] = new TreeNode(v));
    }
  }
  return root;
}

function fromTree(root) {
  const out = [], queue = [root];
  for (const node of queue) {
    if (out.length > 10000) throw new Error('This tree never ends: its nodes form a cycle.');
    out.push(node ? node.val : null);
    if (node) queue.push(node.left, node.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

module.exports = { ListNode, TreeNode, toList, fromList, toTree, fromTree };
