# %% 121 Is Subsequence
def isSubsequence(s, t):
    rest = iter(t)
    return all(ch in rest for ch in s)  # "in" moves the iterator forward

# %% 122 Valid Palindrome II
def validPalindromeII(s):
    i, j = 0, len(s) - 1
    while i < j and s[i] == s[j]:
        i, j = i + 1, j - 1
    skip_left, skip_right = s[i + 1:j + 1], s[i:j]
    return skip_left == skip_left[::-1] or skip_right == skip_right[::-1]

# %% 123 Isomorphic Strings
def isIsomorphic(s, t):
    return len(s) == len(t) and len(set(zip(s, t))) == len(set(s)) == len(set(t))

# %% 124 Find the Index of the First Occurrence in a String
def strStr(haystack, needle):
    for i in range(len(haystack) - len(needle) + 1):
        if haystack[i:i + len(needle)] == needle:
            return i
    return -1

# %% 125 Add Strings
def addStrings(a, b):
    i, j, carry, digits = len(a) - 1, len(b) - 1, 0, []
    while i >= 0 or j >= 0 or carry:
        total = carry + (int(a[i]) if i >= 0 else 0) + (int(b[j]) if j >= 0 else 0)
        carry, digit = divmod(total, 10)
        digits.append(str(digit))
        i, j = i - 1, j - 1
    return "".join(reversed(digits))

# %% 126 Backspace String Compare
def backspaceCompare(s, t):
    def typed(text):
        out = []
        for ch in text:
            if ch != "#":
                out.append(ch)
            elif out:
                out.pop()
        return out

    return typed(s) == typed(t)

# %% 127 Reverse Words in a String
def reverseWords(s):
    return " ".join(reversed(s.split()))

# %% 128 String Compression
def compress(chars):
    write = read = 0
    while read < len(chars):
        ch, start = chars[read], read
        while read < len(chars) and chars[read] == ch:
            read += 1
        run = str(read - start) if read - start > 1 else ""
        for item in ch + run:
            chars[write] = item
            write += 1
    return write

# %% 129 String to Integer (atoi)
def myAtoi(s):
    s = s.lstrip(" ")
    sign = -1 if s[:1] == "-" else 1
    if s[:1] in ("+", "-"):
        s = s[1:]
    number = 0
    for ch in s:
        if not "0" <= ch <= "9":
            break
        number = number * 10 + int(ch)
    return max(-2 ** 31, min(2 ** 31 - 1, sign * number))

# %% 130 Find All Anagrams in a String
from collections import Counter

def findAnagrams(s, p):
    need, window, starts = Counter(p), Counter(), []
    for i, ch in enumerate(s):
        window[ch] += 1
        if i >= len(p):
            left = s[i - len(p)]
            window[left] -= 1
            if not window[left]:
                del window[left]
        if window == need:
            starts.append(i - len(p) + 1)
    return starts

# %% 131 Palindromic Substrings
def countSubstrings(s):
    count = 0
    for center in range(2 * len(s) - 1):
        lo, hi = center // 2, (center + 1) // 2
        while lo >= 0 and hi < len(s) and s[lo] == s[hi]:
            count += 1
            lo, hi = lo - 1, hi + 1
    return count

# %% 132 Encode and Decode Strings
def encode(strs):
    return "".join(f"{len(s)}#{s}" for s in strs)  # length first, so any text is safe

def decode(text):
    out, i = [], 0
    while i < len(text):
        mark = text.index("#", i)
        size = int(text[i:mark])
        out.append(text[mark + 1:mark + 1 + size])
        i = mark + 1 + size
    return out

# %% 133 Decode String
def decodeString(s):
    stack, text, number = [], "", 0
    for ch in s:
        if ch.isdigit():
            number = number * 10 + int(ch)
        elif ch == "[":
            stack.append((text, number))
            text, number = "", 0
        elif ch == "]":
            outer, times = stack.pop()
            text = outer + text * times
        else:
            text += ch
    return text

# %% 134 Minimum Remove to Make Valid Parentheses
def minRemoveToMakeValid(s):
    chars, opened = list(s), []
    for i, ch in enumerate(chars):
        if ch == "(":
            opened.append(i)
        elif ch == ")":
            if opened:
                opened.pop()
            else:
                chars[i] = ""
    for i in opened:
        chars[i] = ""
    return "".join(chars)

# %% 135 Partition Labels
def partitionLabels(s):
    last = {ch: i for i, ch in enumerate(s)}
    sizes, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes

# %% 136 Letter Combinations of a Phone Number
def letterCombinations(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    if not digits:
        return []
    result = [""]
    for d in digits:
        result = [word + ch for word in result for ch in keys[d]]
    return result

# %% 137 Generate Parentheses
def generateParenthesis(n):
    result = []

    def build(text, opened, closed):
        if closed == n:
            result.append(text)
            return
        if opened < n:
            build(text + "(", opened + 1, closed)
        if closed < opened:
            build(text + ")", opened, closed + 1)

    build("", 0, 0)
    return result

# %% 138 Largest Number
from functools import cmp_to_key

def largestNumber(nums):
    words = sorted(map(str, nums), key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1))
    return "0" if words[0] == "0" else "".join(words)

# %% 139 Basic Calculator II
def calculate(s):
    stack, number, operator = [], 0, "+"
    for ch in s + "+":
        if ch.isdigit():
            number = number * 10 + int(ch)
        elif ch != " ":
            if operator == "+":
                stack.append(number)
            elif operator == "-":
                stack.append(-number)
            elif operator == "*":
                stack.append(stack.pop() * number)
            else:
                stack.append(int(stack.pop() / number))  # toward zero
            operator, number = ch, 0
    return sum(stack)

# %% 140 Text Justification
def fullJustify(words, maxWidth):
    lines, line, width = [], [], 0
    for word in words:
        if width + len(line) + len(word) > maxWidth:
            for i in range(maxWidth - width):  # deal the spaces out in turn
                line[i % max(1, len(line) - 1)] += " "
            lines.append("".join(line))
            line, width = [], 0
        line.append(word)
        width += len(word)
    lines.append(" ".join(line).ljust(maxWidth))
    return lines
