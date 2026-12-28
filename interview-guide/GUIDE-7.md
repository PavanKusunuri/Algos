# Coding Interview Guide, Part 7: 15 More Most-Asked Questions (Arrays, Strings, Stacks, Lists)

Continues from [Part 4](./GUIDE-4.md). These 15 medium questions come up constantly at the big tech companies and fill the gaps between Parts 1-4: matrices, binary search on the answer, stack design, and window problems. Each one shows the **brute force**, a **better** step where there is one, and the **optimal** approach, with **time and space listed separately**. Code is in [`solutions7.js`](./solutions7.js) and is tested (`node interview-guide/solutions7.js`), including checks that brute force and optimal agree.

**Before this part:** Parts 1-4. **After it:** [Part 8](./GUIDE-8.md).

| Question | Built on |
|---|---|
| 71 Longest Consecutive Sequence | Hash set (9) |
| 72 Spiral Matrix, 73 Rotate Image, 74 Set Matrix Zeroes | Index bookkeeping on a grid |
| 75 Find Minimum in Rotated Sorted Array, 76 Search a 2D Matrix | Binary search (4, 22) |
| 77 Koko Eating Bananas | Binary search on the answer |
| 78 Daily Temperatures | Monotonic stack |
| 79 Evaluate Reverse Polish Notation, 80 Min Stack | Stack (3) |
| 81 Remove Nth Node From End | Two pointers n apart |
| 82 Longest Repeating Character Replacement, 83 Permutation in String | Sliding window (7) + counts (10) |
| 84 Subarray Sum Equals K | Prefix sum + hash map |
| 85 Jump Game | Greedy |

---

## 71. Longest Consecutive Sequence (Medium), Pattern: Hash Set, Start Only at Sequence Starts

**Problem:** Return the length of the longest run of consecutive integers in an unsorted array, in O(n) time.
`[100,4,200,1,3,2] → 4` (1, 2, 3, 4)

**Approach 1, brute force: from every number, count upward with a linear search.**
```js
function longestConsecutiveBrute(nums) {
  let best = 0;
  for (const x of nums) {
    let len = 1;
    while (nums.includes(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}
```
- **Time: O(n³)** in the worst case: n starts, up to n steps each, and each `includes` is O(n).
- **Space: O(1).**

**Approach 2, better: sort and scan.**
```js
function longestConsecutiveSort(nums) {
  if (!nums.length) return 0;
  const a = [...nums].sort((x, y) => x - y);
  let best = 1, run = 1;
  for (let i = 1; i < a.length; i++) {
    if (a[i] === a[i - 1]) continue;              // duplicates don't break a run
    run = a[i] === a[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}
```
- **Time: O(n log n)** for the sort.
- **Space: O(n)** for the sorted copy.

**Approach 3, optimal: a set, and only count up from the start of each run.**
```js
function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;                 // not the start of a run
    let len = 1;
    while (set.has(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}
```
- **Time: O(n).** Each number is visited by the inner `while` at most once, because only run starts begin counting.
- **Space: O(n).** The set.

**Why this works:** the brute force recounts the same run from every member. Skipping any `x` whose `x - 1` exists means each run is counted once, from its smallest number, so the total work over all runs is n. The set turns "is x + 1 present?" into an O(1) question.

**How to choose:** Sorting is a safe first answer. The set gives O(n), which the question asks for. The line that skips numbers with a smaller neighbour is what makes it O(n), so do not forget it, and explain it.

**Edge cases:** empty array, duplicates (`[1,2,2,3] → 3`), negative numbers.

---

## 72. Spiral Matrix (Medium), Pattern: Shrinking Boundaries

**Problem:** Return all elements of an `m × n` matrix in clockwise spiral order.
`[[1,2,3],[4,5,6],[7,8,9]] → [1,2,3,6,9,8,7,4,5]`

**Approach 1, simulation with a visited grid.**
```js
function spiralVisited(matrix) {
  const m = matrix.length, n = m ? matrix[0].length : 0, out = [];
  const seen = matrix.map((row) => row.map(() => false));
  const dr = [0, 1, 0, -1], dc = [1, 0, -1, 0];
  let r = 0, c = 0, d = 0;
  for (let k = 0; k < m * n; k++) {
    out.push(matrix[r][c]); seen[r][c] = true;
    const nr = r + dr[d], nc = c + dc[d];
    if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) d = (d + 1) % 4;
    r += dr[d]; c += dc[d];
  }
  return out;
}
```
- **Time: O(m · n).**
- **Space: O(m · n)** for the visited grid.

