// Reference solution: a general tree (any number of children) with
// breadth-first and depth-first traversal.
// Both traversals: Time O(n). Space O(w) for BF (w = widest level) and
// O(h) for DF (h = height), counting the queue/stack.
class Node {
  constructor(data) {
    this.data = data;
    this.children = [];
  }

  add(data) {
    this.children.push(new Node(data));
  }

  remove(data) {
    this.children = this.children.filter(node => node.data !== data);
  }
}

class Tree {
  constructor() {
    this.root = null;
  }

  // Breadth-first: visit level by level, using a queue.
  traverseBF(fn) {
    if (!this.root) return;
    const queue = [this.root];
    let i = 0; // read index, so we don't pay O(n) for Array.shift()
    while (i < queue.length) {
      const node = queue[i++];
      queue.push(...node.children);
      fn(node);
    }
  }

  // Depth-first (pre-order): visit a node, then each child's whole subtree.
  // Children are pushed in reverse so the leftmost child is popped first.
  traverseDF(fn) {
    if (!this.root) return;
    const stack = [this.root];
    while (stack.length) {
      const node = stack.pop();
      for (let c = node.children.length - 1; c >= 0; c--) stack.push(node.children[c]);
      fn(node);
    }
  }
}

module.exports = { Tree, Node };
