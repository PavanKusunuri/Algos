# Coding Interview Guide, Part 18: 13 Bit and Maths Questions

These questions are short, and they are easy once you know the idea. JavaScript has two traps here. Bit operators work on 32-bit **signed** numbers, so use `>>> 0` to read a result as unsigned. And normal numbers are exact only up to 2⁵³, so watch out for overflow even where the language does not complain. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions18.js`](./solutions18.js) and is tested (`node interview-guide/solutions18.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topic 19 of [Prepare first](./PREPARE.md). **Before this part:** [Part 17](./GUIDE-17.md). **After it:** the hard questions in [Part 5](./GUIDE-5.md).

---

## 241. Number of 1 Bits (Easy), Pattern: Remove the Lowest 1

**Problem:** Return how many 1s the binary form of the positive number `n` has.
`11 → 3`, because 11 is 1011 in binary

**Approach 1, simple: look at every bit.**
```js
function hammingWeightShift(n) {
  let count = 0;
  for (; n !== 0; n >>>= 1) count += n & 1;
  return count;
}
```
- **Time: O(32).**
- **Space: O(1).**

**Approach 2, optimal: remove the lowest 1 until nothing is left.**
```js
function hammingWeight(n) {
  let count = 0;
  for (; n !== 0; n &= n - 1) count++;
  return count;
}
```
- **Time: O(number of 1s).**
- **Space: O(1).**

**Why this works:** `n` looks like `...1000` at its end, and `n − 1` like `...0111`. AND keeps everything in front and clears the rest, so each step removes one 1 and touches nothing else.

**How to choose:** Give the second version, and explain it with one small example such as 12 & 11 = 8. Use `>>>` and not `>>` in the first version: with `>>` a number whose top bit is set would stay negative for ever. Counting Bits asks the same for all numbers up to n.

**Edge cases:** a power of two (one 1), 2³¹ − 1 (thirty-one 1s), a number with the top bit set.

---

## 242. Reverse Bits (Easy), Pattern: Move Bits from One Number to Another

**Problem:** Reverse the 32 bits of the unsigned number `n`, and return the result as an unsigned number.
`43261596` (00000010100101000001111010011100) `→ 964176192`

**Approach 1, text: convert to text, pad, reverse.**
```js
function reverseBitsText(n) {
  return parseInt([...n.toString(2).padStart(32, '0')].reverse().join(''), 2);
}
```
- **Time: O(32).**
- **Space: O(32).**

**Approach 2, optimal: shift 32 bits across.**
```js
function reverseBits(n) {
  let out = 0;
  for (let i = 0; i < 32; i++) {
    out = (out << 1) | (n & 1);      // make room, then add the last bit of n
    n >>>= 1;
  }
  return out >>> 0;                  // read the 32 bits as an unsigned number
}
```
- **Time: O(32).**
- **Space: O(1).**

**Why this works:** the first bit taken from the right end of `n` is pushed the furthest to the left, and the last one stays at the right end. That is a reversal.

**How to choose:** Give the loop. If the function is called very often, reverse the 256 possible bytes once, store them in a table and put four of them together: that is the usual follow-up. The `>>> 0` is the line that people forget in JavaScript.

**Edge cases:** 0, 1 (becomes 2³¹), a number with all bits set.

---

## 243. Happy Number (Easy), Pattern: Cycle Detection on Numbers

**Problem:** Replace `n` by the sum of the squares of its digits, again and again. If you reach 1, the number is happy. If you never do, it is not. Is `n` happy?
`19 → true`: 82, 68, 100, 1

**Approach 1, clear: remember every number you have seen.**
```js
function isHappySet(n) {
  const next = (x) => [...String(x)].reduce((sum, d) => sum + d * d, 0);
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) { seen.add(n); n = next(n); }
  return n === 1;
}
```
- **Time: O(log n).**
- **Space: O(log n).**

