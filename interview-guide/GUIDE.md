# Coding Interview Guide: 8 Essential Questions

Eight easy and medium questions. Each one shows the brute-force idea, the better approach, **time and space complexity listed separately**, and why the pattern works. All code is in [`solutions.js`](./solutions.js) and is tested (`node interview-guide/solutions.js`).

**Not sure you are ready?** Read [Prepare first](./PREPARE.md): the topics these questions take for granted, with quick checks and a practice order.

**More questions:** see [Part 2](./GUIDE-2.md) for 11 more most-asked problems (linked lists, trees, DP, 3Sum, anagrams and more). The full learning path, all ten parts from easy to hard, is in the [README](../README.md).

## First, a 60-second complexity primer

| Term | Meaning | Example |
|---|---|---|
| **Time complexity** | How the **number of steps** grows as input size `n` grows | A loop over `n` items is O(n) |
| **Space complexity** | How the **extra memory** grows as `n` grows (not counting the input itself) | A hash map of `n` items is O(n) |

Growth rates, best to worst: `O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)`.

Rules of thumb:
- Nested loops over the same input → multiply (`n × n = O(n²)`).
- Sequential loops → add, then keep the biggest (`n + n = O(n)`).
- Halving the input each step → `O(log n)`.
- Sorting costs `O(n log n)`. If you sort first, that cost usually dominates.
- **Time and space often trade off.** A hash map spends O(n) space to cut O(n²) time to O(n). Interviewers like to hear you say this.

> **How to answer in an interview:** (1) state the brute force and its cost, (2) say what is wasted, (3) name the pattern that removes the waste, (4) give time and space separately, (5) test edge cases (empty input, one element, duplicates, negatives).

---

## 1. Two Sum (Easy), Pattern: Hash Map

**Problem:** Given `nums` and `target`, return indices of two numbers that add up to `target`.
`twoSum([2,7,11,15], 9) → [0,1]`

**Approach 1, brute force: try every pair.**
```js
function twoSumBrute(nums, target) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] + nums[j] === target) return [i, j];
  return [];
}
```
- **Time: O(n²).** Every element is paired with every later element.
- **Space: O(1).** No extra storage.

**Approach 2, optimal: one pass with a map of value → index; look up target − x.**
```js
function twoSum(nums, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
```
- **Time: O(n).** One loop. Map lookup and insert are O(1) on average.
- **Space: O(n).** In the worst case the map stores almost every element.

**Why this pattern?** The brute force wastes time *searching* for the partner of each number. A hash map turns "search the array" (O(n)) into "look up a key" (O(1)). Use it whenever you need to ask "have I seen X before?" or "how many times?".

**How to choose:** Use the hash map whenever the array is **not sorted** and you need positions. If the array is already sorted, two pointers do it in O(1) space (105). The brute force is fine to say first, and is even fine to use for a handful of numbers.

---

## 2. Valid Palindrome (Easy), Pattern: Two Pointers

**Problem:** Ignoring case and non-alphanumerics, is the string a palindrome?
`"A man, a plan, a canal: Panama" → true`

**Approach 1, simple: clean the string, reverse it, compare.**
```js
function isPalindromeSimple(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === clean.split('').reverse().join('');
}
```
- **Time: O(n).** Cleaning, reversing and comparing are each linear.
- **Space: O(n).** It builds a cleaned copy and a reversed copy.

**Approach 2, optimal: two pointers that skip non-alphanumerics, no copies.**
```js
function isPalindrome(s) {
  const isAlnum = c => /[a-z0-9]/i.test(c);
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (!isAlnum(s[l])) { l++; continue; }
    if (!isAlnum(s[r])) { r--; continue; }
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++; r--;
  }
  return true;
}
```
- **Time: O(n).** Each pointer moves inward and the two together visit each character at most once. It can also exit early on the first mismatch.
- **Space: O(1).** Only two integers.

**Why this pattern?** A palindrome is symmetric, so you only need to compare the two ends and move inward. You never need a reversed copy. Use two pointers for sorted arrays, pairs that sum to a value, and in-place reversal or partitioning.

*(Compare with `exercises/palindrome/index.js`: its `every` version compares all `n` characters, so it does twice the necessary work, and `split('')` allocates an O(n) array.)*

**How to choose:** Both are O(n), so memory decides. The clean-and-reverse version is short and good in real code. Interviewers usually follow with "without extra space?", so be ready to give the two pointers.

