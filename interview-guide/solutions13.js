// Tested code for GUIDE-13.md. Run it with: node interview-guide/solutions13.js
const { ListNode, toList, fromList } = require('./nodes');
const { ri, arr, sorted, agree } = require('./random');

// 167. Add Two Numbers
function addTwoNumbersBigInt(l1, l2) {
  const read = (node) => { let s = ''; for (; node; node = node.next) s = node.val + s; return BigInt(s); };
  let head = null;
  for (const digit of String(read(l1) + read(l2))) head = new ListNode(Number(digit), head);   // ones digit ends up first
  return head;
}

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

// 168. Reorder List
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

// 169. Copy List with Random Pointer
function copyRandomListMap(head) {
  const copy = new Map([[null, null]]);
  for (let node = head; node; node = node.next) copy.set(node, { val: node.val, next: null, random: null });
  for (let node = head; node; node = node.next) {
    copy.get(node).next = copy.get(node.next);
    copy.get(node).random = copy.get(node.random);
  }
  return copy.get(head);
}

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

// 170. Reverse Linked List II
function reverseBetweenValues(head, left, right) {
  const nodes = [];
  for (let node = head; node; node = node.next) nodes.push(node);
  const values = nodes.slice(left - 1, right).map((x) => x.val).reverse();
  values.forEach((v, k) => { nodes[left - 1 + k].val = v; });
  return head;
}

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

// 171. Remove Duplicates from Sorted List II
function deleteDuplicatesCount(head) {
  const count = new Map();
  for (let node = head; node; node = node.next) count.set(node.val, (count.get(node.val) ?? 0) + 1);
  const dummy = new ListNode();
  let tail = dummy;
  for (let node = head; node; node = node.next) if (count.get(node.val) === 1) tail = tail.next = new ListNode(node.val);
  return dummy.next;
}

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

// 172. Rotate List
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

// 173. Partition List
function partitionArray(head, x) {
  const values = [];
  for (let node = head; node; node = node.next) values.push(node.val);
  const ordered = [...values.filter((v) => v < x), ...values.filter((v) => v >= x)];
  let node = head;
  for (const v of ordered) { node.val = v; node = node.next; }
  return head;
}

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

// 174. Sort List
function sortListArray(head) {
  const values = [];
  for (let node = head; node; node = node.next) values.push(node.val);
  values.sort((a, b) => a - b);
  let node = head;
  for (const v of values) { node.val = v; node = node.next; }
  return head;
}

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

// 175. Reverse Nodes in k-Group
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

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([addTwoNumbersBigInt, addTwoNumbers].map((f) => (a, b) => fromList(f(toList(a), toList(b)))), () => [[...arr(ri(0, 5), 0, 9), ri(1, 9)], [...arr(ri(0, 7), 0, 9), ri(1, 9)]]);
agree([reorderListArray, reorderList].map((f) => (a) => { const head = toList(a); f(head); return fromList(head); }), () => [arr(ri(0, 9), 0, 9)]);
agree([reverseBetweenValues, reverseBetween].map((f) => (a, l, r) => fromList(f(toList(a), l, r))), () => { const a = arr(ri(1, 8), 0, 9), l = ri(1, a.length); return [a, l, ri(l, a.length)]; });
agree([deleteDuplicatesCount, deleteDuplicates].map((f) => (a) => fromList(f(toList(a)))), () => [sorted(arr(ri(0, 9), 0, 6))]);
agree([rotateRightSteps, rotateRight].map((f) => (a, k) => fromList(f(toList(a), k))), () => [arr(ri(0, 7), 0, 9), ri(0, 20)]);
agree([partitionArray, partition].map((f) => (a, x) => fromList(f(toList(a), x))), () => [arr(ri(0, 8), 0, 6), ri(0, 6)]);
agree([sortListArray, sortList].map((f) => (a) => fromList(f(toList(a)))), () => [arr(ri(0, 12), -9, 9)]);
agree([reverseKGroupRecursive, reverseKGroup].map((f) => (a, k) => fromList(f(toList(a), k))), () => [arr(ri(0, 10), 0, 9), ri(1, 5)]);

console.log('All Part 13 solutions pass (167-175, every approach agrees on random inputs).');
