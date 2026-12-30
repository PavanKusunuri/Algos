# %% 71 Longest Consecutive Sequence
def longestConsecutive(nums):
    values, best = set(nums), 0
    for x in values:
        if x - 1 in values:  # only start counting at the start of a run
            continue
        end = x
        while end + 1 in values:
            end += 1
        best = max(best, end - x + 1)
    return best

# %% 72 Spiral Matrix
def spiralOrder(matrix):
    result = []
    while matrix:
        result += matrix.pop(0)  # take the top row
        matrix = [list(row) for row in zip(*matrix)][::-1]  # turn what is left
    return result

# %% 73 Rotate Image
def rotate(matrix):
    matrix.reverse()  # flip top to bottom, then mirror across the diagonal
    for r in range(len(matrix)):
        for c in range(r + 1, len(matrix)):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]

# %% 74 Set Matrix Zeroes
def setZeroes(matrix):
    rows = {r for r, row in enumerate(matrix) if 0 in row}
    cols = {c for row in matrix for c, x in enumerate(row) if x == 0}
    for r, row in enumerate(matrix):
        for c in range(len(row)):
            if r in rows or c in cols:
                row[c] = 0

# %% 75 Find Minimum in Rotated Sorted Array
def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]

# %% 76 Search a 2D Matrix
def searchMatrix(matrix, target):
    cols = len(matrix[0])
    lo, hi = 0, len(matrix) * cols - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        value = matrix[mid // cols][mid % cols]  # read it as one long list
        if value == target:
            return True
        if value < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False

# %% 77 Koko Eating Bananas
def minEatingSpeed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        speed = (lo + hi) // 2
        if sum((pile + speed - 1) // speed for pile in piles) <= h:
            hi = speed
        else:
            lo = speed + 1
    return lo

# %% 78 Daily Temperatures
def dailyTemperatures(t):
    waiting, result = [], [0] * len(t)  # days still waiting for warmth
    for day, temp in enumerate(t):
        while waiting and t[waiting[-1]] < temp:
            earlier = waiting.pop()
            result[earlier] = day - earlier
        waiting.append(day)
    return result

# %% 79 Evaluate Reverse Polish Notation
def evalRPN(tokens):
    stack = []
    for token in tokens:
        if token not in ("+", "-", "*", "/"):
            stack.append(int(token))
            continue
        b, a = stack.pop(), stack.pop()
        if token == "+":
            stack.append(a + b)
        elif token == "-":
            stack.append(a - b)
        elif token == "*":
            stack.append(a * b)
        else:
            stack.append(int(a / b))  # rounds toward zero, unlike //
    return stack[0]

# %% 80 Min Stack
class MinStack:
    def __init__(self):
        self.items = []  # (value, smallest so far)

    def push(self, x):
        smallest = min(x, self.items[-1][1]) if self.items else x
        self.items.append((x, smallest))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def getMin(self):
        return self.items[-1][1]

# %% 81 Remove Nth Node From End of List
def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    ahead = behind = dummy
    for _ in range(n):
        ahead = ahead.next
    while ahead.next:
        ahead, behind = ahead.next, behind.next
    behind.next = behind.next.next
    return dummy.next

# %% 82 Longest Repeating Character Replacement
from collections import Counter

def characterReplacement(s, k):
    counts = Counter()
    start = most = 0
    for end, ch in enumerate(s):
        counts[ch] += 1
        most = max(most, counts[ch])
        if end - start + 1 - most > k:  # too many letters to change
            counts[s[start]] -= 1
            start += 1
    return len(s) - start

# %% 83 Permutation in String
from collections import Counter

def checkInclusion(s1, s2):
    need, window = Counter(s1), Counter()
    for i, ch in enumerate(s2):
        window[ch] += 1
        if i >= len(s1):
            left = s2[i - len(s1)]
            window[left] -= 1
            if not window[left]:
                del window[left]
        if window == need:
            return True
    return False

# %% 84 Subarray Sum Equals K
def subarraySum(nums, k):
    seen = {0: 1}  # prefix sum -> how often
    total = found = 0
    for x in nums:
        total += x
        found += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return found

# %% 85 Jump Game
def canJump(nums):
    reach = 0
    for i, step in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + step)
    return True
