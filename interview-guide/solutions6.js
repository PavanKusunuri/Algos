// Runnable solutions for GUIDE-6.md (basic questions 51-70).  Run:  node interview-guide/solutions6.js
// Every question has its brute force and its optimal answer; the tests check both, and check that they agree.
const assert = require('assert');

// 51. Reverse String ---------------------------------------------------------
function reverseCopy(s) {
  const out = [];
  for (let i = s.length - 1; i >= 0; i--) out.push(s[i]);
  for (let i = 0; i < s.length; i++) s[i] = out[i];
}
function reverseString(s) {
  let l = 0, r = s.length - 1;
  while (l < r) {
    [s[l], s[r]] = [s[r], s[l]];
    l++; r--;
  }
}

// 52. Fibonacci Number -------------------------------------------------------
function fibRecursive(n) {
  if (n < 2) return n;
  return fibRecursive(n - 1) + fibRecursive(n - 2);
}
function fibMemo(n, memo = new Map()) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
  memo.set(n, v);
  return v;
}
function fib(n) {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}

// 53. Power of Two -----------------------------------------------------------
function isPowerOfTwoLoop(n) {
  if (n < 1) return false;
  while (n % 2 === 0) n /= 2;
  return n === 1;
}
function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}

// 54. Palindrome Number ------------------------------------------------------
const isPalindromeString = (x) => String(x) === String(x).split('').reverse().join('');
function isPalindromeNumber(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let rev = 0;
  while (x > rev) {
    rev = rev * 10 + (x % 10);
    x = Math.floor(x / 10);
  }
  return x === rev || x === Math.floor(rev / 10);
}

// 55. FizzBuzz ---------------------------------------------------------------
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

// 56. Missing Number ---------------------------------------------------------
function missingBrute(nums) {
  for (let k = 0; k <= nums.length; k++) if (!nums.includes(k)) return k;
}
function missingSet(nums) {
  const seen = new Set(nums);
  for (let k = 0; k <= nums.length; k++) if (!seen.has(k)) return k;
}
function missingNumber(nums) {
  const n = nums.length;
  let sum = n * (n + 1) / 2;
  for (const x of nums) sum -= x;
  return sum;
}
function missingXor(nums) {
  let x = nums.length;
  nums.forEach((v, i) => (x ^= i ^ v));
  return x;
}

// 57. Remove Duplicates from Sorted Array ------------------------------------
function removeDuplicatesCopy(nums) {
  const unique = [...new Set(nums)];
  unique.forEach((v, i) => (nums[i] = v));
  return unique.length;
}
function removeDuplicates(nums) {
  if (!nums.length) return 0;
  let w = 1;
  for (let r = 1; r < nums.length; r++) {
    if (nums[r] !== nums[w - 1]) nums[w++] = nums[r];
  }
  return w;
}

// 58. Majority Element -------------------------------------------------------
function majorityBrute(nums) {
  for (const x of nums) if (nums.filter((y) => y === x).length > nums.length / 2) return x;
}
function majorityMap(nums) {
  const count = new Map();
  for (const x of nums) {
    count.set(x, (count.get(x) || 0) + 1);
    if (count.get(x) > nums.length / 2) return x;
  }
}
function majorityElement(nums) {
  let candidate = null, votes = 0;
  for (const x of nums) {
    if (votes === 0) candidate = x;
    votes += x === candidate ? 1 : -1;
  }
  return candidate;
}

// 59. Plus One ---------------------------------------------------------------
const plusOneConvert = (digits) => String(BigInt(digits.join('')) + 1n).split('').map(Number);
function plusOne(digits) {
  const out = digits.slice();
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i] < 9) { out[i]++; return out; }
    out[i] = 0;
  }
  return [1, ...out];
}

// 60. Merge Sorted Array -----------------------------------------------------
function mergeSort(nums1, m, nums2, n) {
  for (let i = 0; i < n; i++) nums1[m + i] = nums2[i];
  nums1.sort((a, b) => a - b);
}
function merge(nums1, m, nums2, n) {
  let i = m - 1, j = n - 1, w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[w--] = nums1[i--];
    else nums1[w--] = nums2[j--];
  }
}

