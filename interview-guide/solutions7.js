// Runnable solutions for GUIDE-7.md (questions 71-85).  Run:  node interview-guide/solutions7.js
// Each question has its brute force and its optimal answer. Fixed examples check both, and a
// seeded random test checks that they agree on hundreds of generated inputs.
const assert = require('assert');

// 71. Longest Consecutive Sequence -------------------------------------------
function longestConsecutiveBrute(nums) {
  let best = 0;
  for (const x of nums) {
    let len = 1;
    while (nums.includes(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}
function longestConsecutiveSort(nums) {
  if (!nums.length) return 0;
  const a = [...nums].sort((x, y) => x - y);
  let best = 1, run = 1;
  for (let i = 1; i < a.length; i++) {
    if (a[i] === a[i - 1]) continue;
    run = a[i] === a[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}
function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;
    let len = 1;
    while (set.has(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}

// 72. Spiral Matrix ----------------------------------------------------------
function spiralVisited(matrix) {
  const m = matrix.length, n = m ? matrix[0].length : 0, out = [];
  const seen = matrix.map((row) => row.map(() => false));
  const dr = [0, 1, 0, -1], dc = [1, 0, -1, 0];
  let r = 0, c = 0, d = 0;
  for (let k = 0; k < m * n; k++) {
    out.push(matrix[r][c]); seen[r][c] = true;
    const nr = r + dr[d], nc = c + dc[d];
    if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) d = (d + 1) % 4;
    r += dr[d]; c += dc[d];
  }
  return out;
}
function spiralOrder(matrix) {
  const out = [];
  if (!matrix.length) return out;
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(matrix[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(matrix[r][left]); left++; }
  }
  return out;
}

// 73. Rotate Image -----------------------------------------------------------
function rotateCopy(matrix) {
  const n = matrix.length;
  const out = Array.from({ length: n }, () => new Array(n));
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out[c][n - 1 - r] = matrix[r][c];
  for (let r = 0; r < n; r++) matrix[r] = out[r];
}
function rotate(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++)
    for (let c = r + 1; c < n; c++) [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
  for (const row of matrix) row.reverse();
}

// 74. Set Matrix Zeroes ------------------------------------------------------
function setZeroesCopy(matrix) {
  const m = matrix.length, n = matrix[0].length, orig = matrix.map((row) => row.slice());
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++)
    if (orig[r][c] === 0) { for (let k = 0; k < n; k++) matrix[r][k] = 0; for (let k = 0; k < m; k++) matrix[k][c] = 0; }
}
function setZeroesSets(matrix) {
  const rows = new Set(), cols = new Set();
  matrix.forEach((row, r) => row.forEach((v, c) => { if (v === 0) { rows.add(r); cols.add(c); } }));
  matrix.forEach((row, r) => row.forEach((_, c) => { if (rows.has(r) || cols.has(c)) row[c] = 0; }));
}
function setZeroes(matrix) {
  const m = matrix.length, n = matrix[0].length;
  const firstRowZero = matrix[0].includes(0);
  const firstColZero = matrix.some((row) => row[0] === 0);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++)
    if (matrix[r][c] === 0) { matrix[r][0] = 0; matrix[0][c] = 0; }
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++)
    if (matrix[r][0] === 0 || matrix[0][c] === 0) matrix[r][c] = 0;
  if (firstRowZero) matrix[0].fill(0);
  if (firstColZero) for (const row of matrix) row[0] = 0;
}

// 75. Find Minimum in Rotated Sorted Array -----------------------------------
const findMinScan = (nums) => Math.min(...nums);
function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}

// 76. Search a 2D Matrix -----------------------------------------------------
const searchMatrixScan = (matrix, target) => matrix.some((row) => row.includes(target));
function searchMatrixRows(matrix, target) {
  for (const row of matrix) {
    let lo = 0, hi = row.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (row[mid] === target) return true;
      if (row[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
  }
  return false;
}
function searchMatrix(matrix, target) {
  const m = matrix.length, n = matrix[0].length;
  let lo = 0, hi = m * n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const v = matrix[Math.floor(mid / n)][mid % n];
    if (v === target) return true;
    if (v < target) lo = mid + 1; else hi = mid - 1;
  }
  return false;
}

// 77. Koko Eating Bananas ----------------------------------------------------
const hoursAt = (piles, k) => piles.reduce((t, p) => t + Math.ceil(p / k), 0);
function minEatingSpeedBrute(piles, h) {
  for (let k = 1; ; k++) if (hoursAt(piles, k) <= h) return k;
}
function minEatingSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const k = (lo + hi) >> 1;
    if (hoursAt(piles, k) <= h) hi = k;
    else lo = k + 1;
  }
  return lo;
}

