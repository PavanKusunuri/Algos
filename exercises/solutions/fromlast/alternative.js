// Another way: count the nodes first, then walk to the right one.
// Time: O(n), two walks.
// Space: O(1).
// How to choose: both are O(n) time and O(1) space. Counting first is easier
// to get right. The fixed gap needs one walk and does not need the length,
// which is what "do not call size" asks for.
function fromLast(list, n) {
  let length = 0;
  for (let node = list.getFirst(); node; node = node.next) length++;
  let node = list.getFirst();
  for (let i = 0; i < length - 1 - n; i++) node = node.next;
  return node;
}

module.exports = fromLast;
