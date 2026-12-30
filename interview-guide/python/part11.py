# %% 141 Remove Element
def removeElement(nums, val):
    write = 0
    for x in nums:
        if x != val:
            nums[write] = x
            write += 1
    return write

# %% 142 Length of Last Word
def lengthOfLastWord(s):
    words = s.split()
    return len(words[-1]) if words else 0

# %% 143 Word Pattern
def wordPattern(pattern, s):
    words = s.split()
    return len(words) == len(pattern) and len(set(zip(pattern, words))) == len(set(pattern)) == len(set(words))

# %% 144 Remove Duplicates from Sorted Array II
def removeDuplicatesTwice(nums):
    write = 0
    for x in nums:
        if write < 2 or x != nums[write - 2]:
            nums[write] = x
            write += 1
    return write

# %% 145 H-Index
def hIndex(citations):
    ranked = sorted(citations, reverse=True)
    return sum(cited >= rank for rank, cited in enumerate(ranked, 1))

# %% 146 Integer to Roman
def intToRoman(num):
    table = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
             (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = ""
    for value, symbol in table:
        times, num = divmod(num, value)
        out += symbol * times
    return out

# %% 147 Zigzag Conversion
def convert(s, numRows):
    if numRows == 1:
        return s
    rows, row, step = [""] * numRows, 0, 1
    for ch in s:
        rows[row] += ch
        if row == 0:
            step = 1
        elif row == numRows - 1:
            step = -1
        row += step
    return "".join(rows)

# %% 148 Game of Life
def gameOfLife(board):
    rows, cols = len(board), len(board[0])
    for r in range(rows):
        for c in range(cols):
            alive = sum(board[y][x] & 1
                        for y in range(max(0, r - 1), min(rows, r + 2))
                        for x in range(max(0, c - 1), min(cols, c + 2))) - (board[r][c] & 1)
            if alive == 3 or (board[r][c] & 1 and alive == 2):
                board[r][c] |= 2  # keep the next state in the second bit
    for row in board:
        row[:] = [cell >> 1 for cell in row]

# %% 149 Insert Delete GetRandom O(1)
import random

class RandomizedSet:
    def __init__(self):
        self.items, self.where = [], {}

    def insert(self, val):
        if val in self.where:
            return False
        self.where[val] = len(self.items)
        self.items.append(val)
        return True

    def remove(self, val):
        if val not in self.where:
            return False
        i, last = self.where.pop(val), self.items.pop()
        if i < len(self.items):  # move the last item into the hole
            self.items[i] = last
            self.where[last] = i
        return True

    def getRandom(self):
        return random.choice(self.items)

# %% 150 Maximum Sum Circular Subarray
def maxSubarraySumCircular(nums):
    total = high = low = 0
    best, worst = float("-inf"), float("inf")
    for x in nums:
        high = max(high + x, x)
        best = max(best, high)
        low = min(low + x, x)
        worst = min(worst, low)
        total += x
    # A wrapping window is everything except the worst middle part.
    return best if best < 0 else max(best, total - worst)

# %% 151 Jump Game II
def jump(nums):
    jumps = end = reach = 0
    for i in range(len(nums) - 1):
        reach = max(reach, i + nums[i])
        if i == end:  # this jump's range is used up
            jumps, end = jumps + 1, reach
    return jumps

# %% 152 Hand of Straights
from collections import Counter

def isNStraightHand(hand, groupSize):
    if len(hand) % groupSize:
        return False
    counts = Counter(hand)
    for card in sorted(counts):
        need = counts[card]
        if need:
            for next_card in range(card, card + groupSize):
                if counts[next_card] < need:
                    return False
                counts[next_card] -= need
    return True

# %% 153 Merge Triplets to Form Target Triplet
def mergeTriplets(triplets, target):
    found = set()
    for triplet in triplets:
        if all(a <= b for a, b in zip(triplet, target)):  # never overshoot
            found.update(i for i in range(3) if triplet[i] == target[i])
    return len(found) == 3

# %% 154 Candy
def candy(ratings):
    sweets = [1] * len(ratings)
    for i in range(1, len(ratings)):
        if ratings[i] > ratings[i - 1]:
            sweets[i] = sweets[i - 1] + 1
    for i in range(len(ratings) - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            sweets[i] = max(sweets[i], sweets[i + 1] + 1)
    return sum(sweets)

# %% 155 Substring with Concatenation of All Words
from collections import Counter

def findSubstring(s, words):
    size, need, result = len(words[0]), Counter(words), []
    for offset in range(size):  # one sliding window per alignment
        start, window, used = offset, Counter(), 0
        for i in range(offset, len(s) - size + 1, size):
            word = s[i:i + size]
            if word not in need:
                window.clear()
                start, used = i + size, 0
                continue
            window[word] += 1
            used += 1
            while window[word] > need[word]:
                window[s[start:start + size]] -= 1
                start, used = start + size, used - 1
            if used == len(words):
                result.append(start)
    return result