**Approach 2, optimal: four boundaries that move inward.**
```js
function spiralOrder(matrix) {
  const out = [];
  if (!matrix.length) return out;
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(matrix[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(matrix[r][left]); left++; }
  }
  return out;
}
```
- **Time: O(m · n).**
- **Space: O(1)** extra, besides the output.

**Why this works:** each lap walks the outer ring (top row, right column, bottom row, left column) and then shrinks the boundaries, so the next lap is the next ring in. The two `if` checks matter for non-square matrices: after the top row and right column, the remaining area may be a single row or column, and without the checks you would read it twice.

**How to choose:** The four boundaries need no extra memory and are the usual answer. The visited grid is easier to adapt when the path is unusual, for example with walls or a different turning rule.

**Edge cases:** one row, one column, a 1×1 matrix, an empty matrix, non-square matrices.

---

## 73. Rotate Image (Medium), Pattern: Transpose, Then Reverse Each Row

**Problem:** Rotate an `n × n` matrix 90° clockwise **in place**.
`[[1,2,3],[4,5,6],[7,8,9]] → [[7,4,1],[8,5,2],[9,6,3]]`

**Approach 1, brute force: build a rotated copy.**
```js
function rotateCopy(matrix) {
  const n = matrix.length;
  const out = Array.from({ length: n }, () => new Array(n));
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out[c][n - 1 - r] = matrix[r][c];
  for (let r = 0; r < n; r++) matrix[r] = out[r];
}
```
- **Time: O(n²).**
- **Space: O(n²).** Not allowed by the problem.

**Approach 2, optimal: transpose, then reverse every row.**
```js
function rotate(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++)
    for (let c = r + 1; c < n; c++) [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
  for (const row of matrix) row.reverse();
}
```
- **Time: O(n²).** Every cell moves twice.
- **Space: O(1).**

**Why this works:** rotating clockwise sends cell `(r, c)` to `(c, n-1-r)`. A transpose sends `(r, c)` to `(c, r)`; reversing the row then sends column `r` to column `n-1-r`. Two simple in-place steps compose into the rotation. (Counter-clockwise: transpose, then reverse each column; or reverse rows first.)

**How to choose:** Transpose and reverse: two short steps that you can check separately. Moving four cells at a time also works in place, but the index arithmetic is easy to get wrong. Use the copy only if a new matrix is allowed.

**Edge cases:** 1×1 and 2×2 matrices. Loop `c` from `r + 1`, or every pair is swapped twice and the transpose undoes itself.

---

## 74. Set Matrix Zeroes (Medium), Pattern: Use the First Row and Column as Markers

**Problem:** If a cell is 0, set its whole row and column to 0, in place.
`[[1,1,1],[1,0,1],[1,1,1]] → [[1,0,1],[0,0,0],[1,0,1]]`

**Approach 1, brute force: copy the matrix and read from the copy.**
```js
function setZeroesCopy(matrix) {
  const m = matrix.length, n = matrix[0].length, orig = matrix.map((row) => row.slice());
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++)
    if (orig[r][c] === 0) { for (let k = 0; k < n; k++) matrix[r][k] = 0; for (let k = 0; k < m; k++) matrix[k][c] = 0; }
}
```
- **Time: O(m · n · (m + n)).** Each zero clears a row and a column.
- **Space: O(m · n)** for the copy.

**Approach 2, better: remember which rows and columns to clear.**
```js
function setZeroesSets(matrix) {
  const rows = new Set(), cols = new Set();
  matrix.forEach((row, r) => row.forEach((v, c) => { if (v === 0) { rows.add(r); cols.add(c); } }));
  matrix.forEach((row, r) => row.forEach((_, c) => { if (rows.has(r) || cols.has(c)) row[c] = 0; }));
}
```
- **Time: O(m · n).**
- **Space: O(m + n).**

