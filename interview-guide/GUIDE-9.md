# Coding Interview Guide, Part 9: 20 Array Questions, Easy to Hard

Arrays are the most common topic in coding interviews, so this part gives you volume on them: 20 questions in rising difficulty. Every question is solved in **two or three ways**, and ends with **How to choose**, which tells you which answer to give and what would change your mind. Code is in [`solutions9.js`](./solutions9.js) and is tested (`node interview-guide/solutions9.js`), including checks that all the ways agree on random inputs.

**Prepare first:** read topics 1 to 12 of [Prepare first](./PREPARE.md) and do their self-checks. **Before this part:** [Part 1](./GUIDE.md) and [Part 2](./GUIDE-2.md). **After it:** [Part 10](./GUIDE-10.md), the same for strings.

| Questions | Topic to be comfortable with first |
|---|---|
| 101 Contains Duplicate II, 102 Numbers Disappeared | Hash maps and sets |
| 103 Pascal's Triangle, 104 Stock II | Loops and running values |
| 105 Two Sum II, 106 Rotate Array, 107 Sort Colors, 108 3Sum Closest | Two pointers |
| 109 Minimum Size Subarray Sum, 110 Max Consecutive Ones III | Sliding window |
| 111 First and Last Position, 114 Find the Duplicate | Binary search |
| 112 Maximum Product Subarray, 115 Gas Station | Running best (Kadane) and greedy |
| 113 Next Permutation, 120 First Missing Positive | In-place array work |
| 116 Insert Interval, 117 Non-overlapping Intervals, 118 Meeting Rooms II | Sorting and intervals |
| 119 Valid Sudoku | Matrix indexing |

---

## 101. Contains Duplicate II (Easy), Pattern: Hash Map of Last Positions

**Problem:** Are there two **equal** values whose indices are at most `k` apart?
`[1,2,3,1], k = 3 → true` and `[1,2,3,1,2,3], k = 2 → false`

**Approach 1, brute force: compare each value with the next `k` values.**
```js
function containsNearbyDuplicateBrute(nums, k) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j <= i + k && j < nums.length; j++)
      if (nums[i] === nums[j]) return true;
  return false;
}
```
- **Time: O(n · min(n, k)).**
- **Space: O(1).**

**Approach 2, optimal: remember the last index of each value.**
```js
function containsNearbyDuplicateMap(nums, k) {
  const last = new Map();                          // value -> most recent index
  for (let i = 0; i < nums.length; i++) {
    if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}
```
- **Time: O(n).**
- **Space: O(n)**, one entry per distinct value.

**Approach 3, optimal with less memory: a set holding only the last `k` values.**
```js
function containsNearbyDuplicate(nums, k) {
  const near = new Set();                          // the last k values
  for (let i = 0; i < nums.length; i++) {
    if (near.has(nums[i])) return true;
    near.add(nums[i]);
    if (near.size > k) near.delete(nums[i - k]);   // slide: forget the oldest
  }
  return false;
}
```
- **Time: O(n).**
- **Space: O(min(n, k)).**

**Why this works:** only the most recent copy of a value matters, because any older copy is further away. The set version goes one step further: a value more than `k` positions back can never help again, so it is deleted.

**How to choose:** The map is the easiest to explain and to get right, so write it first. Offer the set when the interviewer asks about memory, because it holds at most `k` values. The brute force is only acceptable when `k` is tiny.

**Edge cases:** `k = 0` (always false), `k` larger than the array, three or more copies of one value.

---

## 102. Find All Numbers Disappeared in an Array (Easy), Pattern: Use the Array as Its Own Checklist

**Problem:** `nums` has `n` values, each from `1` to `n`. Return the values in that range that are missing.
`[4,3,2,7,8,2,3,1] → [5,6]`

**Approach 1, brute force: look for every value.**
```js
function findDisappearedBrute(nums) {
  const out = [];
  for (let v = 1; v <= nums.length; v++) if (!nums.includes(v)) out.push(v);
  return out;
}
```
- **Time: O(n²).**
- **Space: O(1)** besides the output.

