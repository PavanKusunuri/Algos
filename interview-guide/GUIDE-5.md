# Coding Interview Guide, Part 5: Dynamic Programming in Depth

Continues from [Part 4](./GUIDE-4.md) (28-35). Code is in [`solutions5.js`](./solutions5.js) and is tested (`node interview-guide/solutions5.js`). **Time and space are always listed separately.**

Earlier parts used DP three times: Maximum Subarray (Q6), Climbing Stairs (Q15) and Coin Change (Q25). This part builds the full toolkit: 1D, knapsack, two-string, grid and prefix-segmentation DP.

## The four-step DP recipe

1. **State:** what does `dp[i]` (or `dp[i][j]`) mean, in one plain sentence? Most DP bugs are a vague state.
2. **Transition:** how does a state follow from smaller states?
3. **Base cases:** what is the answer for the empty or smallest input?
4. **Order and answer:** iterate so every dependency is computed first, then say where the final answer lives.

**Do I need DP?** Look for: "count the ways", "minimum or maximum cost", "is it possible", plus overlapping subproblems (plain recursion recomputes the same inputs) and a greedy choice that you cannot justify. Start with the recursive solution, add a memo (top-down), then convert to a table (bottom-up) and shrink the space if only the last row or two are needed.

---

## 36. House Robber (Medium), Pattern: 1D DP with Two Rolling Variables

**Problem:** Houses in a row hold `nums[i]` money. You cannot rob two adjacent houses. Maximise the total (`[2,7,9,3,1]` gives `12`: rob 2, 9 and 1).

```js
function rob(nums) {
  let skip = 0, take = 0; // best total if the previous house was skipped / robbed
  for (const n of nums) {
    const newTake = skip + n;
    skip = Math.max(skip, take);
    take = newTake;
  }
  return Math.max(skip, take);
}
```
- **Time: O(n).** One pass.
- **Space: O(1).** Two variables instead of a table.

**Why this pattern?** State: `best[i]` is the maximum for the first `i` houses. Transition: `best[i] = max(best[i-1], best[i-2] + nums[i])` (skip house `i`, or rob it and skip `i-1`). Because each step reads only the previous two values, the table collapses to two variables. Variants: houses in a circle (run it twice, excluding the first or the last house) and House Robber on a tree.

---

## 37. Longest Increasing Subsequence (Medium), Pattern: DP, then Binary Search

**Problem:** Length of the longest strictly increasing subsequence (not necessarily contiguous). `[10,9,2,5,3,7,101,18]` gives `4` (e.g. `2,3,7,18`).

| Approach | Time | Space |
|---|---|---|
| Brute force: try every subsequence | O(2ⁿ) | O(n) |
| `dp[i]` = LIS ending at `i`, check all `j < i` | O(n²) | O(n) |
| **`tails` array + binary search (best)** | **O(n log n)** | **O(n)** |

```js
function lengthOfLIS(nums) {
  const tails = []; // tails[i] = smallest tail of any increasing subsequence of length i+1
  for (const n of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < n) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = n;
  }
  return tails.length;
}
```
- **Time: O(n log n).** One binary search per element.
- **Space: O(n)** for `tails`.

**Why this pattern?** The O(n²) DP (`dp[i] = 1 + max(dp[j])` for `j < i` with `nums[j] < nums[i]`) is the one to write first and explain. The faster version keeps, for each length, the *smallest possible tail*, since a smaller tail is easier to extend. `tails` is always sorted, so each number either extends the longest run (append) or replaces the first tail that is `>=` it (binary search). **Caution:** `tails` is not itself a valid subsequence, only its length is the answer. Use `<` in the search for strictly increasing, and `<=` for non-decreasing.

---

## 38. Partition Equal Subset Sum (Medium), Pattern: 0/1 Knapsack

