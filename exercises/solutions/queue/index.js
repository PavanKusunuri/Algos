// Reference solution: a FIFO queue.
// add: O(1)  remove: O(1) amortized  Space: O(n)
// Array.shift() is O(n) because it re-indexes the array, so this version keeps
// a "head" index instead and compacts the array occasionally.
class Queue {
  constructor() {
    this.data = [];
    this.head = 0;
  }

  add(record) {
    this.data.push(record);
  }

  remove() {
    if (this.head >= this.data.length) return undefined;
    const record = this.data[this.head++];
    // Drop the consumed prefix once it is at least half the array.
    if (this.head * 2 >= this.data.length) {
      this.data = this.data.slice(this.head);
      this.head = 0;
    }
    return record;
  }

  peek() {
    return this.data[this.head];
  }
}

// Simplest version (fine for interviews, remove is O(n)):
//   add(r) { this.data.unshift(r); }   remove() { return this.data.pop(); }

module.exports = Queue;
