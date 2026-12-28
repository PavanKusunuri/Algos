# Coding Interview Guide, Part 4: 13 Questions on the Missing Patterns

Continues from [Part 1](./GUIDE.md) (1-8), [Part 2](./GUIDE-2.md) (9-19) and [Part 3](./GUIDE-3.md) (20-27). Next: [Part 5](./GUIDE-5.md) (41-50, hard). Code is in [`solutions4.js`](./solutions4.js) and is tested (`node interview-guide/solutions4.js`). The heap used in 37 and 40 is in [`heap.js`](./heap.js). **Time and space are always listed separately.**

Parts 1-3 cover arrays, strings, hashing, two pointers, sliding window, stacks, linked lists, basic trees, BFS/DFS on grids and a few DP problems. This part adds the patterns that were missing: **bit manipulation, more dynamic programming, backtracking, tries, heaps, topological sort and shortest paths**. It starts with two easy questions and then moves to medium.

---

## 28. Single Number (Easy), Pattern: Bit Manipulation (XOR)

**Problem:** Every element appears twice except one. Find it. `[4,1,2,1,2] → 4`

| Approach | Time | Space |
|---|---|---|
| Count with a hash map | O(n) | O(n) |
| Sort, then check neighbours | O(n log n) | O(1) to O(n) depending on the sort |
| **XOR everything (best)** | **O(n)** | **O(1)** |

**Approach 1, simple: count with a map.**
```js
function singleNumberMap(nums) {
  const count = new Map();
  for (const n of nums) count.set(n, (count.get(n) || 0) + 1);
  for (const [n, c] of count) if (c === 1) return n;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, better on memory: sort, then look at pairs.**
```js
function singleNumberSort(nums) {
  const a = [...nums].sort((x, y) => x - y);
  let i = 0;
  while (a[i] === a[i + 1]) i += 2;             // pairs line up until the single one
  return a[i];
}
```
- **Time: O(n log n).**
- **Space: O(n)** for the copy, or close to O(1) if you may sort the input itself.

**Approach 3, optimal: XOR everything.**
```js
function singleNumber(nums) {
  let result = 0;
  for (const n of nums) result ^= n; // pairs cancel out: x ^ x = 0, x ^ 0 = x
  return result;
}
```
- **Time: O(n).** One pass.
- **Space: O(1).** One integer.

**Why this pattern?** XOR has three properties that make this work: `x ^ x = 0`, `x ^ 0 = x`, and order doesn't matter (it is commutative and associative). XOR-ing the whole array cancels every pair and leaves the single value. Bit tricks worth knowing: `x & (x - 1)` clears the lowest set bit, `x & 1` reads the lowest bit, and `x >> 1` drops it. In JavaScript, bitwise operators work on **32-bit signed integers**, so they're only safe for values in that range.

**How to choose:** XOR is the answer when every other value appears exactly **twice**. If values may appear three times, XOR no longer works and the map does. So the map is the general tool, and XOR is the special one.

---

## 29. Counting Bits (Easy), Pattern: Bit Manipulation + DP

**Problem:** For every `i` from `0` to `n`, return how many `1` bits `i` has. `n = 5 → [0,1,1,2,1,2]`

| Approach | Time | Space |
|---|---|---|
| Count bits of each number separately | O(n log n) | O(1) extra |
| **Reuse the answer for `i >> 1` (best)** | **O(n)** | **O(1) extra** (the output isn't counted) |

**Approach 1, simple: count each number on its own.**
```js
function countBitsEach(n) {
  const ones = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };   // clears one 1 bit per step
  return Array.from({ length: n + 1 }, (_, i) => ones(i));
}
```
- **Time: O(n log n).**
- **Space: O(1)** extra.

**Approach 2, optimal: out[i] = out[i >> 1] + (i & 1).**
```js
function countBits(n) {
  const bits = new Array(n + 1).fill(0);
  // i >> 1 is i with its last bit removed (already computed); i & 1 is that last bit.
  for (let i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
  return bits;
}
```
- **Time: O(n).** Constant work per number.
- **Space: O(1) extra.** Only the required output array.

**Why this pattern?** Counting each number's bits from scratch repeats work: `i` has the same bits as `i >> 1`, plus possibly one more. Because `i >> 1 < i`, that answer is already in the array. This is DP: build each answer from a smaller one you've already computed. (`bits[i & (i - 1)] + 1` also works: it removes the lowest set bit instead.)

**How to choose:** Give the reuse version for "all numbers from 0 to n". For **one** number, use the `x & (x - 1)` loop instead, because building a table would be a waste.

---

## 30. House Robber (Medium), Pattern: 1D Dynamic Programming

**Problem:** Houses hold `nums[i]` money. You can't rob two adjacent houses. Return the maximum total. `[2,7,9,3,1] → 12` (2 + 9 + 1)

| Approach | Time | Space |
|---|---|---|
| Try every valid subset | O(2ⁿ) | O(n) |
| DP table | O(n) | O(n) |
| **DP with two variables (best)** | **O(n)** | **O(1)** |

**Approach 1, brute force: rob this house or skip it.**
```js
function robBrute(nums, i = 0) {
  if (i >= nums.length) return 0;
  return Math.max(robBrute(nums, i + 1), nums[i] + robBrute(nums, i + 2));
}
```
- **Time: O(2ⁿ).**
- **Space: O(n).**

**Approach 2, better: a table of the best totals so far.**
```js
function robTable(nums) {
  const dp = [0, nums[0] ?? 0];                 // dp[i] = best total from the first i houses
  for (let i = 2; i <= nums.length; i++) dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i - 1]);
  return dp[nums.length];
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: DP with two variables.**
```js
function rob(nums) {
  let skipPrev = 0; // best total up to i-2 (equivalently: best that does not use house i-1)
  let best = 0;     // best total up to i-1
  for (const money of nums) {
    [skipPrev, best] = [best, Math.max(best, skipPrev + money)];
  }
  return best;
}
```
- **Time: O(n).** One pass.
- **Space: O(1).** Two variables.

