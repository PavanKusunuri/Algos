// Tested code for GUIDE-9.md. Run it with: node interview-guide/solutions9.js
const assert = require('assert');

// 101. Contains Duplicate II
function containsNearbyDuplicateBrute(nums, k) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j <= i + k && j < nums.length; j++)
      if (nums[i] === nums[j]) return true;
  return false;
}

function containsNearbyDuplicateMap(nums, k) {
  const last = new Map();                          // value -> most recent index
  for (let i = 0; i < nums.length; i++) {
    if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}

function containsNearbyDuplicate(nums, k) {
  const near = new Set();                          // the last k values
  for (let i = 0; i < nums.length; i++) {
    if (near.has(nums[i])) return true;
    near.add(nums[i]);
    if (near.size > k) near.delete(nums[i - k]);   // slide: forget the oldest
  }
  return false;
}

// 102. Find All Numbers Disappeared in an Array
function findDisappearedBrute(nums) {
  const out = [];
  for (let v = 1; v <= nums.length; v++) if (!nums.includes(v)) out.push(v);
  return out;
}

function findDisappearedSet(nums) {
  const have = new Set(nums), out = [];
  for (let v = 1; v <= nums.length; v++) if (!have.has(v)) out.push(v);
  return out;
}

function findDisappearedNumbers(nums) {
  for (const x of nums) {
    const slot = Math.abs(x) - 1;                  // value v is recorded at index v - 1
    if (nums[slot] > 0) nums[slot] = -nums[slot];
  }
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] > 0) out.push(i + 1);              // never marked, so i + 1 is missing
    nums[i] = Math.abs(nums[i]);                   // put the input back
  }
  return out;
}

// 103. Pascal's Triangle
function pascalRecursive(numRows) {
  const cell = (r, c) => (c === 0 || c === r ? 1 : cell(r - 1, c - 1) + cell(r - 1, c));
  return Array.from({ length: numRows }, (_, r) => Array.from({ length: r + 1 }, (_, c) => cell(r, c)));
}

function pascalFormula(numRows) {
  const out = [];
  for (let r = 0; r < numRows; r++) {
    const row = [1];
    for (let c = 1; c <= r; c++) row.push((row[c - 1] * (r - c + 1)) / c);
    out.push(row);
  }
  return out;
}

function generate(numRows) {
  const out = [];
  for (let r = 0; r < numRows; r++) {
    const row = new Array(r + 1).fill(1);          // the ends are always 1
    for (let c = 1; c < r; c++) row[c] = out[r - 1][c - 1] + out[r - 1][c];
    out.push(row);
  }
  return out;
}

// 104. Best Time to Buy and Sell Stock II
function maxProfitIIBrute(prices, day = 0, holding = false) {
  if (day === prices.length) return 0;
  const wait = maxProfitIIBrute(prices, day + 1, holding);
  const act = (holding ? prices[day] : -prices[day]) + maxProfitIIBrute(prices, day + 1, !holding);
  return Math.max(wait, act);
}

function maxProfitIIStates(prices) {
  let free = 0, holding = -Infinity;               // best cash without a share, and with one
  for (const p of prices) [free, holding] = [Math.max(free, holding + p), Math.max(holding, free - p)];
  return free;
}

function maxProfitII(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) profit += Math.max(0, prices[i] - prices[i - 1]);
  return profit;
}

// 105. Two Sum II - Input Array Is Sorted
function twoSumSortedBrute(numbers, target) {
  for (let i = 0; i < numbers.length; i++)
    for (let j = i + 1; j < numbers.length; j++)
      if (numbers[i] + numbers[j] === target) return [i + 1, j + 1];
  return [];
}

function twoSumSortedSearch(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    const need = target - numbers[i];
    let lo = i + 1, hi = numbers.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (numbers[mid] === need) return [i + 1, mid + 1];
      if (numbers[mid] < need) lo = mid + 1; else hi = mid - 1;
    }
  }
  return [];
}

function twoSumSorted(numbers, target) {
  let l = 0, r = numbers.length - 1;
  while (l < r) {
    const sum = numbers[l] + numbers[r];
    if (sum === target) return [l + 1, r + 1];
    if (sum < target) l++; else r--;               // too small: raise it; too big: lower it
  }
  return [];
}

