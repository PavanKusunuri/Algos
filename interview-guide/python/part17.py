# %% 223 Min Cost Climbing Stairs
def minCostClimbingStairs(cost):
    one, two = 0, 0  # cheapest way to stand on the last step and the one before
    for i in range(2, len(cost) + 1):
        one, two = min(one + cost[i - 1], two + cost[i - 2]), one
    return one

# %% 224 House Robber II
def robCircle(nums):
    def line(houses):
        skip, take = 0, 0
        for money in houses:
            skip, take = take, max(take, skip + money)
        return take

    if len(nums) == 1:
        return nums[0]
    return max(line(nums[1:]), line(nums[:-1]))  # first and last never together

# %% 225 Triangle
def minimumTotal(triangle):
    best = list(triangle[-1])
    for row in reversed(triangle[:-1]):
        best = [x + min(best[i], best[i + 1]) for i, x in enumerate(row)]
    return best[0]

# %% 226 Minimum Path Sum
def minPathSum(grid):
    row = [float("inf")] * len(grid[0])
    row[0] = 0
    for values in grid:
        for c, x in enumerate(values):
            row[c] = x + (min(row[c], row[c - 1]) if c else row[c])
    return row[-1]

# %% 227 Unique Paths II
def uniquePathsWithObstacles(obstacleGrid):
    ways = [0] * len(obstacleGrid[0])
    ways[0] = 1
    for row in obstacleGrid:
        for c, blocked in enumerate(row):
            if blocked:
                ways[c] = 0
            elif c:
                ways[c] += ways[c - 1]
    return ways[-1]

# %% 228 Maximal Square
def maximalSquare(matrix):
    row, best = [0] * (len(matrix[0]) + 1), 0
    for values in matrix:
        diagonal = 0
        for c, x in enumerate(values, 1):
            above = row[c]
            row[c] = 1 + min(diagonal, above, row[c - 1]) if x == "1" else 0
            best = max(best, row[c])
            diagonal = above
    return best * best

# %% 229 Partition Equal Subset Sum
def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    sums = {0}
    for x in nums:
        sums |= {s + x for s in sums if s + x <= total // 2}
    return total // 2 in sums

# %% 230 Coin Change II
def change(amount, coins):
    ways = [1] + [0] * amount
    for coin in coins:  # coins outside: order does not count twice
        for total in range(coin, amount + 1):
            ways[total] += ways[total - coin]
    return ways[amount]

# %% 231 Combination Sum IV
def combinationSum4(nums, target):
    ways = [1] + [0] * target
    for total in range(1, target + 1):  # totals outside: order matters
        ways[total] = sum(ways[total - x] for x in nums if x <= total)
    return ways[target]

# %% 232 Target Sum
from collections import Counter

def findTargetSumWays(nums, target):
    sums = Counter({0: 1})
    for x in nums:
        following = Counter()
        for total, ways in sums.items():
            following[total + x] += ways
            following[total - x] += ways
        sums = following
    return sums[target]

# %% 233 Best Time to Buy and Sell Stock with Cooldown
def maxProfitCooldown(prices):
    hold, sold, rest = float("-inf"), 0, 0
    for price in prices:
        hold, sold, rest = max(hold, rest - price), hold + price, max(rest, sold)
    return max(sold, rest)

# %% 234 Interleaving String
def isInterleave(s1, s2, s3):
    if len(s1) + len(s2) != len(s3):
        return False
    row = [False] * (len(s2) + 1)
    for i in range(len(s1) + 1):
        for j in range(len(s2) + 1):
            if i == 0 and j == 0:
                row[j] = True
                continue
            from_s1 = i > 0 and row[j] and s1[i - 1] == s3[i + j - 1]
            from_s2 = j > 0 and row[j - 1] and s2[j - 1] == s3[i + j - 1]
            row[j] = from_s1 or from_s2
    return row[-1]

# %% 235 Distinct Subsequences
def numDistinct(s, t):
    ways = [1] + [0] * len(t)
    for ch in s:
        for j in range(len(t), 0, -1):  # backwards: use ch only once
            if t[j - 1] == ch:
                ways[j] += ways[j - 1]
    return ways[-1]

# %% 236 Best Time to Buy and Sell Stock III
def maxProfitTwoTrades(prices):
    buy1 = buy2 = float("-inf")
    sell1 = sell2 = 0
    for price in prices:
        buy1 = max(buy1, -price)
        sell1 = max(sell1, buy1 + price)
        buy2 = max(buy2, sell1 - price)
        sell2 = max(sell2, buy2 + price)
    return sell2

# %% 237 Best Time to Buy and Sell Stock IV
def maxProfitKTrades(k, prices):
    buy = [float("-inf")] * (k + 1)
    sell = [0] * (k + 1)
    for price in prices:
        for t in range(1, k + 1):
            buy[t] = max(buy[t], sell[t - 1] - price)
            sell[t] = max(sell[t], buy[t] + price)
    return sell[k]

# %% 238 Longest Increasing Path in a Matrix
from functools import lru_cache

def longestIncreasingPath(matrix):
    rows, cols = len(matrix), len(matrix[0])

    @lru_cache(maxsize=None)
    def longest(r, c):
        best = 1
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and matrix[y][x] > matrix[r][c]:
                best = max(best, 1 + longest(y, x))
        return best

    return max(longest(r, c) for r in range(rows) for c in range(cols))

# %% 239 Burst Balloons
def maxCoins(nums):
    values = [1] + nums + [1]
    n = len(values)
    best = [[0] * n for _ in range(n)]  # best[i][j]: burst everything between
    for width in range(2, n):
        for i in range(n - width):
            j = i + width
            best[i][j] = max(best[i][k] + best[k][j] + values[i] * values[k] * values[j]
                             for k in range(i + 1, j))  # k is burst last
    return best[0][n - 1]

# %% 240 Regular Expression Matching
from functools import lru_cache

def isMatch(s, p):
    @lru_cache(maxsize=None)
    def match(i, j):
        if j == len(p):
            return i == len(s)
        first = i < len(s) and p[j] in (s[i], ".")
        if j + 1 < len(p) and p[j + 1] == "*":
            return match(i, j + 2) or (first and match(i + 1, j))  # skip, or use once more
        return first and match(i + 1, j + 1)

    return match(0, 0)
