# %% 28 Single Number
def singleNumber(nums):
    result = 0
    for x in nums:
        result ^= x  # pairs cancel out
    return result

# %% 29 Counting Bits
def countBits(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)
    return bits

# %% 30 House Robber
def rob(nums):
    skip, take = 0, 0  # best totals: up to two houses back, and one back
    for money in nums:
        skip, take = take, max(take, skip + money)
    return take

# %% 31 Longest Increasing Subsequence
from bisect import bisect_left

def lengthOfLIS(nums):
    tails = []  # tails[k] = smallest end of an increasing run of length k + 1
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)

# %% 32 Word Break
def wordBreak(s, wordDict):
    words = set(wordDict)
    reachable = [True] + [False] * len(s)
    for end in range(1, len(s) + 1):
        reachable[end] = any(reachable[start] and s[start:end] in words for start in range(end))
    return reachable[-1]

# %% 33 Longest Common Subsequence
def longestCommonSubsequence(a, b):
    row = [0] * (len(b) + 1)
    for ch in a:
        diagonal = 0
        for j in range(1, len(b) + 1):
            above = row[j]
            row[j] = diagonal + 1 if ch == b[j - 1] else max(above, row[j - 1])
            diagonal = above
    return row[-1]

# %% 34 Subsets
def subsets(nums):
    result = [[]]
    for x in nums:
        result += [subset + [x] for subset in result]
    return result

# %% 35 Combination Sum
def combinationSum(candidates, target):
    found, chosen = [], []

    def search(start, left):
        if left == 0:
            found.append(chosen[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] <= left:
                chosen.append(candidates[i])
                search(i, left - candidates[i])  # i again: numbers may repeat
                chosen.pop()

    search(0, target)
    return found

# %% 36 Implement Trie
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def _walk(self, text):
        node = self.root
        for ch in text:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and "$" in node

    def startsWith(self, prefix):
        return self._walk(prefix) is not None

# %% 37 Kth Largest Element in an Array
import heapq

def findKthLargest(nums, k):
    smallest_of_the_top = nums[:k]
    heapq.heapify(smallest_of_the_top)
    for x in nums[k:]:
        heapq.heappushpop(smallest_of_the_top, x)
    return smallest_of_the_top[0]

# %% 38 Rotting Oranges
def orangesRotting(grid):
    rows, cols = len(grid), len(grid[0])
    rotten = [(r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2]
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while rotten and fresh:
        minutes += 1
        spread = []
        for r, c in rotten:
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < rows and 0 <= x < cols and grid[y][x] == 1:
                    grid[y][x] = 2
                    fresh -= 1
                    spread.append((y, x))
        rotten = spread
    return -1 if fresh else minutes

# %% 39 Course Schedule
def canFinish(numCourses, prerequisites):
    after = [[] for _ in range(numCourses)]
    needs = [0] * numCourses
    for course, first in prerequisites:
        after[first].append(course)
        needs[course] += 1
    ready = [c for c in range(numCourses) if not needs[c]]
    for course in ready:  # the list grows as courses unlock
        for later in after[course]:
            needs[later] -= 1
            if not needs[later]:
                ready.append(later)
    return len(ready) == numCourses

# %% 40 Network Delay Time
import heapq

def networkDelayTime(times, n, k):
    graph = [[] for _ in range(n + 1)]
    for source, target, weight in times:
        graph[source].append((target, weight))
    arrived, heap = {}, [(0, k)]
    while heap:
        time, node = heapq.heappop(heap)
        if node in arrived:
            continue
        arrived[node] = time
        for target, weight in graph[node]:
            if target not in arrived:
                heapq.heappush(heap, (time + weight, target))
    return max(arrived.values()) if len(arrived) == n else -1
