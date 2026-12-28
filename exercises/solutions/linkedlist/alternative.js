// Another way: write getAt, insertAt and removeAt well, and build the rest
// from them.
// Time: the same as those three: O(index). size and getLast stay O(n).
// Space: O(1) per method.
// How to choose: reuse gives you less code and fewer places for a pointer
// mistake, which is a good trade in an interview. The separate methods save
// a second walk along the list, for example in removeLast.
class Node {
  constructor(data, next = null) {
    this.data = data;
    this.next = next;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
  }

  // The one place that walks along the list.
  *[Symbol.iterator]() {
    for (let node = this.head; node; node = node.next) yield node;
  }

  forEach(fn) {
    let index = 0;
    for (const node of this) fn(node, index++);
  }

  size() {
    let count = 0;
    this.forEach(() => count++);
    return count;
  }

  getAt(index) {
    for (const node of this) if (index-- === 0) return node;
    return null;
  }

  insertAt(data, index) {
    const previous = index > 0 ? this.getAt(index - 1) || this.getLast() : null;
    if (previous) previous.next = new Node(data, previous.next);
    else this.head = new Node(data, this.head);
  }

  removeAt(index) {
    if (index === 0) {
      if (this.head) this.head = this.head.next;
      return;
    }
    const previous = this.getAt(index - 1);
    if (previous && previous.next) previous.next = previous.next.next;
  }

  // Everything else is one line.
  clear() { this.head = null; }
  getFirst() { return this.getAt(0); }
  getLast() { return this.getAt(this.size() - 1); }
  insertFirst(data) { this.insertAt(data, 0); }
  insertLast(data) { this.insertAt(data, this.size()); }
  removeFirst() { this.removeAt(0); }
  removeLast() { if (this.head) this.removeAt(this.size() - 1); }
}

module.exports = { Node, LinkedList };
