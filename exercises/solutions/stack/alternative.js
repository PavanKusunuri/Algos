// Another way: a chain of nodes, with no array.
// Time: O(1) for push, pop and peek.
// Space: O(n).
// How to choose: in JavaScript use the array: it is shorter and faster. The
// chain shows that a stack is an idea, not an array. It never has to grow,
// so every single push is O(1).
class Stack {
  constructor() {
    this.top = null;
  }

  push(record) {
    this.top = { record, below: this.top };
  }

  pop() {
    const node = this.top;
    if (!node) return undefined;
    this.top = node.below;
    return node.record;
  }

  peek() {
    return this.top ? this.top.record : undefined;
  }
}

module.exports = Stack;