// 106. Rotate Array
function rotateArrayOneByOne(nums, k) {
  k %= nums.length;
  for (let step = 0; step < k; step++) nums.unshift(nums.pop());
}

function rotateArrayCopy(nums, k) {
  const n = nums.length, copy = nums.slice();
  for (let i = 0; i < n; i++) nums[(i + k) % n] = copy[i];
}

function rotateArray(nums, k) {
  const reverse = (l, r) => { while (l < r) { [nums[l], nums[r]] = [nums[r], nums[l]]; l++; r--; } };
  k %= nums.length;                                // rotating n times changes nothing
  reverse(0, nums.length - 1);
  reverse(0, k - 1);
  reverse(k, nums.length - 1);
}

// 107. Sort Colors
function sortColorsLibrary(nums) {
  nums.sort((a, b) => a - b);
}

function sortColorsCount(nums) {
  const count = [0, 0, 0];
  for (const x of nums) count[x]++;
  let i = 0;
  for (let color = 0; color < 3; color++) while (count[color]-- > 0) nums[i++] = color;
}

function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;    // [0, low) are 0s, [low, mid) are 1s, (high, end] are 2s
  while (mid <= high) {
    if (nums[mid] === 0) { [nums[low], nums[mid]] = [nums[mid], nums[low]]; low++; mid++; }
    else if (nums[mid] === 1) mid++;
    else { [nums[mid], nums[high]] = [nums[high], nums[mid]]; high--; }
  }
}

// 108. 3Sum Closest
function threeSumClosestBrute(nums, target) {
  let best = Infinity;
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      for (let k = j + 1; k < nums.length; k++) {
        const sum = nums[i] + nums[j] + nums[k];
        if (Math.abs(sum - target) < Math.abs(best - target)) best = sum;
      }
  return best;
}

function threeSumClosest(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  let best = a[0] + a[1] + a[2];
  for (let i = 0; i < a.length - 2; i++) {
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum === target) return sum;              // cannot get closer than this
      if (Math.abs(sum - target) < Math.abs(best - target)) best = sum;
      if (sum < target) l++; else r--;
    }
  }
  return best;
}

// 109. Minimum Size Subarray Sum
function minSubArrayLenBrute(target, nums) {
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum >= target) { best = Math.min(best, j - i + 1); break; }
    }
  }
  return best === Infinity ? 0 : best;
}

function minSubArrayLenSearch(target, nums) {
  const prefix = [0];
  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let lo = i + 1, hi = prefix.length;            // first end with prefix[end] >= prefix[i] + target
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (prefix[mid] >= prefix[i] + target) hi = mid; else lo = mid + 1;
    }
    if (lo < prefix.length) best = Math.min(best, lo - i);
  }
  return best === Infinity ? 0 : best;
}

function minSubArrayLen(target, nums) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {                        // valid: record it, then try a shorter one
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}

// 110. Max Consecutive Ones III
function longestOnesBrute(nums, k) {
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    let zeros = 0;
    for (let j = i; j < nums.length; j++) {
      if (nums[j] === 0) zeros++;
      if (zeros > k) break;
      best = Math.max(best, j - i + 1);
    }
  }
  return best;
}

function longestOnesZeros(nums, k) {
  const zeros = [-1];                              // fake zeros just outside both ends
  nums.forEach((x, i) => { if (x === 0) zeros.push(i); });
  zeros.push(nums.length);
  if (zeros.length - 2 <= k) return nums.length;
  let best = 0;
  for (let i = 0; i + k + 1 < zeros.length; i++) best = Math.max(best, zeros[i + k + 1] - zeros[i] - 1);
  return best;
}

function longestOnes(nums, k) {
  let left = 0, zeros = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) if (nums[left++] === 0) zeros--;   // shrink until the rule holds again
    best = Math.max(best, right - left + 1);
  }
  return best;
}

// 111. Find First and Last Position of Element in Sorted Array
const searchRangeScan = (nums, target) => [nums.indexOf(target), nums.lastIndexOf(target)];

function searchRangeExpand(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) {
      let first = mid, last = mid;
      while (nums[first - 1] === target) first--;
      while (nums[last + 1] === target) last++;
      return [first, last];
    }
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return [-1, -1];
}

