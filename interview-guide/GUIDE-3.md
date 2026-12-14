# Coding Interview Guide, Part 3: 8 More Frequently Asked Questions

Continues from [Part 1](./GUIDE.md) (1-8) and [Part 2](./GUIDE-2.md) (9-19). Next: [Part 4](./GUIDE-4.md) (28-40: bits, DP, backtracking, trie, heap, graphs) and [Part 5](./GUIDE-5.md) (41-50, hard). Code is in [`solutions3.js`](./solutions3.js) and is tested (`node interview-guide/solutions3.js`). **Time and space are always listed separately.**

This part moves into trees, graphs/grids, binary-search variations, DP and design questions. These are the next level up and show up constantly in screening rounds.

---

## 20. Binary Tree Level Order Traversal (Medium), Pattern: BFS with a Queue

**Problem:** Return node values level by level. A tree `3 / (9, 20 / (15, 7))` gives `[[3],[9,20],[15,7]]`.

```js
function levelOrder(root) {
  if (!root) return [];
  const result = [];
  let queue = [root];
  while (queue.length) {
    const next = [], level = [];
    for (const node of queue) {
      level.push(node.val);
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    result.push(level);
    queue = next;
  }
  return result;
}
```
- **Time: O(n).** Every node is processed exactly once.
- **Space: O(w)** extra, where `w` is the widest level (up to about n/2 for a complete tree), plus O(n) for the output you return. Compare DFS, which uses O(h) stack.

**Why this pattern?** "Level by level" and "shortest path in an unweighted graph" both mean **BFS**. A queue guarantees you finish all nodes at distance `d` before any at `d+1`. Processing a whole level per outer iteration (instead of one `shift()` at a time) keeps the level boundaries and avoids `Array.shift()`, which is O(n) on large arrays. Variants include zigzag order, right-side view, and minimum depth.

---

## 21. Validate Binary Search Tree (Medium), Pattern: Recursion with Bounds

**Problem:** Is a binary tree a valid BST? (Left subtree < node < right subtree, for **every** node.)

**Common wrong answer:** only check `node.left.val < node.val < node.right.val`. That misses a tree like `5 → right 6 → left 3`: `3 < 6` locally, but `3` sits in the right subtree of `5`, so it's invalid.

| Approach | Time | Space |
|---|---|---|
| Brute force: for each node, scan its whole subtree | O(n²) worst case | O(h) |
| **Pass down allowed (min, max) range (best)** | **O(n)** | **O(h)** |
| In-order traversal, check strictly increasing | O(n) | O(h) |

```js
function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) &&
         isValidBST(node.right, node.val, max);
}
```
- **Time: O(n).** Each node is visited once and stops early at the first violation.
- **Space: O(h)** for the call stack: O(log n) if balanced, O(n) if skewed.

**Why this pattern?** A BST rule is about the **whole subtree**, not just the direct children. Every node inherits a valid range from all its ancestors. Going left tightens the upper bound, and going right tightens the lower bound. Use `<=` / `>=` in the failure test so duplicates are rejected (state your assumption about duplicates in the interview).

---

## 22. Search in Rotated Sorted Array (Medium), Pattern: Modified Binary Search

**Problem:** A sorted array was rotated at an unknown pivot (`[4,5,6,7,0,1,2]`). Find `target`'s index in **O(log n)**.

| Approach | Time | Space |
|---|---|---|
| Linear scan | O(n) | O(1) |
| **Modified binary search (best)** | **O(log n)** | **O(1)** |

```js
function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {                       // left half is sorted
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {                                           // right half is sorted
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
```
- **Time: O(log n).** The range still halves every iteration.
- **Space: O(1).** Three integers.

**Why this pattern?** After splitting at `mid`, **at least one half is always sorted**. Find which one, check whether `target` lies inside that sorted half, and keep that half or discard it. You haven't lost the halving property, so you keep O(log n). Note the `<=` in `nums[lo] <= nums[mid]`: it handles a one-element left half (try `[3,1]`, target `1`). If the array has duplicates, the worst case degrades to O(n). Mention this as a follow-up.

---

## 23. Number of Islands (Medium), Pattern: Grid DFS / Flood Fill

**Problem:** In a grid of `'1'` (land) and `'0'` (water), count connected groups of land (4-directional).