**Approach 3, optimal: store the markers inside the matrix.**
```js
function setZeroes(matrix) {
  const m = matrix.length, n = matrix[0].length;
  const firstRowZero = matrix[0].includes(0);
  const firstColZero = matrix.some((row) => row[0] === 0);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++)
    if (matrix[r][c] === 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++)
    if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
  if (firstRowZero) matrix[0].fill(0);
  if (firstColZero) for (const row of matrix) row[0] = 0;
}
```
- **Time: O(m · n).**
- **Space: O(1).**

**Why this works:** Approach 2 needs one flag per row and per column. The first row and first column can *be* those flags: write a 0 into `matrix[r][0]` and `matrix[0][c]` instead of into sets. The first row and column then hold markers, so remember separately (two booleans) whether they had zeros of their own, and clear them last.

**How to choose:** Give the two sets first: clear and already O(m · n). Move to markers in the first row and column if O(1) space is asked for. Then be careful to clear that row and column **last**.

**Edge cases:** a zero in the first row or column, a single row, no zeros at all.

---

## 75. Find Minimum in Rotated Sorted Array (Medium), Pattern: Binary Search Against the Right End

**Problem:** A sorted array of distinct numbers was rotated (e.g. `[0,1,2,4,5,6,7]` became `[4,5,6,7,0,1,2]`). Find the minimum in O(log n).
`[3,4,5,1,2] → 1`

**Approach 1, brute force: scan.**
```js
const findMinScan = (nums) => Math.min(...nums);
```
- **Time: O(n).**
- **Space: O(1)** (spreading a very large array into `Math.min` can overflow the call stack; a loop avoids that).

