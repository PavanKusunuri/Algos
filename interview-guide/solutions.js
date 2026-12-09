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

console.log('All solutions pass.');
module.exports = { twoSum, isPalindrome, validParentheses, binarySearch, maxProfit, maxSubArray, lengthOfLongestSubstring, mergeIntervals };
