# Coding Interview Guide, Part 17: 18 Dynamic Programming Questions

Every question here is solved with the same four steps. Say in one sentence what `dp[i]` means. Find how it follows from smaller answers. Write down the smallest answers. Then see which old values you still need, and throw the others away. If you can do the first step, the rest is mostly typing. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions17.js`](./solutions17.js) and is tested (`node interview-guide/solutions17.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topic 18 of [Prepare first](./PREPARE.md). **Before this part:** [Part 16](./GUIDE-16.md). **After it:** [Part 18](./GUIDE-18.md).

---

## 223. Min Cost Climbing Stairs (Easy), Pattern: Two Running Values

**Problem:** Standing on step `i` costs `cost[i]`, and then you may climb one or two steps. You can start on step 0 or on step 1. Return the lowest cost to get past the last step.
`[10,15,20] → 15`: start on step 1 and climb two steps

**Approach 1, with memory: recursion that remembers its answers.**
```js
function minCostClimbingStairsMemo(cost) {
  const memo = new Map();
  const reach = (i) => {                       // lowest cost to stand at i without paying for i
    if (i < 2) return 0;
    if (!memo.has(i)) memo.set(i, Math.min(reach(i - 1) + cost[i - 1], reach(i - 2) + cost[i - 2]));
    return memo.get(i);
  };
  return reach(cost.length);
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: keep only the last two values.**
```js
function minCostClimbingStairs(cost) {
  let twoBack = 0, oneBack = 0;                // cost to reach step i - 2 and step i - 1
  for (let i = 2; i <= cost.length; i++) {
    [twoBack, oneBack] = [oneBack, Math.min(oneBack + cost[i - 1], twoBack + cost[i - 2])];
  }
  return oneBack;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the last climb comes from one or two steps below, and the way to that step must be the cheapest one, or it could be improved. So each answer follows from the two before it.

**How to choose:** Give the second version, and get to it through the recursion. The mistake to watch for is the goal: the top is **past** the last step, at index `cost.length`, and not the last step itself.

**Edge cases:** two steps (the smaller cost), free steps, equal costs.

---

## 224. House Robber II (Medium), Pattern: Break the Circle into Two Lines

**Problem:** The houses stand in a **circle**, so the first and the last are neighbours. You may not rob two neighbours. Return the largest amount you can take.
`[2,3,2] → 3` and `[1,2,3,1] → 4`

**Approach 1, with tables: A full table for each of the two lines.**
```js
function robCircleTable(nums) {
  if (nums.length === 1) return nums[0];
  const line = (houses) => {
    const best = [0, houses[0]];                             // best[i]: the most from the first i houses
    for (let i = 2; i <= houses.length; i++) best[i] = Math.max(best[i - 1], best[i - 2] + houses[i - 1]);
    return best[houses.length];
  };
  return Math.max(line(nums.slice(1)), line(nums.slice(0, -1)));
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: two passes with two values.**
```js
function robCircle(nums) {
  if (nums.length === 1) return nums[0];
  const line = (from, to) => {                                // House Robber on nums[from..to]
    let skipped = 0, best = 0;
    for (let i = from; i <= to; i++) [skipped, best] = [best, Math.max(best, skipped + nums[i])];
    return best;
  };
  return Math.max(line(1, nums.length - 1), line(0, nums.length - 2));
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** every allowed choice leaves out the first or the last house, or both. If it leaves out the first, it is an allowed choice for the line without the first house, and the same goes for the last. In each of the two lines the circle no longer matters.

**How to choose:** Give the second version, with the small helper function: calling a solved question twice is the point here. If you see a circle in a DP question, look for the one pair that it connects, and split into cases.

**Edge cases:** one house (without the special case both lines are empty), two houses, three houses.

---

## 225. Triangle (Medium), Pattern: DP from the Bottom Up

**Problem:** Walk from the top of `triangle` to the bottom row. From index `i` in one row, you may go to index `i` or `i + 1` in the next. Return the smallest possible sum.
`[[2],[3,4],[6,5,7],[4,1,8,3]] → 11`: 2 + 3 + 5 + 1

**Approach 1, from the top: smallest sum to reach each place.**
```js
function minimumTotalTopDown(triangle) {
  let reach = [triangle[0][0]];
  for (const row of triangle.slice(1)) {
    reach = row.map((v, i) => v + Math.min(reach[i - 1] ?? Infinity, reach[i] ?? Infinity));   // the edges have one way in
  }
  return Math.min(...reach);
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: smallest sum from each place to the bottom.**
```js
function minimumTotal(triangle) {
  const best = [...triangle[triangle.length - 1]];
  for (let r = triangle.length - 2; r >= 0; r--) {
    for (let i = 0; i <= r; i++) best[i] = triangle[r][i] + Math.min(best[i], best[i + 1]);
  }
  return best[0];
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Why this works:** every way down from a place goes through one of the two places below it, and the rest of the way should be as small as possible. Overwriting `best[i]` is safe, because the next place to the right needs only `best[i + 1]` and `best[i + 2]`. (`n` is the number of rows.)

**How to choose:** Give the version from the bottom. Each place always has two ways to go, so there are no special cases, and the answer is in `best[0]` without a final search. When a DP has awkward edges, try the other direction.

**Edge cases:** one row, negative numbers, a case where the greedy choice is wrong.

---

## 226. Minimum Path Sum (Medium), Pattern: 2-D Dynamic Programming

**Problem:** Go from the top left to the bottom right of `grid`, moving only right or down. All numbers are at least 0. Return the smallest sum of the cells on the way.
`[[1,3,1],[1,5,1],[4,2,1]] → 7`: 1 + 3 + 1 + 1 + 1

**Approach 1, clear: A table as large as the grid.**
```js
function minPathSumTable(grid) {
  const sum = grid.map((row) => [...row]);
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[0].length; c++) {
    if (r === 0 && c === 0) continue;
    sum[r][c] += Math.min(r > 0 ? sum[r - 1][c] : Infinity, c > 0 ? sum[r][c - 1] : Infinity);
  }
  return sum[grid.length - 1][grid[0].length - 1];
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, optimal: one row that is updated in place.**
```js
function minPathSum(grid) {
  const sum = new Array(grid[0].length).fill(Infinity);
  sum[0] = 0;                                                // lets the first cell work without a special case
  for (const row of grid) {
    sum[0] += row[0];
    for (let c = 1; c < row.length; c++) sum[c] = row[c] + Math.min(sum[c], sum[c - 1]);   // from above, from the left
  }
  return sum[sum.length - 1];
}
```
- **Time: O(m · n).**
- **Space: O(n).**

**Why this works:** moves go only right and down, so when a cell is worked out, both cells it needs are finished. The best way to a cell must use the best way to the cell before it.

**How to choose:** Write the table first, then shrink it. Say what `sum[c]` holds before and after the update: that is what interviewers check. If you could also move up or left, the order would be lost and you would need Dijkstra.

**Edge cases:** one cell, one row, one column, zeros.

---

## 227. Unique Paths II (Medium), Pattern: 2-D Dynamic Programming with Blocked Cells

**Problem:** Count the ways from the top left to the bottom right of `obstacleGrid`, moving only right or down. A cell with 1 is blocked.
`[[0,0,0],[0,1,0],[0,0,0]] → 2`

**Approach 1, clear: recursion that remembers its answers.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, optimal: one row that is updated in place.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(n).**

**Why this works:** every way to a cell comes from above or from the left, and no way does both in its last step, so the two numbers can be added. A blocked cell passes on 0, so no way through it is ever counted.

**How to choose:** Give the one-row version. In column 0, `ways[0]` stays 1 until the first obstacle and is 0 from then on, without any extra code. The formula with binomial coefficients from Unique Paths no longer works here, which is a common trick question.

**Edge cases:** a blocked start or end (0), one cell, a wall across the whole grid.

---

## 228. Maximal Square (Medium), Pattern: Largest Square Ending at Each Cell

**Problem:** `matrix` contains the characters `"0"` and `"1"`. Return the area of the largest square that contains only `"1"`.

**Approach 1, brute force: grow a square from every cell.**
```js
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
```
- **Time: O(m · n · min(m, n)²).**
- **Space: O(1).**

**Approach 2, optimal: side = 1 + the smallest of three neighbours.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(n).**

**Why this works:** a square with side `s` that ends at a cell contains three squares with side `s − 1`: ending above, to the left, and on the diagonal. In the other direction, if those three squares exist and the cell is `"1"`, together they fill the large square. So the smallest of the three sets the limit.

**How to choose:** Give the DP, and draw the three overlapping squares: the picture is the proof. Start with a full table if the one-row version makes you nervous. Two traps: the cells are characters and not numbers, and the answer is the **area**. For rectangles, use Largest Rectangle in Histogram for each row.

**Edge cases:** no `"1"` (0), one cell, one row (at most 1), the whole matrix `"1"`.

---

## 229. Partition Equal Subset Sum (Medium), Pattern: 0/1 Knapsack

**Problem:** Can the positive numbers in `nums` be split into two groups with the same sum?
`[1,5,11,5] → true`: 11 and 1 + 5 + 5

**Approach 1, set of sums: collect every sum that can be reached.**
```js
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
```
- **Time: O(n · sum).**
- **Space: O(sum).**

**Approach 2, optimal: one array of booleans, from large sums to small.**
```js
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
```
- **Time: O(n · sum).**
- **Space: O(sum).**

**Why this works:** after some numbers, `possible[s]` says whether a group of them adds up to `s`. A new number is either left out (nothing changes) or used (a sum that is smaller by `x` was possible before). Going downwards makes sure that "before" really means without this number.

**How to choose:** Give the array, and explain the direction of the loop: downwards means each number once, upwards means as often as you like (Coin Change). That sentence is the whole difference between the two knapsacks. The running time depends on the size of the sum, so mention that huge numbers would make it slow.

**Edge cases:** an odd total, one number, a number larger than half of the total.

---

## 230. Coin Change II (Medium), Pattern: Unbounded Knapsack, Counting

**Problem:** In how many ways can you pay `amount` with the given `coins`? Each coin may be used as often as you like. The order of the coins does not matter: 1 + 2 and 2 + 1 are the same way.
`amount = 5, coins = [1,2,5] → 4`

**Approach 1, clear: A table with one row for each coin.**
```js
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
```
- **Time: O(c · amount).**
- **Space: O(c · amount).**

**Approach 2, optimal: one array, coins in the outer loop.**
```js
function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) ways[a] += ways[a - coin];   // upwards: the coin may be used again
  }
  return ways[amount];
}
```
- **Time: O(c · amount).**
- **Space: O(amount).**

**Why this works:** the outer loop adds the coins one kind at a time, so every way is built in the order of the list, and 2 + 1 is never counted next to 1 + 2. Going upwards, `ways[a − coin]` already includes the current coin, so it can be used several times. (`c` is the number of coins.)

**How to choose:** Give the one-array version, and be ready for "what happens if you swap the loops?": then order counts, and you have solved Combination Sum IV. If you know this pair and the direction rule from Partition Equal Subset Sum, you know the whole knapsack family.

**Edge cases:** amount 0 (one way), no way at all, one coin.

---

## 231. Combination Sum IV (Medium), Pattern: Counting Ordered Ways

**Problem:** `nums` has different positive numbers. In how many ways can they add up to `target`? Each may be used as often as you like, and here the **order matters**: 1 + 2 and 2 + 1 are two ways.
`nums = [1,2,3], target = 4 → 7`

**Approach 1, with memory: recursion that remembers its answers.**
```js
function combinationSum4Memo(nums, target) {
  const memo = new Map([[0, 1]]);
  const ways = (total) => {
    if (total < 0) return 0;
    if (!memo.has(total)) memo.set(total, nums.reduce((sum, x) => sum + ways(total - x), 0));
    return memo.get(total);
  };
  return ways(target);
}
```
- **Time: O(n · target).**
- **Space: O(target).**

**Approach 2, optimal: one array, totals in the outer loop.**
```js
function combinationSum4(nums, target) {
  const ways = new Array(target + 1).fill(0);
  ways[0] = 1;                                   // one way to make 0: use nothing
  for (let total = 1; total <= target; total++) {
    for (const x of nums) if (x <= total) ways[total] += ways[total - x];     // x is the last number
  }
  return ways[target];
}
```
- **Time: O(n · target).**
- **Space: O(target).**

**Why this works:** each ordered sum has exactly one last number, so grouping the sums by it counts every one once. With `nums = [1,2]` this is Climbing Stairs.

**How to choose:** Give the array version. Compare it aloud with Coin Change II: there the coins are in the outer loop and order does not count, here the totals are and it does. The follow-up asks about negative numbers: then sums could go on for ever, so you would need a limit on their length.

**Edge cases:** no way at all, a target smaller than every number, one number.

---

## 232. Target Sum (Medium), Pattern: Count Sums, or Turn It into a Knapsack

**Problem:** Put `+` or `-` in front of every number in `nums`. In how many ways is the result `target`? No number is negative.
`nums = [1,1,1,1,1], target = 3 → 5`

**Approach 1, clear: map from sum to number of ways.**
```js
function findTargetSumWaysMap(nums, target) {
  let ways = new Map([[0, 1]]);
  for (const x of nums) {
    const next = new Map();
    for (const [sum, count] of ways) for (const s of [sum + x, sum - x]) next.set(s, (next.get(s) ?? 0) + count);
    ways = next;
  }
  return ways.get(target) ?? 0;
}
```
- **Time: O(n · sum).**
- **Space: O(sum).**

**Approach 2, optimal: count subsets with sum (total + target) / 2.**
```js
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
```
- **Time: O(n · sum).**
- **Space: O(sum).**

**Why this works:** two different choices of signs with the same sum so far have the same future, so it is enough to know how many there are. The algebra shows that a choice of signs is the same as choosing which numbers get a plus, and their sum is fixed by the target.

**How to choose:** Give the map: it is easy to invent and allows any numbers. Offer the knapsack as the elegant version, and derive the formula aloud. If you only remember it without the reason, leave it out.

**Edge cases:** zeros (each one doubles the number of ways), a target larger than the total, a total and a target that do not fit together (one odd, one even).

---

## 233. Best Time to Buy and Sell Stock with Cooldown (Medium), Pattern: DP with States

**Problem:** `prices[i]` is the price on day `i`. You may buy and sell as often as you like, but hold at most one share, and after selling you must wait one day before you buy again. Return the largest profit.
`[1,2,3,0,2] → 3`: buy, sell, wait, buy, sell

**Approach 1, with memory: recursion over day and "holding or not".**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: three states, updated every day.**
```js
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
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the past matters only through the state you are in, so the best profit for each state is enough. The rule about waiting is part of the moves: you can buy only from `free`, and `sold` needs one day to become `free`.