**Approach 2, optimal: binary search.**
```js
function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;   // the drop is to the right of mid
    else hi = mid;                            // mid could be the minimum
  }
  return nums[lo];
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** compare `nums[mid]` with the last element. If `nums[mid] > nums[hi]`, the array drops somewhere after `mid`, so the minimum is in `mid+1..hi`. Otherwise `mid..hi` is sorted and the minimum is at `mid` or to its left. Each step halves the range, and the loop ends when only the minimum is left. This is the first half of Search in Rotated Sorted Array (22).

**How to choose:** Binary search, since the question asks for O(log n). Compare with the **right** end, not the left: comparing with the left needs a special case when the array is not rotated. With duplicates the worst case becomes O(n).

**Edge cases:** not rotated at all, rotated by one, two elements, one element.

---

## 76. Search a 2D Matrix (Medium), Pattern: Binary Search on a Flattened Index

**Problem:** Each row is sorted and each row's first value is greater than the previous row's last value. Is `target` in the matrix?
`[[1,3,5,7],[10,11,16,20],[23,30,34,60]], target 3 → true`

**Approach 1, brute force: check every cell.**
```js
const searchMatrixScan = (matrix, target) => matrix.some((row) => row.includes(target));
```
- **Time: O(m · n).**
- **Space: O(1).**

**Approach 2, better: binary search each row.**
```js
function searchMatrixRows(matrix, target) {
  for (const row of matrix) {
    let lo = 0, hi = row.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (row[mid] === target) return true;
      if (row[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
  }
  return false;
}
```
- **Time: O(m log n).**
- **Space: O(1).**

**Approach 3, optimal: treat the matrix as one sorted array.**
```js
function searchMatrix(matrix, target) {
  const m = matrix.length, n = matrix[0].length;
  let lo = 0, hi = m * n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = matrix[Math.floor(mid / n)][mid % n];
    if (v === target) return true;
    if (v < target) lo = mid + 1; else hi = mid - 1;
  }
  return false;
}
```
- **Time: O(log(m · n)).**
- **Space: O(1).**

**Why this works:** with these rules, reading the rows one after another gives a single sorted list of `m · n` numbers. Index `i` in that list is row `i / n` (rounded down), column `i % n`, so you can binary search it without building it. **Follow-up:** if rows and columns are sorted but rows do not continue each other (Search a 2D Matrix II), start at the top-right corner and step left or down: O(m + n).

**How to choose:** If you are sure of the index arithmetic, flatten. If not, first find the row with one binary search and then search inside it: also O(log(m · n)). If the rows are sorted but do not continue each other, start from the top-right corner.

**Edge cases:** one row, one column, target smaller than everything or larger than everything.

---

## 77. Koko Eating Bananas (Medium), Pattern: Binary Search on the Answer

**Problem:** Piles of bananas, `h` hours. Each hour Koko eats up to `k` bananas from one pile. Find the smallest `k` that lets her finish in `h` hours.
`piles = [3,6,7,11], h = 8 → 4`

**Approach 1, brute force: try every speed from 1 up.**
```js
const hoursAt = (piles, k) => piles.reduce((t, p) => t + Math.ceil(p / k), 0);
function minEatingSpeedBrute(piles, h) {
  for (let k = 1; ; k++) if (hoursAt(piles, k) <= h) return k;
}
```
- **Time: O(n · M)**, where M is the largest pile. Far too slow when piles hold a billion bananas.
- **Space: O(1).**

**Approach 2, optimal: binary search the speed.**
```js
function minEatingSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const k = (lo + hi) >> 1;
    if (hoursAt(piles, k) <= h) hi = k;   // fast enough: try slower
    else lo = k + 1;                      // too slow
  }
  return lo;
}
```
- **Time: O(n log M).**
- **Space: O(1).**

**Why this works:** the answer has a **monotonic** yes/no shape: if speed k is fast enough, every faster speed is too. Whenever the question asks for "the minimum X such that a condition holds" and the condition flips only once, binary search over X instead of over an array. The same template solves Capacity to Ship Packages, Split Array Largest Sum and Minimum Days to Make Bouquets.

**How to choose:** Binary search on the speed. The hard part is noticing it, so learn the sign: "the smallest value that still works", where every larger value also works. Then you only have to write the check.

**Edge cases:** `h` equal to the number of piles (answer is the largest pile), one pile, huge piles.

---

## 78. Daily Temperatures (Medium), Pattern: Monotonic Stack

**Problem:** For each day, how many days until a warmer temperature? Use 0 if none.
`[73,74,75,71,69,72,76,73] → [1,1,4,2,1,1,0,0]`

**Approach 1, brute force: look ahead from every day.**
```js
function dailyTemperaturesBrute(t) {
  const out = new Array(t.length).fill(0);
  for (let i = 0; i < t.length; i++)
    for (let j = i + 1; j < t.length; j++) if (t[j] > t[i]) { out[i] = j - i; break; }
  return out;
}
```
- **Time: O(n²)** for a decreasing sequence.
- **Space: O(1)** extra.

**Approach 2, optimal: a stack of days still waiting for a warmer one.**
```js
function dailyTemperatures(t) {
  const out = new Array(t.length).fill(0), stack = [];   // stack holds indices
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[i] > t[stack[stack.length - 1]]) {
      const j = stack.pop();
      out[j] = i - j;
    }
    stack.push(i);
  }
  return out;
}
```
- **Time: O(n).** Each index is pushed once and popped at most once.
- **Space: O(n)** for the stack.

**Why this works:** the stack holds days that have not found a warmer day yet, and their temperatures are **decreasing** from bottom to top. A new, warmer day answers every colder day on top of the stack at once. This "next greater element" stack is one of the most reused interview tools: watch it on AlgoLab's Monotonic Stack lesson.

**How to choose:** The stack. The brute force is only acceptable for short lists. Whenever you read "next greater" or "how long until", think of a stack of positions that are still waiting for their answer.

**Edge cases:** strictly decreasing (all zeros), equal temperatures (not warmer), one day.

---

## 79. Evaluate Reverse Polish Notation (Medium), Pattern: Stack of Operands

**Problem:** Evaluate an expression in postfix notation. Division truncates toward zero.
`["2","1","+","3","*"] → 9` (that is `(2 + 1) * 3`)

**Approach 1, repeated reduction (the slow way).**
```js
function evalRPNReduce(tokens) {
  const t = tokens.slice(), ops = '+-*/';
  while (t.length > 1) {
    const i = t.findIndex((x) => ops.includes(x) && x.length === 1);
    const a = +t[i - 2], b = +t[i - 1];
    const v = t[i] === '+' ? a + b : t[i] === '-' ? a - b : t[i] === '*' ? a * b : Math.trunc(a / b);
    t.splice(i - 2, 3, String(v));
  }
  return +t[0];
}
```
- **Time: O(n²).** Each step rescans and splices the array.
- **Space: O(n).**

**Approach 2, optimal: one pass with a stack.**
```js
function evalRPN(tokens) {
  const stack = [];
  for (const tok of tokens) {
    if (!'+-*/'.includes(tok) || tok.length > 1) { stack.push(Number(tok)); continue; }
    const b = stack.pop(), a = stack.pop();       // b was pushed last
    stack.push(tok === '+' ? a + b : tok === '-' ? a - b : tok === '*' ? a * b : Math.trunc(a / b));
  }
  return stack[0];
}
```
- **Time: O(n).**
- **Space: O(n)** for the stack.

**Why this works:** in postfix, an operator always applies to the two most recent values, which is exactly what is on top of a stack. Pop the **right** operand first (`b`), then the left (`a`): getting this order wrong breaks `-` and `/`. Note the `tok.length > 1` check so `"-3"` is read as a number, not an operator.

**How to choose:** The stack: one pass, and no reshaping of the array. Take care with the order when popping: the **second** number popped is the left operand. That matters for minus and divide.

**Edge cases:** a single number, negative numbers, division that truncates toward zero (`-7 / 2 → -3`).

---

## 80. Min Stack (Medium), Pattern: A Second Stack of Minimums (Design)

**Problem:** Design a stack with `push`, `pop`, `top` and `getMin`, all in O(1).

**Approach 1, brute force: scan for the minimum.**
```js
class MinStackScan {
  constructor() { this.s = []; }
  push(x) { this.s.push(x); }
  pop() { this.s.pop(); }
  top() { return this.s[this.s.length - 1]; }
  getMin() { return Math.min(...this.s); }    // O(n)
}
```
- **Time:** O(1) for push, pop and top, but **O(n)** for `getMin`.
- **Space: O(n).**

**Approach 2, optimal: remember the minimum at every level.**
```js
class MinStack {
  constructor() { this.s = []; this.mins = []; }
  push(x) {
    this.s.push(x);
    this.mins.push(this.mins.length ? Math.min(x, this.mins[this.mins.length - 1]) : x);
  }
  pop() { this.s.pop(); this.mins.pop(); }
  top() { return this.s[this.s.length - 1]; }
  getMin() { return this.mins[this.mins.length - 1]; }
}
```
- **Time: O(1)** for every operation.
- **Space: O(n)** for the second stack.

**Why this works:** the minimum of a stack only changes when you push or pop, and after a pop it goes back to what it was before that push. So store "the minimum so far" next to each value; popping both stacks restores the previous minimum for free. Watch it in the AlgoLab Stack lesson (min stack).

**How to choose:** A second stack is the clearest O(1) answer. Storing pairs `[value, min so far]` in one stack is the same thing written differently, so use whichever you prefer. Scanning for the minimum breaks the O(1) rule.

**Edge cases:** duplicate minimums (push 2, 2, pop: the minimum is still 2), negative numbers.

---

## 81. Remove Nth Node From End of List (Medium), Pattern: Two Pointers n Apart + Dummy Head

**Problem:** Remove the n-th node from the end of a linked list and return its head.
`1→2→3→4→5, n = 2 → 1→2→3→5`

**Approach 1, two passes: count, then remove.**
```js
function removeNthCount(head, n) {
  let len = 0;
  for (let p = head; p; p = p.next) len++;
  const dummy = { next: head };
  let p = dummy;
  for (let i = 0; i < len - n; i++) p = p.next;
  p.next = p.next.next;
  return dummy.next;
}
```
- **Time: O(L).** Two passes.
- **Space: O(1).**

**Approach 2, one pass: keep a gap of n nodes.**
```js
function removeNthFromEnd(head, n) {
  const dummy = { next: head };
  let fast = dummy, slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;     // fast is n nodes ahead
  while (fast.next) { fast = fast.next; slow = slow.next; }
  slow.next = slow.next.next;                       // slow is just before the target
  return dummy.next;
}
```
- **Time: O(L).** One pass.
- **Space: O(1).**

**Why this works:** if `fast` starts n nodes ahead and both move together, then when `fast` is on the last node, `slow` is n nodes before it, which is right before the node to delete. The **dummy head** makes removing the first node (when n equals the length) the same as any other case.

**How to choose:** Two passes with a count are fine, and O(n). The one-pass version is the usual follow-up. In both, use a dummy head, because the node to remove may be the first one.

**Edge cases:** remove the head (n = length), remove the last node (n = 1), a one-node list.

---

## 82. Longest Repeating Character Replacement (Medium), Pattern: Sliding Window + Max Count

**Problem:** You can replace up to `k` characters. What is the longest substring that can become all one letter?
`s = "AABABBA", k = 1 → 4`

**Approach 1, brute force: every substring.**
```js
function characterReplacementBrute(s, k) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const count = {};
    let top = 0;
    for (let j = i; j < s.length; j++) {
      count[s[j]] = (count[s[j]] || 0) + 1;
      top = Math.max(top, count[s[j]]);
      if (j - i + 1 - top <= k) best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
```
- **Time: O(n²).**
- **Space: O(1)** for 26 letters.

**Approach 2, optimal: a window that never needs more than k replacements.**
```js
function characterReplacement(s, k) {
  const count = {};
  let left = 0, top = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    count[s[right]] = (count[s[right]] || 0) + 1;
    top = Math.max(top, count[s[right]]);
    while (right - left + 1 - top > k) count[s[left++]]--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
- **Time: O(n).**
- **Space: O(1)** (at most 26 counts).

**Why this works:** a window can become one letter when `window length − count of its most common letter ≤ k`: you replace everything else. Grow the window on the right; when it needs too many replacements, shrink from the left. `top` is never decreased: a stale, too-high `top` can only keep the window at its best length so far, never report a longer answer than really exists, so the result is still correct and the loop stays O(n).

**How to choose:** The window. If the reason for not lowering `maxCount` confuses you, recalculate it from the 26 counts: still O(n), and easier to defend. A correct version you can explain is worth more than the shorter one.

**Edge cases:** `k = 0`, `k` at least the string length, all the same letter.

---

## 83. Permutation in String (Medium), Pattern: Fixed-Size Sliding Window of Counts

**Problem:** Does `s2` contain a permutation (an anagram) of `s1` as a contiguous substring?
`s1 = "ab", s2 = "eidbaooo" → true` (`"ba"`)

**Approach 1, brute force: sort every window.**
```js
function checkInclusionBrute(s1, s2) {
  const key = [...s1].sort().join('');
  for (let i = 0; i + s1.length <= s2.length; i++)
    if ([...s2.slice(i, i + s1.length)].sort().join('') === key) return true;
  return false;
}
```
- **Time: O(n · m log m)** for n windows of length m.
- **Space: O(m).**

**Approach 2, optimal: slide a window and update counts.**
```js
function checkInclusion(s1, s2) {
  const m = s1.length;
  if (m > s2.length) return false;
  const need = new Array(26).fill(0), have = new Array(26).fill(0);
  const idx = (ch) => ch.charCodeAt(0) - 97;
  for (let i = 0; i < m; i++) { need[idx(s1[i])]++; have[idx(s2[i])]++; }
  let matches = 0;
  for (let c = 0; c < 26; c++) if (need[c] === have[c]) matches++;
  for (let i = m; i <= s2.length; i++) {
    if (matches === 26) return true;
    if (i === s2.length) break;
    for (const [c, d] of [[idx(s2[i]), 1], [idx(s2[i - m]), -1]]) {
      if (have[c] === need[c]) matches--;
      have[c] += d;
      if (have[c] === need[c]) matches++;
    }
  }
  return false;
}
```
- **Time: O(n + m).** Each step adds one letter and removes one.
- **Space: O(1).** Two arrays of 26.

**Why this works:** two strings are anagrams exactly when their letter counts match. Sliding the window by one changes only two counts, so you update the window instead of recounting it, and keep `matches` = how many of the 26 letters currently agree, so checking a window is O(1). This is Valid Anagram (10) on a sliding window (7).

**How to choose:** The window of counts. Sorting each window is fine for tiny inputs. If you need **every** position instead of yes or no, it is the same code with a list (130).

**Edge cases:** `s1` longer than `s2`, the match at the very start or end, repeated letters.

---

## 84. Subarray Sum Equals K (Medium), Pattern: Prefix Sum + Hash Map

**Problem:** Count the contiguous subarrays whose sum is exactly `k`. Numbers can be negative.
`[1,1,1], k = 2 → 2`, `[1,2,3], k = 3 → 2`

**Approach 1, brute force: every start, every end.**
```js
function subarraySumBrute(nums, k) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) if ((sum += nums[j]) === k) count++;
  }
  return count;
}
```
- **Time: O(n²).** (A running sum already avoids the O(n³) version that re-adds every subarray.)
- **Space: O(1).**

**Approach 2, optimal: count earlier prefix sums.**
```js
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);   // prefix sum -> how many times seen
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** the sum of `nums[i..j]` is `prefix[j+1] − prefix[i]`. It equals `k` exactly when an earlier prefix equals `sum − k`. So at each position, the number of subarrays ending here is the number of earlier prefixes with that value: a hash-map lookup. Start with `{0: 1}` so subarrays that start at index 0 count. A sliding window does **not** work here, because negative numbers mean growing the window can shrink the sum. Watch it in the AlgoLab Prefix Sum lesson.

**How to choose:** Prefix sums with a map. Do not use a sliding window here: with negative numbers or zeros, a bigger window does not mean a bigger sum. If all numbers are positive, the window works, and uses O(1) space.

**Edge cases:** negative numbers, zeros (`[0,0,0], k = 0 → 6`), `k = 0`.

---

## 85. Jump Game (Medium), Pattern: Greedy Farthest Reach

**Problem:** `nums[i]` is the maximum jump length from index `i`. Starting at index 0, can you reach the last index?
`[2,3,1,1,4] → true`, `[3,2,1,0,4] → false`

**Approach 1, dynamic programming: which indices are reachable?**
```js
function canJumpDP(nums) {
  const ok = new Array(nums.length).fill(false);
  ok[0] = true;
  for (let i = 0; i < nums.length; i++) {
    if (!ok[i]) continue;
    for (let j = i + 1; j <= Math.min(i + nums[i], nums.length - 1); j++) ok[j] = true;
  }
  return ok[nums.length - 1];
}
```
- **Time: O(n²)** when jumps are long.
- **Space: O(n).**

**Approach 2, optimal: track the farthest reachable index.**
```js
function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;        // stuck before reaching i
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** every index up to `reach` is reachable, because you can always jump *shorter* than the maximum. So you never need to know *which* jumps you took, only how far the reachable region extends. If you ever stand past `reach`, there is a gap you cannot cross. Greedy works because a larger reach is never worse.

**How to choose:** The greedy reach: one variable, one pass. The DP version is easier to find and is a good stepping stone. For the **number** of jumps, keep the same idea and add the end of the current jump.

**Edge cases:** one element (already there), a 0 at index 0, zeros that can be jumped over.

---

## Summary table (Part 7)

| # | Question | Brute force | Optimal | Time | Space |
|---|---|---|---|---|---|
| 71 | Longest Consecutive Sequence | Count up with `includes` O(n³) | Set, count from run starts | O(n) | O(n) |
| 72 | Spiral Matrix | Visited grid | Shrinking boundaries | O(m·n) | O(1) |
| 73 | Rotate Image | Rotated copy | Transpose + reverse rows | O(n²) | O(1) |
| 74 | Set Matrix Zeroes | Copy, O(m·n) space | First row/column as markers | O(m·n) | O(1) |
| 75 | Find Minimum in Rotated Sorted Array | Scan | Binary search vs right end | O(log n) | O(1) |
| 76 | Search a 2D Matrix | Scan every cell | Binary search on a flat index | O(log(m·n)) | O(1) |
| 77 | Koko Eating Bananas | Try every speed | Binary search on the answer | O(n log M) | O(1) |
| 78 | Daily Temperatures | Look ahead O(n²) | Monotonic stack | O(n) | O(n) |
| 79 | Evaluate Reverse Polish Notation | Repeated splicing O(n²) | Operand stack | O(n) | O(n) |
| 80 | Min Stack | Scan on getMin O(n) | Stack of minimums | O(1) each | O(n) |
| 81 | Remove Nth Node From End | Count, then walk | Gap of n + dummy head | O(L) | O(1) |
| 82 | Longest Repeating Character Replacement | All substrings O(n²) | Window + max count | O(n) | O(1) |
| 83 | Permutation in String | Sort every window | Sliding counts | O(n + m) | O(1) |
| 84 | Subarray Sum Equals K | All subarrays O(n²) | Prefix sums in a map | O(n) | O(n) |
| 85 | Jump Game | DP O(n²) | Greedy farthest reach | O(n) | O(1) |

Next: [Part 8](./GUIDE-8.md) covers trees, graphs, dynamic programming and backtracking.
