// Runnable solutions for GUIDE-2.md.  Run:  node interview-guide/solutions2.js
const assert = require('assert');

// 9. Contains Duplicate -----------------------------------------------------
function containsDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}

// 10. Valid Anagram (lowercase a-z) -----------------------------------------
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Array(26).fill(0);
  const a = 'a'.charCodeAt(0);
  for (let i = 0; i < s.length; i++) {
    counts[s.charCodeAt(i) - a]++;
    counts[t.charCodeAt(i) - a]--;
  }
  return counts.every(c => c === 0);
}

// 11. Group Anagrams (lowercase a-z) ----------------------------------------
function groupAnagrams(strs) {
  const groups = new Map();
  const a = 'a'.charCodeAt(0);
  for (const s of strs) {
    const counts = new Array(26).fill(0);
    for (const ch of s) counts[ch.charCodeAt(0) - a]++;
    const key = counts.join('#');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return [...groups.values()];
}

// Linked list helpers -------------------------------------------------------
class ListNode {
  constructor(val, next = null) { this.val = val; this.next = next; }
}
const fromArray = arr => arr.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = head => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };

// 12. Reverse Linked List ---------------------------------------------------
function reverseList(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}

// 13. Linked List Cycle (Floyd) ---------------------------------------------
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}

// 14. Merge Two Sorted Lists ------------------------------------------------
function mergeTwoLists(a, b) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a || b;
  return dummy.next;
}

// 15. Climbing Stairs -------------------------------------------------------
function climbStairs(n) {
  let prev = 1, cur = 1; // ways(0), ways(1)
  for (let i = 2; i <= n; i++) [prev, cur] = [cur, prev + cur];
  return cur;
}

// 16. Maximum Depth of Binary Tree ------------------------------------------
class TreeNode {
  constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}

// 17. Product of Array Except Self -------------------------------------------
function productExceptSelf(nums) {
  const n = nums.length;
  const out = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) { out[i] = left; left *= nums[i]; }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }
  return out;
}

// 18. 3Sum --------------------------------------------------------------------
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y);
  const res = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;
    if (i > 0 && a[i] === a[i - 1]) continue;
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        res.push([a[i], a[l], a[r]]);
        l++; r--;
        while (l < r && a[l] === a[l - 1]) l++;
        while (l < r && a[r] === a[r + 1]) r--;
      }
    }
  }
  return res;
}

// 19. Container With Most Water -----------------------------------------------
function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++; else r--;
  }
  return best;
}

// Tests -----------------------------------------------------------------------
assert.strictEqual(containsDuplicate([1, 2, 3, 1]), true);
assert.strictEqual(containsDuplicate([1, 2, 3, 4]), false);
assert.strictEqual(containsDuplicate([]), false);

assert.strictEqual(isAnagram('anagram', 'nagaram'), true);
assert.strictEqual(isAnagram('rat', 'car'), false);
assert.strictEqual(isAnagram('a', 'ab'), false);

const grouped = groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']).map(g => g.sort()).sort();
assert.deepStrictEqual(grouped, [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]);
assert.deepStrictEqual(groupAnagrams(['']), [['']]);

assert.deepStrictEqual(toArray(reverseList(fromArray([1, 2, 3, 4, 5]))), [5, 4, 3, 2, 1]);
assert.strictEqual(reverseList(null), null);
assert.deepStrictEqual(toArray(reverseList(fromArray([1]))), [1]);

const cyc = fromArray([3, 2, 0, -4]);
let tail = cyc; while (tail.next) tail = tail.next;
tail.next = cyc.next; // cycle back to node "2"
assert.strictEqual(hasCycle(cyc), true);
assert.strictEqual(hasCycle(fromArray([1, 2, 3])), false);
assert.strictEqual(hasCycle(null), false);

assert.deepStrictEqual(toArray(mergeTwoLists(fromArray([1, 2, 4]), fromArray([1, 3, 4]))), [1, 1, 2, 3, 4, 4]);
assert.deepStrictEqual(toArray(mergeTwoLists(null, fromArray([0]))), [0]);
assert.strictEqual(mergeTwoLists(null, null), null);

assert.strictEqual(climbStairs(1), 1);
assert.strictEqual(climbStairs(2), 2);
assert.strictEqual(climbStairs(5), 8);
assert.strictEqual(climbStairs(10), 89);

assert.strictEqual(maxDepth(new TreeNode(3, new TreeNode(9), new TreeNode(20, new TreeNode(15), new TreeNode(7)))), 3);
assert.strictEqual(maxDepth(null), 0);

assert.deepStrictEqual(productExceptSelf([1, 2, 3, 4]), [24, 12, 8, 6]);
assert.deepStrictEqual(productExceptSelf([-1, 1, 0, -3, 3]).map(x => x + 0), [0, 0, 9, 0, 0]);

assert.deepStrictEqual(threeSum([-1, 0, 1, 2, -1, -4]), [[-1, -1, 2], [-1, 0, 1]]);
assert.deepStrictEqual(threeSum([0, 0, 0, 0]), [[0, 0, 0]]);
assert.deepStrictEqual(threeSum([1, 2, 3]), []);

assert.strictEqual(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49);
assert.strictEqual(maxArea([1, 1]), 1);

console.log('All part-2 solutions pass.');
module.exports = { containsDuplicate, isAnagram, groupAnagrams, reverseList, hasCycle, mergeTwoLists, climbStairs, maxDepth, productExceptSelf, threeSum, maxArea };
