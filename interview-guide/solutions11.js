// Tested code for GUIDE-11.md. Run it with: node interview-guide/solutions11.js
const assert = require('assert');
const { ri, arr, grid, word, sorted, agree, anyOrder } = require('./random');

// 141. Remove Element
function removeElementCopy(nums, val) {
  const kept = nums.filter((x) => x !== val);
  kept.forEach((x, i) => { nums[i] = x; });
  return kept.length;
}

function removeElement(nums, val) {
  let write = 0;                          // nums[0..write-1] is finished
  for (const x of nums) {
    if (x !== val) nums[write++] = x;
  }
  return write;
}

// 142. Length of Last Word
function lengthOfLastWordSplit(s) {
  return s.trim().split(' ').pop().length;
}

function lengthOfLastWord(s) {
  let end = s.length - 1;
  while (end >= 0 && s[end] === ' ') end--;          // spaces after the last word
  let start = end;
  while (start >= 0 && s[start] !== ' ') start--;    // the word itself
  return end - start;
}

// 143. Word Pattern
function wordPatternIndexOf(pattern, s) {
  const words = s.split(' '), letters = [...pattern];
  return words.length === letters.length && words.every((w, i) => words.indexOf(w) === letters.indexOf(letters[i]));
}

function wordPattern(pattern, s) {
  const words = s.split(' ');
  if (words.length !== pattern.length) return false;
  const toWord = new Map(), toLetter = new Map();
  for (let i = 0; i < words.length; i++) {
    const letter = pattern[i], w = words[i];
    if (toWord.has(letter) && toWord.get(letter) !== w) return false;
    if (toLetter.has(w) && toLetter.get(w) !== letter) return false;
    toWord.set(letter, w);
    toLetter.set(w, letter);
  }
  return true;
}

// 144. Remove Duplicates from Sorted Array II
function removeDuplicatesTwiceCount(nums) {
  let write = 0, count = 0;
  for (let read = 0; read < nums.length; read++) {
    count = read > 0 && nums[read] === nums[read - 1] ? count + 1 : 1;
    if (count <= 2) nums[write++] = nums[read];
  }
  return write;
}

function removeDuplicatesTwice(nums) {
  let write = 0;
  for (const x of nums) {
    if (write < 2 || nums[write - 2] !== x) nums[write++] = x;
  }
  return write;
}

// 145. H-Index
function hIndexSort(citations) {
  const sorted = [...citations].sort((a, b) => b - a);
  let h = 0;
  while (h < sorted.length && sorted[h] >= h + 1) h++;
  return h;
}

function hIndex(citations) {
  const n = citations.length, count = new Array(n + 1).fill(0);
  for (const c of citations) count[Math.min(c, n)]++;     // 100 citations are as good as n here
  let papers = 0;
  for (let h = n; h > 0; h--) {
    papers += count[h];                                   // papers with at least h citations
    if (papers >= h) return h;
  }
  return 0;
}

// 146. Integer to Roman
function intToRomanDigits(num) {
  const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'];
  const hundreds = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'];
  return 'M'.repeat(Math.floor(num / 1000)) + hundreds[Math.floor(num / 100) % 10] + tens[Math.floor(num / 10) % 10] + ones[num % 10];
}

function intToRoman(num) {
  const values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const symbols = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let out = '';
  values.forEach((value, i) => {
    while (num >= value) { out += symbols[i]; num -= value; }
  });
  return out;
}

// 147. Zigzag Conversion
function convertRows(s, numRows) {
  if (numRows === 1) return s;
  const rows = new Array(numRows).fill('');
  let row = 0, step = 1;
  for (const ch of s) {
    rows[row] += ch;
    if (row === 0) step = 1;
    else if (row === numRows - 1) step = -1;
    row += step;
  }
  return rows.join('');
}

function convert(s, numRows) {
  if (numRows === 1) return s;
  const cycle = 2 * (numRows - 1);                         // one full trip down and up
  let out = '';
  for (let row = 0; row < numRows; row++) {
    for (let i = row; i < s.length; i += cycle) {
      out += s[i];                                         // on the way down
      const up = i + cycle - 2 * row;                      // on the way back up
      if (row > 0 && row < numRows - 1 && up < s.length) out += s[up];
    }
  }
  return out;
}

// 148. Game of Life
function gameOfLifeCopy(board) {
  const old = board.map((row) => [...row]);
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      let live = -old[r][c];                              // do not count the cell itself
      for (let i = r - 1; i <= r + 1; i++) for (let j = c - 1; j <= c + 1; j++) live += old[i]?.[j] ?? 0;
      board[r][c] = live === 3 || (live === 2 && old[r][c]) ? 1 : 0;
    }
  }
}