---

## 3. Valid Parentheses (Easy), Pattern: Stack

**Problem:** Given a string of `()[]{}`, is every bracket closed in the correct order?
`"{[]}" → true`, `"(]" → false`

**Approach 1, brute force: keep deleting matched pairs.**
```js
function validParenthesesReplace(s) {
  let before;
  do { before = s; s = s.replace('()', '').replace('[]', '').replace('{}', ''); } while (s !== before);
  return s === '';
}
```
- **Time: O(n²).** Up to n/2 rounds, and each one copies the string.
- **Space: O(n).**

**Approach 2, optimal: stack of open brackets; pop and match on each closer.**
```js
function validParentheses(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
}
```
- **Time: O(n).** Each character is pushed at most once and popped at most once.
- **Space: O(n).** For input like `"((((("` the stack holds every character.

**Why this pattern?** Brackets must close in **last-opened, first-closed** order. That is exactly what a stack (LIFO) gives you. A common brute force repeatedly deletes `"()"`, `"[]"` and `"{}"` pairs. That is O(n²) time because every deletion rescans the string. Use a stack for nested structures, undo, expression parsing, and "most recent unmatched thing" problems.

**How to choose:** Always the stack. A counter alone looks tempting and works for **one** kind of bracket, but it accepts `"(]"` and `"([)]"`. The delete-pairs version is a good way to explain what "matched" means before you improve it.

**Edge cases:** `")"` (pop from an empty stack gives `undefined`, which fails correctly) and `"(("` (stack not empty at the end).

---

## 4. Binary Search (Easy), Pattern: Divide and Conquer on Sorted Data

**Problem:** Find `target` in a **sorted** array. Return its index, or `-1`.

**Approach 1, brute force: scan left to right.**
```js
function linearSearch(nums, target) {
  for (let i = 0; i < nums.length; i++) if (nums[i] === target) return i;
  return -1;
}
```
- **Time: O(n).** It never uses the fact that the array is sorted.
- **Space: O(1).**

**Approach 2, recursive binary search.**
```js
function binarySearchRecursive(nums, target, lo = 0, hi = nums.length - 1) {
  if (lo > hi) return -1;
  const mid = lo + Math.floor((hi - lo) / 2);
  if (nums[mid] === target) return mid;
  return nums[mid] < target
    ? binarySearchRecursive(nums, target, mid + 1, hi)
    : binarySearchRecursive(nums, target, lo, mid - 1);
}
```
- **Time: O(log n).**
- **Space: O(log n)** for the call stack.

**Approach 3, optimal: binary search: halve the range each step.**
```js
function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
```
- **Time: O(log n).** The search range halves every iteration. 1,000,000 elements need about 20 steps.
- **Space: O(1).** Iterative, so only `lo`, `hi` and `mid`. (A recursive version uses O(log n) stack space. Mention this.)

**Why this pattern?** Sorted order lets you discard half the data with one comparison. If an interviewer says "sorted", "rotated sorted", or "find the minimum value that satisfies X", think binary search.

**How to choose:** Give the loop version: same speed as the recursion, with no call stack. A plain scan is the right choice when the array is **not** sorted and you search only once, because sorting first costs O(n log n), more than one scan.

**Gotcha:** `lo + (hi - lo) / 2` instead of `(lo + hi) / 2` avoids integer overflow in languages like Java and C++.

---

## 5. Best Time to Buy and Sell Stock (Easy), Pattern: Track a Running Minimum (One Pass)

**Problem:** `prices[i]` is the price on day `i`. Buy once, then sell on a later day. Return the max profit (0 if none).
`[7,1,5,3,6,4] → 5` (buy at 1, sell at 6)