// 78. Daily Temperatures -----------------------------------------------------
function dailyTemperaturesBrute(t) {
  const out = new Array(t.length).fill(0);
  for (let i = 0; i < t.length; i++)
    for (let j = i + 1; j < t.length; j++) if (t[j] > t[i]) { out[i] = j - i; break; }
  return out;
}
function dailyTemperatures(t) {
  const out = new Array(t.length).fill(0), stack = [];
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[i] > t[stack[stack.length - 1]]) {
      const j = stack.pop();
      out[j] = i - j;
    }
    stack.push(i);
  }
  return out;
}

// 79. Evaluate Reverse Polish Notation ---------------------------------------
function evalRPNReduce(tokens) {
  const t = tokens.slice(), ops = '+-*/';
  while (t.length > 1) {
    const i = t.findIndex((x) => ops.includes(x) && x.length === 1);
    const a = +t[i - 2], b = +t[i - 1];
    const v = t[i] === '+' ? a + b : t[i] === '-' ? a - b : t[i] === '*' ? a * b : Math.trunc(a / b);
    t.splice(i - 2, 3, String(v));
  }
  return +t[0];
}
function evalRPN(tokens) {
  const stack = [];
  for (const tok of tokens) {
    if (!'+-*/'.includes(tok) || tok.length > 1) { stack.push(Number(tok)); continue; }
    const b = stack.pop(), a = stack.pop();
    stack.push(tok === '+' ? a + b : tok === '-' ? a - b : tok === '*' ? a * b : Math.trunc(a / b));
  }
  return stack[0];
}

// 80. Min Stack --------------------------------------------------------------
class MinStackScan {
  constructor() { this.s = []; }
  push(x) { this.s.push(x); }
  pop() { this.s.pop(); }
  top() { return this.s[this.s.length - 1]; }
  getMin() { return Math.min(...this.s); }
}
class MinStack {
  constructor() { this.s = []; this.mins = []; }
  push(x) {
    this.s.push(x);
    this.mins.push(this.mins.length ? Math.min(x, this.mins[this.mins.length - 1]) : x);
  }
  pop() { this.s.pop(); this.mins.pop(); }
  top() { return this.s[this.s.length - 1]; }
  getMin() { return this.mins[this.mins.length - 1]; }
}

// 81. Remove Nth Node From End of List ---------------------------------------
class ListNode { constructor(val, next = null) { this.val = val; this.next = next; } }
const fromArray = (arr) => arr.reduceRight((next, val) => new ListNode(val, next), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };
function removeNthCount(head, n) {
  let len = 0;
  for (let p = head; p; p = p.next) len++;
  const dummy = { next: head };
  let p = dummy;
  for (let i = 0; i < len - n; i++) p = p.next;
  p.next = p.next.next;
  return dummy.next;
}
function removeNthFromEnd(head, n) {
  const dummy = { next: head };
  let fast = dummy, slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;
  while (fast.next) { fast = fast.next; slow = slow.next; }
  slow.next = slow.next.next;
  return dummy.next;
}

// 82. Longest Repeating Character Replacement --------------------------------
function characterReplacementBrute(s, k) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const count = {};
    let top = 0;
    for (let j = i; j < s.length; j++) {
      count[s[j]] = (count[s[j]] || 0) + 1;
      top = Math.max(top, count[s[j]]);
      if (j - i + 1 - top <= k) best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
function characterReplacement(s, k) {
  const count = {};
  let left = 0, top = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    count[s[right]] = (count[s[right]] || 0) + 1;
    top = Math.max(top, count[s[right]]);
    while (right - left + 1 - top > k) count[s[left++]]--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}

// 83. Permutation in String --------------------------------------------------
function checkInclusionBrute(s1, s2) {
  const key = [...s1].sort().join('');
  for (let i = 0; i + s1.length <= s2.length; i++)
    if ([...s2.slice(i, i + s1.length)].sort().join('') === key) return true;
  return false;
}
function checkInclusion(s1, s2) {
  const m = s1.length;
  if (m > s2.length) return false;
  const need = new Array(26).fill(0), have = new Array(26).fill(0);
  const idx = (ch) => ch.charCodeAt(0) - 97;
  for (let i = 0; i < m; i++) { need[idx(s1[i])]++; have[idx(s2[i])]++; }
  let matches = 0;
  for (let c = 0; c < 26; c++) if (need[c] === have[c]) matches++;
  for (let i = m; i <= s2.length; i++) {
    if (matches === 26) return true;
    if (i === s2.length) break;
    for (const [c, d] of [[idx(s2[i]), 1], [idx(s2[i - m]), -1]]) {
      if (have[c] === need[c]) matches--;
      have[c] += d;
      if (have[c] === need[c]) matches++;
    }
  }
  return false;
}

// 84. Subarray Sum Equals K --------------------------------------------------
function subarraySumBrute(nums, k) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) if ((sum += nums[j]) === k) count++;
  }
  return count;
}
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}

