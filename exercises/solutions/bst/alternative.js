// Another way: loops in place of recursion.
// Time: O(h): O(log n) when balanced, O(n) when skewed.
// Space: O(1).
// How to choose: recursion is shorter to explain. The loop uses no call
// stack, so it cannot overflow when sorted data makes a very deep tree. Both
// follow one path, never both sides.
class Node {
  constructor(data) {
    this.data = data;
    this.left = null;
    this.right = null;
  }

  insert(data) {
    let node = this;
    while (data !== node.data) {             // equal: already in the tree
      const side = data < node.data ? 'left' : 'right';
      if (!node[side]) { node[side] = new Node(data); return; }
      node = node[side];
    }
  }

  contains(data) {
    let node = this;
    while (node && node.data !== data) node = data < node.data ? node.left : node.right;
    return node;
  }
}

module.exports = Node;
