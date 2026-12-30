# %% 41 Trapping Rain Water
def trap(height):
    lo, hi = 0, len(height) - 1
    left = right = water = 0
    while lo < hi:
        if height[lo] < height[hi]:
            left = max(left, height[lo])
            water += left - height[lo]
            lo += 1
        else:
            right = max(right, height[hi])
            water += right - height[hi]
            hi -= 1
    return water

# %% 42 Minimum Window Substring
from collections import Counter

def minWindow(s, t):
    need, missing = Counter(t), len(t)
    best, start = "", 0
    for end, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:  # valid: shrink from the left
            if not best or end - start + 1 < len(best):
                best = s[start:end + 1]
            need[s[start]] += 1
            if need[s[start]] > 0:
                missing += 1
            start += 1
    return best

# %% 43 Sliding Window Maximum
from collections import deque

def maxSlidingWindow(nums, k):
    window, result = deque(), []  # indexes, their values decreasing
    for i, x in enumerate(nums):
        while window and nums[window[-1]] <= x:
            window.pop()
        window.append(i)
        if window[0] <= i - k:
            window.popleft()
        if i >= k - 1:
            result.append(nums[window[0]])
    return result

# %% 44 Largest Rectangle in Histogram
def largestRectangleArea(heights):
    stack, best = [], 0  # (start index, height), heights increasing
    for i, height in enumerate(heights + [0]):
        start = i
        while stack and stack[-1][1] >= height:
            start, tall = stack.pop()
            best = max(best, tall * (i - start))
        stack.append((start, height))
    return best

# %% 45 Merge k Sorted Lists
import heapq

def mergeKLists(lists):
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next

# %% 46 Median of Two Sorted Arrays
def findMedianSortedArrays(a, b):
    if len(a) > len(b):
        a, b = b, a
    total = len(a) + len(b)
    half = (total + 1) // 2
    lo, hi = 0, len(a)
    while True:
        i = (lo + hi) // 2  # take i from a and half - i from b
        j = half - i
        a_left = a[i - 1] if i else float("-inf")
        a_right = a[i] if i < len(a) else float("inf")
        b_left = b[j - 1] if j else float("-inf")
        b_right = b[j] if j < len(b) else float("inf")
        if a_left > b_right:
            hi = i - 1
        elif b_left > a_right:
            lo = i + 1
        elif total % 2:
            return max(a_left, b_left)
        else:
            return (max(a_left, b_left) + min(a_right, b_right)) / 2

# %% 47 N-Queens
def solveNQueens(n):
    boards, queens = [], []
    columns, down, up = set(), set(), set()

    def place(row):
        if row == n:
            boards.append(["." * c + "Q" + "." * (n - c - 1) for c in queens])
            return
        for col in range(n):
            if col in columns or row - col in down or row + col in up:
                continue
            columns.add(col)
            down.add(row - col)
            up.add(row + col)
            queens.append(col)
            place(row + 1)
            queens.pop()
            columns.remove(col)
            down.remove(row - col)
            up.remove(row + col)

    place(0)
    return boards

# %% 48 Word Ladder
from collections import deque
from string import ascii_lowercase

def ladderLength(beginWord, endWord, wordList):
    unused = set(wordList)
    queue = deque([(beginWord, 1)])
    while queue:
        word, steps = queue.popleft()
        if word == endWord:
            return steps
        for i in range(len(word)):
            for ch in ascii_lowercase:
                other = word[:i] + ch + word[i + 1:]
                if other in unused:
                    unused.remove(other)
                    queue.append((other, steps + 1))
    return 0

# %% 49 Binary Tree Maximum Path Sum
def maxPathSum(root):
    best = float("-inf")

    def gain(node):
        nonlocal best
        if not node:
            return 0
        left, right = max(gain(node.left), 0), max(gain(node.right), 0)
        best = max(best, node.val + left + right)  # a path that bends here
        return node.val + max(left, right)  # only one side can go up

    gain(root)
    return best

# %% 50 Serialize and Deserialize Binary Tree
def serialize(root):
    parts = []

    def walk(node):
        if not node:
            parts.append("#")
            return
        parts.append(str(node.val))
        walk(node.left)
        walk(node.right)

    walk(root)
    return ",".join(parts)

def deserialize(text):
    values = iter(text.split(","))

    def build():
        value = next(values)
        if value == "#":
            return None
        node = TreeNode(int(value))
        node.left = build()
        node.right = build()
        return node

    return build()
