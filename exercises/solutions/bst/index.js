// Reference solution: binary search tree node with insert and contains.
// insert/contains: Time O(h), where h is the height. That is O(log n) for a
// balanced tree and O(n) for a skewed one (e.g. inserting sorted data).
// Space: O(h) for the recursion.
class Node {
  constructor(data) {
    this.data = data;
    this.left = null;
    this.right = null;
  }

  insert(data) {
    if (data < this.data) {
      if (this.left) this.left.insert(data);
      else this.left = new Node(data);
    } else if (data > this.data) {
      if (this.right) this.right.insert(data);
      else this.right = new Node(data);
    }
    // Equal values are ignored (no duplicates in this BST).
  }

  contains(data) {
    if (data === this.data) return this;
    if (data < this.data) return this.left ? this.left.contains(data) : null;
    return this.right ? this.right.contains(data) : null;
  }
}

module.exports = Node;
