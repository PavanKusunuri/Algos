// Reference solution: the node n places before the last node, without size().
// Time: O(n)  Space: O(1)
// Pattern: two pointers with a fixed gap. Move `fast` n nodes ahead, then move
// both together. When `fast` is on the last node, `slow` is n places behind it.
function fromLast(list, n) {
  let slow = list.getFirst();
  let fast = list.getFirst();
  for (let i = 0; i < n; i++) fast = fast.next;
  while (fast.next) {
    slow = slow.next;
    fast = fast.next;
  }
  return slow;
}

module.exports = fromLast;