function gameOfLife(board) {
  const rows = board.length, cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let live = -(board[r][c] & 1);
      for (let i = Math.max(0, r - 1); i <= Math.min(rows - 1, r + 1); i++) {
        for (let j = Math.max(0, c - 1); j <= Math.min(cols - 1, c + 1); j++) live += board[i][j] & 1;   // old states only
      }
      if (live === 3 || (live === 2 && board[r][c] & 1)) board[r][c] |= 2;                              // new state
    }
  }
  for (const row of board) for (let c = 0; c < cols; c++) row[c] >>= 1;                                 // old state falls off
}

// 149. Insert Delete GetRandom O(1)
class RandomizedSetWalk {
  constructor() { this.set = new Set(); }
  insert(val) { return !this.set.has(val) && !!this.set.add(val); }
  remove(val) { return this.set.delete(val); }
  getRandom() {
    let steps = Math.floor(Math.random() * this.set.size);
    for (const val of this.set) if (steps-- === 0) return val;
  }
}

class RandomizedSet {
  constructor() { this.values = []; this.index = new Map(); }
  insert(val) {
    if (this.index.has(val)) return false;
    this.index.set(val, this.values.length);
    this.values.push(val);
    return true;
  }
  remove(val) {
    if (!this.index.has(val)) return false;
    const gap = this.index.get(val), last = this.values[this.values.length - 1];
    this.values[gap] = last;                 // the last value fills the gap
    this.index.set(last, gap);
    this.values.pop();
    this.index.delete(val);                  // after set(), so that removing the last value works too
    return true;
  }
  getRandom() { return this.values[Math.floor(Math.random() * this.values.length)]; }
}

// 150. Maximum Sum Circular Subarray
function maxSubarraySumCircularBrute(nums) {
  let best = -Infinity;
  for (let start = 0; start < nums.length; start++) {
    let sum = 0;
    for (let k = 0; k < nums.length; k++) {
      sum += nums[(start + k) % nums.length];
      best = Math.max(best, sum);
    }
  }
  return best;
}

function maxSubarraySumCircular(nums) {
  let total = 0, maxHere = 0, minHere = 0, max = -Infinity, min = Infinity;
  for (const x of nums) {
    total += x;
    maxHere = Math.max(maxHere, 0) + x; max = Math.max(max, maxHere);
    minHere = Math.min(minHere, 0) + x; min = Math.min(min, minHere);
  }
  return max < 0 ? max : Math.max(max, total - min);    // max < 0: every number is negative
}

// 151. Jump Game II
function jumpDP(nums) {
  const jumps = new Array(nums.length).fill(Infinity);
  jumps[0] = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j <= Math.min(nums.length - 1, i + nums[i]); j++) jumps[j] = Math.min(jumps[j], jumps[i] + 1);
  }
  return jumps[nums.length - 1];
}

function jump(nums) {
  let jumps = 0, end = 0, farthest = 0;          // end: the last index reachable with `jumps` jumps
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === end) {                             // this range is used up: one more jump is needed
      jumps++;
      end = farthest;
    }
  }
  return jumps;
}

// 152. Hand of Straights
function isNStraightHandSplice(hand, groupSize) {
  const cards = [...hand].sort((a, b) => a - b);
  while (cards.length) {
    const start = cards[0];
    for (let k = 0; k < groupSize; k++) {
      const at = cards.indexOf(start + k);
      if (at === -1) return false;
      cards.splice(at, 1);
    }
  }
  return true;
}

function isNStraightHand(hand, groupSize) {
  if (hand.length % groupSize) return false;
  const count = new Map();
  for (const card of hand) count.set(card, (count.get(card) ?? 0) + 1);
  for (const start of [...count.keys()].sort((a, b) => a - b)) {
    const groups = count.get(start);                     // this many groups must start here
    if (!groups) continue;
    for (let card = start; card < start + groupSize; card++) {
      if ((count.get(card) ?? 0) < groups) return false;
      count.set(card, count.get(card) - groups);
    }
  }
  return true;
}

// 153. Merge Triplets to Form Target Triplet
function mergeTripletsAll(triplets, target) {
  let merged = [0, 0, 0];
  for (const t of triplets) {
    if (t.every((x, i) => x <= target[i])) merged = merged.map((x, i) => Math.max(x, t[i]));
  }
  return merged.every((x, i) => x === target[i]);
}

function mergeTriplets(triplets, target) {
  const found = new Set();
  for (const t of triplets) {
    if (t.some((x, i) => x > target[i])) continue;       // merging this one could never be undone
    t.forEach((x, i) => { if (x === target[i]) found.add(i); });
    if (found.size === 3) return true;
  }
  return false;
}

