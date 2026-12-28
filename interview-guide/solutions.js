// Runnable solutions for GUIDE.md.  Run:  node interview-guide/solutions.js
const assert = require('assert');

// 1. Two Sum -------------------------------------------------------------
function twoSumBrute(nums, target) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] + nums[j] === target) return [i, j];
  return [];
}
function twoSum(nums, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}

// 2. Valid Palindrome (letters/digits only, ignore case) -------------------
function isPalindromeSimple(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === clean.split('').reverse().join('');
}
function isPalindrome(s) {
  const isAlnum = c => /[a-z0-9]/i.test(c);
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (!isAlnum(s[l])) { l++; continue; }
    if (!isAlnum(s[r])) { r--; continue; }
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++; r--;
  }
  return true;
}

// 3. Valid Parentheses ------------------------------------------------------
function validParentheses(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
}

// 4. Binary Search ----------------------------------------------------------
function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

// 5. Best Time to Buy and Sell Stock ---------------------------------------
function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    minPrice = Math.min(minPrice, p);
    best = Math.max(best, p - minPrice);
  }
  return best;
}

// 6. Maximum Subarray (Kadane) ---------------------------------------------
function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}

// 7. Longest Substring Without Repeating Characters ------------------------
function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let start = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    if (lastSeen.has(s[i]) && lastSeen.get(s[i]) >= start)
      start = lastSeen.get(s[i]) + 1;
    lastSeen.set(s[i], i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}

// 8. Merge Intervals --------------------------------------------------------
function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [sorted[0].slice()];
  for (let i = 1; i < sorted.length; i++) {
    const last = out[out.length - 1];
    if (sorted[i][0] <= last[1]) last[1] = Math.max(last[1], sorted[i][1]);
    else out.push(sorted[i].slice());
  }
  return out;
}

// Tests ---------------------------------------------------------------------
assert.deepStrictEqual(twoSum([2, 7, 11, 15], 9), [0, 1]);
assert.deepStrictEqual(twoSum([3, 2, 4], 6), [1, 2]);
assert.deepStrictEqual(twoSum([3, 3], 6), [0, 1]);
assert.deepStrictEqual(twoSumBrute([2, 7, 11, 15], 9), [0, 1]);

assert.strictEqual(isPalindrome('A man, a plan, a canal: Panama'), true);
assert.strictEqual(isPalindrome('race a car'), false);
assert.strictEqual(isPalindrome(' '), true);
assert.strictEqual(isPalindromeSimple('A man, a plan, a canal: Panama'), true);

assert.strictEqual(validParentheses('()[]{}'), true);
assert.strictEqual(validParentheses('(]'), false);
assert.strictEqual(validParentheses('(('), false);
assert.strictEqual(validParentheses(')'), false);
assert.strictEqual(validParentheses('{[]}'), true);

assert.strictEqual(binarySearch([-1, 0, 3, 5, 9, 12], 9), 4);
assert.strictEqual(binarySearch([-1, 0, 3, 5, 9, 12], 2), -1);
assert.strictEqual(binarySearch([], 1), -1);

assert.strictEqual(maxProfit([7, 1, 5, 3, 6, 4]), 5);
assert.strictEqual(maxProfit([7, 6, 4, 3, 1]), 0);

assert.strictEqual(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6);
assert.strictEqual(maxSubArray([-3, -1, -2]), -1);
assert.strictEqual(maxSubArray([5]), 5);

assert.strictEqual(lengthOfLongestSubstring('abcabcbb'), 3);
assert.strictEqual(lengthOfLongestSubstring('bbbbb'), 1);
assert.strictEqual(lengthOfLongestSubstring('pwwkew'), 3);
assert.strictEqual(lengthOfLongestSubstring('abba'), 2);
assert.strictEqual(lengthOfLongestSubstring(''), 0);

assert.deepStrictEqual(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]]), [[1, 6], [8, 10], [15, 18]]);
assert.deepStrictEqual(mergeIntervals([[1, 4], [4, 5]]), [[1, 5]]);
assert.deepStrictEqual(mergeIntervals([[1, 10], [2, 3]]), [[1, 10]]);

// ---------------------------------------------------------------------------
// Other ways to solve the questions above, as shown in the guide
// ---------------------------------------------------------------------------

// 3. Valid Parentheses
function validParenthesesReplace(s) {
  let before;
  do { before = s; s = s.replace('()', '').replace('[]', '').replace('{}', ''); } while (s !== before);
  return s === '';
}

