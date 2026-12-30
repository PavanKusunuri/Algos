# %% 204 Combinations
def combine(n, k):
    result, chosen = [], []

    def build(start):
        if len(chosen) == k:
            result.append(chosen[:])
            return
        for x in range(start, n - (k - len(chosen)) + 2):
            chosen.append(x)
            build(x + 1)
            chosen.pop()

    build(1)
    return result

# %% 205 Subsets II
def subsetsWithDup(nums):
    nums.sort()
    result = [[]]
    added = 0
    for i, x in enumerate(nums):
        # A repeat may only extend the subsets made by the copy before it.
        start = added if i and x == nums[i - 1] else 0
        new = [subset + [x] for subset in result[start:]]
        added = len(result)
        result += new
    return result

# %% 206 Combination Sum II
def combinationSum2(candidates, target):
    candidates.sort()
    found, chosen = [], []

    def search(start, left):
        if left == 0:
            found.append(chosen[:])
            return
        for i in range(start, len(candidates)):
            x = candidates[i]
            if x > left:
                break
            if i > start and x == candidates[i - 1]:
                continue  # the same choice at this depth
            chosen.append(x)
            search(i + 1, left - x)
            chosen.pop()

    search(0, target)
    return found

# %% 207 Palindrome Partitioning
def partition(s):
    result, parts = [], []

    def split(start):
        if start == len(s):
            result.append(parts[:])
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:
                parts.append(piece)
                split(end)
                parts.pop()

    split(0)
    return result

# %% 208 N-Queens II
def totalNQueens(n):
    columns, down, up = set(), set(), set()

    def place(row):
        if row == n:
            return 1
        total = 0
        for col in range(n):
            if col in columns or row - col in down or row + col in up:
                continue
            columns.add(col)
            down.add(row - col)
            up.add(row + col)
            total += place(row + 1)
            columns.remove(col)
            down.remove(row - col)
            up.remove(row + col)
        return total

    return place(0)

