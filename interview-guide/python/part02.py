# %% 9 Contains Duplicate
def containsDuplicate(nums):
    return len(set(nums)) != len(nums)

# %% 10 Valid Anagram
from collections import Counter

def isAnagram(s, t):
    return Counter(s) == Counter(t)

# %% 11 Group Anagrams
from collections import defaultdict

def groupAnagrams(strs):
    groups = defaultdict(list)
    for word in strs:
        groups["".join(sorted(word))].append(word)
    return list(groups.values())

# %% 12 Reverse Linked List
def reverseList(head):
    previous = None
    while head:
        head.next, previous, head = previous, head, head.next
    return previous

# %% 13 Linked List Cycle
def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False

# %% 14 Merge Two Sorted Lists
def mergeTwoLists(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next

# %% 15 Climbing Stairs
def climbStairs(n):
    one, two = 1, 1  # ways to reach the previous step and the one before
    for _ in range(n - 1):
        one, two = one + two, one
    return one

# %% 16 Maximum Depth of Binary Tree
def maxDepth(root):
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))

# %% 17 Product of Array Except Self
def productExceptSelf(nums):
    result = [1] * len(nums)
    left = 1
    for i, x in enumerate(nums):
        result[i] = left
        left *= x
    right = 1
    for i in range(len(nums) - 1, -1, -1):
        result[i] *= right
        right *= nums[i]
    return result

# %% 18 3Sum
def threeSum(nums):
    nums.sort()
    found = []
    for i, first in enumerate(nums):
        if first > 0:
            break
        if i and first == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = first + nums[lo] + nums[hi]
            if total < 0:
                lo += 1
            elif total > 0:
                hi -= 1
            else:
                found.append([first, nums[lo], nums[hi]])
                lo, hi = lo + 1, hi - 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
    return found

# %% 19 Container With Most Water
def maxArea(height):
    lo, hi, best = 0, len(height) - 1, 0
    while lo < hi:
        best = max(best, (hi - lo) * min(height[lo], height[hi]))
        if height[lo] < height[hi]:
            lo += 1  # only moving the shorter side can help
        else:
            hi -= 1
    return best
