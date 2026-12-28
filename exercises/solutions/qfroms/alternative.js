// Another way: pour everything into the second stack, take one, and pour it
// all back.
// Time: O(1) to add, O(n) for every remove and peek.
// Space: O(n).
// How to choose: start with this one, because it is easy to see that it
// works. Then ask why you pour things back at all. Leaving them in the
// second stack gives the O(1) average answer.
const Stack = require('../../qfroms/stack');

const pour = (from, to) => { while (from.peek() !== undefined) to.push(from.pop()); };

class Queue {
  constructor() {
    this.main = new Stack();
    this.helper = new Stack();
  }

  add(record) {
    this.main.push(record);
  }

  remove() {
    pour(this.main, this.helper);            // the oldest item is now on top
    const record = this.helper.pop();
    pour(this.helper, this.main);
    return record;
  }

  peek() {
    pour(this.main, this.helper);
    const record = this.helper.peek();
    pour(this.helper, this.main);
    return record;
  }
}

module.exports = Queue;