// 85. Jump Game --------------------------------------------------------------
function canJumpDP(nums) {
  const ok = new Array(nums.length).fill(false);
  ok[0] = true;
  for (let i = 0; i < nums.length; i++) {
    if (!ok[i]) continue;
    for (let j = i + 1; j <= Math.min(i + nums[i], nums.length - 1); j++) ok[j] = true;
  }
  return ok[nums.length - 1];
}
function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}

// ---- tests ------------------------------------------------------------------
function same(fns, args, expected, label) {
  for (const f of fns) assert.deepStrictEqual(f(...structuredClone(args)), expected, `${label}: ${f.name}(${JSON.stringify(args)})`);
}
const inPlace = (f) => { const g = (a, ...rest) => (f(a, ...rest), a); Object.defineProperty(g, 'name', { value: f.name }); return g; };
// Small seeded random generator so failures are reproducible.
let seed = 12345;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
const word = (n, letters) => Array.from({ length: n }, () => letters[ri(0, letters.length - 1)]).join('');
const agree = (fns, makeArgs, label, times = 300) => {
  for (let t = 0; t < times; t++) {
    const args = makeArgs();
    const want = fns[0](...structuredClone(args));
    for (const f of fns.slice(1)) assert.deepStrictEqual(f(...structuredClone(args)), want, `${label}: ${f.name} disagrees with ${fns[0].name} on ${JSON.stringify(args)}`);
  }
};

// 71
const f71 = [longestConsecutiveBrute, longestConsecutiveSort, longestConsecutive];
same(f71, [[100, 4, 200, 1, 3, 2]], 4, '71'); same(f71, [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], 9, '71'); same(f71, [[]], 0, '71'); same(f71, [[1, 2, 2, 3]], 3, '71');
agree(f71, () => [arr(ri(0, 12), -5, 10)], '71');

// 72
const f72 = [spiralVisited, spiralOrder];
same(f72, [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 2, 3, 6, 9, 8, 7, 4, 5], '72');
same(f72, [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7], '72');
same(f72, [[[1], [2], [3]]], [1, 2, 3], '72'); same(f72, [[[1, 2, 3]]], [1, 2, 3], '72'); same(f72, [[]], [], '72');
agree(f72, () => { const m = ri(1, 5), n = ri(1, 5); return [Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c))]; }, '72');

// 73
const f73 = [inPlace(rotateCopy), inPlace(rotate)];
same(f73, [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[7, 4, 1], [8, 5, 2], [9, 6, 3]], '73');
same(f73, [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]], [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]], '73');
same(f73, [[[1]]], [[1]], '73');
agree(f73, () => { const n = ri(1, 6); return [Array.from({ length: n }, () => arr(n, 0, 9))]; }, '73');

// 74
const f74 = [inPlace(setZeroesCopy), inPlace(setZeroesSets), inPlace(setZeroes)];
same(f74, [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], [[1, 0, 1], [0, 0, 0], [1, 0, 1]], '74');
same(f74, [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]], '74');
agree(f74, () => { const m = ri(1, 5), n = ri(1, 5); return [Array.from({ length: m }, () => arr(n, 0, 4))]; }, '74');

// 75
const f75 = [findMinScan, findMin];
same(f75, [[3, 4, 5, 1, 2]], 1, '75'); same(f75, [[4, 5, 6, 7, 0, 1, 2]], 0, '75'); same(f75, [[11, 13, 15, 17]], 11, '75'); same(f75, [[2, 1]], 1, '75'); same(f75, [[5]], 5, '75');
agree(f75, () => { const a = [...new Set(arr(ri(1, 12), 0, 40))].sort((x, y) => x - y); const k = ri(0, a.length - 1); return [[...a.slice(k), ...a.slice(0, k)]]; }, '75');

// 76
const f76 = [searchMatrixScan, searchMatrixRows, searchMatrix];
const M76 = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]];
same(f76, [M76, 3], true, '76'); same(f76, [M76, 13], false, '76'); same(f76, [M76, 60], true, '76'); same(f76, [M76, 0], false, '76'); same(f76, [[[1]], 1], true, '76');
agree(f76, () => { const m = ri(1, 4), n = ri(1, 4); const flat = [...new Set(arr(m * n * 2, 0, 60))].sort((x, y) => x - y).slice(0, m * n); while (flat.length < m * n) flat.push(flat[flat.length - 1] + 1 || 0); return [Array.from({ length: m }, (_, r) => flat.slice(r * n, r * n + n)), ri(-2, 62)]; }, '76');

