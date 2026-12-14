// Reference solution: middle node of a linked list in one pass, no counter.
// Time: O(n)  Space: O(1)
// Pattern: fast and slow pointers. `fast` moves two nodes per step and `slow`
// moves one, so when `fast` can't move any further, `slow` is in the middle.
// Checking fast.next.next (not just fast.next) returns the end of the first
// half for even-length lists, as the directions ask.
function midpoint(list) {
  let slow = list.getFirst();
  let fast = list.getFirst();
  if (!slow) return null;
  while (fast.next && fast.next.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}

module.exports = midpoint;
