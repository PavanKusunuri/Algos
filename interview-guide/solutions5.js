// Runnable solutions for GUIDE-5.md.  Run:  node interview-guide/solutions5.js
const assert = require('assert');

// 36. House Robber (1D DP, two rolling variables) -----------------------------
function rob(nums) {
  let skip = 0, take = 0; // best total if the previous house was skipped / robbed
  for (const n of nums) {
    const newTake = skip + n;
    skip = Math.max(skip, take);
    take = newTake;
  }
  return Math.max(skip, take);
}

// 37. Longest Increasing Subsequence (patience sorting, O(n log n)) -----------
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

// 38. Partition Equal Subset Sum (0/1 knapsack, 1D) ---------------------------
function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const n of nums) {
    for (let s = target; s >= n; s--) { // descending: each item used at most once
      if (dp[s - n]) dp[s] = true;
    }
  }
  return dp[target];
}

// 39. Longest Common Subsequence (2D DP, rolling row) -------------------------
function longestCommonSubsequence(a, b) {
  if (a.length < b.length) [a, b] = [b, a]; // keep the row short
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[b.length];
}

// 40. Edit Distance (2D DP, rolling row) --------------------------------------
function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j); // "" -> word2[0..j)
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1);
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      cur[j] = word1[i - 1] === word2[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]); // replace, delete, insert
    }
    prev = cur;
  }
  return prev[n];
}

// 41. Minimum Path Sum (grid DP, one rolling row) ------------------------
function minPathSum(grid) {
  const rows = grid.length, cols = grid[0].length;
  const dp = new Array(cols).fill(Infinity);
  dp[0] = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fromLeft = c > 0 ? dp[c - 1] : Infinity;
      dp[c] = grid[r][c] + Math.min(dp[c], fromLeft); // dp[c] still holds the "from above" value
    }
  }
  return dp[cols - 1];
}

// 42. Word Break (1D DP over prefixes) ----------------------------------------
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const maxLen = Math.max(0, ...wordDict.map((w) => w.length));
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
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

// 43. Decode Ways (1D DP, two rolling variables) ------------------------------
function numDecodings(s) {
  if (!s.length || s[0] === '0') return 0;
  let prev2 = 1, prev1 = 1; // ways for prefixes of length i-2 and i-1
  for (let i = 2; i <= s.length; i++) {
    let cur = 0;
    if (s[i - 1] !== '0') cur += prev1;
    const two = Number(s.slice(i - 2, i));
    if (two >= 10 && two <= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}

// Tests -----------------------------------------------------------------------
assert.strictEqual(rob([1, 2, 3, 1]), 4);
assert.strictEqual(rob([2, 7, 9, 3, 1]), 12);
assert.strictEqual(rob([5]), 5);
assert.strictEqual(rob([]), 0);

assert.strictEqual(lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]), 4);
assert.strictEqual(lengthOfLIS([0, 1, 0, 3, 2, 3]), 4);
assert.strictEqual(lengthOfLIS([7, 7, 7, 7]), 1);
assert.strictEqual(lengthOfLIS([]), 0);

assert.strictEqual(canPartition([1, 5, 11, 5]), true);
assert.strictEqual(canPartition([1, 2, 3, 5]), false);
assert.strictEqual(canPartition([2, 2]), true);
assert.strictEqual(canPartition([1]), false);

assert.strictEqual(longestCommonSubsequence('abcde', 'ace'), 3);
assert.strictEqual(longestCommonSubsequence('abc', 'abc'), 3);
assert.strictEqual(longestCommonSubsequence('abc', 'def'), 0);
assert.strictEqual(longestCommonSubsequence('', 'abc'), 0);

assert.strictEqual(minDistance('horse', 'ros'), 3);
assert.strictEqual(minDistance('intention', 'execution'), 5);
assert.strictEqual(minDistance('', 'abc'), 3);
assert.strictEqual(minDistance('abc', 'abc'), 0);

assert.strictEqual(minPathSum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]), 7);
assert.strictEqual(minPathSum([[1, 2, 3], [4, 5, 6]]), 12);
assert.strictEqual(minPathSum([[5]]), 5);

assert.strictEqual(wordBreak('leetcode', ['leet', 'code']), true);
assert.strictEqual(wordBreak('applepenapple', ['apple', 'pen']), true);
assert.strictEqual(wordBreak('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), false);
assert.strictEqual(wordBreak('', ['a']), true);

assert.strictEqual(numDecodings('12'), 2);
assert.strictEqual(numDecodings('226'), 3);
assert.strictEqual(numDecodings('06'), 0);
assert.strictEqual(numDecodings('10'), 1);
assert.strictEqual(numDecodings('100'), 0);

console.log('All part-5 solutions pass.');
module.exports = { rob, lengthOfLIS, canPartition, longestCommonSubsequence, minDistance, minPathSum, wordBreak, numDecodings };
