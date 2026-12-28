// Tested code for GUIDE-18.md. Run it with: node interview-guide/solutions18.js
const assert = require('assert');
const { ri, arr, word, shuffled, agree } = require('./random');

// 241. Number of 1 Bits
function hammingWeightShift(n) {
  let count = 0;
  for (; n !== 0; n >>>= 1) count += n & 1;
  return count;
}

function hammingWeight(n) {
  let count = 0;
  for (; n !== 0; n &= n - 1) count++;
  return count;
}

// 242. Reverse Bits
function reverseBitsText(n) {
  return parseInt([...n.toString(2).padStart(32, '0')].reverse().join(''), 2);
}

function reverseBits(n) {
  let out = 0;
  for (let i = 0; i < 32; i++) {
    out = (out << 1) | (n & 1);      // make room, then add the last bit of n
    n >>>= 1;
  }
  return out >>> 0;                  // read the 32 bits as an unsigned number
}

// 243. Happy Number
function isHappySet(n) {
  const next = (x) => [...String(x)].reduce((sum, d) => sum + d * d, 0);
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) { seen.add(n); n = next(n); }
  return n === 1;
}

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

// 244. Sqrt(x)
function mySqrtCount(x) {
  let m = 0;
  while ((m + 1) * (m + 1) <= x) m++;
  return m;
}

function mySqrt(x) {
  let lo = 0, hi = x, best = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid * mid <= x) { best = mid; lo = mid + 1; }     // fits: try a larger one
    else hi = mid - 1;
  }
  return best;
}

// 245. Add Binary
function addBinaryBigInt(a, b) {
  return (BigInt('0b' + a) + BigInt('0b' + b)).toString(2);
}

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

// 246. Reverse Integer
function reverseText(x) {
  const out = Math.sign(x) * Number([...String(Math.abs(x))].reverse().join(''));
  return out < -(2 ** 31) || out > 2 ** 31 - 1 ? 0 : out + 0;       // + 0 turns -0 into 0
}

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

// 247. Sum of Two Integers
function getSumBits(a, b) {
  let out = 0, carry = 0;
  for (let mask = 1; mask !== 0; mask <<= 1) {             // after 32 shifts the mask is 0
    const x = a & mask, y = b & mask;
    out |= x ^ y ^ carry;
    carry = ((x & y) | (x & carry) | (y & carry)) << 1;    // at least two of the three
  }
  return out;
}

function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;                       // the sum without the carries
    b = carry;                    // what still has to be added
  }
  return a;
}

// 248. Single Number II
function singleNumberIICount(nums) {
  let out = 0;
  for (let bit = 0; bit < 32; bit++) {
    let ones = 0;
    for (const x of nums) ones += (x >>> bit) & 1;
    if (ones % 3) out |= 1 << bit;
  }
  return out;
}

function singleNumberII(nums) {
  let ones = 0, twos = 0;                 // the bits seen once, and the bits seen twice (modulo 3)
  for (const x of nums) {
    ones = (ones ^ x) & ~twos;
    twos = (twos ^ x) & ~ones;
  }
  return ones;
}

// 249. Bitwise AND of Numbers Range
function rangeBitwiseAndShift(left, right) {
  let shift = 0;
  while (left !== right) { left >>>= 1; right >>>= 1; shift++; }
  return (left << shift) >>> 0;
}

function rangeBitwiseAnd(left, right) {
  while (right > left) right &= right - 1;        // this bit is 0 somewhere in the range
  return right;
}

// 250. Factorial Trailing Zeroes
function trailingZeroesBigInt(n) {
  let f = 1n;
  for (let i = 2n; i <= BigInt(n); i++) f *= i;
  return String(f).match(/0*$/)[0].length;
}

function trailingZeroes(n) {
  let zeros = 0;
  while (n >= 5) {
    n = Math.floor(n / 5);        // first the multiples of 5, then of 25, then of 125 ...
    zeros += n;
  }
  return zeros;
}

// 251. Pow(x, n)
function myPowRecursive(x, n) {
  if (n < 0) return 1 / myPowRecursive(x, -n);
  if (n === 0) return 1;
  const half = myPowRecursive(x, Math.floor(n / 2));
  return n % 2 ? half * half * x : half * half;
}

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

// 252. Multiply Strings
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

// 253. Max Points on a Line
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

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([hammingWeightShift, hammingWeight, (n) => n.toString(2).split('1').length - 1], () => [ri(1, 2147483647)]);
agree([reverseBitsText, reverseBits], () => [ri(0, 2147483647) * 2 + ri(0, 1)]);
for (let n = 1; n < 2000; n++) assert.strictEqual(isHappy(n), isHappySet(n));
agree([mySqrtCount, mySqrt, (x) => Math.floor(Math.sqrt(x))], () => [ri(0, 100000)]);
agree([addBinaryBigInt, addBinary], () => ['1' + word(ri(0, 60), '01'), '1' + word(ri(0, 60), '01')]);
agree([reverseText, reverse], () => [ri(-2147483647, 2147483647)], (x) => x || 0, 1000);
agree([(a, b) => a + b, getSumBits, getSum], () => [ri(-1000000, 1000000), ri(-1000000, 1000000)]);
agree([singleNumberIICount, singleNumberII], () => { const v = [...new Set(arr(ri(1, 5), -20, 20))]; return [shuffled(v.flatMap((x, i) => (i ? [x, x, x] : [x])))]; });
agree([(l, r) => { let out = l; for (let x = l; x <= r; x++) out &= x; return out; }, rangeBitwiseAndShift, rangeBitwiseAnd], () => { const l = ri(0, 500); return [l, l + ri(0, 40)]; });
for (let n = 0; n < 200; n++) assert.strictEqual(trailingZeroes(n), trailingZeroesBigInt(n));
agree([(x, n) => x ** n, myPowRecursive, myPow], () => [[-2, -1, 0.5, 1, 2, 4][ri(0, 5)], ri(-12, 12)]);
agree([(a, b) => String(BigInt(a) * BigInt(b)), multiplyRows, multiply], () => [String(ri(0, 1) * ri(0, 99999)), String(ri(0, 2147483647))]);
agree([maxPointsBrute, maxPoints], () => [[...new Map(Array.from({ length: ri(1, 9) }, () => arr(2, -3, 3)).map((p) => [String(p), p])).values()]], undefined, 600);

console.log('All Part 18 solutions pass (241-253, every approach agrees on random inputs).');