**Why this pattern?** At each house there are only two choices: skip it (keep `best` so far) or rob it (add its money to the best total from two houses back). `dp[i] = max(dp[i-1], dp[i-2] + nums[i])`. Each answer only needs the previous two, so the table shrinks to two variables, just like Climbing Stairs (15). **Greedy fails here:** "take every other house" gives 3 for `[2,1,1,2]`, but the best is 4 (first and last).

**How to choose:** Finish with two variables, but build it from the table: say what `dp[i]` means, fill it, then notice that you only look back two places. If you are asked **which** houses were robbed, keep the table, because you need it to trace back.

---

## 31. Longest Increasing Subsequence (Medium), Pattern: DP, then Binary Search

**Problem:** Length of the longest **strictly** increasing subsequence (not necessarily contiguous). `[10,9,2,5,3,7,101,18] → 4` (e.g. `2,3,7,18`)

| Approach | Time | Space |
|---|---|---|
| Try every subsequence | O(2ⁿ · n) | O(n) |
| DP: best ending at each index | O(n²) | O(n) |
| **"Smallest tails" + binary search (best)** | **O(n log n)** | **O(n)** |

**Step 1, the O(n²) DP (say this first in an interview):**
```js
function lengthOfLISQuadratic(nums) {
  if (!nums.length) return 0;
  const dp = new Array(nums.length).fill(1);
  for (let i = 1; i < nums.length; i++)
    for (let j = 0; j < i; j++)
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
  return Math.max(...dp);
}
```
`dp[i]` is the longest increasing subsequence that **ends at** `i`: extend the best earlier one with a smaller value.

**Step 2, the O(n log n) version:**
```js
function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length; // first index with tails[idx] >= x
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x; // extend (lo === length) or replace with a smaller tail
  }
  return tails.length;
}
```
- **Time: O(n log n).** One binary search over `tails` per element.
- **Space: O(n).** `tails` can hold up to `n` values.

**Why this pattern?** `tails[len - 1]` is the **smallest possible last value** of any increasing subsequence of length `len`. A smaller tail is always better, because it leaves more room to extend. `tails` is always sorted, so for each `x` you binary search for the first tail `>= x` and replace it (or append if `x` is bigger than all of them). **Gotcha:** `tails` is *not* an actual subsequence, only its length is meaningful. Use `tails[mid] < x` (not `<=`) for *strictly* increasing.

