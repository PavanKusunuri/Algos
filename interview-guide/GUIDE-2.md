# Coding Interview Guide, Part 2: 11 More Most-Asked Questions

Continues from [Part 1](./GUIDE.md) (questions 1-8). Next: [Part 3](./GUIDE-3.md) (questions 20-27: BFS, grids, DP, LRU Cache). Code is in [`solutions2.js`](./solutions2.js) and is tested (`node interview-guide/solutions2.js`). Time and space are always listed **separately**.

**Quick reminder:** *Time* = how the number of steps grows with input size `n`. *Space* = how the **extra** memory grows with `n` (the input itself isn't counted).

---

## 9. Contains Duplicate (Easy), Pattern: Hash Set

**Problem:** Return `true` if any value appears at least twice. `[1,2,3,1] → true`

| Approach | Time | Space |
|---|---|---|
| Brute force: compare every pair | O(n²) | O(1) |
| Sort, then check neighbours | O(n log n) | O(1) to O(n) depending on the sort |
| **Hash set (best)** | **O(n)** | **O(n)** |

```js
function containsDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}
```
- **Time: O(n).** One pass. Set lookup and insert are O(1) on average, and it exits at the first duplicate.
- **Space: O(n).** In the worst case (no duplicates) every element is stored.

**Why this pattern?** "Have I seen this before?" is the textbook hash set question. If the interviewer limits memory, mention the sort approach as the space-saving trade-off.

---

## 10. Valid Anagram (Easy), Pattern: Frequency Count

**Problem:** Are `t` and `s` made of the same letters in the same quantities? `"anagram","nagaram" → true`

| Approach | Time | Space |
|---|---|---|
| Sort both strings and compare | O(n log n) | O(n) |
| **Count letters (best)** | **O(n)** | **O(1)** for a fixed alphabet |

```js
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
```
- **Time: O(n).** One pass, plus a fixed 26-element check.
- **Space: O(1).** The array is always 26 slots, regardless of `n`. For Unicode input use a `Map`, which is O(k) where `k` is the number of distinct characters.

**Why this pattern?** Anagram means "same multiset of characters", so you only need counts, not order. Sorting does extra work to establish an order you never use. The length check up front gives a free early exit.

*(Compare with `exercises/anagrams` and `exercises/maxchar` in your repo, which use the same counting idea.)*

---

## 11. Group Anagrams (Medium), Pattern: Hash Map with a Canonical Key

**Problem:** Group words that are anagrams of each other. `["eat","tea","tan","ate","nat","bat"] → [["eat","tea","ate"],["tan","nat"],["bat"]]`

Let `n` = number of strings and `k` = length of the longest string.

| Approach | Time | Space |
|---|---|---|
| Compare every pair | O(n² · k) | O(n·k) |
| Key = sorted word | O(n · k log k) | O(n·k) |
| **Key = letter-count signature (best)** | **O(n · k)** | **O(n·k)** |

```js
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
```
- **Time: O(n · k).** Each of the `n` words is scanned once (`k` characters), and building a 26-slot key is constant work.
- **Space: O(n · k).** The map stores every word once, plus the keys. This is output-sized, so it can't be avoided.

**Why this pattern?** Anagrams share a *canonical form*. Give every word a key that is identical for anagrams, and a hash map groups them in one pass. This "compute a canonical key, then bucket" idea works for any grouping problem. Using counts instead of sorting trims the `log k` factor.

---

## 12. Reverse Linked List (Easy), Pattern: Pointer Re-wiring

**Problem:** Reverse a singly linked list. `1→2→3→4→5` becomes `5→4→3→2→1`.

```js
function reverseList(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next; // 1. save the rest of the list
    cur.next = prev;       // 2. flip this link
    prev = cur;            // 3. advance prev
    cur = next;            // 4. advance cur
  }
  return prev;
}
```

| Approach | Time | Space |
|---|---|---|
| **Iterative (best)** | **O(n)** | **O(1)** |
| Recursive | O(n) | O(n), from the call stack |
| Copy values to an array and rebuild | O(n) | O(n) |

- **Time: O(n).** Each node is visited exactly once.
- **Space: O(1).** Three pointers (`prev`, `cur`, `next`). Nodes are re-linked in place and none are created.

**Why this pattern?** The list only points forward, so you must flip each link *while* remembering what came next. Saving `next` before overwriting `cur.next` is the key step. Forgetting it loses the rest of the list. Know both versions: the recursive one is common as a follow-up, and you should say its space is O(n) because of stack depth.

---

## 13. Linked List Cycle (Easy), Pattern: Fast and Slow Pointers (Floyd)

**Problem:** Does the linked list contain a cycle?

| Approach | Time | Space |
|---|---|---|
| Store visited nodes in a `Set` | O(n) | O(n) |
| **Fast/slow pointers (best)** | **O(n)** | **O(1)** |

```js
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}
```
- **Time: O(n).** With no cycle, `fast` reaches the end in about n/2 steps. With a cycle, `fast` gains one node on `slow` per step, so they meet within one lap of the cycle.
- **Space: O(1).** Two pointers.

**Why this pattern?** Picture two runners on a circular track: the faster one eventually laps the slower one. On a straight path, the faster one just reaches the end. The visited-set approach works but spends O(n) memory to remember what the two pointers get for free. The same technique finds the **middle of a list** (when `fast` hits the end, `slow` is in the middle). See `exercises/midpoint` and `exercises/circular`.

---

## 14. Merge Two Sorted Lists (Easy), Pattern: Dummy Head + Two Pointers

**Problem:** Merge two sorted linked lists into one sorted list. `[1,2,4] + [1,3,4] → [1,1,2,3,4,4]`

```js
function mergeTwoLists(a, b) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a || b; // attach whichever list still has nodes
  return dummy.next;
}
```
- **Time: O(n + m).** Every node of both lists (`n` and `m` nodes) is looked at once.
- **Space: O(1).** Existing nodes are re-linked, and only one dummy node is allocated. (A recursive version is O(n + m) space because of the call stack.)

**Why this pattern?** Both inputs are already sorted, so the smallest remaining value is always at one of the two heads. You never need to sort again, and that is what makes it O(n + m) instead of O((n + m) log(n + m)). The **dummy head** removes the special case of "what is the first node of the result?". It is a useful trick for any list-building problem. The same merge step powers merge sort.

---

## 15. Climbing Stairs (Easy), Pattern: Dynamic Programming (Fibonacci)

**Problem:** You can climb 1 or 2 steps at a time. How many distinct ways to reach step `n`? `n=5 → 8`

Key insight: `ways(n) = ways(n-1) + ways(n-2)`. The last move was either a 1-step or a 2-step.

| Approach | Time | Space |
|---|---|---|
| Plain recursion | O(2ⁿ) | O(n), call stack |
| Recursion + memoization | O(n) | O(n) |
| **Two variables (best)** | **O(n)** | **O(1)** |

```js
function climbStairs(n) {
  let prev = 1, cur = 1; // ways(0), ways(1)
  for (let i = 2; i <= n; i++) [prev, cur] = [cur, prev + cur];
  return cur;
}
```
- **Time: O(n).** One loop.
- **Space: O(1).** Only the last two values are needed.

**Why this pattern?** Plain recursion recomputes the same sub-answers over and over (`ways(3)` is computed many times). That is *overlapping subproblems*, the signal for DP. The progression **recursion → memoization → bottom-up → space-optimised** is exactly what interviewers want you to walk through. If an answer depends only on the last 1-2 results, you don't need a full table.

---

## 16. Maximum Depth of Binary Tree (Easy), Pattern: Recursive DFS

**Problem:** Return the number of nodes along the longest root-to-leaf path.

```js
function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```
- **Time: O(n).** Every node is visited once, where `n` is the number of nodes.
- **Space: O(h)**, where `h` is the tree height, from the call stack. That is **O(log n)** for a balanced tree and **O(n)** for a completely skewed tree (a linked list in disguise). Always say `O(h)` first and then give the two cases.

**Why this pattern?** Trees are recursive by definition, so the depth of a tree is `1 + max(depth of left, depth of right)`. Handle the base case (empty tree is 0) and trust the recursion for the rest. The iterative alternative is BFS with a queue (level by level): same O(n) time, and space is O(w) where `w` is the maximum width. Almost all easy tree questions (same tree, invert tree, symmetric tree, balanced tree) use this same "solve for children, combine" shape. See `exercises/tree` and `exercises/levelwidth`.

---

## 17. Product of Array Except Self (Medium), Pattern: Prefix and Suffix Products

**Problem:** Return `out` where `out[i]` is the product of all elements except `nums[i]`, **without division**. `[1,2,3,4] → [24,12,8,6]`

| Approach | Time | Space |
|---|---|---|
| Brute force: multiply everything else for each `i` | O(n²) | O(1) extra |
| Total product ÷ `nums[i]` | O(n) | O(1), **but breaks on zeros** and is usually disallowed |
| **Prefix × suffix (best)** | **O(n)** | **O(1) extra** (the output array isn't counted) |

```js
function productExceptSelf(nums) {
  const n = nums.length;
  const out = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) { out[i] = left; left *= nums[i]; }  // product of everything to the left
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; } // times everything to the right
  return out;
}
```
- **Time: O(n).** Two sequential passes (`n + n` is still O(n)).
- **Space: O(1) extra.** The output array is required by the problem, so it isn't counted. Mention that if you store separate `left[]` and `right[]` arrays it becomes O(n), and that building the result in place removes them.

**Why this pattern?** "Everything except me" equals "everything to my left" × "everything to my right". Each side is a running product, so one forward pass and one backward pass cover every index. This prefix/suffix idea also shows up in range-sum and "trapping rain water" problems.

---

## 18. 3Sum (Medium), Pattern: Sort + Two Pointers

**Problem:** Find all unique triplets that sum to zero. `[-1,0,1,2,-1,-4] → [[-1,-1,2],[-1,0,1]]`

| Approach | Time | Space |
|---|---|---|
| Brute force: three nested loops | O(n³) | O(1) extra |
| Fix one number, hash-set the other two | O(n²) | O(n) |
| **Sort + two pointers (best)** | **O(n²)** | **O(1) extra** (sort-dependent) |

```js
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y);
  const res = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;                          // smallest number > 0, so no triplet can sum to 0
    if (i > 0 && a[i] === a[i - 1]) continue;     // skip duplicate first numbers
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        res.push([a[i], a[l], a[r]]);
        l++; r--;
        while (l < r && a[l] === a[l - 1]) l++;   // skip duplicates
        while (l < r && a[r] === a[r + 1]) r--;
      }
    }
  }
  return res;
}
```
- **Time: O(n²).** Sorting is O(n log n). Then the outer loop runs `n` times and each inner two-pointer sweep is O(n), so O(n²) overall, which dominates the sort.
- **Space: O(1) extra**, ignoring the output list. The sorted copy costs O(n) here. Sorting in place would avoid it, and the sort itself may use O(log n) stack space depending on the engine.

**Why this pattern?** Sorting makes the two-pointer move *decidable*: if the sum is too small, only moving `l` right can raise it. If too big, only moving `r` left can lower it. Sorting also puts duplicates next to each other, so skipping them is easy. This turns "3Sum" into "n × (2Sum on a sorted array)". The two common mistakes are returning duplicate triplets and forgetting to skip repeated values *after* finding a match.

---

## 19. Container With Most Water (Medium), Pattern: Two Pointers, Shrink from the Weaker Side

**Problem:** `height[i]` is a vertical line at position `i`. Pick two lines that, with the x-axis, hold the most water. `[1,8,6,2,5,4,8,3,7] → 49`

Area = `min(height[l], height[r]) × (r − l)`.

| Approach | Time | Space |
|---|---|---|
| Brute force: try every pair | O(n²) | O(1) |
| **Two pointers (best)** | **O(n)** | **O(1)** |

```js
function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++; else r--;
  }
  return best;
}
```
- **Time: O(n).** The pointers move toward each other, so there are at most `n − 1` steps.
- **Space: O(1).** Only `l`, `r`, `best`.

**Why this pattern?** Start with the widest container. The area is limited by the **shorter** line. If you moved the *taller* line inward, the width shrinks and the height can't improve (still capped by the shorter one), so the area can't get better. So the only move that might help is to discard the shorter line. That argument lets you skip every pair that could never win, which is how O(n²) becomes O(n).

---

## Summary table (Part 2)

| # | Question | Pattern | Time (best) | Space (best) | Brute force time |
|---|---|---|---|---|---|
| 9 | Contains Duplicate | Hash set | O(n) | O(n) | O(n²) |
| 10 | Valid Anagram | Frequency count | O(n) | O(1) | O(n log n) via sort |
| 11 | Group Anagrams | Canonical key + map | O(n·k) | O(n·k) | O(n²·k) |
| 12 | Reverse Linked List | Pointer re-wiring | O(n) | O(1) | n/a |
| 13 | Linked List Cycle | Fast/slow pointers | O(n) | O(1) | O(n), but O(n) space |
| 14 | Merge Two Sorted Lists | Dummy head + two pointers | O(n+m) | O(1) | n/a |
| 15 | Climbing Stairs | DP (Fibonacci) | O(n) | O(1) | O(2ⁿ) |
| 16 | Max Depth of Binary Tree | Recursive DFS | O(n) | O(h) | n/a |
| 17 | Product Except Self | Prefix/suffix | O(n) | O(1) extra | O(n²) |
| 18 | 3Sum | Sort + two pointers | O(n²) | O(1) extra | O(n³) |
| 19 | Container With Most Water | Two pointers | O(n) | O(1) | O(n²) |

## Extended pattern cheat sheet

| If you see… | Try… | Questions |
|---|---|---|
| "Seen before?", counting, grouping | **Hash set / map** | 1, 9, 10, 11 |
| Sorted input, or work from both ends | **Two pointers** | 2, 18, 19 |
| Substring/subarray with a constraint | **Sliding window** | 7 |
| Linked list: cycle, middle | **Fast/slow pointers** | 13 |
| Linked list: reorder, reverse, merge | **Pointer re-wiring + dummy head** | 12, 14 |
| Nesting, "most recent unmatched" | **Stack** | 3 |
| Tree questions | **Recursion (DFS) or queue (BFS)** | 16 |
| Answer builds on smaller answers | **DP / running summary** | 6, 15 |
| "Everything except me", range queries | **Prefix/suffix** | 17 |
| Overlaps or scheduling | **Sort first, then sweep** | 8 |
| Sorted, "minimum value that works" | **Binary search** | 4 |

## Interview habit that gets offers

Say it in this order, every time:
1. **Brute force** and its cost: "O(n²) time, O(1) space."
2. **What is wasted:** "It re-searches data it has already seen."
3. **The pattern** that removes the waste.
4. **Final complexity**, time and space separately.
5. **Edge cases:** empty input, one element, duplicates, negatives, zeros, `null` list or tree.
