# %% 101 Contains Duplicate II
def containsNearbyDuplicate(nums, k):
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False

# %% 102 Find All Numbers Disappeared in an Array
def findDisappearedNumbers(nums):
    for x in nums:
        i = abs(x) - 1
        nums[i] = -abs(nums[i])  # a minus sign at i means i + 1 was seen
    return [i + 1 for i, x in enumerate(nums) if x > 0]

# %% 103 Pascal's Triangle
def generate(numRows):
    rows = []
    for _ in range(numRows):
        previous = rows[-1] if rows else []
        rows.append([1] + [a + b for a, b in zip(previous, previous[1:])] + ([1] if previous else []))
    return rows

# %% 104 Best Time to Buy and Sell Stock II
def maxProfitII(prices):
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))  # take every rise

# %% 105 Two Sum II - Input Array Is Sorted
def twoSumSorted(numbers, target):
    lo, hi = 0, len(numbers) - 1
    while lo < hi:
        total = numbers[lo] + numbers[hi]
        if total == target:
            return [lo + 1, hi + 1]
        if total < target:
            lo += 1
        else:
            hi -= 1
    return []

# %% 106 Rotate Array
def rotateArray(nums, k):
    if not nums:
        return
    k %= len(nums)

    def reverse(i, j):
        while i < j:
            nums[i], nums[j] = nums[j], nums[i]
            i, j = i + 1, j - 1

    reverse(0, len(nums) - 1)
    reverse(0, k - 1)
    reverse(k, len(nums) - 1)

# %% 107 Sort Colors
def sortColors(nums):
    low, i, high = 0, 0, len(nums) - 1
    while i <= high:
        if nums[i] == 0:
            nums[low], nums[i] = nums[i], nums[low]
            low, i = low + 1, i + 1
        elif nums[i] == 2:
            nums[high], nums[i] = nums[i], nums[high]
            high -= 1  # do not advance: the new value is unchecked
        else:
            i += 1

# %% 108 3Sum Closest
def threeSumClosest(nums, target):
    nums.sort()
    best = sum(nums[:3])
    for i in range(len(nums) - 2):
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = nums[i] + nums[lo] + nums[hi]
            if abs(total - target) < abs(best - target):
                best = total
            if total < target:
                lo += 1
            elif total > target:
                hi -= 1
            else:
                return total
    return best

# %% 109 Minimum Size Subarray Sum
def minSubArrayLen(target, nums):
    start = total = 0
    best = float("inf")
    for end, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, end - start + 1)
            total -= nums[start]
            start += 1
    return 0 if best == float("inf") else best

# %% 110 Max Consecutive Ones III
def longestOnes(nums, k):
    start = zeros = 0
    for x in nums:
        zeros += x == 0
        if zeros > k:  # slide the window without shrinking it
            zeros -= nums[start] == 0
            start += 1
    return len(nums) - start

# %% 111 Find First and Last Position of Element in Sorted Array
from bisect import bisect_left, bisect_right

def searchRange(nums, target):
    first = bisect_left(nums, target)
    if first == len(nums) or nums[first] != target:
        return [-1, -1]
    return [first, bisect_right(nums, target) - 1]

# %% 112 Maximum Product Subarray
def maxProduct(nums):
    high = low = best = nums[0]
    for x in nums[1:]:
        choices = (x, high * x, low * x)  # a negative swaps biggest and smallest
        high, low = max(choices), min(choices)
        best = max(best, high)
    return best

# %% 113 Next Permutation
def nextPermutation(nums):
    i = len(nums) - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = len(nums) - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    nums[i + 1:] = nums[i + 1:][::-1]

# %% 114 Find the Duplicate Number
def findDuplicate(nums):
    slow = fast = nums[0]
    while True:
        slow, fast = nums[slow], nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow, fast = nums[slow], nums[fast]
    return slow

# %% 115 Gas Station
def canCompleteCircuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    start = tank = 0
    for i, (got, used) in enumerate(zip(gas, cost)):
        tank += got - used
        if tank < 0:  # no station up to i can be the start
            start, tank = i + 1, 0
    return start

# %% 116 Insert Interval
def insertInterval(intervals, newInterval):
    start, end = newInterval
    before, after = [], []
    for a, b in intervals:
        if b < start:
            before.append([a, b])
        elif a > end:
            after.append([a, b])
        else:
            start, end = min(start, a), max(end, b)
    return before + [[start, end]] + after

# %% 117 Non-overlapping Intervals
def eraseOverlapIntervals(intervals):
    end, removed = float("-inf"), 0
    for a, b in sorted(intervals, key=lambda x: x[1]):
        if a >= end:
            end = b
        else:
            removed += 1
    return removed

# %% 118 Meeting Rooms II
import heapq

def minMeetingRooms(intervals):
    ends = []  # when each room becomes free
    for start, end in sorted(intervals):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)

# %% 119 Valid Sudoku
def isValidSudoku(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            x = board[r][c]
            if x == ".":
                continue
            keys = {("row", r, x), ("col", c, x), ("box", r // 3, c // 3, x)}
            if keys & seen:
                return False
            seen |= keys
    return True

# %% 120 First Missing Positive
def firstMissingPositive(nums):
    n = len(nums)
    for i in range(n):
        while 0 < nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1
            nums[i], nums[j] = nums[j], nums[i]  # send each value home
    return next((i + 1 for i, x in enumerate(nums) if x != i + 1), n + 1)
