// Tested code for GUIDE-17.md. Run it with: node interview-guide/solutions17.js
const { rand, ri, arr, grid, word, agree } = require('./random');

// 223. Min Cost Climbing Stairs
function minCostClimbingStairsMemo(cost) {
  const memo = new Map();
  const reach = (i) => {                       // lowest cost to stand at i without paying for i
    if (i < 2) return 0;
    if (!memo.has(i)) memo.set(i, Math.min(reach(i - 1) + cost[i - 1], reach(i - 2) + cost[i - 2]));
    return memo.get(i);
  };
  return reach(cost.length);
}

function minCostClimbingStairs(cost) {
  let twoBack = 0, oneBack = 0;                // cost to reach step i - 2 and step i - 1
  for (let i = 2; i <= cost.length; i++) {
    [twoBack, oneBack] = [oneBack, Math.min(oneBack + cost[i - 1], twoBack + cost[i - 2])];
  }
  return oneBack;
}

// 224. House Robber II
function robCircleTable(nums) {
  if (nums.length === 1) return nums[0];
  const line = (houses) => {
    const best = [0, houses[0]];                             // best[i]: the most from the first i houses
    for (let i = 2; i <= houses.length; i++) best[i] = Math.max(best[i - 1], best[i - 2] + houses[i - 1]);
    return best[houses.length];
  };
  return Math.max(line(nums.slice(1)), line(nums.slice(0, -1)));
}

function robCircle(nums) {
  if (nums.length === 1) return nums[0];
  const line = (from, to) => {                                // House Robber on nums[from..to]
    let skipped = 0, best = 0;
    for (let i = from; i <= to; i++) [skipped, best] = [best, Math.max(best, skipped + nums[i])];
    return best;
  };
  return Math.max(line(1, nums.length - 1), line(0, nums.length - 2));
}

// 225. Triangle
function minimumTotalTopDown(triangle) {
  let reach = [triangle[0][0]];
  for (const row of triangle.slice(1)) {
    reach = row.map((v, i) => v + Math.min(reach[i - 1] ?? Infinity, reach[i] ?? Infinity));   // the edges have one way in
  }
  return Math.min(...reach);
}

function minimumTotal(triangle) {
  const best = [...triangle[triangle.length - 1]];
  for (let r = triangle.length - 2; r >= 0; r--) {
    for (let i = 0; i <= r; i++) best[i] = triangle[r][i] + Math.min(best[i], best[i + 1]);
  }
  return best[0];
}

// 226. Minimum Path Sum
function minPathSumTable(grid) {
  const sum = grid.map((row) => [...row]);
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[0].length; c++) {
    if (r === 0 && c === 0) continue;
    sum[r][c] += Math.min(r > 0 ? sum[r - 1][c] : Infinity, c > 0 ? sum[r][c - 1] : Infinity);
  }
  return sum[grid.length - 1][grid[0].length - 1];
}

function minPathSum(grid) {
  const sum = new Array(grid[0].length).fill(Infinity);
  sum[0] = 0;                                                // lets the first cell work without a special case
  for (const row of grid) {
    sum[0] += row[0];
    for (let c = 1; c < row.length; c++) sum[c] = row[c] + Math.min(sum[c], sum[c - 1]);   // from above, from the left
  }
  return sum[sum.length - 1];
}

// 227. Unique Paths II
function uniquePathsWithObstaclesMemo(obstacleGrid) {
  const memo = new Map();
  const ways = (r, c) => {                               // ways from the start to (r, c)
    if (r < 0 || c < 0 || obstacleGrid[r][c]) return 0;
    if (r === 0 && c === 0) return 1;
    const key = `${r},${c}`;
    if (!memo.has(key)) memo.set(key, ways(r - 1, c) + ways(r, c - 1));
    return memo.get(key);
  };
  return ways(obstacleGrid.length - 1, obstacleGrid[0].length - 1);
}

