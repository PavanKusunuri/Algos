// Reference solution: does a linked list loop back on itself?
// Time: O(n)  Space: O(1)
// Pattern: Floyd's fast and slow pointers. In a loop, `fast` gains one node on
// `slow` every step, so they must meet. Without a loop, `fast` reaches the end.
function circular(list) {
  let slow = list.getFirst();
  let fast = list.getFirst();
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

module.exports = circular;
