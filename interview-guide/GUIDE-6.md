# Coding Interview Guide, Part 6: 20 Basic Questions (Start Here)

**New to coding interviews? Start with this part.** These 20 questions are the ones phone screens and first rounds ask most, and every pattern in Parts 1-5 grows out of them. Each question shows a **brute-force approach**, a **better** one where there is a middle step, and the **optimal** one, with **time and space complexity listed separately**. All code is in [`solutions6.js`](./solutions6.js) and is tested (`node interview-guide/solutions6.js`), including a check that every brute force and every optimal answer agree.

On the AlgoLab site, every question also has **💡 hints** you can open one at a time, a "what you'll learn" summary and an approaches table, and the full solution stays hidden until you ask for it. Try each problem for 15-20 minutes before you look.

**After this part:** go to [Part 1](./GUIDE.md).

| You will practise | Questions |
|---|---|
| Two pointers | 51, 54, 57, 60, 68 |
| Hash map / set counting | 61, 62, 63 |
| Math and bit tricks | 53, 54, 56, 66 |
| Recursion and memoization | 52 |
| Running totals (prefix sums) | 67 |
| String building and parsing | 55, 59, 64, 65 |
| Voting / counting in one pass | 58 |
| Linked lists and trees | 69, 70 |

---

## 51. Reverse String (Easy), Pattern: Two Pointers

**Problem:** Reverse an array of characters **in place** (O(1) extra memory).
`['h','e','l','l','o'] → ['o','l','l','e','h']`

**Approach 1, brute force: build a reversed copy.**
```js
function reverseCopy(s) {
  const out = [];
  for (let i = s.length - 1; i >= 0; i--) out.push(s[i]);
  for (let i = 0; i < s.length; i++) s[i] = out[i];
}
```
- **Time: O(n).** Two passes over the array.
- **Space: O(n).** The copy `out` holds every character, which the problem forbids.

**Approach 2, optimal: swap from both ends.**
```js
function reverseString(s) {
  let l = 0, r = s.length - 1;
  while (l < r) {
    [s[l], s[r]] = [s[r], s[l]];
    l++; r--;
  }
}
```
- **Time: O(n).** About n/2 swaps.
- **Space: O(1).** Only the two indices.

**Why this works:** the first character belongs in the last slot and the last character belongs in the first, so one swap fixes two positions at once. Moving both pointers inward fixes the next pair. Stop when they meet: the middle character of an odd-length array is already in place.

**How to choose:** Two pointers, because the question says "in place". In everyday code, a copy is fine and easier to read. If the characters come as a string in JavaScript, you need an array anyway, because strings cannot be changed.

**Edge cases:** empty array, one character, even and odd lengths.

---

## 52. Fibonacci Number (Easy), Pattern: Recursion, Then Memoization, Then Iteration

**Problem:** `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n-1) + F(n-2)`. Return `F(n)`.
`fib(10) → 55`

**Approach 1, brute force: plain recursion.**
```js
function fibRecursive(n) {
  if (n < 2) return n;
  return fibRecursive(n - 1) + fibRecursive(n - 2);
}
```
- **Time: O(2ⁿ).** Every call makes two more calls, and the same values are recomputed again and again: `fib(5)` computes `fib(2)` three times.
- **Space: O(n).** The call stack is n calls deep.

**Approach 2, better: memoization (top-down DP).**
```js
function fibMemo(n, memo = new Map()) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
  memo.set(n, v);
  return v;
}
```
- **Time: O(n).** Each value from 0 to n is computed once.
- **Space: O(n).** The memo map plus the call stack.

**Approach 3, optimal: keep only the last two values.**
```js
function fib(n) {
  let a = 0, b = 1;            // F(0), F(1)
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}
```
- **Time: O(n).** One loop.
- **Space: O(1).** Two variables.

**Why this works:** each value depends only on the two before it, so you never need the whole table, just a sliding pair. This "recursion → memo → table → two variables" ladder is the core of dynamic programming. You will climb it again in Climbing Stairs (15) and House Robber (30).

**How to choose:** Show the recursion, name the repeated work, then finish with two variables. The memo version is the right choice when many different values are asked for, since the answers stay stored.

