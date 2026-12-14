// A binary min-heap (priority queue). JavaScript has no built-in heap, and
// interviewers usually accept "assume a heap exists", but you should be able
// to write one. Used by solutions4.js (Kth Largest, Network Delay Time) and
// solutions5.js (Merge k Sorted Lists).
//
// The heap is an array where the children of index i are at 2i + 1 and 2i + 2,
// and every parent is <= its children (according to `compare`). So the
// smallest item is always at index 0.
//
//   push: O(log n)   pop: O(log n)   peek: O(1)   size: O(1)   Space: O(n)
//
// `compare(a, b)` works like Array.prototype.sort: negative means a comes first.
// For a max-heap, pass (a, b) => b - a.
class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.compare = compare;
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  peek() {
    return this.items[0];
  }

  push(item) {
    const items = this.items;
    items.push(item);
    // Sift up: swap with the parent while smaller than the parent.
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(items[i], items[parent]) >= 0) break;
      [items[i], items[parent]] = [items[parent], items[i]];
      i = parent;
    }
  }

  pop() {
    const items = this.items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0) {
      items[0] = last;
      // Sift down: swap with the smaller child while larger than it.
      let i = 0;
      for (;;) {
        const left = 2 * i + 1;
        const right = left + 1;
        let smallest = i;
        if (left < items.length && this.compare(items[left], items[smallest]) < 0) smallest = left;
        if (right < items.length && this.compare(items[right], items[smallest]) < 0) smallest = right;
        if (smallest === i) break;
        [items[i], items[smallest]] = [items[smallest], items[i]];
        i = smallest;
      }
    }
    return top;
  }
}

module.exports = { MinHeap };
