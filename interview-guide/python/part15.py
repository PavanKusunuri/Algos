# %% 194 Kth Largest Element in a Stream
import heapq

class KthLargest:
    def __init__(self, k, nums):
        self.k, self.heap = k, []
        for x in nums:
            self.add(x)

    def add(self, val):
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)  # keep only the k largest
        return self.heap[0]

# %% 195 Last Stone Weight
import heapq

def lastStoneWeight(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        first, second = -heapq.heappop(heap), -heapq.heappop(heap)
        if first != second:
            heapq.heappush(heap, second - first)
    return -heap[0] if heap else 0

# %% 196 K Closest Points to Origin
import heapq

def kClosest(points, k):
    return heapq.nsmallest(k, points, key=lambda p: p[0] ** 2 + p[1] ** 2)

# %% 197 Task Scheduler
from collections import Counter

def leastInterval(tasks, n):
    counts = Counter(tasks).values()
    most = max(counts)
    ties = sum(1 for c in counts if c == most)
    return max(len(tasks), (most - 1) * (n + 1) + ties)

# %% 198 Find K Pairs with Smallest Sums
import heapq

def kSmallestPairs(nums1, nums2, k):
    if not nums1 or not nums2:
        return []
    heap = [(a + nums2[0], i, 0) for i, a in enumerate(nums1[:k])]
    heapq.heapify(heap)
    pairs = []
    while heap and len(pairs) < k:
        _, i, j = heapq.heappop(heap)
        pairs.append([nums1[i], nums2[j]])
        if j + 1 < len(nums2):
            heapq.heappush(heap, (nums1[i] + nums2[j + 1], i, j + 1))
    return pairs

# %% 199 Design Twitter
import heapq
from collections import defaultdict

class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)  # user -> [(time, tweet)]
        self.following = defaultdict(set)

    def postTweet(self, userId, tweetId):
        self.time += 1
        self.tweets[userId].append((self.time, tweetId))

    def getNewsFeed(self, userId):
        recent = (t for u in self.following[userId] | {userId} for t in self.tweets[u][-10:])
        return [tweet for _, tweet in heapq.nlargest(10, recent)]

    def follow(self, followerId, followeeId):
        self.following[followerId].add(followeeId)

    def unfollow(self, followerId, followeeId):
        self.following[followerId].discard(followeeId)

# %% 200 Design Add and Search Words Data Structure
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def search(self, word):
        def match(node, i):
            if i == len(word):
                return "$" in node
            if word[i] == ".":  # try every branch
                return any(match(child, i + 1) for key, child in node.items() if key != "$")
            return word[i] in node and match(node[word[i]], i + 1)

        return match(self.root, 0)

# %% 201 Detect Squares
from collections import Counter

class DetectSquares:
    def __init__(self):
        self.points = Counter()

    def add(self, point):
        self.points[tuple(point)] += 1

    def count(self, point):
        x, y = point
        total = 0
        for (px, py), times in list(self.points.items()):
            if px != x and abs(px - x) == abs(py - y):  # a diagonal corner
                total += times * self.points[(x, py)] * self.points[(px, y)]
        return total

# %% 202 IPO
import heapq

def findMaximizedCapital(k, w, profits, capital):
    locked = sorted(zip(capital, profits))
    affordable, i = [], 0  # max-heap of profits
    for _ in range(k):
        while i < len(locked) and locked[i][0] <= w:
            heapq.heappush(affordable, -locked[i][1])
            i += 1
        if not affordable:
            break
        w -= heapq.heappop(affordable)
    return w

# %% 203 Word Search II
def findWords(board, words):
    trie = {}
    for word in words:
        node = trie
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = word
    found, rows, cols = [], len(board), len(board[0])

    def search(r, c, node):
        ch = board[r][c]
        if ch not in node:
            return
        below = node[ch]
        if "$" in below:
            found.append(below.pop("$"))  # report each word once
        board[r][c] = "#"
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols:
                search(y, x, below)
        board[r][c] = ch
        if not below:
            del node[ch]  # prune finished branches

    for r in range(rows):
        for c in range(cols):
            search(r, c, trie)
    return found