**How to choose:** Give the three states, with a small drawing of the arrows between them. The method solves the whole family: a fee is subtracted in one move, and a limit on the number of trades adds states. The line that updates all three at once avoids mixing old and new values.

**Edge cases:** one day, falling prices (0), rising prices (one long trade beats many short ones).

---

## 234. Interleaving String (Medium), Pattern: 2-D DP on Two Prefixes

**Problem:** Can `s3` be made by mixing `s1` and `s2`, using all letters of both and keeping the order inside each of them?
`s1 = "aab", s2 = "axy", s3 = "aaxaby" → true`

**Approach 1, with memory: recursion that remembers its answers.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, optimal: one row of a table of prefixes.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(n).**

**Why this works:** the last letter of `s3` comes from the end of `s1` or from the end of `s2`, and what is left is the same question with one letter less. There are only `(m + 1) · (n + 1)` pairs, although there are far more ways to mix.

**How to choose:** The recursion with memory is easier to find and to explain, so give it first and then offer the table with one row. Check the lengths first: without that line both versions are wrong. Show `"aab"`, `"axy"` as the reason why a greedy choice fails.

**Edge cases:** empty strings, lengths that do not fit, strings with the same letters.

---

## 235. Distinct Subsequences (Hard), Pattern: Counting on Two Prefixes