// 61. Intersection of Two Arrays II ------------------------------------------
function intersectBrute(a, b) {
  const rest = b.slice(), out = [];
  for (const x of a) {
    const k = rest.indexOf(x);
    if (k !== -1) { out.push(x); rest.splice(k, 1); }
  }
  return out;
}
function intersect(a, b) {
  const count = new Map(), out = [];
  for (const x of a) count.set(x, (count.get(x) || 0) + 1);
  for (const x of b) {
    if (count.get(x) > 0) { out.push(x); count.set(x, count.get(x) - 1); }
  }
  return out;
}

// 62. First Unique Character in a String -------------------------------------
function firstUniqBrute(s) {
  for (let i = 0; i < s.length; i++) if (s.indexOf(s[i]) === s.lastIndexOf(s[i])) return i;
  return -1;
}
function firstUniqChar(s) {
  const count = new Map();
  for (const ch of s) count.set(ch, (count.get(ch) || 0) + 1);
  for (let i = 0; i < s.length; i++) if (count.get(s[i]) === 1) return i;
  return -1;
}

// 63. Ransom Note ------------------------------------------------------------
function canConstructBrute(note, magazine) {
  const letters = magazine.split('');
  for (const ch of note) {
    const k = letters.indexOf(ch);
    if (k === -1) return false;
    letters.splice(k, 1);
  }
  return true;
}
function canConstruct(note, magazine) {
  if (note.length > magazine.length) return false;
  const count = new Array(26).fill(0);
  for (const ch of magazine) count[ch.charCodeAt(0) - 97]++;
  for (const ch of note) if (--count[ch.charCodeAt(0) - 97] < 0) return false;
  return true;
}

// 64. Longest Common Prefix --------------------------------------------------
function lcpBrute(strs) {
  let best = '';
  for (let len = 1; len <= (strs[0] || '').length; len++) {
    const p = strs[0].slice(0, len);
    if (strs.every((s) => s.startsWith(p))) best = p; else break;
  }
  return best;
}
function longestCommonPrefix(strs) {
  if (!strs.length) return '';
  for (let i = 0; i < strs[0].length; i++) {
    const ch = strs[0][i];
    for (const s of strs) if (i >= s.length || s[i] !== ch) return strs[0].slice(0, i);
  }
  return strs[0];
}

// 65. Roman to Integer -------------------------------------------------------
function romanReplace(s) {
  const pairs = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 };
  const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (const [p, v] of Object.entries(pairs)) while (s.includes(p)) { total += v; s = s.replace(p, ''); }
  for (const ch of s) total += V[ch];
  return total;
}
function romanToInt(s) {
  const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = V[s[i]];
    total += i + 1 < s.length && v < V[s[i + 1]] ? -v : v;
  }
  return total;
}

// 66. Count Primes -----------------------------------------------------------
function countPrimesBrute(n) {
  let count = 0;
  for (let x = 2; x < n; x++) {
    let prime = true;
    for (let d = 2; d * d <= x; d++) if (x % d === 0) { prime = false; break; }
    if (prime) count++;
  }
  return count;
}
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