// 4. Binary Search
function linearSearch(nums, target) {
  for (let i = 0; i < nums.length; i++) if (nums[i] === target) return i;
  return -1;
}
function binarySearchRecursive(nums, target, lo = 0, hi = nums.length - 1) {
  if (lo > hi) return -1;
  const mid = lo + Math.floor((hi - lo) / 2);
  if (nums[mid] === target) return mid;
  return nums[mid] < target
    ? binarySearchRecursive(nums, target, mid + 1, hi)
    : binarySearchRecursive(nums, target, lo, mid - 1);
}

// 5. Best Time to Buy and Sell Stock
function maxProfitBrute(prices) {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy++)
    for (let sell = buy + 1; sell < prices.length; sell++) best = Math.max(best, prices[sell] - prices[buy]);
  return best;
}
function maxProfitSuffix(prices) {
  const bestSell = new Array(prices.length + 1).fill(-Infinity);   // highest price from day i on
  for (let i = prices.length - 1; i >= 0; i--) bestSell[i] = Math.max(prices[i], bestSell[i + 1]);
  return prices.reduce((best, p, i) => Math.max(best, bestSell[i] - p), 0);
}

// 6. Maximum Subarray
function maxSubArrayBrute(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) { sum += nums[j]; best = Math.max(best, sum); }
  }
  return best;
}
function maxSubArrayPrefix(nums) {
  let sum = 0, smallest = 0, best = -Infinity;
  for (const x of nums) {
    sum += x;                                 // sum of everything up to here
    best = Math.max(best, sum - smallest);    // drop the worst prefix
    smallest = Math.min(smallest, sum);
  }
  return best;
}

// 7. Longest Substring Without Repeating Characters
function longestUniqueBrute(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length && !seen.has(s[j]); j++) { seen.add(s[j]); best = Math.max(best, seen.size); }
  }
  return best;
}
function longestUniqueSet(s) {
  const window = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (window.has(s[right])) window.delete(s[left++]);   // shrink until the repeat is gone
    window.add(s[right]);
    best = Math.max(best, window.size);
  }
  return best;
}

// 8. Merge Intervals
function mergeIntervalsBrute(intervals) {
  const out = intervals.map((x) => [...x]);
  for (let i = 0; i < out.length; i++)
    for (let j = i + 1; j < out.length; j++)
      if (out[i][0] <= out[j][1] && out[j][0] <= out[i][1]) {
        out[i] = [Math.min(out[i][0], out[j][0]), Math.max(out[i][1], out[j][1])];
        out.splice(j, 1);
        i = -1;                                 // the merged interval may now touch others
        break;
      }
  return out;
}

// Fixed edge cases are checked above. Here every way of solving a question must agree with the
// main answer on hundreds of small random inputs (seeded, so a failure can be repeated).
let seed = 20240611;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
const word = (n, letters) => Array.from({ length: n }, () => letters[ri(0, letters.length - 1)]).join('');
const copy = (x) => JSON.parse(JSON.stringify(x));
const agree = (fns, makeArgs, norm = (x) => x, times = 300) => {
  for (let t = 0; t < times; t++) {
    const args = makeArgs(), [first, ...rest] = fns.map((f) => norm(f(...copy(args))));
    rest.forEach((got, k) => assert.deepStrictEqual(got, first, `${fns[k + 1].name} disagrees with ${fns[0].name} on ${JSON.stringify(args)}`));
  }
};
const anyOrder = (list) => list.map((x) => JSON.stringify(x)).sort();

agree([(n, t) => n[twoSumBrute(n, t)[0]] + n[twoSumBrute(n, t)[1]] || 0, (n, t) => n[twoSum(n, t)[0]] + n[twoSum(n, t)[1]] || 0], () => [arr(ri(0, 8), -9, 9), ri(-9, 9)]);
agree([isPalindrome, isPalindromeSimple], () => [word(ri(0, 8), 'aAb, 1')]);
agree([validParentheses, validParenthesesReplace], () => [word(ri(0, 8), '()[]{}')]);
agree([binarySearch, linearSearch, binarySearchRecursive], () => [[...new Set(arr(ri(0, 12), -9, 20))].sort((a, b) => a - b), ri(-9, 20)]);
agree([maxProfit, maxProfitBrute, maxProfitSuffix], () => [arr(ri(0, 12), 0, 20)]);
agree([maxSubArray, maxSubArrayBrute, maxSubArrayPrefix], () => [arr(ri(1, 12), -9, 9)]);
agree([lengthOfLongestSubstring, longestUniqueBrute, longestUniqueSet], () => [word(ri(0, 14), 'abcd')]);
agree([mergeIntervals, mergeIntervalsBrute], () => [Array.from({ length: ri(0, 7) }, () => { const s = ri(0, 20); return [s, s + ri(0, 6)]; })], anyOrder);

console.log('All solutions pass.');
module.exports = { twoSum, isPalindrome, validParentheses, binarySearch, maxProfit, maxSubArray, lengthOfLongestSubstring, mergeIntervals };