**How to choose:** Give the O(n²) version first: it is easy to explain, and enough for about 2,000 numbers. Offer the binary search version when `n` is larger. If the actual sequence is wanted, the O(n²) version is also much easier to extend.

---

## 32. Word Break (Medium), Pattern: DP over Prefixes

**Problem:** Can `s` be split into words from `wordDict` (words may be reused)? `"leetcode", ["leet","code"] → true`

Let `n` = length of `s` and `L` = length of the longest dictionary word.

| Approach | Time | Space |
|---|---|---|
| Plain recursion (try every split) | O(2ⁿ) worst case | O(n) |
| **DP over prefixes (best)** | **O(n · L²)** | **O(n + total dictionary size)** |

**Approach 1, recursion that remembers dead ends.**
```js
function wordBreakMemo(s, wordDict) {
  const memo = new Map([[s.length, true]]);
  const canFrom = (i) => {
    if (!memo.has(i)) memo.set(i, wordDict.some((w) => s.startsWith(w, i) && canFrom(i + w.length)));
    return memo.get(i);
  };
  return canFrom(0);
}
```
- **Time: O(n · W · L)** for `W` words of length up to `L`.
- **Space: O(n).** Without the memo it is O(2ⁿ).

**Approach 2, optimal: DP over prefixes with a word set.**
```js
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  let maxLen = 0;
  for (const w of words) maxLen = Math.max(maxLen, w.length);
  const dp = new Array(s.length + 1).fill(false); // dp[i]: s.slice(0, i) can be segmented
  dp[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let len = 1; len <= Math.min(maxLen, i); len++) {
      if (dp[i - len] && words.has(s.slice(i - len, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}
```
- **Time: O(n · L²).** For each of the `n` end positions, try up to `L` word lengths, and each slice-and-hash costs O(L). (Building the set also takes time proportional to the dictionary's total length.)
- **Space: O(n)** for `dp`, plus the set of dictionary words.

**Why this pattern?** `s.slice(0, i)` can be segmented if some last word `s.slice(i - len, i)` is in the dictionary **and** the part before it, `s.slice(0, i - len)`, can be segmented. That earlier answer is `dp[i - len]`, already computed. Plain recursion re-solves the same suffixes many times, which is the overlapping-subproblems signal for DP. Limiting `len` to the longest word stops you from slicing substrings that can't possibly be words.

**How to choose:** Both are the same idea from opposite ends. The recursion with a memo is closer to how you think ("can I finish from here?"). The table avoids deep recursion on long strings. Leaving out the memo is the one real mistake: `"aaaa...b"` then takes forever.

---

## 33. Longest Common Subsequence (Medium), Pattern: 2D Dynamic Programming

**Problem:** Length of the longest subsequence common to both strings. `"abcde", "ace" → 3` (`"ace"`)

With `m` and `n` the two lengths:

| Approach | Time | Space |
|---|---|---|
| Plain recursion | O(2^(m+n)) | O(m + n) |
| **2D DP table (shown)** | **O(m · n)** | **O(m · n)** |
| 2D DP with two rows | O(m · n) | O(min(m, n)) |

**Approach 1, brute force: plain recursion.**
```js
function lcsBrute(a, b, i = 0, j = 0) {
  if (i === a.length || j === b.length) return 0;
  if (a[i] === b[j]) return 1 + lcsBrute(a, b, i + 1, j + 1);
  return Math.max(lcsBrute(a, b, i + 1, j), lcsBrute(a, b, i, j + 1));
}
```
- **Time: O(2^(m+n)).**
- **Space: O(m + n).**

**Approach 2, least memory: the table, keeping only two rows.**
```js
function lcsTwoRows(a, b) {
  if (b.length > a.length) [a, b] = [b, a];     // rows as long as the shorter string
  let prev = new Array(b.length + 1).fill(0);
  for (const ch of a) {
    const cur = [0];
    for (let j = 1; j <= b.length; j++) cur[j] = ch === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[b.length];
}
```
- **Time: O(m · n).**
- **Space: O(min(m, n)).**

**Approach 3, the full table: one cell per pair of prefixes.**
```js
function longestCommonSubsequence(a, b) {
  // dp[i][j] = LCS length of a.slice(0, i) and b.slice(0, j)
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}
```
- **Time: O(m · n).** Every cell is filled once in O(1).
- **Space: O(m · n)** for the table. Row `i` only reads row `i - 1`, so keeping two rows (sized by the shorter string) brings this down to O(min(m, n)). Mention that as the follow-up.

**Why this pattern?** Compare the last characters. If they match, they're part of the LCS: `1 + LCS of both prefixes`. If not, one of them is useless: take the better of dropping the last character of `a` or of `b`. Problems on **two strings or two sequences** (edit distance, longest common substring, interleaving strings, distinct subsequences) almost always use this `dp[i][j]` over prefixes. Edit distance has the same shape with three choices (insert, delete, replace) instead of two.

**How to choose:** Write the full table: it is the clearest, and you can walk back through it to recover the actual subsequence. Mention two rows as the memory improvement, and use them only if you need the length alone.

---

## 34. Subsets (Medium), Pattern: Backtracking

**Problem:** Return all subsets of distinct integers. `[1,2,3] → [[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]`

**Approach 1, a loop: add each number to a copy of every subset so far.**
```js
function subsetsLoop(nums) {
  let result = [[]];
  for (const x of nums) result = result.concat(result.map((sub) => [...sub, x]));
  return result;
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(1)** besides the output.

**Approach 2, counting in binary: bit i says whether number i is in.**
```js
function subsetsBits(nums) {
  const result = [];
  for (let mask = 0; mask < 1 << nums.length; mask++) result.push(nums.filter((_, i) => mask & (1 << i)));
  return result;
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(1)** besides the output. Works up to about 30 numbers.

**Approach 3, optimal: backtracking (choose / explore / un-choose).**
```js
function subsets(nums) {
  const result = [];
  const path = [];
  function backtrack(start) {
    result.push([...path]);            // every path is a valid subset
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);              // choose
      backtrack(i + 1);                // explore (only later elements, so no repeats)
      path.pop();                      // un-choose
    }
  }
  backtrack(0);
  return result;
}
```
- **Time: O(n · 2ⁿ).** There are `2ⁿ` subsets and copying each one costs up to O(n).
- **Space: O(n) extra** for the recursion and `path`, not counting the O(n · 2ⁿ) output.

**Why this pattern?** Backtracking explores a decision tree: **choose** an option, **explore** everything that follows from it, then **un-choose** it and try the next option. You'll see the same `push → recurse → pop` skeleton in permutations, combinations, combination sum, palindrome partitioning, word search and N-Queens (47). Starting the loop at `start` (not 0) means each subset is built in index order, so `[1,2]` and `[2,1]` are never both produced. You can't beat O(2ⁿ) when the output itself has 2ⁿ items, so say that when asked about optimising.

**How to choose:** Backtracking is the one to practise, because the same skeleton solves Permutations, Combination Sum and N-Queens. The loop is the quickest to write. The bit version is neat for small `n`, and handy when you need to number the subsets.

---

## 35. Combination Sum (Medium), Pattern: Backtracking with Reuse + Pruning

**Problem:** Distinct positive `candidates` and a `target`. Return all unique combinations that sum to `target`. Each number may be used any number of times. `[2,3,6,7], 7 → [[2,2,3],[7]]`

**Approach 1, build up: all combinations for every smaller target.**
```js
function combinationSumTable(candidates, target) {
  const ways = Array.from({ length: target + 1 }, () => []);
  ways[0].push([]);
  for (const c of candidates)                   // candidates outside, so [2,3] and [3,2] are not both built
    for (let t = c; t <= target; t++)
      for (const combo of ways[t - c]) ways[t].push([...combo, c]);
  return ways[target];
}
```
- **Time:** exponential in the worst case, because it builds the answers for every smaller target too.
- **Space:** all those smaller answers are kept in memory.

**Approach 2, optimal: backtracking from a start index, with pruning.**
```js
function combinationSum(candidates, target) {
  const sorted = [...candidates].sort((x, y) => x - y);
  const result = [];
  const path = [];
  function backtrack(start, remaining) {
    if (remaining === 0) { result.push([...path]); return; }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > remaining) break; // sorted, so every later candidate is too big as well
      path.push(sorted[i]);
      backtrack(i, remaining - sorted[i]); // i, not i + 1: the same number may be reused
      path.pop();
    }
  }
  backtrack(0, target);
  return result;
}
```
Let `n` = number of candidates, `T` = target and `m` = the smallest candidate.
- **Time: exponential.** The recursion is at most `T / m` levels deep with up to `n` branches per level, so it's bounded by about O(n^(T/m)) calls. Pruning cuts this a lot in practice. Don't promise a tighter bound in an interview. Explain the depth and branching instead.
- **Space: O(T / m) extra** for the recursion and `path`, not counting the output.

**Why this pattern?** It's Subsets (34) with two changes. **Reuse:** recurse with `i` instead of `i + 1`, so the same number can be picked again but you never go back to earlier ones (which prevents duplicates like `[2,3,2]`). **Pruning:** sort first, and stop the loop as soon as a candidate exceeds what's left, because every later one is bigger too. Pruning is what makes backtracking fast enough in practice.

**How to choose:** Backtracking with sorting and an early `break`. The table version is a good choice when you only need the **number** of combinations, because then each cell is one integer instead of a list.

---

## 36. Implement Trie (Medium), Pattern: Prefix Tree (Design)

**Problem:** Build a trie with `insert(word)`, `search(word)` (exact match) and `startsWith(prefix)`.

**Approach 1, simple: store every prefix in a set.**
```js
class PrefixSets {
  constructor() { this.words = new Set(); this.prefixes = new Set(); }
  insert(word) {
    this.words.add(word);
    for (let i = 0; i <= word.length; i++) this.prefixes.add(word.slice(0, i));
  }
  search(word) { return this.words.has(word); }
  startsWith(prefix) { return this.prefixes.has(prefix); }
}
```
- **Time: O(L²)** to insert (copying every prefix), **O(L)** to look up.
- **Space: O(total words × L²)** in the worst case.

**Approach 2, optimal: trie of character nodes.**
```js
class Trie {
  constructor() {
    this.root = { children: {}, isWord: false };
    this.size = 0; // number of insert calls, so startsWith('') is false on an empty trie
  }

  insert(word) {
    this.size++;
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) node.children[ch] = { children: {}, isWord: false };
      node = node.children[ch];
    }
    node.isWord = true;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null && node.isWord;
  }

  // Nodes are only created by insert, so reaching a node means some word passes through it.
  startsWith(prefix) {
    return this.size > 0 && this._walk(prefix) !== null;
  }

  _walk(str) {
    let node = this.root;
    for (const ch of str) {
      node = node.children[ch];
      if (!node) return null;
    }
    return node;
  }
}
```
With `L` = length of the word or prefix:
- **Time: O(L)** for each of `insert`, `search` and `startsWith`, no matter how many words are stored.
- **Space: O(total characters inserted)** in the worst case (no shared prefixes). Shared prefixes are stored once.

**Why this pattern?** A hash set answers "is this exact word stored?" in O(L), but "does any stored word start with `pre`?" would mean checking every word. A trie stores words character by character along paths from the root, so all words with the same prefix share one path. Reaching the end of a prefix proves some word continues from there. The `isWord` flag separates "a stored word ends here" from "this is only a prefix" (`"app"` vs `"apple"`). Use a trie for autocomplete, prefix counting, word search on a board, and replace-words problems.

**How to choose:** If only exact search were needed, a set would be better: simpler and just as fast. The trie earns its place through `startsWith`, wildcard search and autocomplete. Storing every prefix works for short words but uses far more memory.

---

## 37. Kth Largest Element in an Array (Medium), Pattern: Heap of Size k

**Problem:** Return the `k`th largest element (in sorted order, so duplicates count separately). `[3,2,1,5,6,4], k=2 → 5`

| Approach | Time | Space |
|---|---|---|
| Sort descending, take index `k-1` | O(n log n) | O(1) to O(n) depending on the sort |
| **Min-heap holding the `k` largest (shown)** | **O(n log k)** | **O(k)** |
| Quickselect | O(n) average, O(n²) worst | O(1) extra (iterative) |

**Approach 1, simple: sort.**
```js
const findKthLargestSort = (nums, k) => [...nums].sort((a, b) => b - a)[k - 1];
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, fastest on average: quickselect.**
```js
function findKthLargestSelect(nums, k) {
  const pivot = nums[Math.floor(Math.random() * nums.length)];
  const bigger = nums.filter((x) => x > pivot), equal = nums.filter((x) => x === pivot).length;
  if (k <= bigger.length) return findKthLargestSelect(bigger, k);
  if (k <= bigger.length + equal) return pivot;
  return findKthLargestSelect(nums.filter((x) => x < pivot), k - bigger.length - equal);
}
```
- **Time: O(n) on average**, O(n²) with very unlucky pivots.
- **Space: O(n)** in this readable version. Partitioning in place brings it to O(1).

**Approach 3, for streams: a min-heap that holds the k largest.**
```js
function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size() > k) heap.pop(); // drop the smallest, keeping the k largest
  }
  return heap.peek(); // the smallest of the k largest is the kth largest
}
```
- **Time: O(n log k).** Each of the `n` pushes and pops works on a heap of at most `k + 1` items.
- **Space: O(k).** The heap.

**Why this pattern?** You don't need everything sorted, only the top `k`. A **min**-heap of size `k` keeps the `k` largest seen so far, with the smallest of them at the top, ready to be evicted. After all elements, that top is exactly the `k`th largest. Use this whenever you see "top k", "k closest" or "k most frequent" (compare with bucket sort in 24), and for streaming data where you can't store everything. Quickselect is the O(n)-average follow-up: partition as in quicksort, but recurse only into the side that holds index `n - k`.

**About the heap:** JavaScript has no built-in priority queue. [`heap.js`](./heap.js) is a 60-line binary heap: an array where the children of index `i` sit at `2i + 1` and `2i + 2`. `push` sifts the new item up and `pop` moves the last item to the root and sifts it down, both O(log n). In many interviews you can say "assume a heap" for a library-supplied one, but be ready to write it.

**How to choose:** Sorting is the honest first answer and is often good enough. Choose the heap when data arrives as a stream or `k` is small. Choose quickselect when all the data is in memory and average O(n) matters. Say that its worst case is O(n²).

---

## 38. Rotting Oranges (Medium), Pattern: Multi-Source BFS

**Problem:** Grid cells are `0` (empty), `1` (fresh) or `2` (rotten). Each minute, fresh oranges next to a rotten one (4 directions) rot. Return the minutes until none are fresh, or `-1` if that's impossible.

**Approach 1, brute force: go through the whole grid every minute.**
```js
function orangesRottingScan(grid) {
  let g = grid.map((row) => [...row]);
  for (let minutes = 0; ; minutes++) {
    if (!g.flat().includes(1)) return minutes;
    const rots = (r, c) => g[r]?.[c] === 2;
    const next = g.map((row, r) => row.map((v, c) => (v === 1 && (rots(r + 1, c) || rots(r - 1, c) || rots(r, c + 1) || rots(r, c - 1)) ? 2 : v)));
    if (next.flat().join() === g.flat().join()) return -1;   // nothing changed: the rest is unreachable
    g = next;
  }
}
```
- **Time: O((m · n)²)** in the worst case: up to m · n minutes, each reading every cell.
- **Space: O(m · n).**

**Approach 2, optimal: multi-source BFS.**
```js
function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map(row => [...row]); // don't mutate the caller's grid
  let queue = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  let minutes = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length && fresh > 0) {
    const next = [];
    for (const [r, c] of queue) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          next.push([nr, nc]);
        }
      }
    }
    queue = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}