function uniquePathsWithObstacles(obstacleGrid) {
  const ways = new Array(obstacleGrid[0].length).fill(0);
  ways[0] = 1;
  for (const row of obstacleGrid) {
    for (let c = 0; c < row.length; c++) {
      if (row[c]) ways[c] = 0;                           // nobody can stand here
      else if (c > 0) ways[c] += ways[c - 1];            // from above (already in ways[c]) plus from the left
    }
  }
  return ways[ways.length - 1];
}

// 228. Maximal Square
function maximalSquareBrute(matrix) {
  const rows = matrix.length, cols = matrix[0].length;
  let best = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let side = 0, ok = true;
    while (ok && r + side < rows && c + side < cols) {
      for (let k = 0; k <= side; k++) if (matrix[r + side][c + k] === '0' || matrix[r + k][c + side] === '0') ok = false;
      if (ok) side++;                                  // the new row and column at the edge are all "1"
    }
    best = Math.max(best, side);
  }
  return best * best;
}

function maximalSquare(matrix) {
  const side = new Array(matrix[0].length + 1).fill(0);   // side[c + 1]: largest square that ends at column c
  let best = 0;
  for (const row of matrix) {
    let diagonal = 0;                                     // the old side[c], from the row above
    for (let c = 0; c < row.length; c++) {
      const above = side[c + 1];
      side[c + 1] = row[c] === '1' ? 1 + Math.min(above, side[c], diagonal) : 0;
      best = Math.max(best, side[c + 1]);
      diagonal = above;
    }
  }
  return best * best;
}

// 229. Partition Equal Subset Sum
function canPartitionSet(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  let sums = new Set([0]);
  for (const x of nums) {
    const next = new Set(sums);
    for (const s of sums) if (s + x <= total / 2) next.add(s + x);
    sums = next;
  }
  return sums.has(total / 2);
}

function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const target = total / 2, possible = new Array(target + 1).fill(false);
  possible[0] = true;
  for (const x of nums) {
    for (let s = target; s >= x; s--) {              // downwards: possible[s - x] is still without x
      if (possible[s - x]) possible[s] = true;
    }
    if (possible[target]) return true;
  }
  return false;
}

// 230. Coin Change II
function changeTable(amount, coins) {
  const ways = Array.from({ length: coins.length + 1 }, () => new Array(amount + 1).fill(0));
  for (const row of ways) row[0] = 1;                                 // one way to pay nothing
  for (let i = 1; i <= coins.length; i++) {
    for (let a = 1; a <= amount; a++) {
      ways[i][a] = ways[i - 1][a] + (a >= coins[i - 1] ? ways[i][a - coins[i - 1]] : 0);   // without it + once more
    }
  }
  return ways[coins.length][amount];
}

function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) ways[a] += ways[a - coin];   // upwards: the coin may be used again
  }
  return ways[amount];
}

// 231. Combination Sum IV
function combinationSum4Memo(nums, target) {
  const memo = new Map([[0, 1]]);
  const ways = (total) => {
    if (total < 0) return 0;
    if (!memo.has(total)) memo.set(total, nums.reduce((sum, x) => sum + ways(total - x), 0));
    return memo.get(total);
  };
  return ways(target);
}

function combinationSum4(nums, target) {
  const ways = new Array(target + 1).fill(0);
  ways[0] = 1;                                   // one way to make 0: use nothing
  for (let total = 1; total <= target; total++) {
    for (const x of nums) if (x <= total) ways[total] += ways[total - x];     // x is the last number
  }
  return ways[target];
}

// 232. Target Sum
function findTargetSumWaysMap(nums, target) {
  let ways = new Map([[0, 1]]);
  for (const x of nums) {
    const next = new Map();
    for (const [sum, count] of ways) for (const s of [sum + x, sum - x]) next.set(s, (next.get(s) ?? 0) + count);
    ways = next;
  }
  return ways.get(target) ?? 0;
}

function findTargetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0), plus = (total + target) / 2;
  if (Math.abs(target) > total || !Number.isInteger(plus)) return 0;
  const ways = new Array(plus + 1).fill(0);
  ways[0] = 1;
  for (const x of nums) {
    for (let s = plus; s >= x; s--) ways[s] += ways[s - x];       // downwards: each number once
  }
  return ways[plus];
}

// 233. Best Time to Buy and Sell Stock with Cooldown
function maxProfitCooldownMemo(prices) {
  const memo = new Map();
  const best = (day, holding) => {
    if (day >= prices.length) return 0;
    const key = day * 2 + (holding ? 1 : 0);
    if (!memo.has(key)) {
      const act = holding ? prices[day] + best(day + 2, false) : best(day + 1, true) - prices[day];   // selling skips a day
      memo.set(key, Math.max(act, best(day + 1, holding)));
    }
    return memo.get(key);
  };
  return best(0, false);
}

function maxProfitCooldown(prices) {
  let hold = -Infinity, sold = 0, free = 0;              // best profit in each state at the end of the day
  for (const price of prices) {
    [hold, sold, free] = [
      Math.max(hold, free - price),                      // keep the share, or buy one (only when free)
      hold + price,                                      // sell today
      Math.max(free, sold),                              // do nothing, or yesterday's sale is over
    ];
  }
  return Math.max(sold, free);
}

// 234. Interleaving String
function isInterleaveMemo(s1, s2, s3) {
  if (s1.length + s2.length !== s3.length) return false;
  const memo = new Map();
  const ok = (i, j) => {                                  // can the rest of s1 and s2 make the rest of s3?
    if (i + j === s3.length) return true;
    const key = i * (s2.length + 1) + j;
    if (!memo.has(key)) memo.set(key, (s1[i] === s3[i + j] && ok(i + 1, j)) || (s2[j] === s3[i + j] && ok(i, j + 1)));
    return memo.get(key);
  };
  return ok(0, 0);
}

function isInterleave(s1, s2, s3) {
  const m = s1.length, n = s2.length;
  if (m + n !== s3.length) return false;
  const ok = new Array(n + 1).fill(false);                // ok[j]: i letters of s1 and j of s2 make the first i + j of s3
  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      if (i === 0 && j === 0) { ok[0] = true; continue; }
      const next = s3[i + j - 1];
      ok[j] = (i > 0 && ok[j] && s1[i - 1] === next) || (j > 0 && ok[j - 1] && s2[j - 1] === next);
    }
  }
  return ok[n];
}

// 235. Distinct Subsequences
function numDistinctTable(s, t) {
  const ways = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
  for (const row of ways) row[0] = 1;                       // one way to get "": delete everything
  for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) {
    ways[i][j] = ways[i - 1][j] + (s[i - 1] === t[j - 1] ? ways[i - 1][j - 1] : 0);
  }
  return ways[s.length][t.length];
}

function numDistinct(s, t) {
  const ways = new Array(t.length + 1).fill(0);             // ways[j]: ways to get the first j letters of t
  ways[0] = 1;
  for (const ch of s) {
    for (let j = t.length; j >= 1; j--) if (ch === t[j - 1]) ways[j] += ways[j - 1];   // backwards: use ch only once
  }
  return ways[t.length];
}

// 236. Best Time to Buy and Sell Stock III
function maxProfitTwoTradesSplit(prices) {
  const n = prices.length, before = new Array(n).fill(0);
  let min = prices[0];
  for (let i = 1; i < n; i++) { min = Math.min(min, prices[i]); before[i] = Math.max(before[i - 1], prices[i] - min); }
  let best = 0, max = prices[n - 1], after = 0;
  for (let i = n - 1; i >= 0; i--) {
    max = Math.max(max, prices[i]);
    after = Math.max(after, max - prices[i]);
    best = Math.max(best, before[i] + after);
  }
  return best;
}