**▶ Watch:** [0/1 Knapsack](../visualizer/index.html#knapsack)

**Problem:** Can the array be split into two subsets with equal sums? (`[1,5,11,5]` gives `true`: `[1,5,5]` and `[11]`.)

**Reduction:** if the total is odd, no. Otherwise, is there a subset summing to `total / 2`? That is the 0/1 knapsack decision problem: each item is taken once or not at all.

```js
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;                          // empty subset sums to 0
  for (const n of nums) {
    for (let s = target; s >= n; s--) {  // descending: each item used at most once
      if (dp[s - n]) dp[s] = true;
    }
  }
  return dp[target];
}
```
- **Time: O(n · target)**, where `target = sum / 2`. This is *pseudo-polynomial*: it grows with the numeric value of the input, not just its length.
- **Space: O(target)** for the 1D table.

**Why this pattern?** State: `dp[s]` is true if some subset of the items seen so far sums to `s`. The inner loop **must run downward**. Going upward would let the same item feed `dp[s - n]` and then `dp[s]` in the same pass, using it twice, which solves *unbounded* knapsack instead. That direction flip is the whole difference between Coin Change (Q25, upward, reuse allowed) and this problem. Related: Target Sum, Last Stone Weight II, and the classic 0/1 knapsack with values (`dp[w] = max(dp[w], dp[w - weight] + value)`).

---

## 39. Longest Common Subsequence (Medium), Pattern: Two-String DP

**▶ Watch:** [Longest Common Subsequence](../visualizer/index.html#lcs)

**Problem:** Length of the longest subsequence present in both strings (`"abcde"`, `"ace"` gives `3`).

```js
function longestCommonSubsequence(a, b) {
  if (a.length < b.length) [a, b] = [b, a]; // keep the row short
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1] + 1                       // match: extend the diagonal
        : Math.max(prev[j], cur[j - 1]);        // no match: drop a char from either side
    }
    prev = cur;
  }
  return prev[b.length];
}
```
- **Time: O(m · n).** One cell per pair of prefixes.
- **Space: O(min(m, n))** with two rolling rows. The full table is O(m · n), and you need it if you must *reconstruct* the subsequence by walking back from the corner.

**Why this pattern?** State: `dp[i][j]` is the LCS of the first `i` characters of `a` and the first `j` of `b`. If the last characters match they are part of the answer; otherwise one of them is not. The same grid, with different transitions, solves Edit Distance (next), Longest Common Substring (reset to 0 on mismatch), Shortest Common Supersequence, and "delete operations for two strings".

---

## 40. Edit Distance (Hard), Pattern: Two-String DP with Three Operations

**▶ Watch:** [Edit Distance](../visualizer/index.html#edit-distance)

**Problem:** Minimum number of insert, delete or replace operations to turn `word1` into `word2` (`"horse"` to `"ros"` gives `3`).

```js
function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j); // "" -> word2[0..j): j inserts
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1);
    cur[0] = i;                                          // word1[0..i) -> "": i deletes
    for (let j = 1; j <= n; j++) {
      cur[j] = word1[i - 1] === word2[j - 1]
        ? prev[j - 1]                                    // chars match: free
        : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);// replace, delete, insert
    }
    prev = cur;
  }
  return prev[n];
}
```
- **Time: O(m · n).**
- **Space: O(n)** with two rows (O(m · n) if you need to print the actual edits).

**Why this pattern?** State: `dp[i][j]` is the cost to convert the first `i` characters of `word1` into the first `j` of `word2`. The three neighbours map to the three operations: diagonal is replace, above is delete a character from `word1`, left is insert. The base row and column are the cost of building from or reducing to the empty string. Almost every interviewer follows up with "how would you print the operations?", which means keeping the full table and walking back from `dp[m][n]`.

---

## 41. Minimum Path Sum (Medium), Pattern: Grid DP

**Problem:** Move only right or down from the top-left to the bottom-right of a grid of non-negative numbers, minimising the sum along the path (`[[1,3,1],[1,5,1],[4,2,1]]` gives `7`).

```js
function minPathSum(grid) {
  const rows = grid.length, cols = grid[0].length;
  const dp = new Array(cols).fill(Infinity);
  dp[0] = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fromLeft = c > 0 ? dp[c - 1] : Infinity;
      dp[c] = grid[r][c] + Math.min(dp[c], fromLeft); // dp[c] still holds "from above"
    }
  }
  return dp[cols - 1];
}
```
- **Time: O(R · C).**
- **Space: O(C)** for one rolling row. The input grid is not modified.

**Why this pattern?** Every cell can be reached only from above or from the left, so the cheapest way to a cell is its own cost plus the cheaper of those two. Reading `dp[c]` before overwriting it gives the "from above" value, and `dp[c - 1]` is already updated for this row, so it is "from left". The same skeleton solves Unique Paths (sum the two neighbours instead of taking a min), Unique Paths with obstacles (set blocked cells to 0 ways), and Maximal Square. If moves can go in all four directions, DP no longer applies and you need Dijkstra (Q31).

---

## 42. Word Break (Medium), Pattern: Prefix Segmentation DP

**Problem:** Can `s` be split into a sequence of words from a dictionary? (`"leetcode"` with `["leet","code"]` gives `true`.)

```js
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const maxLen = Math.max(0, ...wordDict.map((w) => w.length));
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;                                   // empty prefix is breakable
  for (let i = 1; i <= s.length; i++) {
    for (let len = 1; len <= Math.min(i, maxLen); len++) {
      if (dp[i - len] && words.has(s.slice(i - len, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}
```
- **Time: O(n · L · L)**, where `L` is the longest dictionary word: `n` positions, up to `L` split points, and each `slice` plus hash costs O(L). Without the `maxLen` cap, it is O(n³).
- **Space: O(n + total dictionary size)** for `dp` and the set.

**Why this pattern?** State: `dp[i]` is true if the first `i` characters can be segmented. `dp[i]` holds if some earlier breakpoint `i - len` is itself good and the piece between is a word. Plain recursion without memoisation is exponential on inputs like `"aaaaaaaa…b"`. A trie (Q32) can replace the set to avoid building substrings. To return the actual sentences (Word Break II), use backtracking with memoisation on the start index.

---

## 43. Decode Ways (Medium), Pattern: Counting DP with Validity Checks

**Problem:** `'A'=1 … 'Z'=26`. How many ways can a digit string be decoded? (`"226"` gives `3`: `2 2 6`, `22 6`, `2 26`.)

```js
function numDecodings(s) {
  if (!s.length || s[0] === '0') return 0;
  let prev2 = 1, prev1 = 1;                // ways for prefixes of length i-2 and i-1
  for (let i = 2; i <= s.length; i++) {
    let cur = 0;
    if (s[i - 1] !== '0') cur += prev1;    // last digit alone (1-9)
    const two = Number(s.slice(i - 2, i));
    if (two >= 10 && two <= 26) cur += prev2; // last two digits together
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this pattern?** It is Climbing Stairs (Q15) with conditions: the number of ways to decode the first `i` digits is the ways for `i-1` (if the last digit is not `0`) plus the ways for `i-2` (if the last two digits form 10 to 26). The traps are all about zeros: `"06"` is 0 ways (leading zero), `"10"` is 1 way, `"100"` is 0 ways (`00` is invalid and `0` cannot stand alone). Test those before submitting.

---

## Summary table (Part 5)

| # | Question | Pattern | Time | Space |
|---|---|---|---|---|
| 36 | House Robber | 1D DP, rolling vars | O(n) | O(1) |
| 37 | Longest Increasing Subsequence | DP + binary search | O(n log n) | O(n) |
| 38 | Partition Equal Subset Sum | 0/1 knapsack | O(n · sum) | O(sum) |
| 39 | Longest Common Subsequence | Two-string DP | O(m · n) | O(min(m, n)) |
| 40 | Edit Distance | Two-string DP, 3 ops | O(m · n) | O(n) |
| 41 | Minimum Path Sum | Grid DP | O(R · C) | O(C) |
| 42 | Word Break | Prefix segmentation | O(n · L²) | O(n) |
| 43 | Decode Ways | Counting DP | O(n) | O(1) |

## DP pattern cheat sheet

| If you see… | State looks like | Questions |
|---|---|---|
| Linear sequence, choice at each element (take/skip) | `dp[i]` over a prefix, often O(1) space | 36, 43, Q6, Q15 |
| Subsequence with an ordering condition | `dp[i]` = best ending at `i` (or `tails`) | 37 |
| Choose items once, hit a sum or capacity | `dp[s]`, loop **down** | 38 |
| Unlimited reuse of items, hit a sum | `dp[s]`, loop **up** | Q25 |
| Compare or transform two strings or arrays | `dp[i][j]` over two prefixes | 39, 40 |
| Move through a grid right/down | `dp[r][c]` (one row suffices) | 41 |
| Split a string into valid pieces | `dp[i]` = first `i` chars OK | 42 |

## Not yet covered

Knapsack with values and reconstruction, Longest Palindromic Subsequence, interval DP (burst balloons, matrix chain), DP on trees, bitmask DP (travelling salesman), DP with state machines (stock problems with cooldown), and digit DP. See [ROADMAP.md](../ROADMAP.md).
