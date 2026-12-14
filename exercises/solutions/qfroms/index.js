// Reference solution: a queue built from two stacks.
// add: O(1)  remove/peek: O(1) amortized  Space: O(n)
// `inbox` receives new items. `outbox` holds items in removal order.
// Items move from inbox to outbox only when outbox is empty, and each item
// moves at most once, which is why remove/peek are O(1) amortized.
const Stack = require('../../qfroms/stack');

class Queue {
  constructor() {
    this.inbox = new Stack();
    this.outbox = new Stack();
  }

  add(record) {
    this.inbox.push(record);
  }

  remove() {
    this._refillOutbox();
    return this.outbox.pop();
  }

  peek() {
    this._refillOutbox();
    return this.outbox.peek();
  }

  _refillOutbox() {
    if (this.outbox.peek() !== undefined) return;
    while (this.inbox.peek() !== undefined) {
      this.outbox.push(this.inbox.pop());
    }
  }
}

module.exports = Queue;