**Approach 1, brute force: try every buy and sell pair.**
```js
function maxProfitBrute(prices) {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy++)
    for (let sell = buy + 1; sell < prices.length; sell++) best = Math.max(best, prices[sell] - prices[buy]);
  return best;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, better: store the best future selling price for each day.**
```js
function maxProfitSuffix(prices) {
  const bestSell = new Array(prices.length + 1).fill(-Infinity);   // highest price from day i on
  for (let i = prices.length - 1; i >= 0; i--) bestSell[i] = Math.max(prices[i], bestSell[i + 1]);
  return prices.reduce((best, p, i) => Math.max(best, bestSell[i] - p), 0);
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: one pass tracking the minimum price so far.**
```js
function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    minPrice = Math.min(minPrice, p);
    best = Math.max(best, p - minPrice);
  }
  return best;
}
```
- **Time: O(n).** One pass.
- **Space: O(1).** Two variables.

**Why this pattern?** For each day the best possible buy is the **cheapest price seen so far**. You don't need to remember every earlier price, only the minimum. Whenever the answer for position `i` depends on a summary of everything before it, keep a running summary (min, max, sum, count) instead of re-scanning.

**How to choose:** Give the running minimum. If you do not see it at once, the suffix array gets you to O(n) by a more direct route: "for each buy day, what is the best later price?". Then notice that walking forward with a minimum needs no array.

---

## 6. Maximum Subarray (Medium), Pattern: Kadane's Algorithm (Dynamic Programming)

**Problem:** Find the contiguous subarray with the largest sum.
`[-2,1,-3,4,-1,2,1,-5,4] → 6` (subarray `[4,-1,2,1]`)

**Approach 1, brute force: sum every subarray.**
```js
function maxSubArrayBrute(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) { sum += nums[j]; best = Math.max(best, sum); }
  }
  return best;
}
```
- **Time: O(n²)** with a running sum (O(n³) if you add up each subarray again).
- **Space: O(1).**

**Approach 2, better: prefix sums, minus the smallest earlier one.**
```js
function maxSubArrayPrefix(nums) {
  let sum = 0, smallest = 0, best = -Infinity;
  for (const x of nums) {
    sum += x;                                 // sum of everything up to here
    best = Math.max(best, sum - smallest);    // drop the worst prefix
    smallest = Math.min(smallest, sum);
  }
  return best;
}
```
- **Time: O(n).**
- **Space: O(1).** It is Best Time to Buy and Sell Stock (5) on the prefix sums.

**Approach 3, optimal: Kadane: extend or restart at each index.**
```js
function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]); // extend, or start fresh
    best = Math.max(best, cur);
  }
  return best;
}
```
- **Time: O(n).** One pass.
- **Space: O(1).** Two variables.

**Why this pattern?** At each element you make one decision: *extend the previous subarray, or start a new one here*. If the running sum so far is negative, it can only hurt, so drop it. This is dynamic programming: the best subarray **ending at `i`** depends only on the best ending at `i-1`, so you keep one number instead of a table.

**How to choose:** Give Kadane. The prefix version is also O(n) and is useful if you already think in prefix sums. Kadane is easier to extend when the question asks for the actual subarray (remember where you last started fresh) or for products (112).

**Edge case:** all negatives (`[-3,-1,-2] → -1`). Initialising `best = 0` is the classic bug, so start from `nums[0]`.

---

## 7. Longest Substring Without Repeating Characters (Medium), Pattern: Sliding Window

**Problem:** Length of the longest substring with no repeated character.
`"abcabcbb" → 3` (`"abc"`)

**Approach 1, brute force: extend from every start until a repeat.**
```js
function longestUniqueBrute(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length && !seen.has(s[j]); j++) { seen.add(s[j]); best = Math.max(best, seen.size); }
  }
  return best;
}
```
- **Time: O(n · min(n, k))**, where `k` is the alphabet size. Testing each substring from scratch would be O(n³).
- **Space: O(min(n, k)).**

**Approach 2, a window with a set.**
```js
function longestUniqueSet(s) {
  const window = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (window.has(s[right])) window.delete(s[left++]);   // shrink until the repeat is gone
    window.add(s[right]);
    best = Math.max(best, window.size);
  }
  return best;
}
```
- **Time: O(n).** Each character enters and leaves the set at most once.
- **Space: O(min(n, k)).**

**Approach 3, optimal: sliding window with a map of last positions.**
```js
function lengthOfLongestSubstring(s) {
  const lastSeen = new Map(); // char -> last index
  let start = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    if (lastSeen.has(s[i]) && lastSeen.get(s[i]) >= start)
      start = lastSeen.get(s[i]) + 1;       // jump past the duplicate
    lastSeen.set(s[i], i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}
```
- **Time: O(n).** The right edge `i` moves forward once. The left edge `start` only ever jumps forward, so nothing is re-scanned.
- **Space: O(min(n, k)).** The map holds at most one entry per distinct character. `k` is the alphabet size, so for ASCII this is effectively **O(1)** (at most about 128 keys).

**Why this pattern?** You are looking for the best *contiguous range*. Instead of testing every range, keep a window `[start, i]` that is always valid and slide it. Use a sliding window for "longest/shortest subarray or substring such that…" and fixed-size "max sum of `k` elements".

**How to choose:** The set version is the easiest window to write correctly, so start there if you are nervous. The map version jumps straight past the repeat instead of stepping, but both are O(n). Say that, and pick the one you can write without bugs.

**Gotcha:** the `>= start` check. In `"abba"`, the last `a` was seen at index 0, which is outside the current window, so it must not move `start` backwards.

---

## 8. Merge Intervals (Medium), Pattern: Sort, Then Sweep

**Problem:** Merge all overlapping intervals.
`[[1,3],[2,6],[8,10],[15,18]] → [[1,6],[8,10],[15,18]]`

**Brute force:** repeatedly compare every pair and merge until nothing changes. **Time O(n²) or worse, Space O(n).**

**Approach 1, brute force: merge any two that overlap, and start again.**
```js
function mergeIntervalsBrute(intervals) {
  const out = intervals.map((x) => [...x]);
  for (let i = 0; i < out.length; i++)
    for (let j = i + 1; j < out.length; j++)
      if (out[i][0] <= out[j][1] && out[j][0] <= out[i][1]) {
        out[i] = [Math.min(out[i][0], out[j][0]), Math.max(out[i][1], out[j][1])];
        out.splice(j, 1);
        i = -1;                                 // the merged interval may now touch others
        break;
      }
  return out;
}
```
- **Time: O(n³)** in the worst case: up to n merges, each after an O(n²) scan.
- **Space: O(n).** The result is not sorted.

**Approach 2, optimal: sort by start, then one sweep.**
```js
function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [sorted[0].slice()];
  for (let i = 1; i < sorted.length; i++) {
    const last = out[out.length - 1];
    if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);
    else out.push(sorted[i].slice());
  }
  return out;
}
```
- **Time: O(n log n).** Sorting dominates. The sweep after it is O(n).
- **Space: O(n).** The sorted copy and the output. (If you sort in place and only count the output, say so. Space is O(n) for the output regardless.)

**Why this pattern?** Once intervals are sorted by start, any interval that overlaps the current merged one must be **adjacent** to it. You compare only with the last merged interval instead of with all of them. "Sort first to create structure, then do one linear pass" is one of the most reusable ideas in interviews (also used for meeting rooms, non-overlapping intervals, and 3Sum).

**How to choose:** Sort and sweep. The repeated merging shows what the task is but is far too slow. If the input is **already sorted**, skip the sort and it becomes O(n). To insert just one interval, see 116.

**Edge case:** `[[1,4],[4,5]]` touches at a boundary, so use `<=` to merge. `[[1,10],[2,3]]` has one interval fully inside another, which is why the code uses `Math.max` for the end.

---

## Summary table

| # | Question | Pattern | Time (better) | Space (better) | Brute force time |
|---|---|---|---|---|---|
| 1 | Two Sum | Hash map | O(n) | O(n) | O(n²) |
| 2 | Valid Palindrome | Two pointers | O(n) | O(1) | O(n), but O(n) space |
| 3 | Valid Parentheses | Stack | O(n) | O(n) | O(n²) |
| 4 | Binary Search | Halving a sorted range | O(log n) | O(1) | O(n) |
| 5 | Buy/Sell Stock | Running minimum | O(n) | O(1) | O(n²) |
| 6 | Max Subarray | Kadane / DP | O(n) | O(1) | O(n²) |
| 7 | Longest Unique Substring | Sliding window | O(n) | O(min(n,k)) | O(n³) |
| 8 | Merge Intervals | Sort + sweep | O(n log n) | O(n) | O(n³) |

## How to pick a pattern (cheat sheet)

| If you see… | Try… |
|---|---|
| "Have I seen this?", counting, pairs that match | **Hash map / set** |
| Sorted array, or comparing from both ends | **Two pointers** |
| Contiguous subarray or substring with a constraint | **Sliding window** |
| Matching or nested structure, "most recent" | **Stack** |
| Sorted, or "minimum value that works" | **Binary search** |
| Best answer ending at position `i` builds on `i-1` | **DP / running summary (Kadane)** |
| Overlaps, ordering, or scheduling | **Sort first, then sweep** |

## Practice tip

For every problem, say out loud: *"Brute force is O(?) because ___. The waste is ___. Pattern ___ removes it. Final: time O(?), space O(?)."* Interviewers score that reasoning as much as the working code.
