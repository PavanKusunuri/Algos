// Another way: depth-first with recursion, breadth-first one level at a
// time.
// Time: O(n) for both.
// Space: O(h) for the depth-first call stack, O(w) for the widest level.
// How to choose: recursion is the shortest depth-first code, and what most
// people expect. Use a stack of your own when the tree can be very deep.
// Level by level is best when you need to know which level you are on.
class Node {
  constructor(data) {
    this.data = data;
    this.children = [];
  }

  add(data) {
    this.children.push(new Node(data));
  }

  remove(data) {
    this.children = this.children.filter((node) => node.data !== data);
  }
}

class Tree {
  constructor() {
    this.root = null;
  }

  traverseBF(fn) {
    let level = this.root ? [this.root] : [];
    while (level.length) {
      level.forEach((node) => fn(node));
      level = level.flatMap((node) => node.children);
    }
  }

  traverseDF(fn, node = this.root) {
    if (!node) return;
    fn(node);
    for (const child of node.children) this.traverseDF(fn, child);
  }
}

module.exports = { Tree, Node };
