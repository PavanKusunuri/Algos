// Reference solution: singly linked list (see linkedlist/directions.html).
// Complexity per method is noted next to each one. n = number of nodes.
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

  // O(1)
  insertFirst(data) {
    this.head = new Node(data, this.head);
  }

  // O(n)
  size() {
    let counter = 0;
    let node = this.head;
    while (node) {
      counter++;
      node = node.next;
    }
    return counter;
  }

  // O(1)
  getFirst() {
    return this.head;
  }

  // O(n)
  getLast() {
    if (!this.head) return null;
    let node = this.head;
    while (node.next) node = node.next;
    return node;
  }

  // O(1)
  clear() {
    this.head = null;
  }

  // O(1)
  removeFirst() {
    if (!this.head) return;
    this.head = this.head.next;
  }

  // O(n): we need the second-to-last node to cut the link.
  removeLast() {
    if (!this.head) return;
    if (!this.head.next) {
      this.head = null;
      return;
    }
    let previous = this.head;
    let node = this.head.next;
    while (node.next) {
      previous = node;
      node = node.next;
    }
    previous.next = null;
  }

  // O(n)
  insertLast(data) {
    const last = this.getLast();
    if (last) last.next = new Node(data);
    else this.head = new Node(data);
  }

  // O(index)
  getAt(index) {
    let counter = 0;
    let node = this.head;
    while (node) {
      if (counter === index) return node;
      counter++;
      node = node.next;
    }
    return null;
  }

  // O(index). Out-of-range indexes are ignored.
  removeAt(index) {
    if (!this.head) return;
    if (index === 0) {
      this.head = this.head.next;
      return;
    }
    const previous = this.getAt(index - 1);
    if (!previous || !previous.next) return;
    previous.next = previous.next.next;
  }

  // O(index). An out-of-range index appends to the end.
  insertAt(data, index) {
    if (!this.head || index <= 0) {
      this.head = new Node(data, this.head);
      return;
    }
    const previous = this.getAt(index - 1) || this.getLast();
    previous.next = new Node(data, previous.next);
  }

  // O(n)
  forEach(fn) {
    let node = this.head;
    let counter = 0;
    while (node) {
      fn(node, counter);
      node = node.next;
      counter++;
    }
  }

  // Makes `for (const node of list)` work. O(n) over the whole loop.
  *[Symbol.iterator]() {
    let node = this.head;
    while (node) {
      yield node;
      node = node.next;
    }
  }
}

module.exports = { Node, LinkedList };
