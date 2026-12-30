# %% 241 Number of 1 Bits
def hammingWeight(n):
    count = 0
    while n:
        n &= n - 1  # clears the lowest 1
        count += 1
    return count

# %% 242 Reverse Bits
def reverseBits(n):
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result

# %% 243 Happy Number
def isHappy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1

# %% 244 Sqrt(x)
def mySqrt(x):
    lo, hi = 0, x
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid * mid <= x:
            lo = mid
        else:
            hi = mid - 1
    return lo

# %% 245 Add Binary
def addBinary(a, b):
    return bin(int(a, 2) + int(b, 2))[2:]

# %% 246 Reverse Integer
def reverse(x):
    result = int(str(abs(x))[::-1]) * (-1 if x < 0 else 1)
    return result if -2 ** 31 <= result < 2 ** 31 else 0

# %% 247 Sum of Two Integers
def getSum(a, b):
    mask = 0xFFFFFFFF  # Python ints never overflow, so keep 32 bits by hand
    while b & mask:
        a, b = a ^ b, (a & b) << 1
    if b:  # the carry left the 32-bit window
        a &= mask
    return a if a <= 0x7FFFFFFF else ~(a ^ mask) if a <= mask else a

# %% 248 Single Number II
def singleNumberII(nums):
    ones = twos = 0
    for x in nums:
        ones = (ones ^ x) & ~twos
        twos = (twos ^ x) & ~ones
    return ones

# %% 249 Bitwise AND of Numbers Range
def rangeBitwiseAnd(left, right):
    while right > left:
        right &= right - 1  # drop bits that change inside the range
    return right

# %% 250 Factorial Trailing Zeroes
def trailingZeroes(n):
    fives = 0
    while n:
        n //= 5
        fives += n
    return fives

# %% 251 Pow(x, n)
def myPow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    result = 1
    while n:
        if n & 1:
            result *= x
        x *= x
        n >>= 1
    return result

# %% 252 Multiply Strings
def multiply(num1, num2):
    digits = [0] * (len(num1) + len(num2))
    for i in range(len(num1) - 1, -1, -1):
        for j in range(len(num2) - 1, -1, -1):
            total = int(num1[i]) * int(num2[j]) + digits[i + j + 1]
            digits[i + j] += total // 10
            digits[i + j + 1] = total % 10
    return "".join(map(str, digits)).lstrip("0") or "0"

# %% 253 Max Points on a Line
from collections import Counter
from math import gcd

def maxPoints(points):
    best = 1
    for i, (x, y) in enumerate(points):
        slopes = Counter()
        for px, py in points[i + 1:]:
            dx, dy = px - x, py - y
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy  # one spelling per direction
            slopes[(dx, dy)] += 1
            best = max(best, slopes[(dx, dy)] + 1)
    return best
