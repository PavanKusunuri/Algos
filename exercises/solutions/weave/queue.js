// Reference solution for weave/queue.js: add a `peek` method.
// The queue adds to the front (unshift) and removes from the back (pop),
// so the next element to be removed is the LAST one in the array.
class Queue {
  constructor() {
    this.data = [];
  }

  add(record) {
    this.data.unshift(record);
  }

  remove() {
    return this.data.pop();
  }

  peek() {
    return this.data[this.data.length - 1];
  }
}

module.exports = Queue;