// 77
const f77 = [minEatingSpeedBrute, minEatingSpeed];
same(f77, [[3, 6, 7, 11], 8], 4, '77'); same(f77, [[30, 11, 23, 4, 20], 5], 30, '77'); same(f77, [[30, 11, 23, 4, 20], 6], 23, '77'); same(f77, [[1], 1], 1, '77');
agree(f77, () => { const p = arr(ri(1, 6), 1, 40); return [p, ri(p.length, p.length * 6)]; }, '77');

// 78
const f78 = [dailyTemperaturesBrute, dailyTemperatures];
same(f78, [[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0], '78'); same(f78, [[30, 40, 50, 60]], [1, 1, 1, 0], '78'); same(f78, [[30, 60, 90]], [1, 1, 0], '78'); same(f78, [[50, 50]], [0, 0], '78');
agree(f78, () => [arr(ri(0, 14), 30, 40)], '78');

// 79
const f79 = [evalRPNReduce, evalRPN];
same(f79, [['2', '1', '+', '3', '*']], 9, '79'); same(f79, [['4', '13', '5', '/', '+']], 6, '79');
same(f79, [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], 22, '79'); same(f79, [['-7', '2', '/']], -3, '79'); same(f79, [['42']], 42, '79');

// 80
for (const S of [MinStackScan, MinStack]) {
  const s = new S();
  s.push(-2); s.push(0); s.push(-3);
  assert.strictEqual(s.getMin(), -3, '80'); s.pop();
  assert.strictEqual(s.top(), 0, '80'); assert.strictEqual(s.getMin(), -2, '80');
  s.push(-2); s.push(-2); s.pop(); assert.strictEqual(s.getMin(), -2, '80');
}
for (let t = 0; t < 200; t++) {
  const a = new MinStackScan(), b = new MinStack();
  for (let k = 0; k < 20; k++) {
    if (a.s.length && rand() < 0.4) { a.pop(); b.pop(); } else { const v = ri(-9, 9); a.push(v); b.push(v); }
    if (a.s.length) { assert.strictEqual(b.getMin(), a.getMin(), '80 random'); assert.strictEqual(b.top(), a.top(), '80 random'); }
  }
}

// 81
for (const f of [removeNthCount, removeNthFromEnd]) {
  assert.deepStrictEqual(toArray(f(fromArray([1, 2, 3, 4, 5]), 2)), [1, 2, 3, 5], '81');
  assert.deepStrictEqual(toArray(f(fromArray([1]), 1)), [], '81');
  assert.deepStrictEqual(toArray(f(fromArray([1, 2]), 1)), [1], '81');
  assert.deepStrictEqual(toArray(f(fromArray([1, 2]), 2)), [2], '81');
}

// 82
const f82 = [characterReplacementBrute, characterReplacement];
same(f82, ['ABAB', 2], 4, '82'); same(f82, ['AABABBA', 1], 4, '82'); same(f82, ['', 2], 0, '82'); same(f82, ['AAAA', 0], 4, '82');
agree(f82, () => [word(ri(0, 14), 'ABC'), ri(0, 3)], '82', 500);

// 83
const f83 = [checkInclusionBrute, checkInclusion];
same(f83, ['ab', 'eidbaooo'], true, '83'); same(f83, ['ab', 'eidboaoo'], false, '83'); same(f83, ['adc', 'dcda'], true, '83'); same(f83, ['abc', 'ab'], false, '83'); same(f83, ['a', 'a'], true, '83');
agree(f83, () => [word(ri(1, 4), 'abc'), word(ri(0, 10), 'abcd')], '83', 500);

// 84
const f84 = [subarraySumBrute, subarraySum];
same(f84, [[1, 1, 1], 2], 2, '84'); same(f84, [[1, 2, 3], 3], 2, '84'); same(f84, [[0, 0, 0], 0], 6, '84'); same(f84, [[1, -1, 0], 0], 3, '84');
agree(f84, () => [arr(ri(0, 12), -3, 3), ri(-3, 4)], '84', 500);

// 85
const f85 = [canJumpDP, canJump];
same(f85, [[2, 3, 1, 1, 4]], true, '85'); same(f85, [[3, 2, 1, 0, 4]], false, '85'); same(f85, [[0]], true, '85'); same(f85, [[0, 1]], false, '85');
agree(f85, () => [arr(ri(1, 12), 0, 3)], '85', 500);

console.log('All Part 7 solutions pass (71-85, brute force and optimal agree on fixed and random inputs).');
