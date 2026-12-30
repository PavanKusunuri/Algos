# %% 156 Search Insert Position
def searchInsert(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

# %% 157 Summary Ranges
def summaryRanges(nums):
    ranges, i = [], 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1:
            j += 1
        ranges.append(str(nums[i]) if i == j else f"{nums[i]}->{nums[j]}")
        i = j + 1
    return ranges

# %% 158 Meeting Rooms
def canAttendMeetings(intervals):
    ordered = sorted(intervals)
    return all(a[1] <= b[0] for a, b in zip(ordered, ordered[1:]))

# %% 159 Simplify Path
def simplifyPath(path):
    folders = []
    for part in path.split("/"):
        if part == "..":
            if folders:
                folders.pop()
        elif part not in ("", "."):
            folders.append(part)
    return "/" + "/".join(folders)

# %% 160 Car Fleet
def carFleet(target, position, speed):
    fleets, slowest = 0, 0.0
    for start, rate in sorted(zip(position, speed), reverse=True):  # nearest first
        time = (target - start) / rate
        if time > slowest:  # cannot catch the fleet ahead
            fleets, slowest = fleets + 1, time
    return fleets

# %% 161 Valid Parenthesis String
def checkValidString(s):
    low = high = 0  # fewest and most brackets that could be open
    for ch in s:
        low += 1 if ch == "(" else -1
        high += -1 if ch == ")" else 1
        if high < 0:
            return False
        low = max(low, 0)
    return low == 0

# %% 162 Minimum Number of Arrows to Burst Balloons
def findMinArrowShots(points):
    arrows, last = 0, float("-inf")
    for start, end in sorted(points, key=lambda p: p[1]):
        if start > last:
            arrows, last = arrows + 1, end
    return arrows

# %% 163 Find Peak Element
def findPeakElement(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            hi = mid
        else:
            lo = mid + 1  # uphill: a peak lies to the right
    return lo

# %% 164 Time Based Key-Value Store
from bisect import bisect_right
from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.times = defaultdict(list)
        self.values = defaultdict(list)

    def set(self, key, value, timestamp):
        self.times[key].append(timestamp)  # timestamps arrive in order
        self.values[key].append(value)

    def get(self, key, timestamp):
        i = bisect_right(self.times.get(key, []), timestamp)
        return self.values[key][i - 1] if i else ""

# %% 165 Basic Calculator
def calculate(s):
    total, number, sign, stack = 0, 0, 1, []
    for ch in s:
        if ch.isdigit():
            number = number * 10 + int(ch)
            continue
        total += sign * number
        number = 0
        if ch in "+-":
            sign = 1 if ch == "+" else -1
        elif ch == "(":
            stack.append((total, sign))
            total, sign = 0, 1
        elif ch == ")":
            before, outer = stack.pop()
            total, sign = before + outer * total, 1
    return total + sign * number

# %% 166 Minimum Interval to Include Each Query
import heapq

def minInterval(intervals, queries):
    intervals = sorted(intervals)
    answers, heap, i = {}, [], 0  # heap of (size, end)
    for q in sorted(queries):
        while i < len(intervals) and intervals[i][0] <= q:
            start, end = intervals[i]
            heapq.heappush(heap, (end - start + 1, end))
            i += 1
        while heap and heap[0][1] < q:
            heapq.heappop(heap)
        answers[q] = heap[0][0] if heap else -1
    return [answers[q] for q in queries]