**Problem:** In how many ways can you get `t` by deleting letters from `s`? Two ways are different if they keep different positions.
`s = "rabbbit", t = "rabbit" → 3`

**Approach 1, clear: A table of prefixes.**
```js
function numDistinctTable(s, t) {
  const ways = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
  for (const row of ways) row[0] = 1;                       // one way to get "": delete everything
  for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) {
    ways[i][j] = ways[i - 1][j] + (s[i - 1] === t[j - 1] ? ways[i - 1][j - 1] : 0);
  }
  return ways[s.length][t.length];
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, optimal: one array, from back to front.**
```js
function numDistinct(s, t) {
  const ways = new Array(t.length + 1).fill(0);             // ways[j]: ways to get the first j letters of t
  ways[0] = 1;
  for (const ch of s) {
    for (let j = t.length; j >= 1; j--) if (ch === t[j - 1]) ways[j] += ways[j - 1];   // backwards: use ch only once
  }
  return ways[t.length];
}
```
- **Time: O(m · n).**
- **Space: O(n).**

**Why this works:** every way either uses the last letter of `s` or does not, never both, so the two counts can be added. Going from back to front keeps `ways[j − 1]` at its old value, so one letter of `s` cannot fill two places of `t`.

**How to choose:** Write the table, then shrink it to one array. You will recognise the backwards loop from the 0/1 knapsack: here the letters of `s` are the items. Longest Common Subsequence has the same table with `max` in place of `+`.

**Edge cases:** `t` longer than `s` (0), an empty `t` (1), equal strings (1), all letters equal.

---

## 236. Best Time to Buy and Sell Stock III (Hard), Pattern: Four Running Values

**Problem:** You may make **at most two** trades (buy once, sell once, and again), and hold at most one share at a time. Return the largest profit.
`[3,3,5,0,0,3,1,4] → 6`: 0 → 3 and 1 → 4

**Approach 1, two halves: best trade up to each day, plus the best one after it.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: four running values.**
```js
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
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the four steps always come in the same order, and each needs only the best result of the step before. Doing several steps on one day is harmless: buying and selling at the same price changes nothing. So one trade, or none, is covered too.