function maxProfitTwoTrades(prices) {
  let buy1 = -Infinity, sell1 = 0, buy2 = -Infinity, sell2 = 0;     // the most money after each step
  for (const price of prices) {
    buy1 = Math.max(buy1, -price);
    sell1 = Math.max(sell1, buy1 + price);
    buy2 = Math.max(buy2, sell1 - price);                           // starts with the first profit
    sell2 = Math.max(sell2, buy2 + price);
  }
  return sell2;
}

// 237. Best Time to Buy and Sell Stock IV
function maxProfitKTradesTable(k, prices) {
  const n = prices.length, best = Array.from({ length: k + 1 }, () => new Array(n).fill(0));
  for (let t = 1; t <= k; t++) {
    let start = -prices[0];                                         // best of (profit of t - 1 trades) - (price paid)
    for (let day = 1; day < n; day++) {
      best[t][day] = Math.max(best[t][day - 1], start + prices[day]);
      start = Math.max(start, best[t - 1][day] - prices[day]);
    }
  }
  return best[k][n - 1];
}

function maxProfitKTrades(k, prices) {
  const hold = new Array(k + 1).fill(-Infinity), sold = new Array(k + 1).fill(0);
  for (const price of prices) {
    for (let t = 1; t <= k; t++) {
      hold[t] = Math.max(hold[t], sold[t - 1] - price);             // buy share number t
      sold[t] = Math.max(sold[t], hold[t] + price);                 // sell it
    }
  }
  return sold[k];
}

// 238. Longest Increasing Path in a Matrix
function longestIncreasingPath(matrix) {
  const memo = matrix.map((row) => row.map(() => 0));
  const from = (r, c) => {
    if (memo[r][c]) return memo[r][c];
    let best = 1;
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (matrix[a]?.[b] > matrix[r][c]) best = Math.max(best, 1 + from(a, b));
    }
    return (memo[r][c] = best);
  };
  return Math.max(...matrix.map((row, r) => Math.max(...row.map((_, c) => from(r, c)))));
}

function longestIncreasingPathLayers(matrix) {
  const around = (r, c) => [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]];
  const smaller = matrix.map((row, r) => row.map((v, c) => around(r, c).filter(([a, b]) => matrix[a]?.[b] < v).length));
  let layer = [];
  smaller.forEach((row, r) => row.forEach((n, c) => { if (n === 0) layer.push([r, c]); }));   // no smaller neighbour
  let length = 0;
  while (layer.length) {
    length++;
    const next = [];
    for (const [r, c] of layer) for (const [a, b] of around(r, c)) {
      if (matrix[a]?.[b] > matrix[r][c] && --smaller[a][b] === 0) next.push([a, b]);
    }
    layer = next;
  }
  return length;
}

// 239. Burst Balloons
function maxCoinsMemo(nums) {
  const a = [1, ...nums, 1], memo = new Map();
  const best = (l, r) => {                                  // most coins from the balloons strictly between l and r
    if (r - l < 2) return 0;
    const key = l * a.length + r;
    if (!memo.has(key)) {
      let max = 0;
      for (let last = l + 1; last < r; last++) max = Math.max(max, best(l, last) + a[l] * a[last] * a[r] + best(last, r));
      memo.set(key, max);
    }
    return memo.get(key);
  };
  return best(0, a.length - 1);
}

function maxCoins(nums) {
  const a = [1, ...nums, 1], n = a.length;                  // a wall with value 1 on both sides
  const best = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let gap = 2; gap < n; gap++) {
    for (let l = 0; l + gap < n; l++) {
      const r = l + gap;
      for (let last = l + 1; last < r; last++) {            // last: the balloon that bursts last in here
        best[l][r] = Math.max(best[l][r], best[l][last] + a[l] * a[last] * a[r] + best[last][r]);
      }
    }
  }
  return best[0][n - 1];
}