**Approach 2, better: put the values in a set.**
```js
function findDisappearedSet(nums) {
  const have = new Set(nums), out = [];
  for (let v = 1; v <= nums.length; v++) if (!have.has(v)) out.push(v);
  return out;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: mark "seen" by making a number negative.**
```js
function findDisappearedNumbers(nums) {
  for (const x of nums) {
    const slot = Math.abs(x) - 1;                  // value v is recorded at index v - 1
    if (nums[slot] > 0) nums[slot] = -nums[slot];
  }
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] > 0) out.push(i + 1);              // never marked, so i + 1 is missing
    nums[i] = Math.abs(nums[i]);                   // put the input back
  }
  return out;
}
```
- **Time: O(n).**
- **Space: O(1)** besides the output.

**Why this works:** the values `1..n` match the indices `0..n-1`, so the array can act as its own list of yes/no flags. The sign of `nums[v - 1]` stores "I saw v", and the number itself is still there under the sign.

**How to choose:** Give the set version first: it is clear and does not change the input. Move to the sign trick when the interviewer asks for O(1) extra space, and say out loud that it changes the array while it runs. The signal for it is always the same: values limited to `1..n`.

**Edge cases:** nothing missing, every value the same, one element.

---

## 103. Pascal's Triangle (Easy), Pattern: Build Each Row from the One Before

**Problem:** Return the first `numRows` rows of Pascal's triangle, where each number is the sum of the two above it.
`5 → [[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]`

**Approach 1, brute force: compute each cell recursively from its definition.**
```js
function pascalRecursive(numRows) {
  const cell = (r, c) => (c === 0 || c === r ? 1 : cell(r - 1, c - 1) + cell(r - 1, c));
  return Array.from({ length: numRows }, (_, r) => Array.from({ length: r + 1 }, (_, c) => cell(r, c)));
}
```
- **Time: O(2ⁿ).** The same cells are computed again and again.
- **Space: O(n)** for the recursion, besides the output.

**Approach 2, optimal: a formula inside each row.**
```js
function pascalFormula(numRows) {
  const out = [];
  for (let r = 0; r < numRows; r++) {
    const row = [1];
    for (let c = 1; c <= r; c++) row.push((row[c - 1] * (r - c + 1)) / c);
    out.push(row);
  }
  return out;
}
```
- **Time: O(n²).**
- **Space: O(1)** besides the output.

**Approach 3, optimal: add neighbours in the previous row.**
```js
function generate(numRows) {
  const out = [];
  for (let r = 0; r < numRows; r++) {
    const row = new Array(r + 1).fill(1);          // the ends are always 1
    for (let c = 1; c < r; c++) row[c] = out[r - 1][c - 1] + out[r - 1][c];
    out.push(row);
  }
  return out;
}
```
- **Time: O(n²)**, the number of cells.
- **Space: O(1)** besides the output.

**Why this works:** the previous row is already finished when you need it, so each cell costs one addition. That is dynamic programming in its simplest form.

**How to choose:** Give the previous-row version: it follows the problem statement word for word and uses only addition. The formula is worth it when you are asked for **one** row (Pascal's Triangle II), because it needs no other rows. The recursion is only there to show what is being repeated.

**Edge cases:** `numRows = 1` and `2`, where the inner loop never runs.

---

## 104. Best Time to Buy and Sell Stock II (Medium), Pattern: Add Up Every Rise

**Problem:** You may buy and sell as many times as you like, holding at most one share. Return the largest profit.
`[7,1,5,3,6,4] → 7` (buy at 1, sell at 5; buy at 3, sell at 6)

**Approach 1, brute force: try both choices each day.**
```js
function maxProfitIIBrute(prices, day = 0, holding = false) {
  if (day === prices.length) return 0;
  const wait = maxProfitIIBrute(prices, day + 1, holding);
  const act = (holding ? prices[day] : -prices[day]) + maxProfitIIBrute(prices, day + 1, !holding);
  return Math.max(wait, act);
}
```
- **Time: O(2ⁿ).**
- **Space: O(n)** for the recursion.

**Approach 2, better: keep the best cash for the two states.**
```js
function maxProfitIIStates(prices) {
  let free = 0, holding = -Infinity;               // best cash without a share, and with one
  for (const p of prices) [free, holding] = [Math.max(free, holding + p), Math.max(holding, free - p)];
  return free;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 3, optimal: collect every day-to-day rise.**
```js
function maxProfitII(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) profit += Math.max(0, prices[i] - prices[i - 1]);
  return profit;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** a long rise from 1 to 5 is the same money as the small rises inside it added together. So you never have to decide where a rise starts or ends: take every positive step and skip every negative one.

**How to choose:** Give the rises version here, with the one-sentence reason above. Keep the two-state version in your pocket: when a follow-up adds a fee, a cooldown day or a limit on trades, the simple sum breaks and the states still work with one extra line.

**Edge cases:** falling prices all the way (0), one day, equal prices.

---

## 105. Two Sum II - Input Array Is Sorted (Medium), Pattern: Two Pointers from Both Ends

**Problem:** `numbers` is sorted. Return the **1-based** positions of the two numbers that add up to `target`. There is exactly one answer, and you must use O(1) extra space.
`[2,7,11,15], target 9 → [1,2]`

**Approach 1, brute force: try every pair.**
```js
function twoSumSortedBrute(numbers, target) {
  for (let i = 0; i < numbers.length; i++)
    for (let j = i + 1; j < numbers.length; j++)
      if (numbers[i] + numbers[j] === target) return [i + 1, j + 1];
  return [];
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, better: binary search for each partner.**
```js
function twoSumSortedSearch(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    const need = target - numbers[i];
    let lo = i + 1, hi = numbers.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (numbers[mid] === need) return [i + 1, mid + 1];
      if (numbers[mid] < need) lo = mid + 1; else hi = mid - 1;
    }
  }
  return [];
}
```
- **Time: O(n log n).**
- **Space: O(1).**

**Approach 3, optimal: move one end at a time.**
```js
function twoSumSorted(numbers, target) {
  let l = 0, r = numbers.length - 1;
  while (l < r) {
    const sum = numbers[l] + numbers[r];
    if (sum === target) return [l + 1, r + 1];
    if (sum < target) l++; else r--;               // too small: raise it; too big: lower it
  }
  return [];
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** if the sum is too small, `numbers[l]` is already paired with the largest value left, so it can never reach the target: drop it. The mirror argument drops `numbers[r]` when the sum is too big. Every step removes one number for good.

**How to choose:** Sorted input means two pointers. If the input were **not** sorted, use the hash map from Two Sum (1) in O(n) time instead of sorting, because sorting costs O(n log n) and loses the original positions. Binary search is a fair second answer, but it is slower and longer.

**Edge cases:** negative numbers, two equal numbers, the answer at both ends. Remember the positions start at 1.

---

## 106. Rotate Array (Medium), Pattern: Three Reversals

**Problem:** Move every element `k` places to the right, **in place**. Elements that fall off the end come back at the front.
`[1,2,3,4,5,6,7], k = 3 → [5,6,7,1,2,3,4]`

**Approach 1, brute force: rotate by one, `k` times.**
```js
function rotateArrayOneByOne(nums, k) {
  k %= nums.length;
  for (let step = 0; step < k; step++) nums.unshift(nums.pop());
}
```
- **Time: O(n · k).** Each `unshift` moves every element.
- **Space: O(1).**

**Approach 2, better: write each element to its final index in a copy.**
```js
function rotateArrayCopy(nums, k) {
  const n = nums.length, copy = nums.slice();
  for (let i = 0; i < n; i++) nums[(i + k) % n] = copy[i];
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: reverse everything, then reverse each part.**
```js
function rotateArray(nums, k) {
  const reverse = (l, r) => { while (l < r) { [nums[l], nums[r]] = [nums[r], nums[l]]; l++; r--; } };
  k %= nums.length;                                // rotating n times changes nothing
  reverse(0, nums.length - 1);
  reverse(0, k - 1);
  reverse(k, nums.length - 1);
}
```
- **Time: O(n).** Each element is swapped at most twice.
- **Space: O(1).**

**Why this works:** reversing the whole array puts the last `k` elements in front, but backwards, and the rest behind them, also backwards. Reversing each part fixes its order. `1234567` becomes `7654321`, then `567` and `1234`.

**How to choose:** Say the copy version first, because `(i + k) % n` is easy to see and easy to test. If "in place" or "O(1) space" is required, which is usual, finish with the three reversals. Avoid `unshift` in a loop: it looks short but hides an O(n) cost.

**Edge cases:** `k = 0`, `k` larger than the length, one element. Forgetting `k %= n` is the most common bug.

---

## 107. Sort Colors (Medium), Pattern: Dutch National Flag

**Problem:** An array holds only `0`, `1` and `2`. Sort it in place without a library sort.
`[2,0,2,1,1,0] → [0,0,1,1,2,2]`

**Approach 1, simple: use the built-in sort.**
```js
function sortColorsLibrary(nums) {
  nums.sort((a, b) => a - b);
}
```
- **Time: O(n log n).**
- **Space: O(log n) to O(n)**, depending on the engine.

**Approach 2, better: count each color, then rewrite the array.**
```js
function sortColorsCount(nums) {
  const count = [0, 0, 0];
  for (const x of nums) count[x]++;
  let i = 0;
  for (let color = 0; color < 3; color++) while (count[color]-- > 0) nums[i++] = color;
}
```
- **Time: O(n)**, two passes.
- **Space: O(1).**

**Approach 3, optimal: one pass with three regions.**
```js
function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;    // [0, low) are 0s, [low, mid) are 1s, (high, end] are 2s
  while (mid <= high) {
    if (nums[mid] === 0) { [nums[low], nums[mid]] = [nums[mid], nums[low]]; low++; mid++; }
    else if (nums[mid] === 1) mid++;
    else { [nums[mid], nums[high]] = [nums[high], nums[mid]]; high--; }
  }
}
```
- **Time: O(n)**, one pass.
- **Space: O(1).**

**Why this works:** everything between `mid` and `high` is unknown, and each step makes that region one smaller. After swapping with `high`, `mid` stays still, because the value that just arrived has not been looked at yet. After swapping with `low` it can move, because the value from `low` was a 1 that you already checked.

**How to choose:** Counting is a perfectly good O(n) answer and is hard to get wrong, so give it if you are unsure. Finish with the three regions when asked for **one pass**, or when the items are objects with a color, since you cannot recreate objects from counts.

**Edge cases:** only one color, already sorted, reverse sorted, one element.

---

## 108. 3Sum Closest (Medium), Pattern: Sort, Fix One, Two Pointers

**Problem:** Return the sum of three numbers from `nums` that is closest to `target`.
`[-1,2,1,-4], target 1 → 2` (-1 + 2 + 1)

**Approach 1, brute force: try every triplet.**
```js
function threeSumClosestBrute(nums, target) {
  let best = Infinity;
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      for (let k = j + 1; k < nums.length; k++) {
        const sum = nums[i] + nums[j] + nums[k];
        if (Math.abs(sum - target) < Math.abs(best - target)) best = sum;
      }
  return best;
}
```
- **Time: O(n³).**
- **Space: O(1).**

**Approach 2, optimal: sort, fix the first number, close in on the other two.**
```js
function threeSumClosest(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  let best = a[0] + a[1] + a[2];
  for (let i = 0; i < a.length - 2; i++) {
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum === target) return sum;              // cannot get closer than this
      if (Math.abs(sum - target) < Math.abs(best - target)) best = sum;
      if (sum < target) l++; else r--;
    }
  }
  return best;
}
```
- **Time: O(n²).**
- **Space: O(n)** for the sorted copy.

**Why this works:** it is 3Sum (18) with a different goal. The pointers move for the same reason: when the sum is too small, only a bigger left value can help. The difference is that you record the best sum on every step, not only on an exact match.

**How to choose:** Give the two-pointer version. Mention the brute force only to say what it wastes. A hash set, which works for exact 3Sum, does not help here: a set answers "is this value present?", not "what is the nearest value?".

**Edge cases:** exactly three numbers, all equal numbers, a target far outside the range. Start `best` from a real triplet, not from 0.

---

## 109. Minimum Size Subarray Sum (Medium), Pattern: Sliding Window That Shrinks

**Problem:** All numbers are **positive**. Return the length of the shortest subarray whose sum is at least `target`, or 0 if there is none.
`target 7, [2,3,1,2,4,3] → 2` (`[4,3]`)

**Approach 1, brute force: extend from every start.**
```js
function minSubArrayLenBrute(target, nums) {
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum >= target) { best = Math.min(best, j - i + 1); break; }
    }
  }
  return best === Infinity ? 0 : best;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, better: prefix sums and binary search.**
```js
function minSubArrayLenSearch(target, nums) {
  const prefix = [0];
  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let lo = i + 1, hi = prefix.length;            // first end with prefix[end] >= prefix[i] + target
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (prefix[mid] >= prefix[i] + target) hi = mid; else lo = mid + 1;
    }
    if (lo < prefix.length) best = Math.min(best, lo - i);
  }
  return best === Infinity ? 0 : best;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 3, optimal: grow the window, then shrink it while it is still big enough.**
```js
function minSubArrayLen(target, nums) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {                        // valid: record it, then try a shorter one
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}
```
- **Time: O(n).** Each index enters the window once and leaves it at most once.
- **Space: O(1).**

**Why this works:** because every number is positive, adding always raises the sum and removing always lowers it. So once a window is big enough, making it longer from the same start can never help, and you can safely move `left`.

**How to choose:** The sliding window is the answer, **as long as you say "all positive" out loud**. With negative numbers the window argument breaks: for an exact sum use prefix sums with a hash map (84). Binary search on prefix sums is the usual follow-up ("can you do O(n log n)?"), so know that it exists.

**Edge cases:** the whole array is too small (0), one element is enough (1), an exact match at the end.

---

## 110. Max Consecutive Ones III (Medium), Pattern: Longest Window with at Most k Zeros

**Problem:** An array holds only 0s and 1s. You may flip at most `k` zeros to ones. Return the length of the longest run of ones you can get.
`[1,1,1,0,0,0,1,1,1,1,0], k = 2 → 6`

**Approach 1, brute force: extend from every start until too many zeros.**
```js
function longestOnesBrute(nums, k) {
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    let zeros = 0;
    for (let j = i; j < nums.length; j++) {
      if (nums[j] === 0) zeros++;
      if (zeros > k) break;
      best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, better: use the positions of the zeros.**
```js
function longestOnesZeros(nums, k) {
  const zeros = [-1];                              // fake zeros just outside both ends
  nums.forEach((x, i) => { if (x === 0) zeros.push(i); });
  zeros.push(nums.length);
  if (zeros.length - 2 <= k) return nums.length;
  let best = 0;
  for (let i = 0; i + k + 1 < zeros.length; i++) best = Math.max(best, zeros[i + k + 1] - zeros[i] - 1);
  return best;
}
```
- **Time: O(n).**
- **Space: O(z)**, where `z` is the number of zeros.

**Approach 3, optimal: a window that holds at most `k` zeros.**
```js
function longestOnes(nums, k) {
  let left = 0, zeros = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) if (nums[left++] === 0) zeros--;   // shrink until the rule holds again
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** "flip at most `k` zeros" is the same as "a window containing at most `k` zeros". Restating the problem like that is the whole trick. After that it is the standard longest-window loop.

**How to choose:** Give the window. It needs no extra memory and the same loop solves Longest Repeating Character Replacement (82) and "at most k distinct" questions. The zero-positions idea is neat and also O(n), but it is specific to this question.

**Edge cases:** `k = 0`, no zeros, all zeros, `k` larger than the number of zeros.

---

## 111. Find First and Last Position of Element in Sorted Array (Medium), Pattern: Lower Bound, Twice

**Problem:** `nums` is sorted. Return the first and last index of `target`, or `[-1,-1]`, in O(log n).
`[5,7,7,8,8,10], target 8 → [3,4]`

**Approach 1, brute force: scan.**
```js
const searchRangeScan = (nums, target) => [nums.indexOf(target), nums.lastIndexOf(target)];
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 2, a trap: find one copy, then walk outward.**
```js
function searchRangeExpand(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) {
      let first = mid, last = mid;
      while (nums[first - 1] === target) first--;
      while (nums[last + 1] === target) last++;
      return [first, last];
    }
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return [-1, -1];
}
```
- **Time: O(n)** in the worst case: if every value equals the target, the walk visits all of them.
- **Space: O(1).**

**Approach 3, optimal: two boundary searches.**
```js
function searchRange(nums, target) {
  const lowerBound = (x) => {                      // first index whose value is >= x
    let lo = 0, hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
  };
  const first = lowerBound(target);
  if (nums[first] !== target) return [-1, -1];
  return [first, lowerBound(target + 1) - 1];      // just before the first larger integer
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** a boundary search does not stop when it sees the target. It keeps halving until only the first index with "value ≥ x" is left. The last copy of 8 sits just before the first value that is at least 9.

**How to choose:** Give the two boundary searches, because O(log n) is part of the question. Do mention the walk-outward version and its O(n) worst case: noticing that trap is what the interviewer is testing. `lowerBound` is worth memorising, since it also gives you insert positions and counts (`last - first + 1`).

**Edge cases:** empty array, target missing, one copy, every element equal, target at either end.

---

## 112. Maximum Product Subarray (Medium), Pattern: Track the Best and the Worst

**Problem:** Return the largest product of a contiguous subarray.
`[2,3,-2,4] → 6` and `[-2,3,-4] → 24`

**Approach 1, brute force: every subarray with a running product.**
```js
function maxProductBrute(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let product = 1;
    for (let j = i; j < nums.length; j++) {
      product *= nums[j];
      best = Math.max(best, product);
    }
  }
  return best;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, optimal: multiply from both ends.**
```js
function maxProductEnds(nums) {
  let best = -Infinity, fromLeft = 1, fromRight = 1;
  for (let i = 0; i < nums.length; i++) {
    fromLeft = (fromLeft || 1) * nums[i];                    // restart after a zero
    fromRight = (fromRight || 1) * nums[nums.length - 1 - i];
    best = Math.max(best, fromLeft, fromRight);
  }
  return best;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 3, optimal: the largest and smallest product ending here.**
```js
function maxProduct(nums) {
  let hi = nums[0], lo = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i], options = [x, hi * x, lo * x];
    hi = Math.max(...options);
    lo = Math.min(...options);                     // a very negative number may become the best later
    best = Math.max(best, hi);
  }
  return best;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** this is Kadane (6) with one extra fact: multiplying by a negative number swaps largest and smallest. So today's worst product can be tomorrow's best, and you have to carry both.

**How to choose:** Give the largest-and-smallest version, because you can build it live from Maximum Subarray: "what changes when I multiply? The sign can flip, so I keep the minimum too." The both-ends version is shorter but its reason (the best answer always touches an end of a zero-free block) is harder to prove under pressure.

**Edge cases:** zeros, one negative number, an even and an odd number of negatives, one element.

---

## 113. Next Permutation (Medium), Pattern: Find the Drop, Swap, Reverse

**Problem:** Rearrange `nums` in place into the next larger order in dictionary order. If it is already the largest, return to the smallest.
`[1,2,3] → [1,3,2]` and `[3,2,1] → [1,2,3]`

**Approach 1, brute force: list every permutation in order and take the next one.**
```js
function nextPermutationBrute(nums) {
  const all = [], sorted = [...nums].sort((a, b) => a - b), used = sorted.map(() => false), path = [];
  (function build() {
    if (path.length === sorted.length) { all.push([...path]); return; }
    for (let i = 0; i < sorted.length; i++) {
      if (used[i] || (i > 0 && sorted[i] === sorted[i - 1] && !used[i - 1])) continue;
      used[i] = true; path.push(sorted[i]); build(); path.pop(); used[i] = false;
    }
  })();
  const at = all.findIndex((p) => p.every((x, i) => x === nums[i]));
  all[(at + 1) % all.length].forEach((x, i) => { nums[i] = x; });
}
```
- **Time: O(n · n!).** Impossible past about 10 numbers.
- **Space: O(n · n!).**

**Approach 2, optimal: change as little as possible, as far right as possible.**
```js
function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;    // 1. from the right, find the first drop
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;                // 2. the smallest value on the right that is bigger
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  let l = i + 1, r = nums.length - 1;              // 3. the tail is descending: reverse it
  while (l < r) { [nums[l], nums[r]] = [nums[r], nums[l]]; l++; r--; }
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** read `1 3 5 4 2` like a number. The tail `5 4 2` is already as large as it can be, so the change must happen at `3`. Swap it with the next bigger value on its right (`4`), then make the tail as small as possible. The tail is still descending after the swap, so reversing it sorts it: `1 4 2 3 5`.

**How to choose:** Only the O(n) version is usable, so use the brute force in one sentence as a definition ("the next one in sorted order") and move on. If you blank on the steps, write out `1 2 3 → 1 3 2 → 2 1 3 → 2 3 1` on the board and watch which digit changes: you can rediscover all three steps from that.

**Edge cases:** fully descending (wraps to ascending), repeated values (that is why the tests are `>=` and `<=`), one element.

---

## 114. Find the Duplicate Number (Medium), Pattern: Fast and Slow Pointers on an Array

**Problem:** `nums` has `n + 1` values, each from `1` to `n`. One value is repeated (two or more times). Find it without changing the array and with O(1) extra space.
`[1,3,4,2,2] → 2`

**Approach 1, simple: remember what you have seen.**
```js
function findDuplicateSet(nums) {
  const seen = new Set();
  for (const x of nums) { if (seen.has(x)) return x; seen.add(x); }
  return -1;
}
```
- **Time: O(n).**
- **Space: O(n).** Breaks the memory rule.

**Approach 2, better: binary search on the value.**
```js
function findDuplicateCount(nums) {
  let lo = 1, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    let atMost = 0;
    for (const x of nums) if (x <= mid) atMost++;
    if (atMost > mid) hi = mid; else lo = mid + 1; // more than mid values fit in 1..mid: a repeat is there
  }
  return lo;
}
```
- **Time: O(n log n).**
- **Space: O(1).**

**Approach 3, optimal: treat each value as "go to this index".**
```js
function findDuplicate(nums) {
  let slow = nums[0], fast = nums[nums[0]];
  while (slow !== fast) { slow = nums[slow]; fast = nums[nums[fast]]; }   // meet inside the loop
  slow = 0;
  while (slow !== fast) { slow = nums[slow]; fast = nums[fast]; }         // meet at the entrance
  return slow;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** following `i → nums[i]` from index 0 walks a linked list that never ends, so it must enter a loop. Two different indices hold the duplicate, so two arrows point at the same place: that is the loop's entrance. It is Linked List Cycle (13) in disguise, plus the step that finds where the loop begins.

**How to choose:** Start with the set and say which rule it breaks. The binary search on values is the best one to **invent** in an interview, because the counting argument is easy to explain. Give fast and slow pointers if you know them: they are the expected best answer. Sorting or the sign trick from 102 are not allowed here, because both change the array.

**Edge cases:** the smallest input `[1,1]`, a value repeated many times (`[3,3,3,3]`), the duplicate being 1 or `n`.

---

## 115. Gas Station (Medium), Pattern: Greedy Restart

**Problem:** Stations are in a circle. Station `i` gives `gas[i]`, and driving to the next one costs `cost[i]`. Return the start that lets you drive the full circle, or -1. If an answer exists, it is unique.
`gas [1,2,3,4,5], cost [3,4,5,1,2] → 3`

**Approach 1, brute force: simulate from every station.**
```js
function canCompleteCircuitBrute(gas, cost) {
  const n = gas.length;
  for (let start = 0; start < n; start++) {
    let tank = 0, step = 0;
    while (step < n) {
      const i = (start + step) % n;
      tank += gas[i] - cost[i];
      if (tank < 0) break;
      step++;
    }
    if (step === n) return start;
  }
  return -1;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, optimal: start just after the lowest point.**
```js
function canCompleteCircuitLowest(gas, cost) {
  let total = 0, lowest = Infinity, start = 0;
  for (let i = 0; i < gas.length; i++) {
    total += gas[i] - cost[i];
    if (total < lowest) { lowest = total; start = (i + 1) % gas.length; }
  }
  return total >= 0 ? start : -1;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 3, optimal: when the tank goes negative, restart after this station.**
```js
function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    total += gain;
    tank += gain;
    if (tank < 0) { start = i + 1; tank = 0; }     // no station up to i can be the start
  }
  return total >= 0 ? start : -1;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** say you started at A and ran dry at C. Any station B between them was reached with a tank of zero or more, so starting at B with an empty tank is no better: it fails at C too. All of them can be skipped at once. And if the total gas covers the total cost, some start must work, so the one you are left with is it.

**How to choose:** Give the restart version and the A, B, C argument, because interviewers ask "why can you skip those stations?" more than anything else. The lowest-point version is the same idea seen as a graph of the running total: use it if that picture is clearer to you.

**Edge cases:** total gas less than total cost (-1), one station, the answer at index 0 or at the last station.

---

## 116. Insert Interval (Medium), Pattern: Before, Overlap, After

**Problem:** `intervals` is sorted by start and has no overlaps. Insert `newInterval` and merge where needed.
`[[1,3],[6,9]], insert [2,5] → [[1,5],[6,9]]`

**Approach 1, simple: add it, sort, merge everything.**
```js
function insertIntervalSort(intervals, newInterval) {
  const all = [...intervals, newInterval].sort((a, b) => a[0] - b[0]), out = [];
  for (const [start, end] of all) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: one pass in three stages.**
```js
function insertInterval(intervals, newInterval) {
  const out = [];
  let [start, end] = newInterval, i = 0;
  while (i < intervals.length && intervals[i][1] < start) out.push(intervals[i++]);   // entirely before
  while (i < intervals.length && intervals[i][0] <= end) {                            // overlapping
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  out.push([start, end]);
  while (i < intervals.length) out.push(intervals[i++]);                              // entirely after
  return out;
}
```
- **Time: O(n).**
- **Space: O(n)** for the output.

**Why this works:** the list is already sorted, so every interval falls into one of three groups in this order: ends before the new one starts, overlaps it, or starts after it ends. Only the middle group needs any work.

**How to choose:** If you have just solved Merge Intervals (8), the first version reuses it and is a safe start. Then point out that sorting throws away the order you were given, and write the one-pass version. If you had to insert **many** intervals, add them all and sort once.

**Edge cases:** empty list, new interval at the very start or end, one that swallows everything, intervals that only touch (`[1,2]` and `[2,3]` merge).

---

## 117. Non-overlapping Intervals (Medium), Pattern: Greedy by Earliest End

**Problem:** Return the fewest intervals to remove so that the rest do not overlap. Touching at one point is allowed.
`[[1,2],[2,3],[3,4],[1,3]] → 1` (remove `[1,3]`)

**Approach 1, better than trying every subset: find the longest chain to keep.**
```js
function eraseOverlapDP(intervals) {
  const a = [...intervals].sort((x, y) => x[0] - y[0]);
  const keep = a.map(() => 1);                     // most intervals kept when a[i] is the last one
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < i; j++)
      if (a[j][1] <= a[i][0]) keep[i] = Math.max(keep[i], keep[j] + 1);
  return a.length - Math.max(0, ...keep);
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: always keep the interval that ends first.**
```js
function eraseOverlapIntervals(intervals) {
  const a = [...intervals].sort((x, y) => x[1] - y[1]);
  let removed = 0, end = -Infinity;
  for (const [s, e] of a) {
    if (s >= end) end = e;                         // fits: keep it
    else removed++;                                // clashes with one that ends earlier: drop it
  }
  return removed;
}
```
- **Time: O(n log n).**
- **Space: O(n)** for the sorted copy.

**Why this works:** "remove the fewest" is "keep the most". The interval that ends first leaves the most room for the others, so keeping it is never a mistake: in any best answer you could swap the first interval for this one and lose nothing.

**How to choose:** Give the greedy version, and give the swap argument with it, because a greedy answer without a reason sounds like a guess. Choose the DP when intervals have **weights** (keep the most valuable, not the most): greedy fails there. Sort by end, not start: a long interval that starts first would block everything.

**Edge cases:** no intervals, identical intervals, touching intervals, one inside another.

---

## 118. Meeting Rooms II (Medium), Pattern: Sweep Over Starts and Ends

**Problem:** Given meeting times `[start, end)`, return the fewest rooms needed.
`[[0,30],[5,10],[15,20]] → 2`

**Approach 1, brute force: at each start, count the meetings in progress.**
```js
function minMeetingRoomsBrute(intervals) {
  let best = 0;
  for (const [start] of intervals)
    best = Math.max(best, intervals.filter(([s, e]) => s <= start && start < e).length);
  return best;
}
```
- **Time: O(n²).**
- **Space: O(n)** for the filtered list.

**Approach 2, optimal: +1 at each start, -1 at each end.**
```js
function minMeetingRoomsEvents(intervals) {
  const events = [];
  for (const [s, e] of intervals) events.push([s, 1], [e, -1]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);   // at the same time, end before start
  let rooms = 0, best = 0;
  for (const [, change] of events) { rooms += change; best = Math.max(best, rooms); }
  return best;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 3, optimal: sort the starts and the ends separately.**
```js
function minMeetingRooms(intervals) {
  const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
  const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
  let rooms = 0, freed = 0;
  for (const s of starts) {
    if (s >= ends[freed]) freed++;                 // a meeting is over: reuse its room
    else rooms++;
  }
  return rooms;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Why this works:** the answer is the largest number of meetings running at the same moment, and that number only goes up when a meeting starts. You do not care **which** meeting ended, only that one did, which is why the ends can be sorted on their own.

**How to choose:** The +1/-1 sweep is the easiest to explain and adapts to many questions (busiest hour, most passengers on a bus), so make it your default. Two sorted arrays do the same with less code. Use a **min-heap** of end times, also O(n log n), when you must say which room each meeting gets.

**Edge cases:** no meetings, back-to-back meetings (one room), identical meetings, one long meeting over all the others.

---

## 119. Valid Sudoku (Medium), Pattern: One Set per Row, Column and Box

**Problem:** Is a 9×9 board valid so far? No digit may repeat in a row, a column or a 3×3 box. `.` means empty. The board does not have to be solvable.

**Approach 1, simple: check rows, then columns, then boxes.**
```js
function isValidSudokuPasses(board) {
  const ok = (cells) => {
    const digits = cells.filter((c) => c !== '.');
    return new Set(digits).size === digits.length;
  };
  for (let i = 0; i < 9; i++) {
    const row = board[i], col = board.map((r) => r[i]), box = [];
    const r0 = Math.floor(i / 3) * 3, c0 = (i % 3) * 3;
    for (let r = r0; r < r0 + 3; r++) for (let c = c0; c < c0 + 3; c++) box.push(board[r][c]);
    if (!ok(row) || !ok(col) || !ok(box)) return false;
  }
  return true;
}
```
- **Time: O(1)**: always 81 cells, read three times. For an `n × n` board, O(n²).
- **Space: O(1)**, or O(n) for an `n × n` board.

**Approach 2, optimal: one pass, one set of labels.**
```js
function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const d = board[r][c];
      if (d === '.') continue;
      const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      for (const label of [`${d} in row ${r}`, `${d} in col ${c}`, `${d} in box ${box}`]) {
        if (seen.has(label)) return false;
        seen.add(label);
      }
    }
  }
  return true;
}
```
- **Time: O(1)**: 81 cells, read once. O(n²) for an `n × n` board.
- **Space: O(1)**, or O(n²) for an `n × n` board.

**Why this works:** the only hard part is naming the box. `Math.floor(r / 3)` gives the band 0 to 2, `Math.floor(c / 3)` gives the stack 0 to 2, and `band * 3 + stack` numbers the boxes 0 to 8, left to right and top to bottom.

**How to choose:** Both do the same amount of work in Big-O terms, so choose on clarity. The one-pass version has one loop and stops at the first repeat, so it is the one to give. The three-pass version is easier to test piece by piece if the box formula makes you nervous.

**Edge cases:** an empty board, a repeat only inside a box, a full valid board.

---

## 120. First Missing Positive (Hard), Pattern: Put Each Number in Its Own Seat

**Problem:** Return the smallest positive integer that is not in `nums`, in O(n) time and O(1) extra space.
`[3,4,-1,1] → 2` and `[1,2,0] → 3`

**Approach 1, brute force: ask for 1, 2, 3 and so on.**
```js
function firstMissingPositiveBrute(nums) {
  let v = 1;
  while (nums.includes(v)) v++;
  return v;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, better: the same with a set.**
```js
function firstMissingPositiveSet(nums) {
  const have = new Set(nums);
  let v = 1;
  while (have.has(v)) v++;
  return v;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: move value `v` to index `v - 1`.**
```js
function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const seat = nums[i] - 1;                    // save it before the swap changes nums[i]
      [nums[i], nums[seat]] = [nums[seat], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}
```
- **Time: O(n).** Every swap puts one number in its final seat, so there are at most `n` swaps in total, even with the `while` inside the `for`.
- **Space: O(1).**

**Why this works:** with `n` numbers, the answer is always between 1 and `n + 1`. So negatives, zeros and anything above `n` can be ignored, and the rest fit exactly in `n` seats. After seating them, the first wrong seat is the answer.

**How to choose:** Build up in this order: brute force, set, seats. The set version is correct and O(n), and shows you understood the question. Then say "to remove the set, the array itself can be the checklist, as in 102". Mention that the seating version reorders the input, and that you would copy it first if the caller still needs it.

**Edge cases:** no positive numbers (1), exactly `1..n` (n + 1), duplicates (`[1,1]`, where a careless swap loops forever), very large values.

---

## Summary table (Part 9)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 101 | Contains Duplicate II | Set of the last k values | O(n) | O(k) | "within k positions" |
| 102 | Numbers Disappeared | Mark by sign | O(n) | O(1) | "values from 1 to n" |
| 103 | Pascal's Triangle | Previous row | O(n²) | O(1) | "sum of the two above" |
| 104 | Stock II | Add every rise | O(n) | O(1) | "as many times as you like" |
| 105 | Two Sum II | Two pointers | O(n) | O(1) | "sorted" + "pair" |
| 106 | Rotate Array | Three reversals | O(n) | O(1) | "in place" |
| 107 | Sort Colors | Three regions | O(n) | O(1) | "only three values" |
| 108 | 3Sum Closest | Sort + two pointers | O(n²) | O(n) | "closest" |
| 109 | Min Size Subarray Sum | Shrinking window | O(n) | O(1) | "positive", "shortest subarray" |
| 110 | Max Consecutive Ones III | Window, at most k zeros | O(n) | O(1) | "at most k", "longest" |
| 111 | First and Last Position | Lower bound twice | O(log n) | O(1) | "sorted", "O(log n)" |
| 112 | Maximum Product Subarray | Running max and min | O(n) | O(1) | "contiguous", "product" |
| 113 | Next Permutation | Drop, swap, reverse | O(n) | O(1) | "next larger order" |
| 114 | Find the Duplicate | Fast and slow | O(n) | O(1) | "do not change the array" |
| 115 | Gas Station | Greedy restart | O(n) | O(1) | "circle" |
| 116 | Insert Interval | Before, overlap, after | O(n) | O(n) | "sorted intervals" |
| 117 | Non-overlapping Intervals | Earliest end first | O(n log n) | O(n) | "fewest to remove" |
| 118 | Meeting Rooms II | Sweep | O(n log n) | O(n) | "at the same time" |
| 119 | Valid Sudoku | Labels in a set | O(1) | O(1) | "no repeats in a group" |
| 120 | First Missing Positive | Seat each number | O(n) | O(1) | "O(1) space", "positive" |