**How to choose:** Give the four values. They also lead straight to Stock IV, where the pairs become an array. The version with two halves is a good way to start thinking, and "best before plus best after" is useful in many other questions.

**Edge cases:** falling prices (0), one trade being better than two, one day.

---

## 237. Best Time to Buy and Sell Stock IV (Hard), Pattern: DP over the Number of Trades

**Problem:** You may make **at most `k`** trades and hold at most one share at a time. Return the largest profit.
`k = 2, prices = [3,2,6,5,0,3] → 7`: 2 → 6 and 0 → 3

**Approach 1, table: best profit for each number of trades and day.**
```js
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
```
- **Time: O(k · n).**
- **Space: O(k · n).**

**Approach 2, optimal: two arrays, hold and sold, one entry per trade.**
```js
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
```
- **Time: O(k · n).**
- **Space: O(k).**

**Why this works:** trade `t` can start only with the result of the first `t − 1` trades, and that is what `sold[t − 1]` holds. As in Stock III, buying and selling on the same day gains nothing, so "exactly" and "at most" give the same result.

**How to choose:** Give the two arrays. If `k` is at least half the number of days, the limit no longer matters, and adding up every rise (Stock II) takes O(n): say this as an improvement for large `k`. Together with the cooldown question, this covers all the stock questions.