// 67. Find Pivot Index -------------------------------------------------------
function pivotBrute(nums) {
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  for (let i = 0; i < nums.length; i++) if (sum(nums.slice(0, i)) === sum(nums.slice(i + 1))) return i;
  return -1;
}
function pivotIndex(nums) {
  const total = nums.reduce((s, x) => s + x, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}

// 68. Squares of a Sorted Array ----------------------------------------------
const sortedSquaresSort = (nums) => nums.map((x) => x * x).sort((a, b) => a - b);
function sortedSquares(nums) {
  const out = new Array(nums.length);
  let l = 0, r = nums.length - 1;
  for (let w = nums.length - 1; w >= 0; w--) {
    if (Math.abs(nums[l]) > Math.abs(nums[r])) out[w] = nums[l] * nums[l++];
    else out[w] = nums[r] * nums[r--];
  }
  return out;
}

// Linked list and tree helpers -----------------------------------------------
class ListNode { constructor(val, next = null) { this.val = val; this.next = next; } }
const fromArray = (arr) => arr.reduceRight((next, val) => new ListNode(val, next), null);
class TreeNode { constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
// Level-order array (null for a missing child) to a tree, and back.
function tree(arr) {
  if (!arr.length || arr[0] == null) return null;
  const root = new TreeNode(arr[0]), q = [root];
  for (let i = 1, k = 0; i < arr.length; k++) {
    const node = q[k];
    if (arr[i] != null) q.push((node.left = new TreeNode(arr[i]))); i++;
    if (i < arr.length && arr[i] != null) q.push((node.right = new TreeNode(arr[i]))); i++;
  }
  return root;
}
function levels(root) {
  const out = [], q = [root];
  for (let i = 0; i < q.length; i++) { const n = q[i]; out.push(n ? n.val : null); if (n) q.push(n.left, n.right); }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

// 69. Middle of the Linked List ----------------------------------------------
function middleCount(head) {
  let n = 0;
  for (let p = head; p; p = p.next) n++;
  let p = head;
  for (let i = 0; i < Math.floor(n / 2); i++) p = p.next;
  return p;
}
function middleNode(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}

// 70. Invert Binary Tree -----------------------------------------------------
function invertTree(root) {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}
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

// ---- tests ------------------------------------------------------------------
// Runs every implementation on the same input (copied, for in-place ones) and checks they all match `expected`.
function same(fns, args, expected, label) {
  for (const f of fns) assert.deepStrictEqual(f(...structuredClone(args)), expected, `${label}: ${f.name || 'arrow fn'}(${JSON.stringify(args)})`);
}
const inPlace = (f) => { const g = (a, ...rest) => (f(a, ...rest), a); Object.defineProperty(g, 'name', { value: f.name }); return g; };

same([inPlace(reverseCopy), inPlace(reverseString)], [['h', 'e', 'l', 'l', 'o']], ['o', 'l', 'l', 'e', 'h'], '51');
same([inPlace(reverseCopy), inPlace(reverseString)], [['a', 'b']], ['b', 'a'], '51');
same([inPlace(reverseCopy), inPlace(reverseString)], [[]], [], '51');

for (const [n, f] of [[0, 0], [1, 1], [2, 1], [10, 55], [20, 6765]]) same([fibRecursive, fibMemo, fib], [n], f, '52');
assert.strictEqual(fib(50), 12586269025);

for (const [n, want] of [[1, true], [16, true], [1024, true], [6, false], [0, false], [-8, false], [3, false]]) same([isPowerOfTwoLoop, isPowerOfTwo], [n], want, '53');

for (const [x, want] of [[121, true], [-121, false], [10, false], [0, true], [7, true], [1221, true], [12321, true], [123, false]]) same([isPalindromeString, isPalindromeNumber], [x], want, '54');

same([fizzBuzzIf, fizzBuzz], [5], ['1', '2', 'Fizz', '4', 'Buzz'], '55');
same([fizzBuzzIf, fizzBuzz], [15], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'], '55');
same([fizzBuzzIf, fizzBuzz], [0], [], '55');

for (const [nums, want] of [[[3, 0, 1], 2], [[0, 1], 2], [[9, 6, 4, 2, 3, 5, 7, 0, 1], 8], [[1], 0], [[0], 1]]) same([missingBrute, missingSet, missingNumber, missingXor], [nums], want, '56');

for (const [nums, k, head] of [[[0, 0, 1, 1, 1, 2, 2, 3], 4, [0, 1, 2, 3]], [[1, 1, 2], 2, [1, 2]], [[], 0, []], [[5, 5, 5], 1, [5]]]) {
  for (const f of [removeDuplicatesCopy, removeDuplicates]) { const a = nums.slice(); assert.strictEqual(f(a), k, '57'); assert.deepStrictEqual(a.slice(0, k), head, '57'); }
}

for (const [nums, want] of [[[2, 2, 1, 1, 1, 2, 2], 2], [[3, 2, 3], 3], [[7], 7], [[1, 1, 2], 1]]) same([majorityBrute, majorityMap, majorityElement], [nums], want, '58');

for (const [d, want] of [[[1, 2, 9], [1, 3, 0]], [[9, 9], [1, 0, 0]], [[0], [1]], [[4, 3, 2, 1], [4, 3, 2, 2]], [[9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], [1, ...Array(18).fill(0)]]]) same([plusOneConvert, plusOne], [d], want, '59');

for (const [a, m, b, n, want] of [[[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3, [1, 2, 2, 3, 5, 6]], [[1], 1, [], 0, [1]], [[0], 0, [1], 1, [1]], [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3, [1, 2, 3, 4, 5, 6]]])
  same([inPlace(mergeSort), inPlace(merge)], [a, m, b, n], want, '60');

const sorted = (f) => { const g = (...a) => f(...a).sort((x, y) => x - y); Object.defineProperty(g, 'name', { value: f.name }); return g; };
same([sorted(intersectBrute), sorted(intersect)], [[1, 2, 2, 1], [2, 2]], [2, 2], '61');
same([sorted(intersectBrute), sorted(intersect)], [[4, 9, 5], [9, 4, 9, 8, 4]], [4, 9], '61');
same([sorted(intersectBrute), sorted(intersect)], [[1, 2], []], [], '61');

for (const [s, want] of [['leetcode', 0], ['loveleetcode', 2], ['aabb', -1], ['', -1], ['aab', 2]]) same([firstUniqBrute, firstUniqChar], [s], want, '62');

for (const [a, b, want] of [['a', 'b', false], ['aa', 'ab', false], ['aa', 'aab', true], ['', 'x', true], ['abc', 'ab', false]]) same([canConstructBrute, canConstruct], [a, b], want, '63');

for (const [strs, want] of [[['flower', 'flow', 'flight'], 'fl'], [['dog', 'racecar', 'car'], ''], [['alone'], 'alone'], [[], ''], [['ab', ''], ''], [['same', 'same'], 'same']]) same([lcpBrute, longestCommonPrefix], [strs], want, '64');

for (const [s, want] of [['III', 3], ['LVIII', 58], ['MCMXCIV', 1994], ['IV', 4], ['IX', 9], ['MMMCMXCIX', 3999], ['XLIX', 49]]) same([romanReplace, romanToInt], [s], want, '65');

for (const [n, want] of [[0, 0], [1, 0], [2, 0], [3, 1], [10, 4], [100, 25], [5000, 669]]) same([countPrimesBrute, countPrimes], [n], want, '66');

for (const [nums, want] of [[[1, 7, 3, 6, 5, 6], 3], [[1, 2, 3], -1], [[2, 1, -1], 0], [[-1, -1, 0, 1, 1, 0], 5], [[0], 0]]) same([pivotBrute, pivotIndex], [nums], want, '67');

for (const [nums, want] of [[[-4, -1, 0, 3, 10], [0, 1, 9, 16, 100]], [[-7, -3, 2, 3, 11], [4, 9, 9, 49, 121]], [[-5, -3, -1], [1, 9, 25]], [[1], [1]]]) same([sortedSquaresSort, sortedSquares], [nums], want, '68');

for (const [arr, want] of [[[1, 2, 3, 4, 5], 3], [[1, 2, 3, 4, 5, 6], 4], [[1], 1], [[1, 2], 2]]) {
  assert.strictEqual(middleCount(fromArray(arr)).val, want, '69');
  assert.strictEqual(middleNode(fromArray(arr)).val, want, '69');
}

for (const f of [invertTree, invertTreeBFS]) {
  assert.deepStrictEqual(levels(f(tree([4, 2, 7, 1, 3, 6, 9]))), [4, 7, 2, 9, 6, 3, 1], '70');
  assert.deepStrictEqual(levels(f(tree([2, 1, 3]))), [2, 3, 1], '70');
  assert.strictEqual(f(null), null, '70');
  assert.deepStrictEqual(levels(f(tree([1, 2]))), [1, null, 2], '70');
}

console.log('All Part 6 solutions pass (51-70, brute force and optimal agree).');