function searchRange(nums, target) {
  const lowerBound = (x) => {                      // first index whose value is >= x
    let lo = 0, hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
  };
  const first = lowerBound(target);
  if (nums[first] !== target) return [-1, -1];
  return [first, lowerBound(target + 1) - 1];      // just before the first larger integer
}

// 112. Maximum Product Subarray
function maxProductBrute(nums) {
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    let product = 1;
    for (let j = i; j < nums.length; j++) {
      product *= nums[j];
      best = Math.max(best, product);
    }
  }
  return best;
}

function maxProductEnds(nums) {
  let best = -Infinity, fromLeft = 1, fromRight = 1;
  for (let i = 0; i < nums.length; i++) {
    fromLeft = (fromLeft || 1) * nums[i];                    // restart after a zero
    fromRight = (fromRight || 1) * nums[nums.length - 1 - i];
    best = Math.max(best, fromLeft, fromRight);
  }
  return best;
}

function maxProduct(nums) {
  let hi = nums[0], lo = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i], options = [x, hi * x, lo * x];
    hi = Math.max(...options);
    lo = Math.min(...options);                     // a very negative number may become the best later
    best = Math.max(best, hi);
  }
  return best;
}

// 113. Next Permutation
function nextPermutationBrute(nums) {
  const all = [], sorted = [...nums].sort((a, b) => a - b), used = sorted.map(() => false), path = [];
  (function build() {
    if (path.length === sorted.length) { all.push([...path]); return; }
    for (let i = 0; i < sorted.length; i++) {
      if (used[i] || (i > 0 && sorted[i] === sorted[i - 1] && !used[i - 1])) continue;
      used[i] = true; path.push(sorted[i]); build(); path.pop(); used[i] = false;
    }
  })();
  const at = all.findIndex((p) => p.every((x, i) => x === nums[i]));
  all[(at + 1) % all.length].forEach((x, i) => { nums[i] = x; });
}

function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;    // 1. from the right, find the first drop
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;                // 2. the smallest value on the right that is bigger
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  let l = i + 1, r = nums.length - 1;              // 3. the tail is descending: reverse it
  while (l < r) { [nums[l], nums[r]] = [nums[r], nums[l]]; l++; r--; }
}

// 114. Find the Duplicate Number
function findDuplicateSet(nums) {
  const seen = new Set();
  for (const x of nums) { if (seen.has(x)) return x; seen.add(x); }
  return -1;
}

function findDuplicateCount(nums) {
  let lo = 1, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    let atMost = 0;
    for (const x of nums) if (x <= mid) atMost++;
    if (atMost > mid) hi = mid; else lo = mid + 1; // more than mid values fit in 1..mid: a repeat is there
  }
  return lo;
}

function findDuplicate(nums) {
  let slow = nums[0], fast = nums[nums[0]];
  while (slow !== fast) { slow = nums[slow]; fast = nums[nums[fast]]; }   // meet inside the loop
  slow = 0;
  while (slow !== fast) { slow = nums[slow]; fast = nums[fast]; }         // meet at the entrance
  return slow;
}

// 115. Gas Station
function canCompleteCircuitBrute(gas, cost) {
  const n = gas.length;
  for (let start = 0; start < n; start++) {
    let tank = 0, step = 0;
    while (step < n) {
      const i = (start + step) % n;
      tank += gas[i] - cost[i];
      if (tank < 0) break;
      step++;
    }
    if (step === n) return start;
  }
  return -1;
}

function canCompleteCircuitLowest(gas, cost) {
  let total = 0, lowest = Infinity, start = 0;
  for (let i = 0; i < gas.length; i++) {
    total += gas[i] - cost[i];
    if (total < lowest) { lowest = total; start = (i + 1) % gas.length; }
  }
  return total >= 0 ? start : -1;
}

function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    total += gain;
    tank += gain;
    if (tank < 0) { start = i + 1; tank = 0; }     // no station up to i can be the start
  }
  return total >= 0 ? start : -1;
}