**Edge cases:** `k = 0`, one day, `k` larger than any useful number of trades, falling prices.

---

## 238. Longest Increasing Path in a Matrix (Hard), Pattern: DFS with Memory

**Problem:** Return the length of the longest path in `matrix` whose numbers always grow. You may move up, down, left and right.
`[[9,9,4],[6,6,8],[2,1,1]] → 4`: 1, 2, 6, 9

**Approach 1, with memory: DFS that stores the answer for each cell.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, without recursion: remove the cells layer by layer.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Why this works:** draw an arrow from each number to its larger neighbours. The arrows never form a circle, so "longest path from here" is well defined and depends only on larger numbers. Each cell is worked out once and looks at four neighbours.

**How to choose:** Give the DFS with memory. It is a good example of when recursion beats a table: the right order would be "from large to small", and the recursion finds it without sorting. The second version is a topological sort. Use it if the matrix is so large that the recursion could get too deep.

**Edge cases:** one cell (1), all numbers equal (1), a path that winds through the whole matrix.

---

## 239. Burst Balloons (Hard), Pattern: Interval DP, Choose the Last One

**Problem:** Bursting balloon `i` gives `left · nums[i] · right` coins, where `left` and `right` are its neighbours at that moment (1 if there is none). Then the neighbours move together. Return the most coins you can get from bursting all of them.
`[3,1,5,8] → 167`

