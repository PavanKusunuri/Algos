# %% 1 Two Sum
def twoSum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

# %% 2 Valid Palindrome
def isPalindrome(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            return False
        else:
            i, j = i + 1, j - 1
    return True

# %% 3 Valid Parentheses
def validParentheses(s):
    closes = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in closes:
            if not stack or stack.pop() != closes[ch]:
                return False
        else:
            stack.append(ch)
    return not stack

# %% 4 Binary Search
def binarySearch(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

# %% 5 Best Time to Buy and Sell Stock
def maxProfit(prices):
    lowest, best = float("inf"), 0
    for price in prices:
        lowest = min(lowest, price)
        best = max(best, price - lowest)
    return best

# %% 6 Maximum Subarray
def maxSubArray(nums):
    current = best = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)  # start again, or extend
        best = max(best, current)
    return best

# %% 7 Longest Substring Without Repeating Characters
def lengthOfLongestSubstring(s):
    last = {}  # character -> where it was last seen
    start = best = 0
    for i, ch in enumerate(s):
        if last.get(ch, -1) >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best

# %% 8 Merge Intervals
def mergeIntervals(intervals):
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