```
With `m` rows and `n` columns:
- **Time: O(m · n).** Each cell enters the queue at most once and checks 4 neighbours.
- **Space: O(m · n)** for the grid copy and the queue. (Mutating the input instead saves the copy, if allowed.)

**Why this pattern?** Rot spreads from **all** rotten oranges at the same time, so put all of them in the queue at the start (multi-source BFS). Each BFS level is one minute. Running a separate BFS from each rotten orange would give wrong times and cost far more. Counting `fresh` up front gives an O(1) check for "impossible" at the end. The same pattern solves "distance to nearest X" grids, such as walls and gates and 01-matrix.

**How to choose:** BFS from all rotten oranges at once. The minute-by-minute scan is correct and easy, so it is a reasonable first version for a tiny grid. Starting a separate BFS from each rotten orange is the mistake to avoid.

---

## 39. Course Schedule (Medium), Pattern: Topological Sort (Kahn's Algorithm)

**Problem:** `numCourses` courses, and `prerequisites[i] = [a, b]` means you must take `b` before `a`. Can you finish all courses? `2, [[1,0],[0,1]] → false` (they depend on each other)

**Approach 1, DFS with three states.**
```js
function canFinishDFS(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  for (const [course, pre] of prerequisites) graph[pre].push(course);
  const state = new Array(numCourses).fill(0);  // 0 = new, 1 = on the current path, 2 = finished
  const hasCycle = (u) => {
    if (state[u] === 1) return true;            // came back to a course still in progress
    if (state[u] === 2) return false;
    state[u] = 1;
    if (graph[u].some(hasCycle)) return true;
    state[u] = 2;
    return false;
  };
  return !graph.some((_, i) => hasCycle(i));
}
```
- **Time: O(V + E).**
- **Space: O(V + E).**

**Approach 2, optimal: Kahn's algorithm (in-degree queue).**
```js
function canFinish(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    graph[pre].push(course); // edge pre -> course
    indegree[course]++;
  }
  const queue = [];
  for (let i = 0; i < numCourses; i++) if (indegree[i] === 0) queue.push(i);
  let taken = 0;
  for (let head = 0; head < queue.length; head++) {
    const pre = queue[head];
    taken++;
    for (const course of graph[pre]) {
      if (--indegree[course] === 0) queue.push(course);
    }
  }
  return taken === numCourses; // courses never reaching indegree 0 are stuck in a cycle
}
```
With `V` = courses and `E` = prerequisite pairs:
- **Time: O(V + E).** Each course is dequeued once and each edge is relaxed once.
- **Space: O(V + E).** The adjacency list, plus the indegree array and queue.

**Why this pattern?** Prerequisites form a directed graph. All courses can be taken **exactly when the graph has no cycle**. Kahn's algorithm repeatedly takes a course with no remaining prerequisites (indegree 0) and removes its outgoing edges. If a cycle exists, the courses in it never reach indegree 0, so `taken < numCourses`. The order courses leave the queue is a valid **topological order**, which is the answer to the follow-up problem, Course Schedule II. The alternative is DFS with three colours (unvisited, visiting, done): finding a "visiting" node again means a cycle.

**How to choose:** Both are O(V + E). Give the in-degree version if you will be asked for the **order** (Course Schedule II), because the queue is already that order. Give DFS if you find "am I in a circle?" more natural.

---

## 40. Network Delay Time (Medium), Pattern: Dijkstra's Shortest Paths

**Problem:** `times[i] = [u, v, w]` is a directed edge from node `u` to `v` taking `w` time (nodes are `1..n`, weights are non-negative). A signal starts at `k`. How long until all nodes receive it? `-1` if some never do.
`times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2 → 2`

**Approach 1, simple: Bellman-Ford, no heap needed.**
```js
function networkDelayTimeRelax(times, n, k) {
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  for (let round = 1; round < n; round++)       // a shortest path has at most n - 1 edges
    for (const [u, v, w] of times) dist[v] = Math.min(dist[v], dist[u] + w);
  const longest = Math.max(...dist.slice(1));
  return longest === Infinity ? -1 : longest;
}
```
- **Time: O(V · E).**
- **Space: O(V).**

**Approach 2, optimal: Dijkstra with a min-heap.**
```js
function networkDelayTime(times, n, k) {
  const graph = Array.from({ length: n + 1 }, () => []); // nodes are 1..n
  for (const [u, v, w] of times) graph[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const heap = new MinHeap((a, b) => a[0] - b[0]); // [distance, node]
  heap.push([0, k]);
  while (heap.size()) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue; // stale entry: u was already reached by a shorter path
    for (const [v, w] of graph[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        heap.push([dist[v], v]);
      }
    }
  }
  let longest = 0;
  for (let i = 1; i <= n; i++) longest = Math.max(longest, dist[i]);
  return longest === Infinity ? -1 : longest;
}
```
With `V` = nodes and `E` = edges:
- **Time: O((V + E) log V).** Every edge can push one heap entry, so the heap holds at most `E + 1` items and each operation is O(log E). Since `E ≤ V²`, `log E ≤ 2 log V`, which is why this is usually written with `log V`.
- **Space: O(V + E).** The adjacency list, `dist`, and up to `E + 1` heap entries.

**Why this pattern?** BFS finds shortest paths only when every edge costs the same. With weights, always expand the **closest unfinished node** next: with non-negative weights, nothing found later can give it a shorter path. A min-heap gives that node in O(log) time. Instead of a "decrease-key" operation, this version pushes a new entry and skips stale ones (`d > dist[u]`). That's simpler and has the same complexity. **Dijkstra is wrong with negative edge weights.** Use Bellman-Ford there (O(V · E)). The answer here is the **largest** shortest distance, because the last node to hear the signal decides the time.

**How to choose:** Dijkstra when no weight is negative, which is the case here. Bellman-Ford is shorter, needs no heap, and still works with **negative** edges, so it is a good answer for small graphs. If all weights are equal, plain BFS is enough.

---

## Summary table (Part 4)

| # | Question | Difficulty | Pattern | Time | Space |
|---|---|---|---|---|---|
| 28 | Single Number | Easy | XOR | O(n) | O(1) |
| 29 | Counting Bits | Easy | Bits + DP | O(n) | O(1) extra |
| 30 | House Robber | Medium | 1D DP | O(n) | O(1) |
| 31 | Longest Increasing Subsequence | Medium | DP → tails + binary search | O(n log n) | O(n) |
| 32 | Word Break | Medium | DP over prefixes | O(n · L²) | O(n) + dictionary |
| 33 | Longest Common Subsequence | Medium | 2D DP | O(m · n) | O(m · n), or O(min(m, n)) |
| 34 | Subsets | Medium | Backtracking | O(n · 2ⁿ) | O(n) extra |
| 35 | Combination Sum | Medium | Backtracking + pruning | Exponential | O(T / m) extra |
| 36 | Implement Trie | Medium | Prefix tree | O(L) per op | O(total chars) |
| 37 | Kth Largest Element | Medium | Min-heap of size k | O(n log k) | O(k) |
| 38 | Rotting Oranges | Medium | Multi-source BFS | O(m · n) | O(m · n) |
| 39 | Course Schedule | Medium | Topological sort | O(V + E) | O(V + E) |
| 40 | Network Delay Time | Medium | Dijkstra | O((V + E) log V) | O(V + E) |

## Pattern cheat sheet (new in Part 4)

| If you see… | Try… | Questions |
|---|---|---|
| "Appears twice except one", flags, powers of two | **Bit manipulation (XOR, `x & (x-1)`)** | 28, 29 |
| Choose or skip each item, no two adjacent | **1D DP with two variables** | 30 |
| Longest/shortest subsequence in one array | **DP ending at `i`, then binary search** | 31 |
| Can a string be built from pieces? | **DP over prefixes** | 32 |
| Two strings or sequences compared | **2D DP over prefixes** | 33 |
| "All subsets / combinations / permutations" | **Backtracking (choose, explore, un-choose)** | 34, 35 |
| Prefix lookups, autocomplete | **Trie** | 36 |
| "Top k", "kth largest", streaming | **Heap of size k** | 37 |
| Spreading from many starting points at once | **Multi-source BFS** | 38 |
| Dependencies, ordering, "is there a cycle?" | **Topological sort** | 39 |
| Weighted shortest path, non-negative weights | **Dijkstra with a min-heap** | 40 |

**Next:** [Part 5](./GUIDE-5.md) has 10 hard problems built on these patterns.
