# %% 86 Diameter of Binary Tree
def diameterOfBinaryTree(root):
    best = 0

    def height(node):
        nonlocal best
        if not node:
            return 0
        left, right = height(node.left), height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)

    height(root)
    return best

# %% 87 Lowest Common Ancestor of a Binary Search Tree
def lowestCommonAncestor(root, p, q):
    while root:
        if p.val < root.val and q.val < root.val:
            root = root.left
        elif p.val > root.val and q.val > root.val:
            root = root.right
        else:
            return root  # they split here

# %% 88 Kth Smallest Element in a BST
def kthSmallest(root, k):
    stack = []
    while stack or root:
        while root:
            stack.append(root)
            root = root.left
        root = stack.pop()
        k -= 1
        if k == 0:
            return root.val
        root = root.right

# %% 89 Binary Tree Right Side View
def rightSideView(root):
    view, level = [], [root] if root else []
    while level:
        view.append(level[-1].val)
        level = [child for node in level for child in (node.left, node.right) if child]
    return view

# %% 90 Construct Binary Tree from Preorder and Inorder Traversal
def buildTree(preorder, inorder):
    where = {value: i for i, value in enumerate(inorder)}
    values = iter(preorder)

    def build(lo, hi):
        if lo > hi:
            return None
        node = TreeNode(next(values))
        mid = where[node.val]
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node

    return build(0, len(inorder) - 1)

# %% 91 Clone Graph
class Node:
    def __init__(self, val, neighbors=None):
        self.val, self.neighbors = val, neighbors or []

def cloneGraph(node):
    copies = {}

    def clone(original):
        if original not in copies:
            copies[original] = Node(original.val)  # record before recursing
            copies[original].neighbors = [clone(n) for n in original.neighbors]
        return copies[original]

    return clone(node) if node else None

# %% 92 Pacific Atlantic Water Flow
def pacificAtlantic(h):
    rows, cols = len(h), len(h[0])

    def climb(starts):
        seen, stack = set(starts), list(starts)
        while stack:  # walk uphill from the ocean
            r, c = stack.pop()
            for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= y < rows and 0 <= x < cols and (y, x) not in seen and h[y][x] >= h[r][c]:
                    seen.add((y, x))
                    stack.append((y, x))
        return seen

    pacific = climb([(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)])
    atlantic = climb([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)])
    return sorted([r, c] for r, c in pacific & atlantic)

# %% 93 Number of Connected Components in an Undirected Graph
def countComponents(n, edges):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    groups = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            groups -= 1
    return groups

# %% 94 Unique Paths
def uniquePaths(m, n):
    row = [1] * n
    for _ in range(m - 1):
        for c in range(1, n):
            row[c] += row[c - 1]  # from above plus from the left
    return row[-1]

# %% 95 Decode Ways
def numDecodings(s):
    before, last = 1, 1 if s and s[0] != "0" else 0
    for i in range(1, len(s)):
        ways = last if s[i] != "0" else 0
        if "10" <= s[i - 1:i + 1] <= "26":
            ways += before
        before, last = last, ways
    return last

# %% 96 Longest Palindromic Substring
def longestPalindrome(s):
    best = ""
    for center in range(2 * len(s) - 1):
        lo, hi = center // 2, (center + 1) // 2
        while lo >= 0 and hi < len(s) and s[lo] == s[hi]:
            lo, hi = lo - 1, hi + 1
        if hi - lo - 1 > len(best):
            best = s[lo + 1:hi]
    return best

# %% 97 Edit Distance
def minDistance(a, b):
    row = list(range(len(b) + 1))
    for i, ch in enumerate(a, 1):
        diagonal, row[0] = row[0], i
        for j in range(1, len(b) + 1):
            above = row[j]
            if ch == b[j - 1]:
                row[j] = diagonal
            else:
                row[j] = 1 + min(diagonal, above, row[j - 1])  # replace, delete, insert
            diagonal = above
    return row[-1]

# %% 98 Permutations
def permute(nums):
    result = []

    def build(chosen, rest):
        if not rest:
            result.append(chosen)
            return
        for i, x in enumerate(rest):
            build(chosen + [x], rest[:i] + rest[i + 1:])

    build([], nums)
    return result

# %% 99 Word Search
def exist(board, word):
    rows, cols = len(board), len(board[0])

    def search(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i]:
            return False
        board[r][c] = "#"  # used on this path
        found = any(search(y, x, i + 1) for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)))
        board[r][c] = word[i]
        return found

    return any(search(r, c, 0) for r in range(rows) for c in range(cols))

# %% 100 Find Median from Data Stream
import heapq

class MedianFinder:
    def __init__(self):
        self.low = []   # max-heap (negated) of the smaller half
        self.high = []  # min-heap of the larger half

    def addNum(self, num):
        heapq.heappush(self.high, -heapq.heappushpop(self.low, -num))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
