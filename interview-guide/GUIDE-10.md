# Coding Interview Guide, Part 10: 20 String Questions, Easy to Hard

A string is an array of characters, so almost every idea from [Part 9](./GUIDE-9.md) works here too: two pointers, windows, maps and stacks. What is new is **building** strings, **parsing** them, and the bugs that come with both. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions10.js`](./solutions10.js) and is tested (`node interview-guide/solutions10.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topics 2, 4 to 7, 10 and 13 of [Prepare first](./PREPARE.md). **Before this part:** [Part 9](./GUIDE-9.md). **After it:** [Part 3](./GUIDE-3.md).

| Questions | Topic to be comfortable with first |
|---|---|
| 121 Is Subsequence, 122 Valid Palindrome II, 126 Backspace Compare | Two pointers |
| 123 Isomorphic Strings, 130 Find All Anagrams, 135 Partition Labels | Hash maps, counts, last positions |
| 124 First Occurrence, 131 Palindromic Substrings | Comparing substrings |
| 125 Add Strings, 129 String to Integer | Characters and digits |
| 127 Reverse Words, 128 String Compression, 132 Encode and Decode | Building and splitting strings |
| 133 Decode String, 134 Minimum Remove, 139 Basic Calculator II | Stacks |
| 136 Letter Combinations, 137 Generate Parentheses | Recursion and backtracking |
| 138 Largest Number | Sorting with a comparator |
| 140 Text Justification | Everything about building strings, carefully |

---

## 121. Is Subsequence (Easy), Pattern: Two Pointers, One per String

**Problem:** Can you get `s` from `t` by deleting some characters, without changing the order of the rest?
`s = "abc", t = "ahbgdc" → true` and `s = "axc" → false`

**Approach 1, simple: search for each character after the last one found.**
```js
function isSubsequenceIndexOf(s, t) {
  let from = 0;
  for (const ch of s) {
    const at = t.indexOf(ch, from);
    if (at === -1) return false;
    from = at + 1;
  }
  return true;
}
```
- **Time: O(n)**, where `n` is the length of `t`. Each search continues where the last one stopped.
- **Space: O(1).**

**Approach 2, for many `s` and one `t`: index `t` once, then binary search.**
```js
function isSubsequenceIndexed(s, t) {
  const at = new Map();                            // character -> sorted list of its positions in t
  [...t].forEach((ch, i) => { if (!at.has(ch)) at.set(ch, []); at.get(ch).push(i); });
  let prev = -1;
  for (const ch of s) {
    const list = at.get(ch) || [];
    let lo = 0, hi = list.length;                  // first position greater than prev
    while (lo < hi) { const mid = (lo + hi) >> 1; if (list[mid] > prev) hi = mid; else lo = mid + 1; }
    if (lo === list.length) return false;
    prev = list[lo];
  }
  return true;
}
```
- **Time: O(n)** to index `t` once, then O(m log n) for each `s` of length `m`.
- **Space: O(n).**