**Edge cases:** `n = 0` and `n = 1`. For large n the numbers overflow 2⁵³ in JavaScript; mention `BigInt` if asked.

---

## 53. Power of Two (Easy), Pattern: Bit Manipulation

**Problem:** Return `true` if `n` is a power of two (1, 2, 4, 8, ...).
`16 → true`, `6 → false`, `0 → false`

**Approach 1, brute force: keep dividing by 2.**
```js
function isPowerOfTwoLoop(n) {
  if (n < 1) return false;
  while (n % 2 === 0) n /= 2;
  return n === 1;
}
```
- **Time: O(log n).** n halves on every step.
- **Space: O(1).**

**Approach 2, optimal: one bit trick.**
```js
function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}
```
- **Time: O(1).**
- **Space: O(1).**

**Why this works:** a power of two has exactly one `1` bit: 8 is `1000`. Subtracting 1 flips that bit and turns every bit below it on: 7 is `0111`. So `n & (n - 1)` is 0 only when n had a single 1 bit. The same trick, `n & (n - 1)`, removes the lowest set bit of any number, which is how Counting Bits (29) works.

**How to choose:** The bit trick is the expected answer: O(1) and one line. The loop is a good fallback if you forget it, and at most about 30 steps anyway. In both, remember that 0 and negative numbers are not powers of two.

**Edge cases:** 0 and negative numbers are not powers of two; 1 is (2⁰).

---

## 54. Palindrome Number (Easy), Pattern: Math (Reverse Half the Digits)

**Problem:** Is the integer `x` the same forwards and backwards? Solve it without converting to a string.
`121 → true`, `-121 → false`, `10 → false`

**Approach 1, brute force: compare as a string.**
```js
const isPalindromeString = (x) => String(x) === String(x).split('').reverse().join('');
```
- **Time: O(d)** for d digits.
- **Space: O(d).** The string and its reversed copy.

**Approach 2, optimal: reverse only the second half of the digits.**
```js
function isPalindromeNumber(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let rev = 0;
  while (x > rev) {
    rev = rev * 10 + (x % 10);
    x = Math.floor(x / 10);
  }
  return x === rev || x === Math.floor(rev / 10);
}
```
- **Time: O(d).** Half the digits are moved.
- **Space: O(1).**

**Why this works:** `x % 10` reads the last digit and `Math.floor(x / 10)` drops it. Moving digits from the end of `x` onto `rev` builds the second half reversed. When `rev` catches up with `x` you have moved half the digits. For an odd number of digits the middle digit ends up in `rev`, so drop it with `rev / 10`. Reversing only half also avoids overflow.

**How to choose:** Turning the number into a string is short and often accepted. If the interviewer says "without a string", reverse half of the digits. Reversing only **half** also avoids overflow in languages with fixed-size integers.

**Edge cases:** negative numbers (the `-` sign breaks symmetry), numbers ending in 0 (only 0 itself qualifies), single digits.

---

## 55. FizzBuzz (Easy), Pattern: Simulation with Clean Conditions

