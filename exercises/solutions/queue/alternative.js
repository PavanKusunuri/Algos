// Another way: a chain of nodes with a pointer to each end.
// Time: O(1) for add and remove, every time.
// Space: O(n).
// How to choose: an array with shift() is fine for small queues, but shift
// is O(n). For a fast queue choose this or the array with a head index. This
// one is the classic textbook answer, and is a good exercise in pointers.
class Queue {
  constructor() {
    this.first = null;                       // next to leave
    this.last = null;                        // newest
  }

  add(record) {
    const node = { record, next: null };
    if (this.last) this.last.next = node; else this.first = node;
    this.last = node;
  }

  remove() {
    if (!this.first) return undefined;
    const { record } = this.first;
    this.first = this.first.next;
    if (!this.first) this.last = null;       // the queue is empty now
    return record;
  }

  peek() {
    return this.first ? this.first.record : undefined;
  }
}

module.exports = Queue;