// 116. Insert Interval
function insertIntervalSort(intervals, newInterval) {
  const all = [...intervals, newInterval].sort((a, b) => a[0] - b[0]), out = [];
  for (const [start, end] of all) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

function insertInterval(intervals, newInterval) {
  const out = [];
  let [start, end] = newInterval, i = 0;
  while (i < intervals.length && intervals[i][1] < start) out.push(intervals[i++]);   // entirely before
  while (i < intervals.length && intervals[i][0] <= end) {                            // overlapping
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  out.push([start, end]);
  while (i < intervals.length) out.push(intervals[i++]);                              // entirely after
  return out;
}

// 117. Non-overlapping Intervals
function eraseOverlapDP(intervals) {
  const a = [...intervals].sort((x, y) => x[0] - y[0]);
  const keep = a.map(() => 1);                     // most intervals kept when a[i] is the last one
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < i; j++)
      if (a[j][1] <= a[i][0]) keep[i] = Math.max(keep[i], keep[j] + 1);
  return a.length - Math.max(0, ...keep);
}

function eraseOverlapIntervals(intervals) {
  const a = [...intervals].sort((x, y) => x[1] - y[1]);
  let removed = 0, end = -Infinity;
  for (const [s, e] of a) {
    if (s >= end) end = e;                         // fits: keep it
    else removed++;                                // clashes with one that ends earlier: drop it
  }
  return removed;
}

// 118. Meeting Rooms II
function minMeetingRoomsBrute(intervals) {
  let best = 0;
  for (const [start] of intervals)
    best = Math.max(best, intervals.filter(([s, e]) => s <= start && start < e).length);
  return best;
}

function minMeetingRoomsEvents(intervals) {
  const events = [];
  for (const [s, e] of intervals) events.push([s, 1], [e, -1]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);   // at the same time, end before start
  let rooms = 0, best = 0;
  for (const [, change] of events) { rooms += change; best = Math.max(best, rooms); }
  return best;
}

function minMeetingRooms(intervals) {
  const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
  const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
  let rooms = 0, freed = 0;
  for (const s of starts) {
    if (s >= ends[freed]) freed++;                 // a meeting is over: reuse its room
    else rooms++;
  }
  return rooms;
}

// 119. Valid Sudoku
function isValidSudokuPasses(board) {
  const ok = (cells) => {
    const digits = cells.filter((c) => c !== '.');
    return new Set(digits).size === digits.length;
  };
  for (let i = 0; i < 9; i++) {
    const row = board[i], col = board.map((r) => r[i]), box = [];
    const r0 = Math.floor(i / 3) * 3, c0 = (i % 3) * 3;
    for (let r = r0; r < r0 + 3; r++) for (let c = c0; c < c0 + 3; c++) box.push(board[r][c]);
    if (!ok(row) || !ok(col) || !ok(box)) return false;
  }
  return true;
}

function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const d = board[r][c];
      if (d === '.') continue;
      const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      for (const label of [`${d} in row ${r}`, `${d} in col ${c}`, `${d} in box ${box}`]) {
        if (seen.has(label)) return false;
        seen.add(label);
      }
    }
  }
  return true;
}

// 120. First Missing Positive
function firstMissingPositiveBrute(nums) {
  let v = 1;
  while (nums.includes(v)) v++;
  return v;
}

function firstMissingPositiveSet(nums) {
  const have = new Set(nums);
  let v = 1;
  while (have.has(v)) v++;
  return v;
}

function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const seat = nums[i] - 1;                    // save it before the swap changes nums[i]
      [nums[i], nums[seat]] = [nums[seat], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}

// Small random inputs (seeded, so a failure can be repeated).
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

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
const inPlace = (f) => Object.defineProperty((...args) => { f(...args); return args[0]; }, 'name', { value: f.name });
const ranges = (n, far, len) => Array.from({ length: n }, () => { const s = ri(0, far); return [s, s + ri(1, len)]; });
const zero = (x) => x || 0;

