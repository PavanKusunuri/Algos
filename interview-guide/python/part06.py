# %% 51 Reverse String
def reverseString(s):
    i, j = 0, len(s) - 1
    while i < j:
        s[i], s[j] = s[j], s[i]
        i, j = i + 1, j - 1

# %% 52 Fibonacci Number
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

# %% 53 Power of Two
def isPowerOfTwo(n):
    return n > 0 and n & (n - 1) == 0

# %% 54 Palindrome Number
def isPalindromeNumber(x):
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    half = 0
    while x > half:  # reverse only the second half
        x, half = x // 10, half * 10 + x % 10
    return x == half or x == half // 10

# %% 55 FizzBuzz
def fizzBuzz(n):
    return [("Fizz" * (i % 3 == 0) + "Buzz" * (i % 5 == 0)) or str(i) for i in range(1, n + 1)]

# %% 56 Missing Number
def missingNumber(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)

# %% 57 Remove Duplicates from Sorted Array
def removeDuplicates(nums):
    write = 0
    for x in nums:
        if write == 0 or x != nums[write - 1]:
            nums[write] = x
            write += 1
    return write

# %% 58 Majority Element
def majorityElement(nums):
    candidate, count = None, 0
    for x in nums:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate

# %% 59 Plus One
def plusOne(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits

# %% 60 Merge Sorted Array
def merge(nums1, m, nums2, n):
    i, j = m - 1, n - 1
    for write in range(m + n - 1, -1, -1):  # fill from the back
        if j < 0:
            break
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[write] = nums1[i]
            i -= 1
        else:
            nums1[write] = nums2[j]
            j -= 1

# %% 61 Intersection of Two Arrays II
from collections import Counter

def intersect(a, b):
    return list((Counter(a) & Counter(b)).elements())

# %% 62 First Unique Character in a String
from collections import Counter

def firstUniqChar(s):
    counts = Counter(s)
    return next((i for i, ch in enumerate(s) if counts[ch] == 1), -1)

# %% 63 Ransom Note
from collections import Counter

def canConstruct(note, magazine):
    return not Counter(note) - Counter(magazine)

# %% 64 Longest Common Prefix
def longestCommonPrefix(strs):
    if not strs:
        return ""
    first, last = min(strs), max(strs)  # they differ the most
    i = 0
    while i < len(first) and first[i] == last[i]:
        i += 1
    return first[:i]

# %% 65 Roman to Integer
def romanToInt(s):
    value = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        smaller_first = i + 1 < len(s) and value[ch] < value[s[i + 1]]
        total += -value[ch] if smaller_first else value[ch]
    return total

# %% 66 Count Primes
def countPrimes(n):
    if n < 3:
        return 0
    prime = [True] * n
    prime[0] = prime[1] = False
    for i in range(2, int(n ** 0.5) + 1):
        if prime[i]:
            prime[i * i::i] = [False] * len(range(i * i, n, i))
    return sum(prime)

# %% 67 Find Pivot Index
def pivotIndex(nums):
    total, left = sum(nums), 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1

# %% 68 Squares of a Sorted Array
def sortedSquares(nums):
    result = [0] * len(nums)
    lo, hi = 0, len(nums) - 1
    for write in range(len(nums) - 1, -1, -1):  # the biggest square is at an end
        if abs(nums[lo]) > abs(nums[hi]):
            result[write] = nums[lo] ** 2
            lo += 1
        else:
            result[write] = nums[hi] ** 2
            hi -= 1
    return result

# %% 69 Middle of the Linked List
def middleNode(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow

# %% 70 Invert Binary Tree
def invertTree(root):
    if root:
        root.left, root.right = invertTree(root.right), invertTree(root.left)
    return root