**Approach 2, optimal: slow and fast, as in a linked list.**
```js
function isHappy(n) {
  const next = (x) => {
    let sum = 0;
    for (; x > 0; x = Math.floor(x / 10)) sum += (x % 10) ** 2;
    return sum;
  };
  let slow = n, fast = next(n);
  while (fast !== 1 && slow !== fast) {
    slow = next(slow);
    fast = next(next(fast));
  }
  return fast === 1;                       // they meet inside a loop, or fast has reached 1
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** each number has exactly one follower, so the sequence is a linked list. After the first step the numbers are small, so the list must run into a loop: either the loop at 1, or another one. The first step costs O(log n), the number of digits, and the rest is a constant amount of work.

**How to choose:** The set is clear and enough for most interviews. Give the two pointers when O(1) space is asked for, and say "this is Linked List Cycle". Seeing that connection is what the question tests.

**Edge cases:** 1 (happy at once), 7 (happy), 2 and 4 (in the loop).

---

## 244. Sqrt(x) (Easy), Pattern: Binary Search on the Answer

**Problem:** Return the square root of `x`, rounded down. Do not use `Math.sqrt` or `**`.
`8 → 2`, because √8 is about 2.83

**Approach 1, simple: count up.**
```js
function mySqrtCount(x) {
  let m = 0;
  while ((m + 1) * (m + 1) <= x) m++;
  return m;
}
```
- **Time: O(√x).**
- **Space: O(1).**

**Approach 2, optimal: binary search for the last number that fits.**
```js
function mySqrt(x) {
  let lo = 0, hi = x, best = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid * mid <= x) { best = mid; lo = mid + 1; }     // fits: try a larger one
    else hi = mid - 1;
  }
  return best;
}
```
- **Time: O(log x).**
- **Space: O(1).**

**Why this works:** squares grow with the number, so all numbers up to the root fit and all numbers after it do not. Binary search finds the border, and the last number that fits is the root rounded down.

**How to choose:** Give the binary search. This is the simplest case of "binary search on the answer", so it is good practice for Koko Eating Bananas. In a language with 32-bit numbers, `mid * mid` would overflow: say so, and compare `mid` with `x / mid` there. Newton's method is even faster, but nobody expects it.

**Edge cases:** 0, 1, exact squares, one less than a square.

---

## 245. Add Binary (Easy), Pattern: Digit by Digit with a Carry

**Problem:** `a` and `b` are binary numbers given as strings. Return their sum as a binary string.
`"11" + "1" → "100"`

**Approach 1, built in: convert with BigInt.**
```js
function addBinaryBigInt(a, b) {
  return (BigInt('0b' + a) + BigInt('0b' + b)).toString(2);
}
```
- **Time: O(n) for short inputs.**
- **Space: O(n).**

**Approach 2, expected: two positions from the right, and a carry.**
```js
function addBinary(a, b) {
  const out = [];
  let carry = 0;
  for (let i = a.length - 1, j = b.length - 1; i >= 0 || j >= 0 || carry; i--, j--) {
    const sum = Number(a[i] ?? 0) + Number(b[j] ?? 0) + carry;      // a missing digit counts as 0
    out.push(sum % 2);
    carry = sum >> 1;
  }
  return out.reverse().join('');
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** each place adds two digits and the carry from the place to its right, as in decimal, only that the carry starts at 2. Collecting the digits in a list and reversing it at the end avoids adding to the front of a string each time.

**How to choose:** Give the loop. `parseInt` is wrong for long inputs, because numbers above 2⁵³ lose digits, and that is exactly what the tests check. The same code with 10 in place of 2 is Add Strings, and with nodes it is Add Two Numbers.

**Edge cases:** different lengths, a carry at the end, `"0"`, more than 53 digits.

---

## 246. Reverse Integer (Medium), Pattern: Digits with an Overflow Check

**Problem:** Reverse the digits of the signed 32-bit number `x`. Return 0 if the result does not fit into 32 bits (−2³¹ to 2³¹ − 1).
`123 → 321`, `-123 → -321`, `120 → 21`

**Approach 1, text: reverse the text, then check.**
```js
function reverseText(x) {
  const out = Math.sign(x) * Number([...String(Math.abs(x))].reverse().join(''));
  return out < -(2 ** 31) || out > 2 ** 31 - 1 ? 0 : out + 0;       // + 0 turns -0 into 0
}
```
- **Time: O(log x).**
- **Space: O(log x).**

**Approach 2, expected: digit by digit, check before multiplying.**
```js
function reverse(x) {
  const MAX = 2 ** 31 - 1, MIN = -(2 ** 31);
  let out = 0;
  while (x !== 0) {
    const digit = x % 10;                                            // has the sign of x
    x = Math.trunc(x / 10);
    if (out > (MAX - digit) / 10 || out < (MIN - digit) / 10) return 0;   // out * 10 + digit would not fit
    out = out * 10 + digit;
  }
  return out;
}
```
- **Time: O(log x).**
- **Space: O(1).**

**Why this works:** taking digits off one end and adding them at the other reverses them, and zeros at the end of `x` disappear because they become leading zeros. The check is the condition `out · 10 + digit ≤ MAX`, solved for `out`, so it never uses a number that is too large.

**How to choose:** Give the second version. In JavaScript you could check at the end, because its numbers are larger than 32 bits, but the question is about doing it **before** the overflow. Say that you know the difference.

**Edge cases:** 0, negative numbers, zeros at the end, results just inside and just outside the limit.

---

## 247. Sum of Two Integers (Medium), Pattern: XOR and Carry

**Problem:** Add the integers `a` and `b` without using `+` or `-`.
`2, 3 → 5`

**Approach 1, bit by bit: A full adder for each of the 32 places.**
```js
function getSumBits(a, b) {
  let out = 0, carry = 0;
  for (let mask = 1; mask !== 0; mask <<= 1) {             // after 32 shifts the mask is 0
    const x = a & mask, y = b & mask;
    out |= x ^ y ^ carry;
    carry = ((x & y) | (x & carry) | (y & carry)) << 1;    // at least two of the three
  }
  return out;
}
```
- **Time: O(32).**
- **Space: O(1).**

**Approach 2, optimal: all places at once, until no carry is left.**
```js
function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;                       // the sum without the carries
    b = carry;                    // what still has to be added
  }
  return a;
}
```
- **Time: O(32).**
- **Space: O(1).**

**Why this works:** in every place, two bits give a digit (XOR) and a carry (AND) that belongs one place to the left. So `a + b` equals `(a ^ b) + ((a & b) << 1)`. After each round the carry has one more 0 at its end, so after at most 32 rounds it is gone.

**How to choose:** Give the short version, and say why it ends. Negative numbers need no special treatment, because bit operators use two's complement, where adding works the same for both signs. In Python you would need a mask, since its numbers have no fixed length.

**Edge cases:** one of them 0, both negative, opposite numbers (0), a long chain of carries such as 127 + 1.

---

## 248. Single Number II (Medium), Pattern: Count Each Bit Modulo 3

**Problem:** Every number in `nums` appears three times, except one that appears once. Return it. Use O(n) time and O(1) space.
`[2,2,3,2] → 3`

**Approach 1, clear: count the 1s in every position.**
```js
function singleNumberIICount(nums) {
  let out = 0;
  for (let bit = 0; bit < 32; bit++) {
    let ones = 0;
    for (const x of nums) ones += (x >>> bit) & 1;
    if (ones % 3) out |= 1 << bit;
  }
  return out;
}
```
- **Time: O(32 · n).**
- **Space: O(1).**

**Approach 2, optimal: two variables that count to three.**
```js
function singleNumberII(nums) {
  let ones = 0, twos = 0;                 // the bits seen once, and the bits seen twice (modulo 3)
  for (const x of nums) {
    ones = (ones ^ x) & ~twos;
    twos = (twos ^ x) & ~ones;
  }
  return ones;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the numbers that appear three times add 0 or 3 ones in each position, so what is left modulo 3 is the bit of the single number. In the second version, each position goes through the states 0 → once → twice → 0, stored in one bit of `ones` and one bit of `twos`.

**How to choose:** Give the counting version, and make sure that you can explain it: it works for any number of repetitions by changing the 3. The two variables are elegant but hard to derive under pressure. Show them only if you can go through the three states by hand.

**Edge cases:** one number, negative numbers (bit 31 makes the result negative on its own), 0 as the single number.

---

## 249. Bitwise AND of Numbers Range (Medium), Pattern: Common Beginning in Binary

**Problem:** Return the bitwise AND of all numbers from `left` to `right`, including both.
`5, 7 → 4`: 101 & 110 & 111 = 100

**Approach 1, shifting: cut off bits until both are equal.**
```js
function rangeBitwiseAndShift(left, right) {
  let shift = 0;
  while (left !== right) { left >>>= 1; right >>>= 1; shift++; }
  return (left << shift) >>> 0;
}
```
- **Time: O(32).**
- **Space: O(1).**

**Approach 2, optimal: remove the lowest 1 of right until it is at most left.**
```js
function rangeBitwiseAnd(left, right) {
  while (right > left) right &= right - 1;        // this bit is 0 somewhere in the range
  return right;
}
```
- **Time: O(32).**
- **Space: O(1).**

**Why this works:** at the first place where `left` and `right` differ, `left` has 0 and `right` has 1. So the range contains the number with the common beginning followed by 1000..., and the one before it, which ends in 0111.... Their AND clears that place and everything after it. The common beginning is the same in all numbers of the range.

**How to choose:** Both are fine, so choose the one whose reason you can give. Going through the whole range is correct too, but it can take two billion steps: say so, and look for the pattern on a small example, as in the hint.

**Edge cases:** `left` equal to `right`, `left = 0` (0), a range that crosses a power of two (0).

---

## 250. Factorial Trailing Zeroes (Medium), Pattern: Count the Fives

**Problem:** How many zeros does `n!` (1 · 2 · 3 · ... · n) have at its end?
`5 → 1`, because 5! = 120

**Approach 1, direct: work out n! with BigInt, count the zeros.**
```js
function trailingZeroesBigInt(n) {
  let f = 1n;
  for (let i = 2n; i <= BigInt(n); i++) f *= i;
  return String(f).match(/0*$/)[0].length;
}
```
- **Time: O(n²) or worse.**
- **Space: O(n log n).**

**Approach 2, optimal: count the factors 5.**
```js
function trailingZeroes(n) {
  let zeros = 0;
  while (n >= 5) {
    n = Math.floor(n / 5);        // first the multiples of 5, then of 25, then of 125 ...
    zeros += n;
  }
  return zeros;
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** each zero needs one 2 and one 5, and there are always more 2s, because every second number is even. So the number of 5s decides. `floor(n / 5)` numbers have at least one, `floor(n / 25)` have a second one, and so on.

**How to choose:** Give the loop, and mention the direct way only to say why it fails: 20! is already too large for a normal number. The usual mistake is to stop after `n / 5` and forget that 25 brings two fives.

**Edge cases:** `n < 5` (0), 25 (6 and not 5), 0 (0! is 1).

---

## 251. Pow(x, n) (Medium), Pattern: Fast Power by Squaring

**Problem:** Return `x` to the power `n` without using `**` or `Math.pow`. `n` is an integer and may be negative.
`2, 10 → 1024` and `2, -2 → 0.25`

**Approach 1, recursive: solve the half, then square it.**
```js
function myPowRecursive(x, n) {
  if (n < 0) return 1 / myPowRecursive(x, -n);
  if (n === 0) return 1;
  const half = myPowRecursive(x, Math.floor(n / 2));
  return n % 2 ? half * half * x : half * half;
}
```
- **Time: O(log n).**
- **Space: O(log n).**

**Approach 2, optimal: square x, use it where the exponent has a 1 bit.**
```js
function myPow(x, n) {
  if (n < 0) { x = 1 / x; n = -n; }
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;       // this bit of n is 1
    x *= x;                             // x, x², x⁴, x⁸ ...
    n = Math.floor(n / 2);
  }
  return result;
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** every exponent is a sum of powers of two: 10 = 8 + 2, so x¹⁰ = x⁸ · x². Squaring produces exactly these powers one after another, and the bits of `n` say which of them to multiply.

**How to choose:** Give either one. The recursion is easier to explain, and the loop needs no stack. Store `half` in a variable: calling the function twice brings you back to O(n). Do not use `n >> 1` or `-n` on 32-bit numbers in other languages without a thought about −2³¹, whose positive partner does not fit.

**Edge cases:** `n = 0` (1), negative `n`, a negative `x` with an odd or even exponent, very large `n`.

---

## 252. Multiply Strings (Medium), Pattern: One Array Cell per Digit

**Problem:** Multiply two numbers that are given as strings, and return the product as a string. Do not convert the whole strings to numbers.
`"123" · "456" → "56088"`

**Approach 1, row by row: multiply by one digit, add up the rows.**
```js
function multiplyRows(num1, num2) {
  let total = [0];                                               // digits, ones first
  [...num2].reverse().forEach((b, place) => {
    const row = new Array(place).fill(0);
    let carry = 0;
    for (const a of [...num1].reverse()) { const p = a * b + carry; row.push(p % 10); carry = Math.floor(p / 10); }
    row.push(carry);
    carry = 0;
    total = Array.from({ length: Math.max(row.length, total.length) + 1 }, (_, i) => {
      const s = (row[i] ?? 0) + (total[i] ?? 0) + carry;
      carry = Math.floor(s / 10);
      return s % 10;
    });
  });
  return total.reverse().join('').replace(/^0+(?=\d)/, '');
}
```
- **Time: O(n · (m + n)).**
- **Space: O(m + n).**

**Approach 2, optimal: add every product into its place.**
```js
function multiply(num1, num2) {
  if (num1 === '0' || num2 === '0') return '0';
  const digits = new Array(num1.length + num2.length).fill(0);
  for (let i = num1.length - 1; i >= 0; i--) {
    for (let j = num2.length - 1; j >= 0; j--) {
      const sum = num1[i] * num2[j] + digits[i + j + 1];         // the text turns into digits by itself
      digits[i + j + 1] = sum % 10;
      digits[i + j] += Math.floor(sum / 10);                     // carry to the place on the left
    }
  }
  if (digits[0] === 0) digits.shift();                           // the product may have one digit less
  return digits.join('');
}
```
- **Time: O(m · n).**
- **Space: O(m + n).**

**Why this works:** it is school multiplication without writing the rows down. Counting from the left, `num1[i] · num2[j]` always lands in the places `i + j` and `i + j + 1`. A carry that is added to the left place is settled when the loop gets there.

**How to choose:** Give the second version. Remember the rule about `i + j + 1`: everything else follows from it. Ask whether `BigInt` is allowed. If it is, the question is one line, so it surely is not.

**Edge cases:** `"0"` times anything (not `"000"`), one digit, very long numbers, a product with the largest or smallest possible length.

---

## 253. Max Points on a Line (Hard), Pattern: Group by Slope from Each Point

**Problem:** All `points` are different. Return the largest number of points that lie on one straight line.
`[[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]] → 4`

**Approach 1, direct: test every pair with every third point.**
```js
function maxPointsBrute(points) {
  const n = points.length;
  let best = Math.min(n, 2);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const [x1, y1] = points[i], [x2, y2] = points[j];
    const on = points.filter(([x, y]) => (x2 - x1) * (y - y1) === (y2 - y1) * (x - x1)).length;   // no division needed
    best = Math.max(best, on);
  }
  return best;
}
```
- **Time: O(n³).**
- **Space: O(1).**

**Approach 2, optimal: count reduced slopes from every point.**
```js
function maxPoints(points) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  let best = 0;
  points.forEach(([x1, y1], i) => {
    const count = new Map();
    let most = 0;
    for (const [x2, y2] of points.slice(i + 1)) {
      let dx = x2 - x1, dy = y2 - y1;
      const g = gcd(dx, dy) * (dx < 0 || (dx === 0 && dy < 0) ? -1 : 1);    // one sign for both directions
      const key = `${dx / g},${dy / g}`.replace('-0', '0');
      count.set(key, (count.get(key) ?? 0) + 1);
      most = Math.max(most, count.get(key));
    }
    best = Math.max(best, most + 1);                                         // plus the point itself
  });
  return best;
}
```
- **Time: O(n² log c).**
- **Space: O(n).**

**Why this works:** all lines through one point are told apart by their slope, so points with the same reduced slope are on the same line. The best line is found at its first point in the list, when all its other points still come later. `c` is the size of the coordinates: the greatest common divisor takes O(log c) steps.

**How to choose:** Give the version with slopes, and explain the key before you write it. A slope as a decimal number may be wrong for large coordinates, and a vertical line would divide by zero. The reduced pair solves both. The test without division in the first version is also worth remembering: it is the cross product.

**Edge cases:** one or two points, vertical and horizontal lines, slopes such as 1/2 and 2/4 (the same line), negative slopes.

---

## Summary table (Part 18)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 241 | Number of 1 Bits | Remove the lowest 1 until nothing is left | O(number of 1s) | O(1) | "count the 1s" |
| 242 | Reverse Bits | Shift 32 bits across | O(32) | O(1) | "reverse the bits" |
| 243 | Happy Number | Slow and fast, as in a linked list | O(log n) | O(1) | "repeat until" |
| 244 | Sqrt(x) | Binary search for the last number that fits | O(log x) | O(1) | "rounded down" + "without sqrt" |
| 245 | Add Binary | Two positions from the right, and a carry | O(n) | O(n) | "binary strings" |
| 246 | Reverse Integer | Digit by digit, check before multiplying | O(log x) | O(1) | "return 0 when it overflows" |
| 247 | Sum of Two Integers | All places at once, until no carry is left | O(32) | O(1) | "without + or −" |
| 248 | Single Number II | Two variables that count to three | O(n) | O(1) | "three times except one" |
| 249 | Bitwise AND of Numbers Range | Remove the lowest 1 of right until it is at most left | O(32) | O(1) | "AND of a whole range" |
| 250 | Factorial Trailing Zeroes | Count the factors 5 | O(log n) | O(1) | "zeros at the end of n!" |
| 251 | Pow(x, n) | Square x, use it where the exponent has a 1 bit | O(log n) | O(1) | "power" + "huge n" |
| 252 | Multiply Strings | Add every product into its place | O(m · n) | O(m + n) | "multiply" + "as strings" |
| 253 | Max Points on a Line | Count reduced slopes from every point | O(n² log c) | O(n) | "same straight line" |
