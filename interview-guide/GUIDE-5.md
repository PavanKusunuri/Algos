# Coding Interview Guide, Part 5: 10 Hard Questions

Continues from [Part 4](./GUIDE-4.md) (28-40). Code is in [`solutions5.js`](./solutions5.js) and is tested (`node interview-guide/solutions5.js`). The heap used in 45 is in [`heap.js`](./heap.js). **Time and space are always listed separately.**

Every problem here is rated **Hard** on LeetCode. None of them needs a new idea. Each one combines patterns from Parts 1-4 with one key insight. For each problem the guide names the insight explicitly, because that's the part you need to find under interview pressure. Don't start here: these assume the earlier patterns are already comfortable.

| Hard problem | Built on | From |
|---|---|---|
| 41 Trapping Rain Water | Two pointers, prefix/suffix max | 17, 19 |
| 42 Minimum Window Substring | Sliding window + frequency count | 7, 10 |
| 43 Sliding Window Maximum | Sliding window + monotonic deque | 7, 3 |
| 44 Largest Rectangle in Histogram | Monotonic stack | 3 |
| 45 Merge k Sorted Lists | Merging + heap | 14, 37 |
| 46 Median of Two Sorted Arrays | Binary search on an answer | 4, 22 |
| 47 N-Queens | Backtracking | 34, 35 |
| 48 Word Ladder | BFS on an implicit graph | 20, 38 |
| 49 Binary Tree Maximum Path Sum | Tree DFS returning a value | 16, 21 |
| 50 Serialize/Deserialize Binary Tree | Pre-order DFS | 16 |

---

## 41. Trapping Rain Water (Hard), Pattern: Two Pointers

**Problem:** `height[i]` is a bar of width 1. How much rain water is trapped? `[0,1,0,2,1,0,1,3,2,1,2,1] → 6`

**Key insight:** water above bar `i` = `min(tallest bar on its left, tallest bar on its right) − height[i]` (never negative, since the maximums include bar `i` itself).

| Approach | Time | Space |
|---|---|---|
| For each bar, scan left and right for the maximums | O(n²) | O(1) |
| Precompute `leftMax[]` and `rightMax[]` arrays | O(n) | O(n) |
| **Two pointers (best)** | **O(n)** | **O(1)** |

**Approach 1, brute force: look left and right from every bar.**
```js
function trapBrute(height) {
  let water = 0;
  for (let i = 0; i < height.length; i++) {
    const left = Math.max(...height.slice(0, i + 1)), right = Math.max(...height.slice(i));
    water += Math.min(left, right) - height[i];
  }
  return water;
}
```
- **Time: O(n²).**
- **Space: O(n)** for the slices, O(1) if you scan with plain loops.

