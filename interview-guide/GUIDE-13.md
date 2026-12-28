# Coding Interview Guide, Part 13: 9 Linked List Questions

Linked list questions are rarely about clever ideas. They are about moving pointers in the right order. Three habits prevent most bugs: draw the list, save `next` before you change it, and start with a dummy node whenever the head might change. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions13.js`](./solutions13.js) and is tested (`node interview-guide/solutions13.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topic 14 of [Prepare first](./PREPARE.md). **Before this part:** [Part 12](./GUIDE-12.md). **After it:** [Part 14](./GUIDE-14.md).

---

## 167. Add Two Numbers (Medium), Pattern: Digit by Digit with a Carry

**Problem:** Two numbers are stored as linked lists, one digit per node, **with the ones digit first**. Return their sum as a list of the same kind.
`2→4→3 + 5→6→4 → 7→0→8`, because 342 + 465 = 807

**Approach 1, convert: build real numbers and add them.**
```js
function addTwoNumbersBigInt(l1, l2) {
  const read = (node) => { let s = ''; for (; node; node = node.next) s = node.val + s; return BigInt(s); };
  let head = null;
  for (const digit of String(read(l1) + read(l2))) head = new ListNode(Number(digit), head);   // ones digit ends up first
  return head;
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: add digit by digit with a carry.**
```js
function addTwoNumbers(l1, l2) {
  const dummy = new ListNode();
  let tail = dummy, carry = 0;
  while (l1 || l2 || carry) {
    const sum = (l1?.val ?? 0) + (l2?.val ?? 0) + carry;
    tail = tail.next = new ListNode(sum % 10);
    carry = Math.floor(sum / 10);
    l1 = l1?.next; l2 = l2?.next;
  }
  return dummy.next;
}
```
- **Time: O(n + m).**
- **Space: O(1) besides the output.**

**Why this works:** it is school addition. The carry is never more than 1, because 9 + 9 + 1 = 19. Keeping `carry` in the loop condition adds the last digit (as in 5 + 5) without any code after the loop.

**How to choose:** Give the digit version. Normal JavaScript numbers lose precision after 16 digits, so converting only works with `BigInt`, and it avoids the point of the question. If the digits came in the other order, you would push them onto two stacks first.

**Edge cases:** different lengths, a carry at the very end (`9→9 + 1`), `0 + 0`.

---

## 168. Reorder List (Medium), Pattern: Middle, Reverse, Weave

**Problem:** Reorder the list `L0 → L1 → ... → Ln` to `L0 → Ln → L1 → Ln−1 → ...`, changing the links and not the values. Return nothing.
`1→2→3→4→5` becomes `1→5→2→4→3`

**Approach 1, easy: put the nodes in an array, use two positions.**
```js
function reorderListArray(head) {
  const nodes = [];
  for (let node = head; node; node = node.next) nodes.push(node);
  let i = 0, j = nodes.length - 1;
  while (i < j) {
    nodes[i++].next = nodes[j];
    if (i < j) nodes[j--].next = nodes[i];
  }
  if (nodes.length) nodes[i].next = null;           // the last node must end the list
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: find the middle, reverse the rest, weave.**
```js
function reorderList(head) {
  let slow = head, fast = head;
  while (fast?.next) { slow = slow.next; fast = fast.next.next; }     // 1. slow stops in the middle
  let back = null, node = slow?.next;
  if (slow) slow.next = null;                                         //    cut there
  while (node) { const next = node.next; node.next = back; back = node; node = next; }   // 2. reverse the second half
  let front = head;
  while (back) {                                                      // 3. weave: one from each half
    const nextFront = front.next, nextBack = back.next;
    front.next = back;
    back.next = nextFront;
    front = nextFront; back = nextBack;
  }
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the new order alternates between the front of the list and the back. Reversing the second half turns "from the back" into "from the front", which a linked list can do. The first half is as long as the second or longer by one or two nodes, so the weave never runs out of front nodes.

**How to choose:** Say the array version first, then give the three steps for O(1) space. Write them as three separate blocks, or as three small functions, and test each with 4 and with 5 nodes. The usual bug is forgetting to cut the list in the middle, which creates a cycle.

**Edge cases:** an empty list, one or two nodes (nothing changes), an odd and an even length.

---

## 169. Copy List with Random Pointer (Medium), Pattern: Map from Old Node to Copy

**Problem:** Each node has `val`, `next` and `random`, which points to any node of the list or to `null`. Return a deep copy: new nodes, with the same values and the same connections between them.

**Approach 1, recommended: map from each old node to its copy.**
```js
function copyRandomListMap(head) {
  const copy = new Map([[null, null]]);
  for (let node = head; node; node = node.next) copy.set(node, { val: node.val, next: null, random: null });
  for (let node = head; node; node = node.next) {
    copy.get(node).next = copy.get(node.next);
    copy.get(node).random = copy.get(node.random);
  }
  return copy.get(head);
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, least memory: put each copy right after its original.**
```js
function copyRandomList(head) {
  for (let node = head; node; node = node.next.next) {            // A -> A' -> B -> B' ...
    node.next = { val: node.val, next: node.next, random: null };
  }
  for (let node = head; node; node = node.next.next) {
    if (node.random) node.next.random = node.random.next;         // the copy of random is right behind it
  }
  const newHead = head ? head.next : null;
  for (let node = head; node; node = node.next) {                 // take the two lists apart
    const copy = node.next;
    node.next = copy.next;
    copy.next = copy.next ? copy.next.next : null;
  }
  return newHead;
}
```
- **Time: O(n).**
- **Space: O(1) besides the output.**

**Why this works:** both versions need an answer to "where is the copy of this node?". The map stores it. The second version hides it in the list: the copy is always `node.next`. The last loop also repairs the original list, which must not change.

**How to choose:** Give the map. It is short, it does not touch the input, and the same code copies any graph (see Clone Graph). Offer the second version only if you are asked for O(1) extra space, and mention its price: the input is changed for a while, so nothing else may read it.

**Edge cases:** an empty list, `random` pointing to the node itself, `random` pointing backwards, all `random` pointers `null`.

---

## 170. Reverse Linked List II (Medium), Pattern: Move Nodes to the Front of the Part

**Problem:** Reverse the nodes from position `left` to position `right` (counting from 1), and return the head. Do it in one pass.
`1→2→3→4→5, left = 2, right = 4 → 1→4→3→2→5`

**Approach 1, values only: collect the values, write them back reversed.**
```js
function reverseBetweenValues(head, left, right) {
  const nodes = [];
  for (let node = head; node; node = node.next) nodes.push(node);
  const values = nodes.slice(left - 1, right).map((x) => x.val).reverse();
  values.forEach((v, k) => { nodes[left - 1 + k].val = v; });
  return head;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: move one node at a time to the front.**
```js
function reverseBetween(head, left, right) {
  const dummy = new ListNode(0, head);
  let before = dummy;
  for (let k = 1; k < left; k++) before = before.next;    // the node just before the part
  const first = before.next;                              // it will end up last in the part
  for (let k = left; k < right; k++) {
    const moved = first.next;
    first.next = moved.next;                              // take the next node out ...
    moved.next = before.next;                             // ... and put it at the front of the part
    before.next = moved;
  }
  return dummy.next;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** after each step, the part between `before` and `first` is reversed, and the list is still in one piece. `first` never changes: it slides to the end of the part while the others are moved in front of it.

**How to choose:** Give the second version. It never cuts the list, so there are no ends to reconnect. Changing the values is a workaround that interviewers usually rule out, because real nodes may be large or used elsewhere.

**Edge cases:** `left = 1` (the head changes), `left = right` (nothing changes), reversing the whole list.

---

## 171. Remove Duplicates from Sorted List II (Medium), Pattern: Look Ahead with a Dummy Head

**Problem:** The list is sorted. Remove **every** node whose value appears more than once, so that only values that were unique remain.
`1→2→3→3→4→4→5 → 1→2→5`

**Approach 1, two passes: count the values, then keep the unique ones.**
```js
function deleteDuplicatesCount(head) {
  const count = new Map();
  for (let node = head; node; node = node.next) count.set(node.val, (count.get(node.val) ?? 0) + 1);
  const dummy = new ListNode();
  let tail = dummy;
  for (let node = head; node; node = node.next) if (count.get(node.val) === 1) tail = tail.next = new ListNode(node.val);
  return dummy.next;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: skip whole groups of equal values.**
```js
function deleteDuplicates(head) {
  const dummy = new ListNode(0, head);
  let kept = dummy;                                   // the last node that is sure to stay
  while (kept.next) {
    const node = kept.next;
    if (node.next && node.next.val === node.val) {
      let after = node.next;
      while (after && after.val === node.val) after = after.next;
      kept.next = after;                              // drop the group. Do not move: the next group may go too
    } else kept = node;
  }
  return dummy.next;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the list is sorted, so equal values are neighbours, and one comparison shows whether a group starts. `kept` only moves onto a node when the next value is different, so everything up to `kept` is final.

**How to choose:** Give the second version. The counting one also works for lists that are not sorted, which is a good thing to say. The line to be careful with is the one that does **not** move `kept` after dropping a group.

**Edge cases:** duplicates at the head, every value repeated (the result is empty), no duplicates, an empty list.

---

## 172. Rotate List (Medium), Pattern: Close the Ring, Cut Elsewhere

**Problem:** Move the last node to the front, `k` times, and return the new head. `k` can be much larger than the list.
`1→2→3→4→5, k = 2 → 4→5→1→2→3`

**Approach 1, step by step: move the last node to the front, k % n times.**
```js
function rotateRightSteps(head, k) {
  let n = 0;
  for (let node = head; node; node = node.next) n++;
  for (let step = n ? k % n : 0; step > 0; step--) {
    let node = head;
    while (node.next.next) node = node.next;            // the last but one
    const last = node.next;
    node.next = null;
    last.next = head;
    head = last;
  }
  return head;
}
```
- **Time: O(n · k).**
- **Space: O(1).**

**Approach 2, optimal: make a ring, then cut it.**
```js
function rotateRight(head, k) {
  if (!head) return null;
  let tail = head, n = 1;
  while (tail.next) { tail = tail.next; n++; }
  tail.next = head;                                     // a ring
  for (let steps = n - (k % n); steps > 0; steps--) tail = tail.next;
  const newHead = tail.next;
  tail.next = null;                                     // cut it open
  return newHead;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** rotating does not change which node follows which, except at the ends. As a ring, the list looks the same after every rotation, and only the place of the cut moves. The new last node is `n − k % n` steps after the old last node.

**How to choose:** Give the ring: one walk for the length, one for the cut. Always reduce `k` first, or a huge `k` makes the code far too slow. For arrays, the same task has its own trick: see Rotate Array.

**Edge cases:** an empty list, one node, `k = 0`, `k` a multiple of the length (the ring is cut where it was closed), `k` larger than the length.

---

## 173. Partition List (Medium), Pattern: Two Lists with Dummy Heads

**Problem:** Move all nodes with a value less than `x` in front of the others. Keep the original order inside both groups.
`1→4→3→2→5→2, x = 3 → 1→2→2→4→3→5`

**Approach 1, with arrays: filter the values twice.**
```js
function partitionArray(head, x) {
  const values = [];
  for (let node = head; node; node = node.next) values.push(node.val);
  const ordered = [...values.filter((v) => v < x), ...values.filter((v) => v >= x)];
  let node = head;
  for (const v of ordered) { node.val = v; node = node.next; }
  return head;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: two lists, then join them.**
```js
function partition(head, x) {
  const small = new ListNode(), rest = new ListNode();
  let smallTail = small, restTail = rest;
  for (let node = head; node; node = node.next) {
    if (node.val < x) smallTail = smallTail.next = node;
    else restTail = restTail.next = node;
  }
  restTail.next = null;               // its old next may point back into the small list
  smallTail.next = rest.next;
  return small.next;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** each node is appended to the end of its group, so the order inside a group does not change. The two dummies make empty groups work without special cases.

**How to choose:** Give the two lists. The important line is `restTail.next = null`: explain it before you are asked. Odd Even Linked List is solved with the same code and a different condition.

**Edge cases:** all nodes smaller than `x`, none smaller, an empty list, the last node being a small one (the cycle case).

---

## 174. Sort List (Medium), Pattern: Merge Sort on a List

**Problem:** Sort a linked list in O(n log n) time.
`4→2→1→3 → 1→2→3→4`

**Approach 1, convert: sort an array of the values.**
```js
function sortListArray(head) {
  const values = [];
  for (let node = head; node; node = node.next) values.push(node.val);
  values.sort((a, b) => a - b);
  let node = head;
  for (const v of values) { node.val = v; node = node.next; }
  return head;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: merge sort by moving links.**
```js
function sortList(head) {
  if (!head || !head.next) return head;
  let slow = head, fast = head.next;                     // one ahead, so that 2 nodes give 1 and 1
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  const second = slow.next;
  slow.next = null;                                      // cut
  return mergeSorted(sortList(head), sortList(second));
}

function mergeSorted(a, b) {
  const dummy = new ListNode();
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a || b;
  return dummy.next;
}
```
- **Time: O(n log n).**
- **Space: O(log n).**

**Why this works:** halving gives `log n` levels, and merging costs O(n) on each level. Merging arrays needs extra memory, but merging lists only changes links, so the only memory used is the call stack.

**How to choose:** Give the merge sort. If the interviewer insists on O(1) space, describe the bottom-up version: merge runs of length 1, then 2, then 4, without recursion. Copying to an array is what you would often do in practice, so mention it.

**Edge cases:** an empty list, one node, two nodes (a wrong middle leads to endless recursion here), equal values.

---

## 175. Reverse Nodes in k-Group (Hard), Pattern: Reverse One Group at a Time

**Problem:** Reverse the nodes in groups of `k`. If fewer than `k` nodes are left at the end, leave them as they are. Change the links, not the values.
`1→2→3→4→5, k = 2 → 2→1→4→3→5`

**Approach 1, clear: recursion, one call per group.**
```js
function reverseKGroupRecursive(head, k) {
  let after = head;
  for (let i = 0; i < k; i++) {
    if (!after) return head;                       // fewer than k nodes: leave them
    after = after.next;
  }
  let done = reverseKGroupRecursive(after, k);     // the rest, already finished
  for (let node = head, i = 0; i < k; i++) {       // put this group's nodes in front of it, one by one
    const next = node.next;
    node.next = done;
    done = node;
    node = next;
  }
  return done;
}
```
- **Time: O(n).**
- **Space: O(n / k).**

**Approach 2, optimal: loop with a dummy head.**
```js
function reverseKGroup(head, k) {
  const dummy = new ListNode(0, head);
  let before = dummy;                              // the last node that is finished
  for (;;) {
    let end = before;
    for (let i = 0; i < k && end; i++) end = end.next;
    if (!end) return dummy.next;                   // fewer than k nodes left
    const after = end.next, first = before.next;
    let prev = after, node = first;
    while (node !== after) {                       // reverse the group onto "after"
      const next = node.next;
      node.next = prev;
      prev = node;
      node = next;
    }
    before.next = end;                             // end is now the first of the group
    before = first;                                // and first is the last
  }
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** starting the reversal with `prev = after` connects the end of the group for free, so only the front is left to connect. Each node is visited twice: once to count and once to reverse.

**How to choose:** The recursion is shorter and shows the structure. The loop uses O(1) space, which the follow-up asks for. Draw `before`, `first`, `end` and `after` before you write either: this question is Hard only because of the bookkeeping.

**Edge cases:** `k = 1` (nothing changes), `k` equal to the length, a length that is not a multiple of `k`, `k` larger than the length.

---

## Summary table (Part 13)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 167 | Add Two Numbers | Add digit by digit with a carry | O(n + m) | O(1) besides the output | "digits in a linked list" |
| 168 | Reorder List | Find the middle, reverse the rest, weave | O(n) | O(1) | "first, last, second, second last" |
| 169 | Copy List with Random Pointer | Put each copy right after its original | O(n) | O(1) besides the output | "deep copy" + "random pointer" |
| 170 | Reverse Linked List II | Move one node at a time to the front | O(n) | O(1) | "reverse from position a to b" |
| 171 | Remove Duplicates from Sorted List II | Skip whole groups of equal values | O(n) | O(1) | "only the unique values stay" |
| 172 | Rotate List | Make a ring, then cut it | O(n) | O(1) | "rotate k places" |
| 173 | Partition List | Two lists, then join them | O(n) | O(1) | "smaller ones first, keep the order" |
| 174 | Sort List | Merge sort by moving links | O(n log n) | O(log n) | "sort" + "linked list" |
| 175 | Reverse Nodes in k-Group | Loop with a dummy head | O(n) | O(1) | "in groups of k" |