**Problem:** For 1..n, output `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for multiples of both, otherwise the number as a string.
`n = 5 → ["1","2","Fizz","4","Buzz"]`

**Approach 1, straightforward: test the combined case first.**
```js
function fizzBuzzIf(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push('FizzBuzz');
    else if (i % 3 === 0) out.push('Fizz');
    else if (i % 5 === 0) out.push('Buzz');
    else out.push(String(i));
  }
  return out;
}
```
- **Time: O(n).**
- **Space: O(1)** extra, besides the output.

**Approach 2, cleaner: build the word from rules.**
```js
function fizzBuzz(n) {
  const rules = [[3, 'Fizz'], [5, 'Buzz']];
  const out = [];
  for (let i = 1; i <= n; i++) {
    let s = '';
    for (const [d, word] of rules) if (i % d === 0) s += word;
    out.push(s || String(i));
  }
  return out;
}
```
- **Time: O(n · r)** for r rules, which is O(n) here.
- **Space: O(1)** extra.

**Why it is asked:** it tests whether you get the order of conditions right (checking 3 before 15 is the classic bug) and whether your code is easy to extend. If the interviewer adds "7 → Bazz", Approach 2 needs one new rule, while Approach 1 needs new combined cases (21, 35, 105).

**How to choose:** Either is fine. Use the plain `if` version when speed of writing matters. Use the list of rules when asked "what if we add 7 for Bazz?", because then you add one line of data and no new condition.

**Edge cases:** n = 0 returns an empty list; 15, 30, 45 must print `FizzBuzz`.

---

## 56. Missing Number (Easy), Pattern: Math (Sum Formula) or XOR

**Problem:** `nums` holds `n` distinct numbers from the range `0..n`. One is missing. Find it.
`[3,0,1] → 2`

**Approach 1, brute force: check each candidate.**
```js
function missingBrute(nums) {
  for (let k = 0; k <= nums.length; k++) if (!nums.includes(k)) return k;
}
```
- **Time: O(n²).** `includes` scans the array for each of n + 1 candidates.
- **Space: O(1).**

**Approach 2, better: a hash set.**
```js
function missingSet(nums) {
  const seen = new Set(nums);
  for (let k = 0; k <= nums.length; k++) if (!seen.has(k)) return k;
}
```
- **Time: O(n).**
- **Space: O(n).** The set.

**Approach 3, optimal: expected sum minus actual sum.**
```js
function missingNumber(nums) {
  const n = nums.length;
  let sum = n * (n + 1) / 2;       // 0 + 1 + ... + n
  for (const x of nums) sum -= x;
  return sum;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the numbers 0..n add up to `n(n+1)/2` (Gauss's formula). Subtract everything that is present and only the missing number is left. An alternative with the same cost XORs every index and every value: pairs cancel out (`a ^ a = 0`), leaving the missing one, and it can never overflow.

**How to choose:** The sum formula is the simplest O(1)-space answer. Prefer XOR in languages where the sum could overflow. The set is the best choice if more than one number may be missing.

**Edge cases:** the missing number is 0 or n; a single element.

---

## 57. Remove Duplicates from Sorted Array (Easy), Pattern: Read/Write Pointers

**Problem:** `nums` is sorted. Remove duplicates **in place** so each value appears once, and return the new length `k`. The first `k` slots must hold the unique values.
`[0,0,1,1,1,2,2,3] → 4`, with `nums` starting `[0,1,2,3]`

**Approach 1, brute force: copy the unique values out and back.**
```js
function removeDuplicatesCopy(nums) {
  const unique = [...new Set(nums)];
  unique.forEach((v, i) => (nums[i] = v));
  return unique.length;
}
```
- **Time: O(n).**
- **Space: O(n).** The extra array breaks the in-place rule.

**Approach 2, optimal: a slow write pointer and a fast read pointer.**
```js
function removeDuplicates(nums) {
  if (!nums.length) return 0;
  let w = 1;                                  // next slot to write
  for (let r = 1; r < nums.length; r++) {
    if (nums[r] !== nums[w - 1]) nums[w++] = nums[r];
  }
  return w;
}
```
- **Time: O(n).** One pass.
- **Space: O(1).**

**Why this works:** because the array is sorted, duplicates sit next to each other, so a value is new exactly when it differs from the last value written. `r` reads every element; `w` only advances when it writes a new value. This read/write pattern also solves Move Zeroes (27) and Remove Element.

**How to choose:** Read and write pointers. This works only because equal values are **next to each other**. If the array is not sorted, use a set, or sort first.

**Edge cases:** empty array, all equal values, all distinct values.

---

## 58. Majority Element (Easy), Pattern: Boyer-Moore Voting

**Problem:** Return the element that appears **more than n/2 times**. It is guaranteed to exist.
`[2,2,1,1,1,2,2] → 2`

**Approach 1, brute force: count each value.**
```js
function majorityBrute(nums) {
  for (const x of nums) if (nums.filter((y) => y === x).length > nums.length / 2) return x;
}
```
- **Time: O(n²).**
- **Space: O(n)** for the filtered copy (O(1) with a counting loop).

**Approach 2, better: a frequency map.**
```js
function majorityMap(nums) {
  const count = new Map();
  for (const x of nums) {
    count.set(x, (count.get(x) || 0) + 1);
    if (count.get(x) > nums.length / 2) return x;
  }
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 3, optimal: Boyer-Moore voting.**
```js
function majorityElement(nums) {
  let candidate = null, votes = 0;
  for (const x of nums) {
    if (votes === 0) candidate = x;
    votes += x === candidate ? 1 : -1;
  }
  return candidate;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** pair each majority element with a different element and cancel both. Because the majority has more than half the votes, it cannot be fully cancelled, so it is the candidate left standing. (Sorting and taking the middle element also works, in O(n log n).)

**How to choose:** A frequency map is clear and general. Give Boyer-Moore for O(1) space, but only when a majority is **guaranteed**. If it is not, you need a second pass to check the candidate.

**Edge cases:** a single element; if the majority is *not* guaranteed, make a second pass to count the candidate.

---

## 59. Plus One (Easy), Pattern: Carry Propagation

**Problem:** A non-negative integer is stored as an array of digits, most significant first. Add one.
`[1,2,9] → [1,3,0]`, `[9,9] → [1,0,0]`

**Approach 1, brute force: convert to a number and back.**
```js
const plusOneConvert = (digits) => String(BigInt(digits.join('')) + 1n).split('').map(Number);
```
- **Time: O(d).**
- **Space: O(d).** It needs `BigInt`, because a plain number loses precision after 16 digits, which is the trap the question sets.

**Approach 2, optimal: add from the right and carry.**
```js
function plusOne(digits) {
  const out = digits.slice();
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i] < 9) { out[i]++; return out; }
    out[i] = 0;                       // 9 + 1 = 10: write 0, carry 1
  }
  return [1, ...out];                 // every digit was 9
}
```
- **Time: O(d)** in the worst case (all 9s), and usually O(1).
- **Space: O(1)** extra if done in place (this version copies the input to stay side-effect free), plus O(d) when the result grows.

**Why this works:** this is grade-school addition. The first digit that is not 9 absorbs the carry and you can stop. Only an all-9s number grows by a digit. The same carry loop is the heart of Add Two Numbers and Add Binary.

**How to choose:** Add from the right. Converting to a number fails without warning for long inputs, so avoid it unless you use BigInt. The early `return` when a digit is below 9 is what keeps the loop short.

**Edge cases:** `[0]`, `[9]`, `[9,9,9]`.

---

## 60. Merge Sorted Array (Easy), Pattern: Two Pointers from the Back

**Problem:** `nums1` has length `m + n`: its first `m` items are sorted and the last `n` are zeros. `nums2` has `n` sorted items. Merge `nums2` into `nums1` in place.
`nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3 → [1,2,2,3,5,6]`

**Approach 1, brute force: copy in and sort.**
```js
function mergeSort(nums1, m, nums2, n) {
  for (let i = 0; i < n; i++) nums1[m + i] = nums2[i];
  nums1.sort((a, b) => a - b);
}
```
- **Time: O((m + n) log(m + n)).** It ignores that both inputs are already sorted.
- **Space: O(log(m + n))** for the sort.

**Approach 2, optimal: fill from the end.**
```js
function merge(nums1, m, nums2, n) {
  let i = m - 1, j = n - 1, w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[w--] = nums1[i--];
    else nums1[w--] = nums2[j--];
  }
}
```
- **Time: O(m + n).**
- **Space: O(1).**

**Why this works:** the free space is at the **end** of `nums1`, so write the **largest** values first. Writing from the front would overwrite values of `nums1` you have not read yet. When `nums2` is used up, the rest of `nums1` is already in place.

**How to choose:** Fill from the back, because the free space is there. Copy-and-sort is shorter and passes, but it ignores that both parts are already sorted. If you were allowed a new array, merging from the front would be simplest.

**Edge cases:** `m = 0` (copy all of `nums2`), `n = 0` (nothing to do), equal values.

---

## 61. Intersection of Two Arrays II (Easy), Pattern: Frequency Map

**Problem:** Return the intersection of two arrays, where each element appears as many times as it shows up in **both**.
`[1,2,2,1], [2,2] → [2,2]`

**Approach 1, brute force: match and remove.**
```js
function intersectBrute(a, b) {
  const rest = b.slice(), out = [];
  for (const x of a) {
    const k = rest.indexOf(x);
    if (k !== -1) { out.push(x); rest.splice(k, 1); }
  }
  return out;
}
```
- **Time: O(n · m).** `indexOf` and `splice` scan `b` for every element of `a`.
- **Space: O(m).** The copy of `b`.

**Approach 2, optimal: count one array, consume with the other.**
```js
function intersect(a, b) {
  const count = new Map(), out = [];
  for (const x of a) count.set(x, (count.get(x) || 0) + 1);
  for (const x of b) {
    if (count.get(x) > 0) { out.push(x); count.set(x, count.get(x) - 1); }
  }
  return out;
}
```
- **Time: O(n + m).**
- **Space: O(min(n, m))** if you count the smaller array.

**Why this works:** the count map remembers how many copies of each value are still available to match. Each match uses one up, so duplicates are matched exactly as often as they appear in both. **Follow-up:** if both arrays are sorted, two pointers do it in O(1) extra space.

**How to choose:** Use the map when the arrays are not sorted, and count the **smaller** one. If both are already sorted, use two pointers and no memory. If one is too large for memory, keep the counts of the small one and read the large one in pieces.

**Edge cases:** no overlap, one empty array, repeated values.

---

## 62. First Unique Character in a String (Easy), Pattern: Two-Pass Counting

**Problem:** Return the index of the first character that appears exactly once, or `-1`.
`"leetcode" → 0`, `"loveleetcode" → 2`, `"aabb" → -1`

**Approach 1, brute force: for each character, scan for a duplicate.**
```js
function firstUniqBrute(s) {
  for (let i = 0; i < s.length; i++) if (s.indexOf(s[i]) === s.lastIndexOf(s[i])) return i;
  return -1;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, optimal: count, then find.**
```js
function firstUniqChar(s) {
  const count = new Map();
  for (const ch of s) count.set(ch, (count.get(ch) || 0) + 1);
  for (let i = 0; i < s.length; i++) if (count.get(s[i]) === 1) return i;
  return -1;
}
```
- **Time: O(n).** Two passes.
- **Space: O(k)** for k distinct characters, which is O(1) for a fixed alphabet such as a-z.

**Why this works:** "appears once" needs information about the *whole* string, so it cannot be decided in a single left-to-right look. One pass collects the counts; the second pass returns the first position whose count is 1. "Count first, decide second" solves a whole family of questions.

**How to choose:** Count, then look again. The brute force is fine for very short strings. For a **stream** of characters, where you cannot read twice, keep a queue of candidates as well as the counts.

**Edge cases:** empty string, all characters repeated, the unique character is last.

---

## 63. Ransom Note (Easy), Pattern: Frequency Count

**Problem:** Can the letters of `magazine` build `ransomNote`? Each letter in the magazine can be used once.
`("aa", "aab") → true`, `("aa", "ab") → false`

**Approach 1, brute force: find and remove each letter.**
```js
function canConstructBrute(note, magazine) {
  const letters = magazine.split('');
  for (const ch of note) {
    const k = letters.indexOf(ch);
    if (k === -1) return false;
    letters.splice(k, 1);
  }
  return true;
}
```
- **Time: O(n · m).**
- **Space: O(m).**

**Approach 2, optimal: count the magazine letters.**
```js
function canConstruct(note, magazine) {
  if (note.length > magazine.length) return false;
  const count = new Array(26).fill(0);
  for (const ch of magazine) count[ch.charCodeAt(0) - 97]++;
  for (const ch of note) if (--count[ch.charCodeAt(0) - 97] < 0) return false;
  return true;
}
```
- **Time: O(n + m).**
- **Space: O(1).** A fixed array of 26 counters.

**Why this works:** order does not matter, only how many of each letter are available. A 26-slot array is a hash map for lowercase letters: index `ch - 'a'`. Spending a letter decrements its count, and a negative count means the magazine ran out.

**How to choose:** Counting. The remove-one-by-one version is easy to follow, but each search reads the magazine again. For lowercase letters an array of 26 is the smallest and fastest counter.

**Edge cases:** empty note (always true), note longer than the magazine, letters missing entirely.

---

## 64. Longest Common Prefix (Easy), Pattern: Vertical Scanning

**Problem:** Return the longest prefix shared by every string, or `""`.
`["flower","flow","flight"] → "fl"`

**Approach 1, brute force: try every prefix of the first word.**
```js
function lcpBrute(strs) {
  let best = '';
  for (let len = 1; len <= (strs[0] || '').length; len++) {
    const p = strs[0].slice(0, len);
    if (strs.every((s) => s.startsWith(p))) best = p; else break;
  }
  return best;
}
```
- **Time: O(S · L)**: for each of up to L lengths it rechecks every string, where S is the total number of characters.
- **Space: O(L)** for the prefix strings.

**Approach 2, optimal: compare column by column.**
```js
function longestCommonPrefix(strs) {
  if (!strs.length) return '';
  for (let i = 0; i < strs[0].length; i++) {
    const ch = strs[0][i];
    for (const s of strs) if (i >= s.length || s[i] !== ch) return strs[0].slice(0, i);
  }
  return strs[0];
}
```
- **Time: O(S)** in the worst case: each character is compared at most once.
- **Space: O(1)** extra, besides the answer.

**Why this works:** the prefix can only be as long as the first column where any string disagrees or ends. Checking column by column stops at that exact point. (Sorting the strings and comparing only the first and last also works, in O(S log n).)

**How to choose:** Vertical scanning stops at the first difference, so it is a good default. Shortening the prefix is just as valid and easy to write. Sorting the strings and comparing only the first and last is a neat trick, but the sort costs more than the scan.

**Edge cases:** empty list, one string, an empty string in the list, no common prefix.

---

## 65. Roman to Integer (Easy), Pattern: Look Ahead One Character

**Problem:** Convert a Roman numeral to an integer. `I=1, V=5, X=10, L=50, C=100, D=500, M=1000`. A smaller symbol *before* a larger one is subtracted (`IV = 4`, `CM = 900`).
`"MCMXCIV" → 1994`

**Approach 1, straightforward: replace the six subtractive pairs first.**
```js
function romanReplace(s) {
  const pairs = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 };
  const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (const [p, v] of Object.entries(pairs)) while (s.includes(p)) { total += v; s = s.replace(p, ''); }
  for (const ch of s) total += V[ch];
  return total;
}
```
- **Time: O(n²)** in the worst case, because each `replace` builds a new string.
- **Space: O(n).**

**Approach 2, optimal: one pass, subtract when the next symbol is bigger.**
```js
function romanToInt(s) {
  const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = V[s[i]];
    total += i + 1 < s.length && v < V[s[i + 1]] ? -v : v;
  }
  return total;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** in a valid numeral, values normally decrease from left to right. A symbol is subtracted exactly when the symbol after it is larger, so one look-ahead decides every sign. Looking one element ahead (or remembering one behind) is a common way to avoid special-casing pairs.

**How to choose:** Looking at the next character is short and handles all six special pairs with one rule. The replace version is fine if you prefer to see the pairs written out. Both are O(n).

**Edge cases:** a single symbol, repeated symbols (`"III"`), several subtractive pairs in a row.

---

## 66. Count Primes (Medium), Pattern: Sieve of Eratosthenes

**Problem:** Count the prime numbers strictly less than `n`.
`n = 10 → 4` (2, 3, 5, 7)

**Approach 1, brute force: trial division for every number.**
```js
function countPrimesBrute(n) {
  let count = 0;
  for (let x = 2; x < n; x++) {
    let prime = true;
    for (let d = 2; d * d <= x; d++) if (x % d === 0) { prime = false; break; }
    if (prime) count++;
  }
  return count;
}
```
- **Time: O(n√n).** Already improved by stopping at √x: a factor larger than √x pairs with one smaller than √x.
- **Space: O(1).**

**Approach 2, optimal: the sieve.**
```js
function countPrimes(n) {
  if (n < 3) return 0;
  const composite = new Uint8Array(n);
  let count = 0;
  for (let p = 2; p < n; p++) {
    if (composite[p]) continue;
    count++;
    for (let m = p * p; m < n; m += p) composite[m] = 1;
  }
  return count;
}
```
- **Time: O(n log log n)**, which is almost linear.
- **Space: O(n).** One flag per number.

**Why this works:** instead of testing each number for divisors, every prime crosses out its own multiples. Any number still not crossed out when you reach it has no smaller prime factor, so it is prime. Start crossing at `p · p`, because smaller multiples were already crossed out by smaller primes. This is a classic time-for-space trade.

**How to choose:** Use the sieve when you need **all** primes up to `n`. To test **one** number, trial division up to its square root is better, because it uses no memory.

**Edge cases:** `n = 0, 1, 2` all return 0 (primes *less than* n).

---

## 67. Find Pivot Index (Easy), Pattern: Prefix Sum

**Problem:** Return the leftmost index where the sum of the numbers to its left equals the sum of the numbers to its right, or `-1`.
`[1,7,3,6,5,6] → 3` (1 + 7 + 3 = 11 = 5 + 6)

**Approach 1, brute force: sum both sides for every index.**
```js
function pivotBrute(nums) {
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  for (let i = 0; i < nums.length; i++) if (sum(nums.slice(0, i)) === sum(nums.slice(i + 1))) return i;
  return -1;
}
```
- **Time: O(n²).**
- **Space: O(n)** for the slices.

**Approach 2, optimal: total sum and a running left sum.**
```js
function pivotIndex(nums) {
  const total = nums.reduce((s, x) => s + x, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}
```
- **Time: O(n).** Two passes.
- **Space: O(1).**

**Why this works:** once you know the total, the right side is `total − left − nums[i]`, so one running sum gives you both sides. This is a prefix sum without storing the array. The same idea solves Product of Array Except Self (17) and Subarray Sum Equals K (84).

**How to choose:** Total minus left. The brute force adds up the same numbers for every position, which is the waste to point out. If you will be asked for many ranges, store the prefix sums (see topic 8).

**Edge cases:** the pivot is index 0 or the last index (an empty side sums to 0), negative numbers, no pivot.

---

## 68. Squares of a Sorted Array (Easy), Pattern: Two Pointers from Both Ends

**Problem:** `nums` is sorted and may contain negatives. Return the squares, sorted.
`[-4,-1,0,3,10] → [0,1,9,16,100]`

**Approach 1, brute force: square, then sort.**
```js
const sortedSquaresSort = (nums) => nums.map((x) => x * x).sort((a, b) => a - b);
```
- **Time: O(n log n).**
- **Space: O(n)** for the output.

**Approach 2, optimal: the largest square is at one of the two ends.**
```js
function sortedSquares(nums) {
  const out = new Array(nums.length);
  let l = 0, r = nums.length - 1;
  for (let w = nums.length - 1; w >= 0; w--) {
    if (Math.abs(nums[l]) > Math.abs(nums[r])) out[w] = nums[l] * nums[l++];
    else out[w] = nums[r] * nums[r--];
  }
  return out;
}
```
- **Time: O(n).**
- **Space: O(n)** for the output, O(1) extra.

**Why this works:** squaring makes big negative numbers big, so the largest square is either the leftmost or the rightmost element. Compare the two ends, write the larger square at the **back** of the output, and move that pointer inward. Filling from the back is the same trick as Merge Sorted Array (60).

**How to choose:** Square and sort is one line and a fine first answer. Two pointers use the given order to reach O(n). The clue is that the largest square must be at one of the two ends.

**Edge cases:** all negative, all positive, zeros, a single element.

---

## 69. Middle of the Linked List (Easy), Pattern: Fast and Slow Pointers

**Problem:** Return the middle node of a singly linked list. With two middle nodes, return the second.
`1→2→3→4→5 → node 3`, `1→2→3→4→5→6 → node 4`

**Approach 1, brute force: count, then walk half way.**
```js
function middleCount(head) {
  let n = 0;
  for (let p = head; p; p = p.next) n++;
  let p = head;
  for (let i = 0; i < Math.floor(n / 2); i++) p = p.next;
  return p;
}
```
- **Time: O(n).** Two passes.
- **Space: O(1).**

**Approach 2, optimal: one pass with two speeds.**
```js
function middleNode(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}
```
- **Time: O(n).** One pass (n/2 iterations).
- **Space: O(1).**

**Why this works:** fast moves twice as far as slow, so when fast reaches the end, slow has covered exactly half the list. Both approaches have the same big-O, but interviewers expect the one-pass version, and it is the first step of Palindrome Linked List and Reorder List. Watch it on the AlgoLab Fast & Slow Pointers lesson.

**How to choose:** Fast and slow pointers, because they need one pass. Counting first is equally O(n), and is completely acceptable. Decide which middle you want for an even length **before** you write the loop condition.

**Edge cases:** one node, two nodes (return the second).

---

## 70. Invert Binary Tree (Easy), Pattern: Recursive DFS

**Problem:** Mirror a binary tree: swap the left and right child of every node.
`4 / (2 / (1, 3), 7 / (6, 9))` becomes `4 / (7 / (9, 6), 2 / (3, 1))`

**Approach 1, recursive DFS.**
```js
function invertTree(root) {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}
```
- **Time: O(n).** Every node is visited once.
- **Space: O(h)** for the recursion, where h is the height: O(log n) for a balanced tree, O(n) for a skewed one.

**Approach 2, iterative BFS with a queue.**
```js
function invertTreeBFS(root) {
  const queue = root ? [root] : [];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    [node.left, node.right] = [node.right, node.left];
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return root;
}
```
- **Time: O(n).**
- **Space: O(w)** for the queue, where w is the widest level (up to n/2).

**Why this works:** a tree is mirrored when every node's children are swapped, and the order in which you visit the nodes does not matter. Recursion expresses "solve it for both subtrees, then fix this node" in two lines, which is the shape of most tree questions (Maximum Depth (16), Same Tree, Diameter (86)). There is no slower "brute force" here; what interviewers look at is whether you handle the empty tree and know both traversals.

**How to choose:** The recursion is the expected answer. Use the queue version for very deep trees. In both, the only trap is saving one child before you overwrite it.

**Edge cases:** empty tree, a single node, a skewed tree (deep recursion).

---

## Summary table (Part 6)

| # | Question | Brute force | Optimal | Time | Space |
|---|---|---|---|---|---|
| 51 | Reverse String | Reversed copy | Two pointers | O(n) | O(1) |
| 52 | Fibonacci Number | Plain recursion O(2ⁿ) | Two variables | O(n) | O(1) |
| 53 | Power of Two | Divide by 2 | `n & (n - 1)` | O(1) | O(1) |
| 54 | Palindrome Number | String reverse | Reverse half the digits | O(d) | O(1) |
| 55 | FizzBuzz | if/else chain | Rule table | O(n) | O(1) |
| 56 | Missing Number | Search each candidate O(n²) | Sum formula / XOR | O(n) | O(1) |
| 57 | Remove Duplicates (sorted) | Copy via Set | Read/write pointers | O(n) | O(1) |
| 58 | Majority Element | Count each O(n²) | Boyer-Moore voting | O(n) | O(1) |
| 59 | Plus One | Convert to BigInt | Carry from the right | O(d) | O(1) |
| 60 | Merge Sorted Array | Copy + sort | Fill from the back | O(m + n) | O(1) |
| 61 | Intersection of Two Arrays II | indexOf + splice O(n·m) | Count map | O(n + m) | O(min(n, m)) |
| 62 | First Unique Character | indexOf vs lastIndexOf O(n²) | Count, then scan | O(n) | O(1) for a-z |
| 63 | Ransom Note | Find and remove O(n·m) | 26 counters | O(n + m) | O(1) |
| 64 | Longest Common Prefix | Try every prefix | Column scan | O(S) | O(1) |
| 65 | Roman to Integer | Replace pairs | Look ahead one symbol | O(n) | O(1) |
| 66 | Count Primes | Trial division O(n√n) | Sieve | O(n log log n) | O(n) |
| 67 | Find Pivot Index | Sum both sides O(n²) | Total + running left sum | O(n) | O(1) |
| 68 | Squares of a Sorted Array | Square + sort | Two pointers from the ends | O(n) | O(n) output |
| 69 | Middle of the Linked List | Count, then walk | Fast and slow | O(n) | O(1) |
| 70 | Invert Binary Tree | (none) | DFS or BFS | O(n) | O(h) |

## What to do next

You now know the basic moves: two pointers, counting with a map, running sums, carrying, and simple recursion. Every harder question combines them. Continue with [Part 1](./GUIDE.md), which turns these moves into the core interview patterns.