// 240. Regular Expression Matching
function isMatchMemo(s, p) {
  const memo = new Map();
  const match = (i, j) => {                                       // does the rest of p match the rest of s?
    if (j === p.length) return i === s.length;
    const key = i * (p.length + 1) + j;
    if (!memo.has(key)) {
      const first = i < s.length && (p[j] === s[i] || p[j] === '.');
      memo.set(key, p[j + 1] === '*'
        ? match(i, j + 2) || (first && match(i + 1, j))           // zero copies, or one more copy
        : first && match(i + 1, j + 1));
    }
    return memo.get(key);
  };
  return match(0, 0);
}

function isMatch(s, p) {
  const m = s.length, n = p.length;
  const match = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
  match[m][n] = true;                                             // nothing left on both sides
  for (let i = m; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
    const first = i < m && (p[j] === s[i] || p[j] === '.');
    match[i][j] = p[j + 1] === '*'
      ? match[i][j + 2] || (first && match[i + 1][j])
      : first && match[i + 1][j + 1];
  }
  return match[0][0];
}

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([minCostClimbingStairsMemo, minCostClimbingStairs], () => [arr(ri(2, 10), 0, 9)]);
agree([robCircleTable, robCircle], () => [arr(ri(1, 10), 0, 9)]);
agree([minimumTotalTopDown, minimumTotal], () => [Array.from({ length: ri(1, 6) }, (_, i) => arr(i + 1, -9, 9))]);
agree([minPathSumTable, minPathSum], () => [grid(ri(1, 5), ri(1, 5), 0, 9)]);
agree([uniquePathsWithObstaclesMemo, uniquePathsWithObstacles], () => [grid(ri(1, 5), ri(1, 5), 0, 3).map((row) => row.map((x) => (x === 3 ? 1 : 0)))]);
agree([maximalSquareBrute, maximalSquare], () => { const c = ri(1, 5); return [Array.from({ length: ri(1, 5) }, () => [...word(c, '1110')])]; });
agree([canPartitionSet, canPartition], () => [arr(ri(1, 8), 1, 12)], undefined, 500);
agree([changeTable, change], () => [ri(0, 25), [...new Set(arr(ri(1, 4), 1, 9))]]);
agree([combinationSum4Memo, combinationSum4], () => [[...new Set(arr(ri(1, 4), 1, 6))], ri(1, 15)]);
agree([findTargetSumWaysMap, findTargetSumWays], () => [arr(ri(1, 7), 0, 5), ri(-10, 10)], undefined, 500);
agree([maxProfitCooldownMemo, maxProfitCooldown], () => [arr(ri(1, 10), 0, 9)]);
agree([isInterleaveMemo, isInterleave], () => { const a = word(ri(0, 5), 'ab'), b = word(ri(0, 5), 'ab'); let c = '', i = 0, j = 0; while (i < a.length || j < b.length) c += j >= b.length || (i < a.length && rand() < 0.5) ? a[i++] : b[j++]; return [a, b, rand() < 0.5 ? c : word(c.length, 'ab')]; }, undefined, 600);
agree([numDistinctTable, numDistinct], () => [word(ri(0, 9), 'ab'), word(ri(0, 4), 'ab')]);
agree([maxProfitTwoTradesSplit, maxProfitTwoTrades], () => [arr(ri(1, 10), 0, 9)]);
agree([maxProfitKTradesTable, maxProfitKTrades], () => [ri(0, 4), arr(ri(1, 10), 0, 9)]);
agree([longestIncreasingPath, longestIncreasingPathLayers], () => [grid(ri(1, 5), ri(1, 5), 0, 9)]);
agree([maxCoinsMemo, maxCoins], () => [arr(ri(1, 7), 0, 9)], undefined, 200);
agree([(s, p) => new RegExp(`^(?:${p})$`).test(s), isMatchMemo, isMatch], () => [word(ri(0, 6), 'ab'), Array.from({ length: ri(1, 5) }, () => word(1, 'ab.') + (rand() < 0.5 ? '*' : '')).join('')], undefined, 1000);

console.log('All Part 17 solutions pass (223-240, every approach agrees on random inputs).');