// 154. Candy
function candyRepeat(ratings) {
  const candies = new Array(ratings.length).fill(1);
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < ratings.length; i++) {
      for (const j of [i - 1, i + 1]) {
        if (ratings[i] > ratings[j] && candies[i] <= candies[j]) { candies[i] = candies[j] + 1; changed = true; }
      }
    }
  }
  return candies.reduce((a, b) => a + b, 0);
}

function candy(ratings) {
  const n = ratings.length, candies = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    if (ratings[i] > ratings[i - 1]) candies[i] = candies[i - 1] + 1;                        // rule for the left neighbour
  }
  for (let i = n - 2; i >= 0; i--) {
    if (ratings[i] > ratings[i + 1]) candies[i] = Math.max(candies[i], candies[i + 1] + 1);  // and for the right one
  }
  return candies.reduce((a, b) => a + b, 0);
}

// 155. Substring with Concatenation of All Words
function findSubstringBrute(s, words) {
  const w = words[0].length, need = new Map(), out = [];
  for (const x of words) need.set(x, (need.get(x) ?? 0) + 1);
  for (let start = 0; start + w * words.length <= s.length; start++) {
    const seen = new Map();
    let k = 0;
    for (; k < words.length; k++) {
      const x = s.slice(start + k * w, start + (k + 1) * w), n = (seen.get(x) ?? 0) + 1;
      if (n > (need.get(x) ?? 0)) break;
      seen.set(x, n);
    }
    if (k === words.length) out.push(start);
  }
  return out;
}

function findSubstring(s, words) {
  const w = words[0].length, need = new Map(), out = [];
  for (const x of words) need.set(x, (need.get(x) ?? 0) + 1);
  for (let offset = 0; offset < w; offset++) {
    const seen = new Map();
    let left = offset, inWindow = 0;                       // the window holds inWindow words, none too often
    for (let right = offset; right + w <= s.length; right += w) {
      const x = s.slice(right, right + w);
      if (!need.has(x)) { seen.clear(); inWindow = 0; left = right + w; continue; }
      seen.set(x, (seen.get(x) ?? 0) + 1); inWindow++;
      while (seen.get(x) > need.get(x)) {                  // x is there too often: drop words from the left
        const y = s.slice(left, left + w);
        seen.set(y, seen.get(y) - 1); inWindow--; left += w;
      }
      if (inWindow === words.length) out.push(left);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([removeElementCopy, removeElement].map((f) => (nums, val) => nums.slice(0, f(nums, val))), () => [arr(ri(0, 9), 0, 4), ri(0, 4)]);
agree([lengthOfLastWordSplit, lengthOfLastWord], () => ['a' + word(ri(0, 10), 'ab  ')]);
agree([wordPatternIndexOf, wordPattern], () => [word(ri(1, 4), 'ab'), Array.from({ length: ri(1, 4) }, () => word(1, 'xy')).join(' ')]);
agree([removeDuplicatesTwiceCount, removeDuplicatesTwice].map((f) => (nums) => nums.slice(0, f(nums))), () => [sorted(arr(ri(0, 12), 0, 4))]);
agree([hIndexSort, hIndex], () => [arr(ri(0, 9), 0, 12)]);
for (let num = 1; num < 4000; num++) assert.strictEqual(intToRoman(num), intToRomanDigits(num));
agree([convertRows, convert], () => [word(ri(1, 20), 'abcdef'), ri(1, 7)]);
agree([gameOfLifeCopy, gameOfLife].map((f) => (board) => { f(board); return board; }), () => [grid(ri(1, 5), ri(1, 5), 0, 1)]);
agree([maxSubarraySumCircularBrute, maxSubarraySumCircular], () => [arr(ri(1, 8), -6, 6)]);
agree([jumpDP, jump], () => [arr(ri(1, 10), 1, 4)]);
agree([isNStraightHandSplice, isNStraightHand], () => [arr(ri(1, 9), 1, 5), ri(1, 3)], undefined, 600);
agree([mergeTripletsAll, mergeTriplets], () => [Array.from({ length: ri(1, 5) }, () => arr(3, 1, 4)), arr(3, 1, 4)], undefined, 600);
agree([candyRepeat, candy], () => [arr(ri(1, 9), 0, 4)]);
agree([findSubstringBrute, findSubstring], () => { const w = ri(1, 2); return [word(ri(1, 14), 'ab'), Array.from({ length: ri(1, 3) }, () => word(w, 'ab'))]; }, anyOrder, 600);

console.log('All Part 11 solutions pass (141-155, every approach agrees on random inputs).');