**Approach 1, with memory: recursion over the gap between two walls.**
```js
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
```
- **Time: O(n³).**
- **Space: O(n²).**

**Approach 2, optimal: table, from short gaps to long ones.**
```js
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
```
- **Time: O(n³).**
- **Space: O(n²).**

**Why this works:** while the last balloon still stands, nothing on its left can touch anything on its right, so the two sides really are separate. When it bursts, everything else between `l` and `r` is gone, so its neighbours are exactly `l` and `r`.

**How to choose:** Both do the same work. Give the recursion if the order of filling a table worries you. What counts is the sentence "choose the one that bursts last": the same thought solves Minimum Cost to Cut a Stick and the multiplication of matrix chains.

**Edge cases:** one balloon, two balloons, zeros.

---

## 240. Regular Expression Matching (Hard), Pattern: 2-D DP on Text and Pattern

**Problem:** Does the pattern `p` match the **whole** string `s`? `.` matches any one letter, and `*` means zero or more of the character before it.
`s = "aab", p = "c*a*b" → true` and `s = "ab", p = ".*c" → false`

**Approach 1, natural: recursion that remembers its answers.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, table: the same rules, from the end to the start.**
```js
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
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Why this works:** a star block either takes no more letters, or it takes one and is asked again, and these two moves together cover every number of copies. The rest of `s` and the rest of `p` decide everything, so there are only `(m + 1) · (n + 1)` different questions.

**How to choose:** Give the recursion with memory: it reads like the rules, and in this question clarity prevents bugs. The table is the same thing without recursion. Look at the character **after** the current one to find a star: handling the star when you are already on it is where most solutions go wrong.

**Edge cases:** an empty `s` with `"a*b*"` (true), `".*"` (matches everything), a star that must take zero copies, letters left over in `s`.

---

## Summary table (Part 17)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 223 | Min Cost Climbing Stairs | Keep only the last two values | O(n) | O(1) | "minimum cost to reach the top" |
| 224 | House Robber II | Two passes with two values | O(n) | O(1) | "in a circle" + "not adjacent" |
| 225 | Triangle | Smallest sum from each place to the bottom | O(n²) | O(n) | "from the top to the bottom row" |
| 226 | Minimum Path Sum | One row that is updated in place | O(m · n) | O(n) | "only right or down" + "minimum" |
| 227 | Unique Paths II | One row that is updated in place | O(m · n) | O(n) | "obstacles" + "how many ways" |
| 228 | Maximal Square | Side = 1 + the smallest of three neighbours | O(m · n) | O(n) | "largest square of 1s" |
| 229 | Partition Equal Subset Sum | One array of booleans, from large sums to small | O(n · sum) | O(sum) | "split into two equal sums" |
| 230 | Coin Change II | One array, coins in the outer loop | O(c · amount) | O(amount) | "number of combinations" |
| 231 | Combination Sum IV | One array, totals in the outer loop | O(n · target) | O(target) | "different orders count" |
| 232 | Target Sum | Count subsets with sum (total + target) / 2 | O(n · sum) | O(sum) | "assign + or −" |
| 233 | Best Time to Buy and Sell Stock with Cooldown | Three states, updated every day | O(n) | O(1) | "cooldown", "must wait" |
| 234 | Interleaving String | One row of a table of prefixes | O(m · n) | O(n) | "mix two strings, keep both orders" |
| 235 | Distinct Subsequences | One array, from back to front | O(m · n) | O(n) | "how many ways" + "subsequence" |
| 236 | Best Time to Buy and Sell Stock III | Four running values | O(n) | O(1) | "at most two transactions" |
| 237 | Best Time to Buy and Sell Stock IV | Two arrays, hold and sold, one entry per trade | O(k · n) | O(k) | "at most k transactions" |
| 238 | Longest Increasing Path in a Matrix | Remove the cells layer by layer | O(m · n) | O(m · n) | "increasing" + "path in a grid" |
| 239 | Burst Balloons | Table, from short gaps to long ones | O(n³) | O(n²) | "neighbours change after each step" |
| 240 | Regular Expression Matching | The same rules, from the end to the start | O(m · n) | O(m · n) | "pattern with . and *" |