```js
function numIslands(grid) {
  if (!grid.length) return 0;
  const rows = grid.length, cols = grid[0].length;
  const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));
  let count = 0;
  const sink = (r0, c0) => {                   // iterative DFS
    const stack = [[r0, c0]];
    seen[r0][c0] = true;
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
            grid[nr][nc] === '1' && !seen[nr][nc]) {
          seen[nr][nc] = true;
          stack.push([nr, nc]);
        }
      }
    }
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (grid[r][c] === '1' && !seen[r][c]) { count++; sink(r, c); }
  return count;
}
```
With `m` rows and `n` columns:
- **Time: O(m · n).** Each cell is marked once and examined a constant number of times (4 neighbours).
- **Space: O(m · n)** for the `seen` grid, and the stack can also reach O(m · n) in the worst case (a grid that is all land). You can drop `seen` by overwriting visited cells with `'0'`, but only if the interviewer allows mutating the input.

**Why this pattern?** The grid is an implicit graph: cells are nodes and adjacent land cells are edges. Scan every cell, and when you find unvisited land, count one island and **flood-fill** the whole island so it isn't counted again. The iterative stack avoids a recursion-depth crash on large grids (a recursive version is shorter and fine for typical limits, so say which you chose and why). The same shape solves max area of island, surrounded regions, and rotting oranges (BFS).

---

## 24. Top K Frequent Elements (Medium), Pattern: Frequency Map + Bucket Sort

**Problem:** Return the `k` most frequent values. `[1,1,1,2,2,3], k=2 → [1,2]`

| Approach | Time | Space |
|---|---|---|
| Count, then sort all entries by frequency | O(n log n) | O(n) |
| Count, then min-heap of size `k` | O(n log k) | O(n) |
| **Count, then bucket by frequency (best)** | **O(n)** | **O(n)** |

```js
function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, f] of freq) buckets[f].push(n);      // buckets[f] = values appearing f times
  const out = [];
  for (let f = buckets.length - 1; f > 0 && out.length < k; f--)
    for (const n of buckets[f]) { if (out.length < k) out.push(n); }
  return out;
}
```
- **Time: O(n).** Counting is O(n), filling buckets is O(distinct values), and walking the buckets is O(n).
- **Space: O(n).** The frequency map plus `n + 1` buckets.

**Why this pattern?** A frequency can never exceed `n`, so it is a small bounded integer. That makes it a perfect array index, which lets you "sort" by frequency without comparisons (bucket sort). In an interview, mention the heap solution too: its O(n log k) is better than sorting when `k` is much smaller than `n`, and it's what you'd use for streaming data where you can't build `n + 1` buckets.

---

## 25. Coin Change (Medium), Pattern: Bottom-Up Dynamic Programming

**Problem:** Given coin denominations and an `amount`, return the **fewest coins** that make it, or `-1`. `coins=[1,2,5], amount=11 → 3` (5+5+1)

**Greedy fails:** with coins `[1,3,4]` and amount `6`, greedy picks `4+1+1` = 3 coins, but `3+3` = 2 coins is optimal. That is why this needs DP.

| Approach | Time | Space |
|---|---|---|
| Plain recursion (try every coin at every step) | O(coins^amount) | O(amount) |
| Recursion + memoization | O(amount × coins) | O(amount) |
| **Bottom-up DP table (best)** | **O(amount × coins)** | **O(amount)** |

```js
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);   // dp[a] = fewest coins for amount a
  dp[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const coin of coins)
      if (coin <= a) dp[a] = Math.min(dp[a], dp[a - coin] + 1);
  return dp[amount] === Infinity ? -1 : dp[amount];
}
```
- **Time: O(amount × number of coins).** For each amount from 1 to `amount`, you try every coin once.
- **Space: O(amount).** The `dp` array.

**Why this pattern?** The best way to make `a` is "the best way to make `a − coin`, plus one coin", minimised over all coins. Those sub-answers repeat constantly in plain recursion, so you store them (overlapping subproblems and optimal substructure: the two signs of DP). Building from `0` upwards guarantees every `dp[a - coin]` is ready when you need it. Use `Infinity` (not `0`) as the starting value, so unreachable amounts are detectable.

---

## 26. LRU Cache (Medium), Pattern: Hash Map + Ordering (Design)

**Problem:** Build a cache with a fixed `capacity`. `get(key)` returns the value or `-1`. `put(key, val)` inserts or updates. When full, evict the **least recently used** key. Both operations must be **O(1)**.

```js
class LRUCache {
  constructor(capacity) { this.capacity = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);                 // move to "most recent" end
    this.map.set(key, val);
    return val;
  }
  put(key, val) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size === this.capacity)
      this.map.delete(this.map.keys().next().value);   // evict the oldest
    this.map.set(key, val);
  }
}
```
- **Time: O(1)** for `get` and `put` (average).
- **Space: O(capacity).** The map never holds more than `capacity` entries.