agree([containsNearbyDuplicateBrute, containsNearbyDuplicateMap, containsNearbyDuplicate], () => [arr(ri(0, 10), 0, 8), ri(0, 5)]);
agree([findDisappearedBrute, findDisappearedSet, findDisappearedNumbers], () => { const n = ri(1, 9); return [arr(n, 1, n)]; });
agree([pascalRecursive, pascalFormula, generate], () => [ri(1, 9)], undefined, 20);
agree([maxProfitIIBrute, maxProfitIIStates, maxProfitII], () => [arr(ri(1, 9), 0, 12)]);
for (let t = 0; t < 300; t++) {                       // several pairs may work, so check the sum
  const a = arr(ri(2, 9), -9, 9).sort((x, y) => x - y), i = ri(0, a.length - 2), target = a[i] + a[ri(i + 1, a.length - 1)];
  for (const f of [twoSumSortedBrute, twoSumSortedSearch, twoSumSorted]) {
    const [p, q] = f(a, target);
    assert.ok(p < q && a[p - 1] + a[q - 1] === target, `${f.name} on ${a} for ${target}`);
  }
}
agree([rotateArrayOneByOne, rotateArrayCopy, rotateArray].map(inPlace), () => [arr(ri(1, 9), -9, 9), ri(0, 20)]);
agree([sortColorsLibrary, sortColorsCount, sortColors].map(inPlace), () => [arr(ri(0, 10), 0, 2)]);
for (let t = 0; t < 300; t++) {                       // two sums can be equally close, so compare the distance
  const a = arr(ri(3, 8), -9, 9), target = ri(-20, 20);
  assert.strictEqual(Math.abs(threeSumClosest([...a], target) - target), Math.abs(threeSumClosestBrute([...a], target) - target));
}
agree([minSubArrayLenBrute, minSubArrayLenSearch, minSubArrayLen], () => [ri(1, 30), arr(ri(0, 10), 1, 9)]);
agree([longestOnesBrute, longestOnesZeros, longestOnes], () => [arr(ri(0, 12), 0, 1), ri(0, 4)]);
agree([searchRangeScan, searchRangeExpand, searchRange], () => [arr(ri(0, 10), 0, 6).sort((a, b) => a - b), ri(0, 6)]);
agree([maxProductBrute, maxProductEnds, maxProduct], () => [arr(ri(1, 9), -4, 4)], zero);
agree([nextPermutationBrute, nextPermutation].map(inPlace), () => [arr(ri(1, 6), 0, 4)], undefined, 100);
agree([findDuplicateSet, findDuplicateCount, findDuplicate], () => {
  const n = ri(1, 9), twice = ri(1, n), rest = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x !== twice);
  const a = [twice, twice, ...rest.map((x) => (rand() < 0.3 ? twice : x))];
  return [a.sort(() => rand() - 0.5)];
});
for (let t = 0; t < 500; t++) {                       // several starts can work: check the one returned
  const n = ri(1, 7), gas = arr(n, 0, 6), cost = arr(n, 0, 6);
  const works = (s) => { let tank = 0; for (let k = 0; k < n; k++) { tank += gas[(s + k) % n] - cost[(s + k) % n]; if (tank < 0) return false; } return true; };
  const possible = gas.some((_, s) => works(s));
  for (const f of [canCompleteCircuitBrute, canCompleteCircuitLowest, canCompleteCircuit]) {
    const s = f(gas, cost);
    assert.ok(possible ? s >= 0 && works(s) : s === -1, `${f.name} on ${gas} / ${cost}`);
  }
}
agree([insertIntervalSort, insertInterval], () => {
  const out = []; let at = 0;
  for (let i = ri(0, 5); i > 0; i--) { const s = at + ri(1, 4), e = s + ri(0, 4); out.push([s, e]); at = e; }
  const s = ri(0, 25);
  return [out, [s, s + ri(0, 9)]];
});
agree([eraseOverlapDP, eraseOverlapIntervals], () => [ranges(ri(0, 8), 12, 5)]);
agree([minMeetingRoomsBrute, minMeetingRoomsEvents, minMeetingRooms], () => [ranges(ri(0, 8), 12, 6)]);
agree([isValidSudokuPasses, isValidSudoku], () => {
  const b = Array.from({ length: 9 }, () => new Array(9).fill('.'));
  for (let i = ri(0, 9); i > 0; i--) b[ri(0, 8)][ri(0, 8)] = String(ri(1, 9));
  return [b];
});
agree([firstMissingPositiveBrute, firstMissingPositiveSet, firstMissingPositive], () => [arr(ri(0, 9), -3, 9)]);

console.log('All Part 9 solutions pass (101-120, every approach agrees on random inputs).');