# %% 209 Max Area of Island
def maxAreaOfIsland(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()

    def area(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or not grid[r][c] or (r, c) in seen:
            return 0
        seen.add((r, c))
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)

    return max(area(r, c) for r in range(rows) for c in range(cols))

# %% 210 Walls and Gates
from collections import deque

def wallsAndGates(rooms):
    empty = 2147483647
    queue = deque((r, c) for r, row in enumerate(rooms) for c, x in enumerate(row) if x == 0)
    while queue:  # one search from all gates at once
        r, c = queue.popleft()
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < len(rooms) and 0 <= x < len(rooms[0]) and rooms[y][x] == empty:
                rooms[y][x] = rooms[r][c] + 1
                queue.append((y, x))

# %% 211 Surrounded Regions
def solve(board):
    rows, cols = len(board), len(board[0])
    stack = [(r, c) for r in range(rows) for c in range(cols) if r in (0, rows - 1) or c in (0, cols - 1)]
    while stack:  # mark everything joined to the edge
        r, c = stack.pop()
        if 0 <= r < rows and 0 <= c < cols and board[r][c] == "O":
            board[r][c] = "S"
            stack += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
    for row in board:
        row[:] = ["O" if x == "S" else "X" for x in row]

# %% 212 Graph Valid Tree
def validTree(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return False  # a cycle
        parent[ra] = rb
    return True

# %% 213 Course Schedule II
def findOrder(numCourses, prerequisites):
    after = [[] for _ in range(numCourses)]
    needs = [0] * numCourses
    for course, first in prerequisites:
        after[first].append(course)
        needs[course] += 1
    order = [c for c in range(numCourses) if not needs[c]]
    for course in order:
        for later in after[course]:
            needs[later] -= 1
            if not needs[later]:
                order.append(later)
    return order if len(order) == numCourses else []

# %% 214 Redundant Connection
def findRedundantConnection(edges):
    parent = list(range(len(edges) + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]  # already connected
        parent[ra] = rb

# %% 215 Evaluate Division
from collections import defaultdict

def calcEquation(equations, values, queries):
    graph = defaultdict(dict)
    for (a, b), value in zip(equations, values):
        graph[a][b] = value
        graph[b][a] = 1 / value

    def ratio(a, b):
        if a not in graph or b not in graph:
            return -1.0
        stack, seen = [(a, 1.0)], {a}
        while stack:
            node, so_far = stack.pop()
            if node == b:
                return so_far
            for other, value in graph[node].items():
                if other not in seen:
                    seen.add(other)
                    stack.append((other, so_far * value))
        return -1.0

    return [ratio(a, b) for a, b in queries]

# %% 216 Snakes and Ladders
from collections import deque

def snakesAndLadders(board):
    n = len(board)

    def jump(square):
        row, col = divmod(square - 1, n)
        if row % 2:
            col = n - 1 - col  # every other row runs backwards
        return board[n - 1 - row][col]

    if n == 1:
        return 0  # already on the last square
    queue, seen = deque([(1, 0)]), {1}
    while queue:
        square, moves = queue.popleft()
        for target in range(square + 1, min(square + 6, n * n) + 1):
            landing = jump(target)
            if landing != -1:
                target = landing
            if target == n * n:
                return moves + 1
            if target not in seen:
                seen.add(target)
                queue.append((target, moves + 1))
    return -1

# %% 217 Minimum Genetic Mutation
from collections import deque

def minMutation(startGene, endGene, bank):
    unused = set(bank)
    queue = deque([(startGene, 0)])
    while queue:
        gene, steps = queue.popleft()
        if gene == endGene:
            return steps
        for i in range(len(gene)):
            for ch in "ACGT":
                other = gene[:i] + ch + gene[i + 1:]
                if other in unused:
                    unused.remove(other)
                    queue.append((other, steps + 1))
    return -1

# %% 218 Min Cost to Connect All Points
def minCostConnectPoints(points):
    # Prim's algorithm: cost[p] is the cheapest link from the tree to p.
    cost = {i: float("inf") for i in range(len(points))}
    cost[0] = 0
    total = 0
    while cost:
        i = min(cost, key=cost.get)
        total += cost.pop(i)
        x, y = points[i]
        for j in cost:
            cost[j] = min(cost[j], abs(points[j][0] - x) + abs(points[j][1] - y))
    return total

# %% 219 Cheapest Flights Within K Stops
def findCheapestPrice(n, flights, src, dst, k):
    price = [float("inf")] * n
    price[src] = 0
    for _ in range(k + 1):  # one more flight each round
        updated = price[:]
        for start, end, cost in flights:
            updated[end] = min(updated[end], price[start] + cost)
        price = updated
    return -1 if price[dst] == float("inf") else price[dst]

# %% 220 Swim in Rising Water
import heapq

def swimInWater(grid):
    n = len(grid)
    heap, seen, level = [(grid[0][0], 0, 0)], {(0, 0)}, 0
    while heap:
        height, r, c = heapq.heappop(heap)
        level = max(level, height)
        if r == c == n - 1:
            return level
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < n and 0 <= x < n and (y, x) not in seen:
                seen.add((y, x))
                heapq.heappush(heap, (grid[y][x], y, x))

# %% 221 Reconstruct Itinerary
from collections import defaultdict

def findItinerary(tickets):
    flights = defaultdict(list)
    for start, end in sorted(tickets, reverse=True):
        flights[start].append(end)  # pop() gives the smallest first
    route, stack = [], ["JFK"]
    while stack:
        while flights[stack[-1]]:
            stack.append(flights[stack[-1]].pop())
        route.append(stack.pop())  # stuck: this is the end of what is left
    return route[::-1]

# %% 222 Alien Dictionary
def alienOrder(words):
    after = {ch: set() for word in words for ch in word}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                after[x].add(y)
                break
        else:
            if len(a) > len(b):
                return ""  # a longer word cannot come before its prefix
    needs = {ch: 0 for ch in after}
    for targets in after.values():
        for ch in targets:
            needs[ch] += 1
    order = [ch for ch in needs if not needs[ch]]
    for ch in order:
        for later in after[ch]:
            needs[later] -= 1
            if not needs[later]:
                order.append(later)
    return "".join(order) if len(order) == len(after) else ""