**Why this pattern?** A hash map gives O(1) lookup but has no notion of "recency", and a list gives order but O(n) lookup. You need both. A JavaScript `Map` remembers **insertion order**, so deleting and re-inserting a key moves it to the end. The first key is always the least recently used. In languages without an ordered map, the classic answer is a **hash map + doubly linked list**: the map points to list nodes, and moving a node to the head or removing from the tail is O(1) pointer work. Interviewers often ask you to describe that version even if you code the `Map` one, so be ready to explain it.

---

## 27. Move Zeroes (Easy), Pattern: Read/Write Pointers (In-Place)

**Problem:** Move all `0`s to the end **in place**, keeping the order of the non-zero elements. `[0,1,0,3,12] → [1,3,12,0,0]`

| Approach | Time | Space |
|---|---|---|
| Build a new array (non-zeros, then zeros) | O(n) | O(n) |
| **Read/write pointers (best)** | **O(n)** | **O(1)** |

```js
function moveZeroes(nums) {
  let write = 0;                                       // next slot for a non-zero
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}
```
- **Time: O(n).** One pass.
- **Space: O(1).** Two indices, with everything done inside the input array.

**Why this pattern?** `write` always marks the boundary between "finished non-zeros" and "everything else", while `read` scans ahead. Swapping keeps the zeros flowing to the back without an extra array. The same read/write idea solves *remove duplicates from sorted array*, *remove element*, and in-place filtering problems generally. When an interviewer says "in place" or "O(1) extra space", think two pointers going the same direction.

---

## Summary table (Part 3)

| # | Question | Pattern | Time | Space |
|---|---|---|---|---|
| 20 | Level Order Traversal | BFS queue | O(n) | O(w) extra |
| 21 | Validate BST | Recursion with bounds | O(n) | O(h) |
| 22 | Search Rotated Array | Modified binary search | O(log n) | O(1) |
| 23 | Number of Islands | Grid DFS / flood fill | O(m·n) | O(m·n) |
| 24 | Top K Frequent | Frequency map + buckets | O(n) | O(n) |
| 25 | Coin Change | Bottom-up DP | O(amount × coins) | O(amount) |
| 26 | LRU Cache | Hash map + order | O(1) per op | O(capacity) |
| 27 | Move Zeroes | Read/write pointers | O(n) | O(1) |

## Full pattern cheat sheet (all 27 questions)

| If you see… | Try… | Questions |
|---|---|---|
| "Seen before?", counting, grouping, O(1) lookup | **Hash set / map** | 1, 9, 10, 11, 24, 26 |
| Sorted input, or work from both ends | **Two pointers** | 2, 18, 19 |
| "In place", filter, remove | **Read/write pointers** | 27 |
| Substring/subarray with a constraint | **Sliding window** | 7 |
| Linked list: cycle, middle | **Fast/slow pointers** | 13 |
| Linked list: reverse, merge | **Pointer re-wiring + dummy head** | 12, 14 |
| Nesting, "most recent unmatched" | **Stack** | 3 |
| Tree: depth, validity, "for every node" | **Recursive DFS** | 16, 21 |
| Level by level, shortest path (unweighted) | **BFS + queue** | 20 |
| Grid or graph: connected groups | **DFS / BFS flood fill** | 23 |
| Sorted, or "minimum value that works" | **Binary search** (incl. rotated) | 4, 22 |
| Answer builds on smaller answers, greedy fails | **Dynamic programming** | 6, 15, 25 |
| "Everything except me", range queries | **Prefix/suffix** | 17 |
| Overlaps or scheduling | **Sort first, then sweep** | 8 |
| Top/most/least frequent | **Count, then buckets or heap** | 24 |

## What to practise next

Once these feel comfortable, continue with [Part 4](./GUIDE-4.md). It covers the patterns not yet seen: bit manipulation, more DP (House Robber, Longest Increasing Subsequence, Word Break, Longest Common Subsequence), backtracking, tries, heaps (Kth Largest Element), multi-source BFS (Rotting Oranges), topological sort (Course Schedule) and Dijkstra. Then [Part 5](./GUIDE-5.md) has 10 hard problems, starting with Trapping Rain Water.

One more worth doing on your own with the tools from this part: **Lowest Common Ancestor of a BST.** Starting from the root, if both values are smaller go left, if both are larger go right, otherwise the current node is the answer. That's O(h) time and O(1) space iteratively.