**Approach 3, optimal for one `s`: two pointers.**
```js
function isSubsequence(s, t) {
  let i = 0;                                       // how many characters of s are matched
  for (let j = 0; j < t.length && i < s.length; j++) if (t[j] === s[i]) i++;
  return i === s.length;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** matching each character as **early** as possible leaves the most of `t` for the rest. Waiting for a later copy can never help.

**How to choose:** Two pointers for the basic question. The common follow-up is "what if a billion different `s` strings arrive for the same `t`?". That is when the index with binary search wins, because it never reads all of `t` again.

**Edge cases:** empty `s` (always true), empty `t`, repeated characters (`"aa"` in `"a"`), `s` longer than `t`.

---

## 122. Valid Palindrome II (Easy), Pattern: Two Pointers with One Second Chance

**Problem:** Can `s` become a palindrome after deleting **at most one** character?
`"abca" → true` (delete `b` or `c`) and `"abc" → false`

**Approach 1, brute force: delete each character in turn.**
```js
function validPalindromeIIBrute(s) {
  const isPal = (x) => x === [...x].reverse().join('');
  if (isPal(s)) return true;
  for (let i = 0; i < s.length; i++) if (isPal(s.slice(0, i) + s.slice(i + 1))) return true;
  return false;
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: at the first mismatch, skip one side or the other.**
```js
function validPalindromeII(s) {
  const isPal = (l, r) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (s[l] !== s[r]) return isPal(l + 1, r) || isPal(l, r - 1);
    l++; r--;
  }
  return true;
}
```
- **Time: O(n).** At most two extra scans.
- **Space: O(1).**

**Why this works:** the characters outside the first mismatch already pair up, so deleting one of them does not help. The deletion must be one of the two that disagree. That leaves only two candidates, not `n`.

**How to choose:** Give the two-pointer version. The brute force is still useful as a **checker**: run both on a few short strings in your head to be sure. Trying only one side is the classic bug, so test `"ebcbbececabbacecbbcbe"`-style strings where only one of the two skips works.

**Edge cases:** already a palindrome, two characters (always true), the mismatch in the very middle.

---

## 123. Isomorphic Strings (Easy), Pattern: Two Maps, One in Each Direction

**Problem:** Can you turn `s` into `t` by replacing each letter with one fixed letter, with no two letters mapping to the same one?
`"egg", "add" → true`, `"foo", "bar" → false`, `"badc", "baba" → false`

**Approach 1, simple: compare the shapes.**
```js
function isIsomorphicShape(s, t) {
  const shape = (x) => [...x].map((ch) => x.indexOf(ch)).join(',');   // "egg" -> "0,1,1"
  return shape(s) === shape(t);
}
```
- **Time: O(n · k)**, where `k` is the number of distinct characters, because `indexOf` stops at the first copy. That is O(n²) at worst.
- **Space: O(n).**

**Approach 2, optimal: two maps.**
```js
function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const to = new Map(), from = new Map();
  for (let i = 0; i < s.length; i++) {
    if (!to.has(s[i]) && !from.has(t[i])) { to.set(s[i], t[i]); from.set(t[i], s[i]); }
    else if (to.get(s[i]) !== t[i] || from.get(t[i]) !== s[i]) return false;
  }
  return true;
}
```
- **Time: O(n).**
- **Space: O(k)**, the distinct characters.

**Why this works:** the rule has two halves. "Each letter of `s` always becomes the same letter" needs the first map. "No two letters become the same one" needs the second. With only one map, `"badc" → "baba"` passes by mistake.

**How to choose:** Give the two maps and name the two halves of the rule as you write them. The shape idea is elegant and is the better choice when you must **group** many strings by pattern, because the shape can be a map key, like the sorted word in Group Anagrams (11).

**Edge cases:** the one-map trap above, one character, a letter that maps to itself.

---

## 124. Find the Index of the First Occurrence in a String (Easy), Pattern: Substring Search

**Problem:** Return the first index where `needle` appears in `haystack`, or -1, without using `indexOf`.
`"sadbutsad", "sad" → 0` and `"leetcode", "leeto" → -1`

**Approach 1, simple: try every start.**
```js
function strStrScan(haystack, needle) {
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    let j = 0;
    while (j < needle.length && haystack[i + j] === needle[j]) j++;
    if (j === needle.length) return i;
  }
  return -1;
}
```
- **Time: O(n · m)** in the worst case (`"aaaaaab"` style inputs), close to O(n) on ordinary text.
- **Space: O(1).**

**Approach 2, optimal: KMP, which never moves backwards in the haystack.**
```js
function strStr(haystack, needle) {
  if (!needle) return 0;
  const lps = [0];                                 // lps[i]: longest prefix of needle that also ends at i
  for (let i = 1, len = 0; i < needle.length; i++) {
    while (len > 0 && needle[i] !== needle[len]) len = lps[len - 1];
    if (needle[i] === needle[len]) len++;
    lps.push(len);
  }
  for (let i = 0, matched = 0; i < haystack.length; i++) {
    while (matched > 0 && haystack[i] !== needle[matched]) matched = lps[matched - 1];
    if (haystack[i] === needle[matched]) matched++;
    if (matched === needle.length) return i - matched + 1;
  }
  return -1;
}
```
- **Time: O(n + m).**
- **Space: O(m).**

**Why this works:** when a match breaks after `matched` characters, you already know what those characters are. The `lps` table says how many of them can still be the start of a new match, so nothing is read twice.

**How to choose:** Write the simple scan first, correctly. For an Easy question that is usually the whole expected answer. Then say "the worst case is O(n · m), and KMP brings it to O(n + m)". Only code KMP if asked, or if you know it well. A correct scan beats a broken KMP every time.

**Edge cases:** empty needle (0 by convention), needle longer than haystack, a match at the very end, overlapping starts (`"mississippi", "issip"`).

---

## 125. Add Strings (Easy), Pattern: Digit by Digit with a Carry

**Problem:** Add two non-negative integers given as strings, and return a string. Converting the whole input to a number is not allowed.
`"456", "77" → "533"`

**Approach 1, the shortcut the question forbids: BigInt.**
```js
const addStringsBigInt = (a, b) => String(BigInt(a) + BigInt(b));
```
- **Time: O(n).**
- **Space: O(n).** Good for checking your answer, not as your answer.

**Approach 2, optimal: add from the right, like on paper.**
```js
function addStrings(a, b) {
  const out = [];
  let i = a.length - 1, j = b.length - 1, carry = 0;
  while (i >= 0 || j >= 0 || carry) {
    const sum = Number(a[i] ?? 0) + Number(b[j] ?? 0) + carry;   // a missing digit counts as 0
    out.push(sum % 10);
    carry = Math.floor(sum / 10);
    i--; j--;
  }
  return out.reverse().join('');
}
```
- **Time: O(max(n, m)).**
- **Space: O(max(n, m))** for the output.

**Why this works:** each column needs only two digits and a carry of 0 or 1. Including `carry` in the loop condition handles the extra digit at the front (`99 + 1`) without a special case after the loop.

**How to choose:** The digit loop is the only real answer. Mention BigInt to show you know it, and explain why plain numbers fail: above `2^53` JavaScript silently rounds. Push digits and reverse once at the end, because putting each digit at the front of a string copies the string every time.

**Edge cases:** different lengths, a carry at the very end, `"0" + "0"`, very long numbers. The same loop solves Add Binary: use 2 instead of 10.

---

## 126. Backspace String Compare (Easy), Pattern: Stack, or Read from the Back

**Problem:** `#` means backspace. Are the two strings equal after typing them into an empty editor?
`"ab#c", "ad#c" → true` (both become `"ac"`)

**Approach 1, clear: type each string using a stack.**
```js
function backspaceCompareStack(s, t) {
  const type = (x) => {
    const out = [];
    for (const ch of x) if (ch === '#') out.pop(); else out.push(ch);
    return out.join('');
  };
  return type(s) === type(t);
}
```
- **Time: O(n + m).**
- **Space: O(n + m).**

**Approach 2, optimal in space: compare from the back.**
```js
function backspaceCompare(s, t) {
  const prevKept = (x, i) => {                     // index of the next character that survives, going left
    let skip = 0;
    while (i >= 0 && (x[i] === '#' || skip > 0)) { skip += x[i] === '#' ? 1 : -1; i--; }
    return i;
  };
  let i = s.length - 1, j = t.length - 1;
  while (true) {
    i = prevKept(s, i); j = prevKept(t, j);
    if (i < 0 || j < 0) return i < 0 && j < 0;     // equal only if both ran out together
    if (s[i] !== t[j]) return false;
    i--; j--;
  }
}
```
- **Time: O(n + m).**
- **Space: O(1).**

**Why this works:** reading left to right you cannot know whether a character will be deleted later. Reading right to left you meet the `#` first, so you know exactly how many characters to skip.

**How to choose:** The stack is short, clear and O(n): give it first. The follow-up is always "can you use O(1) space?", and the answer is to read from the back. Being able to say **why** the direction matters is worth more than the code.

**Edge cases:** backspace on empty text (`"#a"`), several `#` in a row, both strings become empty.

---

## 127. Reverse Words in a String (Medium), Pattern: Split and Join, or Scan Back

**Problem:** Reverse the order of the words. Words in the output are separated by one space, with no spaces at the ends.
`"  hello   world " → "world hello"`

**Approach 1, simple: the built-in tools.**
```js
const reverseWordsBuiltIn = (s) => s.trim().split(/\s+/).reverse().join(' ');
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, by hand: pick the words from the back.**
```js
function reverseWordsScan(s) {
  const out = [];
  let end = s.length - 1;
  while (end >= 0) {
    if (s[end] === ' ') { end--; continue; }
    let start = end;
    while (start > 0 && s[start - 1] !== ' ') start--;   // walk to the front of this word
    out.push(s.slice(start, end + 1));
    end = start - 1;
  }
  return out.join(' ');
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, in place on a character array: reverse all, then each word.**
```js
function reverseWords(s) {
  const a = [...s];
  const reverse = (l, r) => { while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; } };
  reverse(0, a.length - 1);
  let write = 0;
  for (let read = 0; read < a.length; read++) {
    if (a[read] === ' ') continue;
    if (write > 0) a[write++] = ' ';               // one space before every word except the first
    const start = write;
    while (read < a.length && a[read] !== ' ') a[write++] = a[read++];
    reverse(start, write - 1);
  }
  return a.slice(0, write).join('');
}
```
- **Time: O(n).**
- **Space: O(1)** extra when the language gives you a changeable character array. JavaScript strings cannot be changed, so here it is O(n).

**Why this works:** reversing the whole text puts the words in the right order but spells each one backwards. Reversing each word again fixes the spelling. It is the same idea as Rotate Array (106).

**How to choose:** Ask first: "may I use split and join?" If yes, the one-liner is the best answer in real code. If the interviewer wants to see the work, write the scan from the back: it is the shortest hand-written version. Keep the double reversal for "do it in place", which is asked in C++ and C.

**Edge cases:** spaces at both ends, several spaces between words, one word.

---

## 128. String Compression (Medium), Pattern: Read and Write Pointers over Runs

**Problem:** `chars` is an array of characters. Replace each run by the character and its length (no number when the length is 1), **in place**, and return the new length.
`["a","a","b","b","c","c","c"] → 6`, and the array starts with `["a","2","b","2","c","3"]`

**Approach 1, simple: build the text, then copy it back.**
```js
function compressCopy(chars) {
  let text = '', i = 0;
  while (i < chars.length) {
    let j = i;
    while (j < chars.length && chars[j] === chars[i]) j++;
    text += chars[i] + (j - i > 1 ? j - i : '');
    i = j;
  }
  for (let k = 0; k < text.length; k++) chars[k] = text[k];
  return text.length;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: write over the part you have already read.**
```js
function compress(chars) {
  let write = 0, read = 0;
  while (read < chars.length) {
    const ch = chars[read], start = read;
    while (read < chars.length && chars[read] === ch) read++;
    chars[write++] = ch;
    if (read - start > 1) for (const digit of String(read - start)) chars[write++] = digit;
  }
  return write;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** a run of length `L` is written with at most `L` characters (`aa` becomes `a2`, never longer), so `write` can never overtake `read`. That is the fact that makes writing in place safe, and it is worth saying.

**How to choose:** The copy is a fine first step, but this question exists to test in-place work, so finish with the two pointers. "Find the end of the run, then handle the run" is a loop shape you will use again in Count and Say, Decode String (133) and merging intervals.

**Edge cases:** one character, no repeats, runs of 10 or more (two digits, two slots).

---

## 129. String to Integer (atoi) (Medium), Pattern: Parse in Fixed Stages

**Problem:** Read an integer from the start of `s`: skip spaces, take one optional sign, then digits until something else appears. Clamp the result to the 32-bit range `[-2147483648, 2147483647]`. No digits gives 0.
`"   -042" → -42`, `"1337c0d3" → 1337`, `"words 987" → 0`

**Approach 1, short: a regular expression.**
```js
function myAtoiRegex(s) {
  const m = s.match(/^ *([+-]?\d+)/);
  if (!m) return 0;
  return Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, Number(m[1])));
}
```
- **Time: O(n).**
- **Space: O(n)** for the match.

**Approach 2, optimal: one stage at a time.**
```js
function myAtoi(s) {
  const MAX = 2 ** 31 - 1, MIN = -(2 ** 31);
  let i = 0, sign = 1, value = 0;
  while (s[i] === ' ') i++;                              // 1. spaces
  if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;   // 2. one sign
  while (s[i] >= '0' && s[i] <= '9') {                   // 3. digits
    value = value * 10 + (s.charCodeAt(i++) - 48);       //    '0' has code 48
    if (sign * value >= MAX) return MAX;                 // 4. clamp
    if (sign * value <= MIN) return MIN;
  }
  return value === 0 ? 0 : sign * value;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** each stage starts where the previous one stopped and never goes back, so a second sign or a space in the middle simply ends the number. Checking the limits inside the loop means the value never grows past what a 32-bit integer can hold by more than one digit.

**How to choose:** Give the staged version: this question checks careful reading, and each comment above is one rule from the statement. The regular expression is good for confirming your rules, and is what you would write at work. Before coding, list the odd inputs out loud, because the edge cases **are** the question.

**Edge cases:** `""`, `"   "`, `"+-12"` (0), `"-"` (0), `"00000-42a1234"` (0), numbers far outside the range.

---

## 130. Find All Anagrams in a String (Medium), Pattern: Fixed-Size Window of Counts

**Problem:** Return every start index in `s` where an anagram of `p` begins.
`s = "cbaebabacd", p = "abc" → [0,6]`

**Approach 1, brute force: sort every window.**
```js
function findAnagramsBrute(s, p) {
  const key = (x) => [...x].sort().join(''), want = key(p), out = [];
  for (let i = 0; i + p.length <= s.length; i++) if (key(s.slice(i, i + p.length)) === want) out.push(i);
  return out;
}
```
- **Time: O(n · m log m).**
- **Space: O(m).**

**Approach 2, better: slide 26 counts and compare them each time.**
```js
function findAnagramsCounts(s, p) {
  const need = new Array(26).fill(0), have = new Array(26).fill(0), out = [];
  const at = (str, i) => str.charCodeAt(i) - 97;
  for (let i = 0; i < p.length; i++) need[at(p, i)]++;
  for (let i = 0; i < s.length; i++) {
    have[at(s, i)]++;
    if (i >= p.length) have[at(s, i - p.length)]--;          // the character that leaves
    if (i >= p.length - 1 && need.every((c, k) => c === have[k])) out.push(i - p.length + 1);
  }
  return out;
}
```
- **Time: O(26 · n)**, which is O(n).
- **Space: O(1)**, two arrays of 26.

**Approach 3, optimal: track how many characters are still missing.**
```js
function findAnagrams(s, p) {
  const need = new Map(), out = [];
  for (const ch of p) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = p.length;
  for (let i = 0; i < s.length; i++) {
    const inn = s[i], gone = s[i - p.length];
    if (need.has(inn)) { if (need.get(inn) > 0) missing--; need.set(inn, need.get(inn) - 1); }
    if (i >= p.length && need.has(gone)) { need.set(gone, need.get(gone) + 1); if (need.get(gone) > 0) missing++; }
    if (missing === 0) out.push(i - p.length + 1);
  }
  return out;
}
```
- **Time: O(n)**, with constant work per step for any alphabet.
- **Space: O(k)**, the distinct characters of `p`.

**Why this works:** neighbouring windows share all but two characters. Update those two and everything else you know stays true. `missing` is one number that sums up the whole comparison.

**How to choose:** The 26-count version is the best balance: O(n), easy to write, hard to break. Choose the `missing` version for large alphabets, or when you plan to continue to Minimum Window Substring (42), which uses the same counter. This is Permutation in String (83), returning every match instead of true or false.

**Edge cases:** `p` longer than `s`, repeated letters in `p`, overlapping matches (`"abab", "ab" → [0,1,2]`).

---

## 131. Palindromic Substrings (Medium), Pattern: Expand Around the Centre

**Problem:** Count the substrings that are palindromes. Equal substrings at different positions count separately.
`"abc" → 3` and `"aaa" → 6`

**Approach 1, brute force: test every substring.**
```js
function countSubstringsBrute(s) {
  let count = 0;
  for (let i = 0; i < s.length; i++)
    for (let j = i; j < s.length; j++) {
      let l = i, r = j;
      while (l < r && s[l] === s[r]) { l++; r--; }
      if (l >= r) count++;
    }
  return count;
}
```
- **Time: O(n³).**
- **Space: O(1).**

**Approach 2, better: a table of smaller answers.**
```js
function countSubstringsTable(s) {
  const n = s.length, pal = Array.from({ length: n }, () => new Array(n).fill(false));
  let count = 0;
  for (let i = n - 1; i >= 0; i--)
    for (let j = i; j < n; j++)
      if (s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1])) { pal[i][j] = true; count++; }
  return count;
}
```
- **Time: O(n²).**
- **Space: O(n²).**

**Approach 3, optimal: grow from each centre.**
```js
function countSubstrings(s) {
  let count = 0;
  const grow = (l, r) => { while (l >= 0 && r < s.length && s[l] === s[r]) { count++; l--; r++; } };
  for (let i = 0; i < s.length; i++) {
    grow(i, i);                                    // odd length: one character in the middle
    grow(i, i + 1);                                // even length: two in the middle
  }
  return count;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Why this works:** every palindrome has exactly one centre, so counting by centre counts each one once. Growing stops at the first mismatch, because nothing wider around that centre can be a palindrome either.

**How to choose:** Give expand-around-centre: same time as the table, no memory, less code. It is the same function as Longest Palindromic Substring (96), counting instead of measuring, so one idea answers two questions. Choose the table when you need to ask "is `s[i..j]` a palindrome?" many times later, as in Palindrome Partitioning.

**Edge cases:** one character, all equal characters, forgetting the even-length centres (`"aa"` must give 3).

---

## 132. Encode and Decode Strings (Medium), Pattern: Length Prefix

**Problem:** Turn a list of strings into **one** string, and back. The strings can contain any characters, including your separator.
`decode(encode(["we","say:","yes"])) → ["we","say:","yes"]`

**Approach 1, works with care: a separator with escaping.**
```js
const encodeEscaped = (strs) => strs.map((s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;') + ';').join('');
function decodeEscaped(text) {
  const out = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\') cur += text[++i];        // take the next character exactly as it is
    else if (text[i] === ';') { out.push(cur); cur = ''; }
    else cur += text[i];
  }
  return out;
}
```
- **Time: O(n)**, where `n` is the total length.
- **Space: O(n).** Up to twice the input when everything needs escaping.

**Approach 2, optimal: write the length in front of each string.**
```js
const encode = (strs) => strs.map((s) => `${s.length}#${s}`).join('');
function decode(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const hash = text.indexOf('#', i);             // the length ends here
    const start = hash + 1, end = start + Number(text.slice(i, hash));
    out.push(text.slice(start, end));
    i = end;                                       // jump over the content without reading it
  }
  return out;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** the decoder always knows how many characters to take, so it never looks inside a string for a separator. A `#` or a digit in the data cannot confuse it. Real network protocols send messages this way.

**How to choose:** Give the length prefix. First show the trap: joining with a plain comma breaks as soon as a string contains a comma. Escaping fixes that, but it is easier to get wrong and has to look at every character.

**Edge cases:** an empty list, empty strings (`[""]` must not become `[]`), strings that contain `#`, digits or `;`.

---

## 133. Decode String (Medium), Pattern: Stack for Nested Brackets

**Problem:** `k[text]` means `text` repeated `k` times, and it can be nested. Return the decoded string.
`"3[a2[c]]" → "accaccacc"`

**Approach 1, simple: expand the innermost brackets until none are left.**
```js
function decodeStringRegex(s) {
  while (s.includes('[')) s = s.replace(/(\d+)\[([a-z]*)\]/g, (_, k, text) => text.repeat(Number(k)));
  return s;
}
```
- **Time: O(d · N)**, where `d` is the nesting depth and `N` the output length.
- **Space: O(N).**

**Approach 2, natural: recursion that follows the brackets.**
```js
function decodeStringRecursive(s) {
  let i = 0;
  const read = () => {
    let out = '', k = 0;
    while (i < s.length && s[i] !== ']') {
      const ch = s[i++];
      if (ch >= '0' && ch <= '9') k = k * 10 + Number(ch);
      else if (ch === '[') { out += read().repeat(k); k = 0; i++; }   // i++ skips the ']'
      else out += ch;
    }
    return out;
  };
  return read();
}
```
- **Time: O(n + N · d)** at worst, since each level copies its text once.
- **Space: O(N + d).**

**Approach 3, optimal: the same with your own stack.**
```js
function decodeString(s) {
  const stack = [];                                // [text before the bracket, repeat count]
  let cur = '', k = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') k = k * 10 + Number(ch);
    else if (ch === '[') { stack.push([cur, k]); cur = ''; k = 0; }
    else if (ch === ']') { const [before, times] = stack.pop(); cur = before + cur.repeat(times); }
    else cur += ch;
  }
  return cur;
}
```
- **Time: O(n + N · d).**
- **Space: O(N + d).**

**Why this works:** when a bracket opens, you must put your current work aside and come back to it when that bracket closes. The last thing put aside is the first one needed, which is exactly a stack.

**How to choose:** Pick the stack or the recursion, whichever you can write without mistakes: they are the same idea. Prefer the stack if the interviewer mentions very deep nesting, because recursion can overflow the call stack. The regular expression is a nice way to state the rule but hides the work.

**Edge cases:** numbers with several digits (`"10[a]"`), text outside any bracket, brackets next to each other, no brackets at all.

---

## 134. Minimum Remove to Make Valid Parentheses (Medium), Pattern: Stack of Unmatched Positions

**Problem:** Remove the fewest parentheses so that the string is valid. Letters always stay. Any valid answer is accepted.
`"lee(t(c)o)de)" → "lee(t(c)o)de"`

**Approach 1, brute force: try removing more and more until one works.**
```js
function minRemoveBrute(s) {
  const valid = (x) => {
    let open = 0;
    for (const ch of x) { if (ch === '(') open++; else if (ch === ')' && --open < 0) return false; }
    return open === 0;
  };
  let level = new Set([s]);
  while (true) {
    for (const x of level) if (valid(x)) return x;
    const next = new Set();                        // every string with one more parenthesis removed
    for (const x of level) for (let i = 0; i < x.length; i++) if (x[i] === '(' || x[i] === ')') next.add(x.slice(0, i) + x.slice(i + 1));
    level = next;
  }
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(n · 2ⁿ).**

**Approach 2, optimal: a stack of positions.**
```js
function minRemoveStack(s) {
  const chars = [...s], open = [];
  chars.forEach((ch, i) => {
    if (ch === '(') open.push(i);
    else if (ch === ')') { if (open.length) open.pop(); else chars[i] = ''; }   // no partner: remove
  });
  for (const i of open) chars[i] = '';             // these were never closed
  return chars.join('');
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: two passes with a counter.**
```js
function minRemoveToMakeValid(s) {
  const sweep = (chars, open, close) => {          // drop every close that has no open before it
    let waiting = 0;
    return chars.filter((ch) => {
      if (ch === open) waiting++;
      else if (ch === close) { if (waiting === 0) return false; waiting--; }
      return true;
    });
  };
  const noExtraClose = sweep([...s], '(', ')');
  return sweep(noExtraClose.reverse(), ')', '(').reverse().join('');
}
```
- **Time: O(n).**
- **Space: O(n)** for the output, but only a counter besides it.

**Why this works:** a `)` is wrong exactly when no unmatched `(` comes before it. A `(` is wrong exactly when no unmatched `)` comes after it. Those parentheses must go, and nothing else has to.

**How to choose:** Give the stack of **positions**: it is Valid Parentheses (3) with indices instead of characters, so it is the easiest to explain. The two-pass version is good when asked to save memory. With several kinds of brackets a single counter cannot tell them apart, so go back to a stack.

**Edge cases:** `"))(("` (becomes empty), no parentheses, already valid, letters only.

---

## 135. Partition Labels (Medium), Pattern: Last Position of Each Letter

**Problem:** Cut `s` into as many pieces as possible so that each letter appears in only one piece. Return the sizes.
`"ababcbacadefegdehijhklij" → [9,7,8]`

**Approach 1, by reuse: turn letters into intervals and merge them.**
```js
function partitionLabelsIntervals(s) {
  const spans = [...new Set(s)].map((ch) => [s.indexOf(ch), s.lastIndexOf(ch)]);   // already sorted by start
  const pieces = [];
  for (const [start, end] of spans) {
    const last = pieces[pieces.length - 1];
    if (last && start < last[1]) last[1] = Math.max(last[1], end);
    else pieces.push([start, end]);
  }
  return pieces.map(([a, b]) => b - a + 1);
}
```
- **Time: O(26 · n)**, which is O(n) for a fixed alphabet.
- **Space: O(1)**, at most 26 intervals.

**Approach 2, optimal: stretch the piece as you walk.**
```js
function partitionLabels(s) {
  const last = new Map([...s].map((ch, i) => [ch, i]));   // later positions overwrite earlier ones
  const sizes = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i]));           // this piece must reach the last copy of s[i]
    if (i === end) { sizes.push(end - start + 1); start = i + 1; }
  }
  return sizes;
}
```
- **Time: O(n).**
- **Space: O(1)**, at most 26 entries.

**Why this works:** once a letter is in a piece, the piece has to include the last copy of it. When you reach `end` and nothing pushed it further, every letter so far is finished, so this is the earliest safe cut. Cutting as early as possible gives the most pieces.

**How to choose:** Give the one-pass version. If you do not see it, the interval view gets you there: "each letter is an interval from its first to its last position, and overlapping intervals must stay together". That is Merge Intervals (8), a question you already know, and it is correct and fast.

**Edge cases:** all letters different (all pieces of size 1), one letter everywhere (one piece), the same first and last letter.

---

## 136. Letter Combinations of a Phone Number (Medium), Pattern: Backtracking over Choices

**Problem:** `digits` contains `2` to `9`. Return every letter string those keys could spell. No digits gives an empty list.
`"23" → ["ad","ae","af","bd","be","bf","cd","ce","cf"]`

**Approach 1, loop: grow a list one digit at a time.**
```js
function letterCombinationsLoop(digits) {
  if (!digits) return [];
  const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  let out = [''];
  for (const d of digits) out = out.flatMap((prefix) => [...keys[d]].map((ch) => prefix + ch));
  return out;
}
```
- **Time: O(n · 4ⁿ)** for `n` digits: that is the size of the output.
- **Space: O(n · 4ⁿ).** The unfinished list is kept in memory.

**Approach 2, optimal: backtracking.**
```js
function letterCombinations(digits) {
  if (!digits) return [];
  const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  const out = [], path = [];
  (function choose(i) {
    if (i === digits.length) { out.push(path.join('')); return; }
    for (const ch of keys[digits[i]]) { path.push(ch); choose(i + 1); path.pop(); }
  })(0);
  return out;
}
```
- **Time: O(n · 4ⁿ).**
- **Space: O(n)** besides the output.

**Why this works:** each digit is one decision with three or four options. Choose a letter, solve the rest, then take the letter back and try the next. Those three steps are the skeleton of every backtracking question.

**How to choose:** The loop is short and correct, so it is a safe answer. Give the backtracking version if you can, because the follow-ups ("only real words", "stop after 10 results") need to abandon a path early, and the loop cannot do that.

**Edge cases:** empty input (`[]`, not `[""]`), keys 7 and 9 have four letters.

---

## 137. Generate Parentheses (Medium), Pattern: Backtracking with a Rule

**Problem:** Return every valid string made of `n` pairs of parentheses.
`3 → ["((()))","(()())","(())()","()(())","()()()"]`

**Approach 1, brute force: make every string, keep the valid ones.**
```js
function generateParenthesisBrute(n) {
  const out = [];
  (function build(s) {
    if (s.length === 2 * n) {
      let open = 0;
      for (const ch of s) { open += ch === '(' ? 1 : -1; if (open < 0) return; }
      if (open === 0) out.push(s);
      return;
    }
    build(s + '('); build(s + ')');
  })('');
  return out;
}
```
- **Time: O(n · 4ⁿ).**
- **Space: O(n)** besides the output.

**Approach 2, better: build from smaller answers.**
```js
function generateParenthesisDP(n) {
  const all = [['']];                              // all[k]: every valid string with k pairs
  for (let k = 1; k <= n; k++) {
    all[k] = [];
    for (let inside = 0; inside < k; inside++)
      for (const a of all[inside]) for (const b of all[k - 1 - inside]) all[k].push(`(${a})${b}`);
  }
  return all[n];
}
```
- **Time: O(4ⁿ / √n)**: about `4ⁿ / (n√n)` strings (the Catalan numbers), each `2n` long.
- **Space: O(4ⁿ / √n).** Every smaller answer is kept too.

**Approach 3, optimal: only ever add a character that keeps it valid.**
```js
function generateParenthesis(n) {
  const out = [];
  (function build(s, open, close) {
    if (s.length === 2 * n) { out.push(s); return; }
    if (open < n) build(s + '(', open + 1, close);          // still have a "(" to use
    if (close < open) build(s + ')', open, close + 1);      // something is waiting to be closed
  })('', 0, 0);
  return out;
}
```
- **Time: O(4ⁿ / √n)**, the total length of the output. Nothing invalid is ever built.
- **Space: O(n)** besides the output.

**Why this works:** a prefix can be finished exactly when it has used at most `n` opens and never more closes than opens. Checking that rule **before** adding a character means every path you start ends in an answer.

**How to choose:** Give the third version. You can reach it from the brute force by asking one question: "how early can I tell that this path is dead?" That question turns most brute-force searches into good backtracking. The DP version is worth knowing for the count (Catalan numbers), not for speed.

**Edge cases:** `n = 1`, and checking `close < open`, not `close < n`.

---

## 138. Largest Number (Medium), Pattern: Sort by Comparing Both Orders

**Problem:** Arrange non-negative integers so that, written side by side, they form the largest possible number. Return it as a string.
`[3,30,34,5,9] → "9534330"`

**Approach 1, brute force: try every order.**
```js
function largestNumberBrute(nums) {
  let best = '';
  (function build(prefix, rest) {
    if (!rest.length) { if (prefix > best) best = prefix; return; }   // same length: text order is number order
    rest.forEach((x, i) => build(prefix + x, [...rest.slice(0, i), ...rest.slice(i + 1)]));
  })('', nums);
  return best.replace(/^0+(?=\d)/, '');
}
```
- **Time: O(n · n!).**
- **Space: O(n²)** along one branch.

**Approach 2, optimal: ask which of `a` and `b` should come first.**
```js
function largestNumber(nums) {
  const parts = nums.map(String).sort((a, b) => (b + a > a + b ? 1 : b + a < a + b ? -1 : 0));
  return parts[0] === '0' ? '0' : parts.join('');
}
```
- **Time: O(n log n · d)**, where `d` is the number of digits.
- **Space: O(n · d).**

**Why this works:** `a + b` and `b + a` have the same length, so comparing them as text compares them as numbers. If two neighbours are in the wrong order, swapping them makes the total larger. When no neighbour swap helps, the order is the best one, and that is what sorting reaches.

**How to choose:** The comparator is the answer. Before you give it, show why the obvious ideas fail: sorting by value puts 30 before 3, and sorting as plain text does the same (`"30" > "3"`), but `"330"` beats `"303"`. Whenever the question is "which order is best?", try comparing two items by what happens in both orders.

**Edge cases:** all zeros (`[0,0] → "0"`), equal numbers, one number, prefixes of each other (`[34323, 3432]`).

---

## 139. Basic Calculator II (Medium), Pattern: Delay the Plus and Minus

**Problem:** Evaluate an expression with non-negative integers, `+ - * /` and spaces. Division drops the fraction. `eval` is not allowed.
`"3+2*2" → 7` and `" 3+5 / 2 " → 5`

**Approach 1, two passes: first `*` and `/`, then `+` and `-`.**
```js
function calculateTwoPass(s) {
  const tokens = s.match(/\d+|[-+*/]/g), sums = [tokens[0]];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i], x = Number(tokens[i + 1]);
    if (op === '*') sums.push(Number(sums.pop()) * x);
    else if (op === '/') sums.push(Math.trunc(Number(sums.pop()) / x));
    else sums.push(op, x);
  }
  let total = Number(sums[0]);
  for (let i = 1; i < sums.length; i += 2) total += sums[i] === '+' ? sums[i + 1] : -sums[i + 1];
  return total;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, the standard answer: a stack of numbers to add.**
```js
function calculateStack(s) {
  const stack = [];
  let num = 0, op = '+';                           // op is the sign in front of num
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i];
    if (ch >= '0' && ch <= '9') { num = num * 10 + Number(ch); continue; }
    if (ch === ' ') continue;
    if (op === '+') stack.push(num);               // a new operator, or the end: settle num
    else if (op === '-') stack.push(-num);
    else if (op === '*') stack.push(stack.pop() * num);
    else stack.push(Math.trunc(stack.pop() / num));
    op = ch; num = 0;
  }
  return stack.reduce((a, b) => a + b, 0);
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: only the top of the stack is ever used.**
```js
function calculate(s) {
  let total = 0, last = 0, num = 0, op = '+';      // total is settled, last can still be multiplied
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i];
    if (ch >= '0' && ch <= '9') { num = num * 10 + Number(ch); continue; }
    if (ch === ' ') continue;
    if (op === '+') { total += last; last = num; }
    else if (op === '-') { total += last; last = -num; }
    else if (op === '*') last *= num;
    else last = Math.trunc(last / num);
    op = ch; num = 0;
  }
  return total + last;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** `*` and `/` only affect the number just before them, so they can be done at once. `+` and `-` must wait, because a `*` may still follow. Storing `-5` instead of "minus, 5" turns everything that waits into one plain sum.

**How to choose:** Give the stack version: it is the one interviewers expect, and it extends to brackets (Basic Calculator). Then notice aloud that only the top is ever popped, so one variable can replace the stack. That is an easy way to earn the O(1) space follow-up.

**Edge cases:** spaces anywhere, one number, numbers with several digits, division of a negative running value (`"0-7/2" → -3`, which is why `Math.trunc` is used and not `Math.floor`).

---

## 140. Text Justification (Hard), Pattern: Pack Greedily, Then Spread the Spaces

**Problem:** Fit `words` into lines of exactly `maxWidth` characters. Put as many words on each line as fit. Spread extra spaces as evenly as possible, with more on the left when they do not divide evenly. The last line, and any line with one word, is left-aligned and padded with spaces.
`["This","is","an","example","of","text","justification."], 16`
gives `"This    is    an"`, `"example  of text"`, `"justification.  "`

**Approach 1, clear: hand out the spaces one at a time.**
```js
function fullJustifyDeal(words, maxWidth) {
  const out = [];
  let line = [], letters = 0;
  for (const w of words) {
    if (letters + line.length + w.length > maxWidth) {       // w does not fit, so finish this line
      const gaps = Math.max(1, line.length - 1);
      for (let k = 0; k < maxWidth - letters; k++) line[k % gaps] += ' ';   // left gaps first
      out.push(line.join(''));
      line = []; letters = 0;
    }
    line.push(w); letters += w.length;
  }
  out.push(line.join(' ').padEnd(maxWidth));                 // the last line is left-aligned
  return out;
}
```
- **Time: O(total output length).**
- **Space: O(maxWidth)** besides the output.

**Approach 2, optimal: work out each gap with division.**
```js
function fullJustify(words, maxWidth) {
  const out = [];
  let i = 0;
  while (i < words.length) {
    let j = i, letters = 0;
    while (j < words.length && letters + words[j].length + (j - i) <= maxWidth) letters += words[j++].length;
    const gaps = j - i - 1, spaces = maxWidth - letters;
    if (j === words.length || gaps === 0) out.push(words.slice(i, j).join(' ').padEnd(maxWidth));
    else {
      const each = Math.floor(spaces / gaps), extra = spaces % gaps;
      let line = words[i];
      for (let k = 1; k <= gaps; k++) line += ' '.repeat(each + (k <= extra ? 1 : 0)) + words[i + k];
      out.push(line);
    }
    i = j;
  }
  return out;
}
```
- **Time: O(total output length).**
- **Space: O(maxWidth)** besides the output.

**Why this works:** the question is two small problems. First, **which** words go on the line: take words while `letters + gaps` still fits. Second, **where** the spaces go: `spaces / gaps` each, and the remainder one by one from the left. Solving them separately is what keeps the code correct.

**How to choose:** Both are equally fast, so pick the one you will get right. Dealing out spaces one by one needs no arithmetic, and it is the safer choice under pressure. The division version shows the formula and is easier to explain on a whiteboard. This question is Hard because of its details, not its idea: write the special lines (last line, single word) first.

**Edge cases:** a line with one word, a last line with one word, a word exactly `maxWidth` long, spaces that divide evenly and ones that do not.

---

## Summary table (Part 10)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 121 | Is Subsequence | Two pointers | O(n) | O(1) | "delete without changing order" |
| 122 | Valid Palindrome II | Skip left or right once | O(n) | O(1) | "at most one deletion" |
| 123 | Isomorphic Strings | Two maps | O(n) | O(k) | "each letter maps to one letter" |
| 124 | First Occurrence | Scan, then KMP | O(n + m) | O(m) | "find a substring" |
| 125 | Add Strings | Digits with a carry | O(n) | O(n) | "numbers given as strings" |
| 126 | Backspace Compare | Read from the back | O(n + m) | O(1) | "backspace", "undo" |
| 127 | Reverse Words | Split, or scan back | O(n) | O(n) | "order of words" |
| 128 | String Compression | Read/write pointers | O(n) | O(1) | "runs", "in place" |
| 129 | String to Integer | Fixed stages | O(n) | O(1) | "parse" |
| 130 | Find All Anagrams | Window of counts | O(n) | O(k) | "anagram" + "every start" |
| 131 | Palindromic Substrings | Expand from centres | O(n²) | O(1) | "count palindromes" |
| 132 | Encode and Decode | Length prefix | O(n) | O(n) | "any characters" |
| 133 | Decode String | Stack | O(n + N · d) | O(N + d) | "nested" |
| 134 | Minimum Remove | Stack of positions | O(n) | O(n) | "make parentheses valid" |
| 135 | Partition Labels | Last positions | O(n) | O(1) | "each letter in one piece" |
| 136 | Letter Combinations | Backtracking | O(n · 4ⁿ) | O(n) | "every combination" |
| 137 | Generate Parentheses | Backtracking with a rule | O(4ⁿ / √n) | O(n) | "generate all valid" |
| 138 | Largest Number | Compare a+b with b+a | O(n log n · d) | O(n · d) | "best order" |
| 139 | Basic Calculator II | Delay + and - | O(n) | O(1) | "evaluate" |
| 140 | Text Justification | Pack, then spread | O(output) | O(width) | "fit into lines" |