**Approach 2, better: compute both maximums ahead of time.**
```js
function trapArrays(height) {
  const n = height.length, leftMax = [...height], rightMax = [...height];
  for (let i = 1; i < n; i++) leftMax[i] = Math.max(leftMax[i - 1], height[i]);
  for (let i = n - 2; i >= 0; i--) rightMax[i] = Math.max(rightMax[i + 1], height[i]);
  return height.reduce((water, h, i) => water + Math.min(leftMax[i], rightMax[i]) - h, 0);
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: two pointers with running maxes.**
```js
function trap(height) {
  let l = 0, r = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    // The lower side decides: its water level is capped by its own max, because
    // the other side is already known to have a bar at least this tall.
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}
```
- **Time: O(n).** The pointers move toward each other, one step per iteration.
- **Space: O(1).** A few variables.

**Why this works:** the O(n) array version follows directly from the key insight. Start with it in an interview, then improve it. The two-pointer version removes the arrays. If `height[l] < height[r]`, then the tallest bar on `l`'s right is at least `height[r]`, which is bigger than `height[l]`. So `l`'s water level is decided by `leftMax` alone, which we know exactly. The same reasoning applies on the right. Always move the **lower** side, as in Container With Most Water (19).

**How to choose:** Give the two arrays first: it follows directly from "water = lower wall minus height" and is already O(n). Then remove the arrays with two pointers for O(1) space. If you can only explain one of them well, the arrays are a strong answer.

---

## 42. Minimum Window Substring (Hard), Pattern: Sliding Window + Counts

**Problem:** Smallest substring of `s` containing every character of `t`, including duplicates. `"ADOBECODEBANC", "ABC" → "BANC"`. Return `""` if there is none.

**Key insight:** expand the right edge until the window is valid, then shrink the left edge while it **stays** valid, recording the best window each time. A single counter `missing` tells you in O(1) whether the window is valid.

| Approach | Time | Space |
|---|---|---|
| Check every substring | O(m² · (m + n)) or worse | O(k) |
| **Sliding window (best)** | **O(m + n)** | **O(k)** |

`m` = length of `s`, `n` = length of `t`, `k` = number of distinct characters in `t`.

**Approach 1, brute force: from every start, extend until everything is covered.**
```js
function minWindowBrute(s, t) {
  let best = '';
  if (!t) return best;
  for (let i = 0; i < s.length; i++) {
    const missing = [...t];
    for (let j = i; j < s.length; j++) {
      const at = missing.indexOf(s[j]);
      if (at >= 0) missing.splice(at, 1);
      if (!missing.length) { if (!best || j - i + 1 < best.length) best = s.slice(i, j + 1); break; }
    }
  }
  return best;
}
```
- **Time: O(m² · n).**
- **Space: O(n).**

**Approach 2, optimal: sliding window with need/have counts.**
```js
function minWindow(s, t) {
  if (t.length === 0 || t.length > s.length) return '';
  const need = new Map(); // char -> how many more we still need (can go negative = surplus)
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length; // characters of t not yet covered by the window
  let bestStart = 0, bestLen = Infinity;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (need.has(ch)) {
      if (need.get(ch) > 0) missing--;
      need.set(ch, need.get(ch) - 1);
    }
    while (missing === 0) {                 // window is valid: try to shrink it
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const out = s[left++];
      if (need.has(out)) {
        need.set(out, need.get(out) + 1);
        if (need.get(out) > 0) missing++;   // removed a character we actually needed
      }
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}
```
- **Time: O(m + n).** Building `need` is O(n). Each index of `s` enters the window once (`right`) and leaves at most once (`left`).
- **Space: O(k).** `need` only holds characters that appear in `t`.

**Why this works:** compared with Longest Substring Without Repeating Characters (7), the window is now valid when it contains *enough* of something, and you shrink it instead of growing it. The trick is `need` going **negative**: a negative count means surplus copies, so removing one of them doesn't make the window invalid. `missing` only changes when a count crosses zero, which avoids comparing whole maps on each step. **Gotcha:** duplicates in `t` (`"aa"`) must all be covered, which is why `missing` starts at `t.length` and not at the number of distinct characters.

**How to choose:** The sliding window. If you find the counting hard, write the version that compares two maps first, then replace the comparison with the single `missing` counter. The brute force only helps to check small examples.

---

## 43. Sliding Window Maximum (Hard), Pattern: Monotonic Deque

**Problem:** Return the maximum of each window of size `k`. `[1,3,-1,-3,5,3,6,7], k=3 → [3,3,5,5,6,7]`

**Key insight:** if a newer value is bigger than or equal to an older value in the window, the older one can **never** be a window maximum again. It will leave the window first. So throw it away.

| Approach | Time | Space |
|---|---|---|
| Scan each window | O(n · k) | O(1) extra |
| Max-heap with lazy deletion | O(n log n) | O(n) |
| **Monotonic deque (best)** | **O(n)** | **O(k)** extra |

**Approach 1, brute force: look at each window.**
```js
function maxSlidingWindowBrute(nums, k) {
  const out = [];
  for (let i = 0; i + k <= nums.length; i++) out.push(Math.max(...nums.slice(i, i + k)));
  return out;
}
```
- **Time: O(n · k).**
- **Space: O(k)** for the slice, besides the output.

**Approach 2, better: a max-heap that ignores items outside the window.**
```js
function maxSlidingWindowHeap(nums, k) {
  const heap = new MinHeap((a, b) => nums[b] - nums[a]), out = [];   // indices, largest value on top
  for (let i = 0; i < nums.length; i++) {
    heap.push(i);
    if (i < k - 1) continue;
    while (heap.peek() <= i - k) heap.pop();    // the top is too old: throw it away
    out.push(nums[heap.peek()]);
  }
  return out;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 3, optimal: monotonic deque of indices.**
```js
function maxSlidingWindow(nums, k) {
  const deque = []; // indices; their values are decreasing from front to back
  let head = 0;     // front of the deque (avoids O(k) Array.shift)
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (head < deque.length && deque[head] <= i - k) {
      head++;                                  // front index slid out of the window
      if (head >= k) { deque.splice(0, head); head = 0; } // compact, keeps space O(k)
    }
    while (deque.length > head && nums[deque[deque.length - 1]] <= nums[i]) {
      deque.pop();                             // smaller values can never be a max again
    }
    deque.push(i);
    if (i >= k - 1) out.push(nums[deque[head]]);
  }
  return out;
}
```
- **Time: O(n).** Each index is pushed once and removed once (from the back by `pop`, or from the front by advancing `head`). The occasional `splice` removes `head ≥ k` dead slots, which costs O(k) once every `k` front removals, so O(1) amortized.
- **Space: O(k)** extra for the deque (at most `k` live indices plus fewer than `k` dead slots before compaction), plus O(n − k + 1) for the output.

**Why this works:** the deque holds indices whose values **decrease** from front to back, so the front is always the current window's maximum. Before adding `i`, pop every smaller-or-equal value from the back (the key insight). Drop the front once it falls out of the window. Store **indices**, not values, so you can tell when the front has expired. JavaScript arrays have no O(1) `shift`, which is why a `head` index plays the role of the deque's front. A **monotonic stack/deque** also solves Next Greater Element, Daily Temperatures and Largest Rectangle (44).

**How to choose:** Heap first if you do not know the deque: O(n log n) is a respectable answer, and the reason is easy to give. Finish with the deque for O(n). Taking the maximum of each window is fine only when `k` is very small.

---

## 44. Largest Rectangle in Histogram (Hard), Pattern: Monotonic Stack

**Problem:** Bars of width 1 with heights `heights[i]`. Area of the largest rectangle inside the histogram. `[2,1,5,6,2,3] → 10` (heights 5 and 6, width 2)

**Key insight:** the best rectangle that uses bar `i` as its **shortest** bar stretches left and right until it meets a shorter bar. So for each bar you need the nearest shorter bar on each side, and a stack of increasing heights gives both in one pass.

| Approach | Time | Space |
|---|---|---|
| Every pair `(i, j)` with a running minimum | O(n²) | O(1) |
| **Monotonic increasing stack (best)** | **O(n)** | **O(n)** |

**Approach 1, brute force: every pair of ends, tracking the shortest bar.**
```js
function largestRectangleBrute(heights) {
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    let low = Infinity;
    for (let j = i; j < heights.length; j++) {
      low = Math.min(low, heights[j]);
      best = Math.max(best, low * (j - i + 1));
    }
  }
  return best;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, optimal: monotonic increasing stack.**
```js
function largestRectangleArea(heights) {
  const stack = []; // indices of bars with increasing heights
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i]; // a final 0 flushes the stack
    while (stack.length && heights[stack[stack.length - 1]] >= h) {
      const height = heights[stack.pop()];
      // This bar extends right until i (exclusive) and left until just after
      // the new stack top, because everything in between was at least as tall.
      const leftBound = stack.length ? stack[stack.length - 1] + 1 : 0;
      best = Math.max(best, height * (i - leftBound));
    }
    stack.push(i);
  }
  return best;
}
```
- **Time: O(n).** Each index is pushed once and popped once.
- **Space: O(n).** The stack, for an increasing histogram.

**Why this works:** when bar `i` is lower than the stack top, the top bar can't extend any further right, so this is the moment to compute its rectangle. `i` is its right boundary and the next bar down the stack is its left boundary. The extra height-`0` bar at the end pops everything left over. With equal heights, the earlier bar gets a narrower rectangle, but the last of the equal bars is popped later with the full width, so the answer is still correct. This is also the core of **Maximal Rectangle** (largest rectangle of 1s in a binary matrix): run it once per row on column heights.

**How to choose:** The stack is the only answer fast enough for large inputs. Draw the bars, and say when a bar is finished: at the first shorter bar to its right. The O(n²) version is worth writing down, because it shows clearly what the stack avoids.

---

## 45. Merge k Sorted Lists (Hard), Pattern: Min-Heap of List Heads

**Problem:** Merge `k` sorted linked lists into one sorted list.

`N` = total nodes, `k` = number of lists.

| Approach | Time | Space |
|---|---|---|
| Collect all values, sort, rebuild | O(N log N) | O(N) |
| Merge lists one by one into the result | O(k · N) | O(1) |
| Divide and conquer: merge pairs, then pairs of results | O(N log k) | O(log k) recursion, or O(1) iterative |
| **Min-heap of the `k` heads (shown)** | **O(N log k)** | **O(k)** |

**Approach 1, simple: collect every value, sort, rebuild.**
```js
function mergeKListsSort(lists) {
  const vals = [];
  for (const head of lists) for (let n = head; n; n = n.next) vals.push(n.val);
  return vals.sort((a, b) => a - b).reduceRight((next, val) => new ListNode(val, next), null);
}
```
- **Time: O(N log N).**
- **Space: O(N).**

**Approach 2, optimal without a heap: merge in pairs.**
```js
function mergeKListsPairs(lists) {
  const merge = (a, b) => {
    const dummy = new ListNode(0);
    let tail = dummy;
    while (a && b) { if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; } tail = tail.next; }
    tail.next = a || b;
    return dummy.next;
  };
  if (!lists.length) return null;
  while (lists.length > 1) {                    // k lists become k / 2, then k / 4 ...
    const next = [];
    for (let i = 0; i < lists.length; i += 2) next.push(merge(lists[i], lists[i + 1] ?? null));
    lists = next;
  }
  return lists[0];
}
```
- **Time: O(N log k).**
- **Space: O(1).**

**Approach 3, optimal: min-heap of the k heads.**
```js
function mergeKLists(lists) {
  const heap = new MinHeap((a, b) => a.val - b.val);
  for (const head of lists) if (head) heap.push(head);
  const dummy = new ListNode(0);
  let tail = dummy;
  while (heap.size()) {
    const node = heap.pop();      // smallest head among all lists
    tail.next = node;
    tail = node;
    if (node.next) heap.push(node.next);
  }
  tail.next = null;
  return dummy.next;
}
```
- **Time: O(N log k).** Every node is pushed and popped once, and the heap never holds more than `k` nodes.
- **Space: O(k).** The heap. Existing nodes are re-linked, not copied.

**Why this works:** it generalises Merge Two Sorted Lists (14). The next node of the output is always the smallest of the `k` current heads. Scanning all `k` heads costs O(k) per node, and a heap brings that to O(log k). The **divide and conquer** version (merge lists in pairs, like the levels of merge sort) has the same O(N log k) time and needs no heap. Mention both. The "one by one" approach is O(k · N) because the early nodes are re-walked in every merge.

**How to choose:** The heap and merging in pairs are both O(N log k). In JavaScript choose **pairs**, because there is no built-in heap and you already know how to merge two lists (14). Choose the heap when the lists are streams that you cannot read twice.

---

## 46. Median of Two Sorted Arrays (Hard), Pattern: Binary Search on a Partition

**Problem:** Median of two sorted arrays in **O(log(m + n))** or better. `[1,2], [3,4] → 2.5`

**Key insight:** don't merge. The median splits the combined data into a left half and a right half. If you take `i` items from `a` for the left half, you must take `half − i` from `b`, so the only unknown is `i`, and you can binary search it.

| Approach | Time | Space |
|---|---|---|
| Merge, then pick the middle | O(m + n) | O(m + n) |
| Walk both arrays to the middle, no merged copy | O(m + n) | O(1) |
| **Binary search the partition in the shorter array (best)** | **O(log(min(m, n)))** | **O(1)** |

**Approach 1, simple: merge, then take the middle.**
```js
function medianMerge(a, b) {
  const all = [...a, ...b].sort((x, y) => x - y), mid = all.length >> 1;
  return all.length % 2 ? all[mid] : (all[mid - 1] + all[mid]) / 2;
}
```
- **Time: O((m + n) log(m + n))** as written with a sort, O(m + n) with a proper merge step.
- **Space: O(m + n).**

**Approach 2, better: walk to the middle without storing anything.**
```js
function medianWalk(a, b) {
  const total = a.length + b.length;
  let i = 0, j = 0, prev = 0, cur = 0;
  for (let step = 0; step <= total >> 1; step++) {
    prev = cur;
    cur = j >= b.length || (i < a.length && a[i] <= b[j]) ? a[i++] : b[j++];
  }
  return total % 2 ? cur : (prev + cur) / 2;
}
```
- **Time: O(m + n).**
- **Space: O(1).**

**Approach 3, optimal: binary search the partition.**
```js
function findMedianSortedArrays(a, b) {
  if (a.length > b.length) [a, b] = [b, a]; // binary search the shorter array
  const m = a.length, n = b.length;
  const half = (m + n + 1) >> 1;            // size of the left half
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;               // take i items from a ...
    const j = half - i;                     // ... and j items from b for the left half
    const aLeft = i > 0 ? a[i - 1] : -Infinity;
    const aRight = i < m ? a[i] : Infinity;
    const bLeft = j > 0 ? b[j - 1] : -Infinity;
    const bRight = j < n ? b[j] : Infinity;
    if (aLeft <= bRight && bLeft <= aRight) {          // correct partition
      if ((m + n) % 2 === 1) return Math.max(aLeft, bLeft);
      return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
    }
    if (aLeft > bRight) hi = i - 1;                    // took too many from a
    else lo = i + 1;                                   // took too few from a
  }
  throw new Error('Inputs must be sorted and not both empty');
}
```
- **Time: O(log(min(m, n))).** Binary search over `0..m` for the shorter array.
- **Space: O(1).**

**Why this works:** a split is correct when everything on the left is `≤` everything on the right. Each side is already sorted, so you only need to check the cross pairs: `aLeft ≤ bRight` and `bLeft ≤ aRight`. If `aLeft` is too big you took too many from `a`, so move left. Otherwise move right. That's a binary search with a yes/no test, like Binary Search (4) and the "minimum value that works" style. `±Infinity` stand in for "nothing on that side" and remove the edge cases. Searching the **shorter** array keeps `j` within `0..n`. With an odd total, the left half has one extra item (that's why `half` uses `+ 1`), so the median is the largest value on the left.

**How to choose:** Say merge, then walk, then binary search. The walk is O(m + n) with no memory, and is a perfectly good answer if you cannot finish the last one. Only the partition search meets the O(log) requirement, so try it with a drawing.

---

## 47. N-Queens (Hard), Pattern: Backtracking with Constraint Sets

**Problem:** Place `n` queens on an `n × n` board so that none attack each other. Return every board. `n = 4` has 2 solutions. `n = 8` has 92.

**Approach 1, simpler: check each new queen against all the earlier ones.**
```js
function solveNQueensCheck(n) {
  const results = [], queenCol = [];
  const safe = (row, c) => queenCol.every((qc, r) => qc !== c && Math.abs(qc - c) !== row - r);
  (function place(row) {
    if (row === n) { results.push(queenCol.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1))); return; }
    for (let c = 0; c < n; c++) if (safe(row, c)) { queenCol.push(c); place(row + 1); queenCol.pop(); }
  })(0);
  return results;
}
```
- **Time:** the same search, but every check costs O(n) instead of O(1).
- **Space: O(n).** Only one array to keep up to date.

**Approach 2, optimal: row-by-row backtracking with column/diagonal sets.**
```js
function solveNQueens(n) {
  const results = [];
  const queenCol = new Array(n);    // queenCol[row] = column of the queen in that row
  const cols = new Set(), diag = new Set(), anti = new Set();
  function place(row) {
    if (row === n) {
      results.push(queenCol.map(c => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      // Same "\" diagonal <=> same row - col. Same "/" diagonal <=> same row + col.
      if (cols.has(c) || diag.has(row - c) || anti.has(row + c)) continue;
      queenCol[row] = c;
      cols.add(c); diag.add(row - c); anti.add(row + c);
      place(row + 1);
      cols.delete(c); diag.delete(row - c); anti.delete(row + c);
    }
  }
  place(0);
  return results;
}
```
- **Time: O(n!)** as an upper bound on placements: one queen per row, and each row has at most one fewer free column than the row before. The diagonal checks prune far more than that in practice. Building each solution board costs O(n²).
- **Space: O(n)** for the sets, `queenCol` and the recursion, not counting the output.

**Why this works:** it's the backtracking skeleton from Subsets (34): choose a column, recurse into the next row, then undo the choice. Two decisions make it fast. First, **one queen per row** is built into the recursion, so rows never need checking. Second, **O(1) attack checks:** every cell on a `\` diagonal has the same `row − col`, and every cell on a `/` diagonal has the same `row + col`, so three sets replace scanning the board. N-Queens II (count only) is the same code with a counter instead of board strings.

**How to choose:** Start with the simpler check against earlier queens: fewer things to keep in step, and fast enough for `n` up to about 9. Move to the three sets for O(1) checks. The most common bug with sets is forgetting to undo one of them.

---

## 48. Word Ladder (Hard), Pattern: BFS on an Implicit Graph

**Problem:** Transform `beginWord` into `endWord` by changing one letter at a time. Every intermediate word must be in `wordList`. Return the number of **words** in the shortest sequence, or `0` if impossible.
`"hit" → "cog"`, list `["hot","dot","dog","lot","log","cog"]` → `5` (`hit → hot → dot → dog → cog`)

**Key insight:** words are nodes and "differ by one letter" is an edge. Shortest path in an unweighted graph means **BFS**. You never build the graph: generate the neighbours of a word on the fly by trying every letter in every position.

**Approach 1, simple: compare with every unused word.**
```js
function ladderLengthCompare(beginWord, endWord, wordList) {
  if (!wordList.includes(endWord)) return 0;
  const oneApart = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length === 1;
  let unused = wordList.filter((w) => w !== beginWord), level = [beginWord];
  for (let steps = 1; level.length; steps++) {
    if (level.includes(endWord)) return steps;
    const next = unused.filter((w) => level.some((x) => oneApart(x, w)));
    unused = unused.filter((w) => !next.includes(w));
    level = next;
  }
  return 0;
}
```
- **Time: O(N² · L).** Every word is compared with every other word.
- **Space: O(N · L).**

**Approach 2, optimal: BFS generating neighbours by letter changes.**
```js
function ladderLength(beginWord, endWord, wordList) {
  const unvisited = new Set(wordList);
  if (!unvisited.has(endWord)) return 0;
  unvisited.delete(beginWord);
  let level = [beginWord];
  let steps = 1; // number of words in the sequence so far
  while (level.length) {
    const next = [];
    for (const word of level) {
      if (word === endWord) return steps;
      for (let i = 0; i < word.length; i++) {
        for (let code = 97; code <= 122; code++) {      // 'a'..'z'
          const candidate = word.slice(0, i) + String.fromCharCode(code) + word.slice(i + 1);
          if (unvisited.has(candidate)) {
            unvisited.delete(candidate);                // mark visited when enqueued
            next.push(candidate);
          }
        }
      }
    }
    level = next;
    steps++;
  }
  return 0;
}
```
With `N` = number of words and `L` = word length:
- **Time: O(N · L² · 26)**, usually written O(N · L²). Each word is dequeued at most once, tries `26 · L` candidates, and building and hashing each candidate costs O(L).
- **Space: O(N · L).** The set of words and the BFS levels.

**Why this works:** comparing every pair of words to build edges costs O(N² · L), which is too slow for large lists. Generating `26 · L` candidates per word is cheaper whenever `N` is large. Removing a word from `unvisited` **when it is enqueued** (not when dequeued) stops the same word from being added many times in one level. The follow-up is **bidirectional BFS**: grow from both ends and stop when the frontiers meet. It explores far fewer nodes but has the same worst case.

**How to choose:** Trying 26 letters per position wins when the list is **long**, and comparing words wins when the list is short but the words are long. In both, BFS is what gives the shortest path. DFS would find a path, not the shortest one.

---

## 49. Binary Tree Maximum Path Sum (Hard), Pattern: DFS Returning One Value, Tracking Another

**Problem:** A path is any sequence of connected nodes (it doesn't have to pass through the root, and each node is used at most once). Return the maximum path sum. Values can be negative.
Tree `-10 / (9, 20 / (15, 7))` → `42` (`15 → 20 → 7`)

**Key insight:** each node plays two roles. As the **top** of a path, the path can use both children: `val + left + right`. As **part of a parent's path**, it can only offer one side: `val + max(left, right)`. Return the second value and record the first.

**Approach 1, brute force: try every node as the top of the path.**
```js
function maxPathSumBrute(root) {
  const down = (n) => (n ? Math.max(0, n.val + Math.max(down(n.left), down(n.right))) : 0);   // best way down, or nothing
  if (!root) return -Infinity;
  return Math.max(root.val + down(root.left) + down(root.right), maxPathSumBrute(root.left), maxPathSumBrute(root.right));
}
```
- **Time: O(n²)** for a skewed tree: `down` walks the same nodes again for every top.
- **Space: O(h).**

**Approach 2, optimal: one DFS: return best branch, record best path.**
```js
function maxPathSum(root) {
  let best = -Infinity;
  function gain(node) {
    if (!node) return 0;
    const left = Math.max(gain(node.left), 0);   // a negative branch is better skipped
    const right = Math.max(gain(node.right), 0);
    best = Math.max(best, node.val + left + right); // path that bends at this node
    return node.val + Math.max(left, right);        // a parent can extend only one side
  }
  gain(root);
  return best;
}
```
- **Time: O(n).** Each node is visited once.
- **Space: O(h)** for the recursion: O(log n) balanced, O(n) skewed.

**Why this works:** it's the "solve the children, combine" shape of Maximum Depth (16), with one twist: the value you **return** to the parent differs from the value you **record** as a candidate answer. `Math.max(…, 0)` means "don't extend into a branch that loses money", the same decision as Kadane's algorithm (6). Start `best` at `-Infinity`, not `0`: for an all-negative tree the answer is the largest single node, like the all-negative case in Maximum Subarray. Diameter of a Binary Tree uses exactly the same structure with edge counts instead of sums.

**How to choose:** One DFS. The brute force is useful for seeing the two different values: the best path going **down** (what you return) and the best path **through** a node (what you record). Once you see that difference, the fast version is easy.

---

## 50. Serialize and Deserialize Binary Tree (Hard), Pattern: Pre-order DFS with Null Markers

**Problem:** Convert a binary tree to a string and back so that the rebuilt tree has the same structure and values.

**Approach 1, level by level.**
```js
function serializeLevels(root) {
  const out = [], queue = [root];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    out.push(node ? String(node.val) : '#');
    if (node) queue.push(node.left, node.right);
  }
  return out.join(',');
}

function deserializeLevels(data) {
  const make = (token) => (token === '#' ? null : new TreeNode(Number(token)));
  const tokens = data.split(','), root = make(tokens[0]);
  const queue = root ? [root] : [];
  for (let i = 0, t = 1; i < queue.length; i++) {
    for (const side of ['left', 'right']) {
      const child = make(tokens[t++]);
      queue[i][side] = child;
      if (child) queue.push(child);
    }
  }
  return root;
}
```
- **Time: O(n)** for both.
- **Space: O(n).** No recursion, so a very deep tree is safe.

**Approach 2, optimal: pre-order DFS with null markers.**
```js
function serialize(root) {
  const out = [];
  (function walk(node) {
    if (!node) { out.push('#'); return; }
    out.push(String(node.val));
    walk(node.left);
    walk(node.right);
  })(root);
  return out.join(',');
}

function deserialize(data) {
  const tokens = data.split(',');
  let i = 0;
  function build() {
    const token = tokens[i++];
    if (token === '#') return null;
    const node = new TreeNode(Number(token));
    node.left = build();   // pre-order: the left subtree's tokens come next
    node.right = build();
    return node;
  }
  return build();
}
```
The tree `1 / (2, 3 / (4, 5))` becomes `"1,2,#,#,3,4,#,#,5,#,#"`.
- **Time: O(n)** for both. Each node and each null child is written and read once.
- **Space: O(n)** for the string and token array, plus O(h) recursion depth.

**Why this works:** a pre-order list of values alone is ambiguous: `1,2` could mean 2 is the left child or the right child. Writing a **marker for every missing child** removes the ambiguity, because the reader always knows when a subtree has ended. Deserializing reads the tokens in the same order they were written, with one shared index `i`. That's why a single pre-order pass works without storing sizes or positions. A level-order (BFS) format, like the one LeetCode uses to display trees, works too. **Gotcha:** recursion depth equals tree height, so a very deep skewed tree can overflow the call stack. An iterative version with an explicit stack avoids that if the interviewer asks.

**How to choose:** Pre-order with recursion is the shortest pair to write. Choose level order for very deep trees, or when a person will read the text. Leaving out the empty markers is the mistake to avoid: without them, different trees give the same text.

---

## Summary table (Part 5)

| # | Question | Pattern | Time | Space |
|---|---|---|---|---|
| 41 | Trapping Rain Water | Two pointers | O(n) | O(1) |
| 42 | Minimum Window Substring | Sliding window + counts | O(m + n) | O(k) |
| 43 | Sliding Window Maximum | Monotonic deque | O(n) | O(k) extra |
| 44 | Largest Rectangle in Histogram | Monotonic stack | O(n) | O(n) |
| 45 | Merge k Sorted Lists | Min-heap of heads | O(N log k) | O(k) |
| 46 | Median of Two Sorted Arrays | Binary search on a partition | O(log(min(m, n))) | O(1) |
| 47 | N-Queens | Backtracking + constraint sets | O(n!) upper bound | O(n) extra |
| 48 | Word Ladder | BFS on an implicit graph | O(N · L²) | O(N · L) |
| 49 | Binary Tree Maximum Path Sum | DFS: return one value, record another | O(n) | O(h) |
| 50 | Serialize/Deserialize Binary Tree | Pre-order with null markers | O(n) | O(n) |

## How to approach a hard problem in an interview

1. **Solve a slower version first, out loud.** Every problem above has an O(n²) or O(n) array version that is easy to explain. A correct slower answer beats an unfinished optimal one.
2. **Find what the slow version repeats or rescans.** That waste is almost always what the key insight removes (rescanning for maximums in 41, rescanning windows in 43).
3. **Map it to a pattern you know.** Use the "Built on" table at the top of this page. Hard problems are usually two known patterns combined.
4. **State the invariant** your data structure keeps: "the deque is decreasing", "the stack is increasing", "the left half is ≤ the right half". Interviewers look for it, and it makes the code much easier to get right.
5. **Test the edge cases** that trip each pattern: empty input, all equal values, all negative values, duplicates, a single element, a skewed tree.

## Where to go after this

You've now covered the patterns behind most interview questions. To go further, practise more problems per pattern rather than new patterns: Edit Distance and Regular Expression Matching (2D DP), Alien Dictionary (topological sort), Word Search II (trie + backtracking), Find Median from Data Stream (two heaps), and Burst Balloons (interval DP).
