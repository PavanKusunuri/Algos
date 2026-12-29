// Tested code for GUIDE-12.md. Run it with: node interview-guide/solutions12.js
const assert = require('assert');
const { MinHeap } = require('./heap');
const { rand, ri, arr, word, sorted, shuffled, agree, agreeClasses } = require('./random');

// 156. Search Insert Position
function searchInsertScan(nums, target) {
  const i = nums.findIndex((x) => x >= target);
  return i === -1 ? nums.length : i;
}

function searchInsert(nums, target) {
  let lo = 0, hi = nums.length;            // the answer is in lo..hi, and hi itself is possible
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1;  // mid is too small, so the answer is after it
    else hi = mid;                         // mid may be the answer, so keep it
  }
  return lo;
}

// 157. Summary Ranges
function summaryRangesGroups(nums) {
  const ranges = [];
  for (const x of nums) {
    const last = ranges[ranges.length - 1];
    if (last && last[1] + 1 === x) last[1] = x;
    else ranges.push([x, x]);
  }
  return ranges.map(([a, b]) => (a === b ? `${a}` : `${a}->${b}`));
}

function summaryRanges(nums) {
  const out = [];
  let start = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] + 1 === nums[i + 1]) continue;              // the run goes on
    out.push(start === i ? `${nums[i]}` : `${nums[start]}->${nums[i]}`);
    start = i + 1;
  }
  return out;
}

// 158. Meeting Rooms
function canAttendMeetingsPairs(intervals) {
  for (let i = 0; i < intervals.length; i++) {
    for (let j = i + 1; j < intervals.length; j++) {
      if (intervals[i][0] < intervals[j][1] && intervals[j][0] < intervals[i][1]) return false;
    }
  }
  return true;
}

function canAttendMeetings(intervals) {
  const byStart = [...intervals].sort((a, b) => a[0] - b[0]);
  return byStart.every((meeting, i) => i === 0 || byStart[i - 1][1] <= meeting[0]);
}

// 159. Simplify Path
function simplifyPathString(path) {
  let out = '';
  for (const part of path.split('/')) {
    if (part === '..') out = out.slice(0, Math.max(0, out.lastIndexOf('/')));
    else if (part && part !== '.') out += '/' + part;
  }
  return out || '/';
}

function simplifyPath(path) {
  const stack = [];
  for (const part of path.split('/')) {
    if (part === '..') stack.pop();
    else if (part !== '' && part !== '.') stack.push(part);
  }
  return '/' + stack.join('/');
}

// 160. Car Fleet
function carFleetStack(target, position, speed) {
  const cars = position.map((p, i) => [p, (target - p) / speed[i]]).sort((a, b) => a[0] - b[0]);
  const stack = [];
  for (const [, time] of cars) {                                   // from the back of the road to the front
    while (stack.length && stack[stack.length - 1] <= time) stack.pop();   // those behind catch up with this car
    stack.push(time);
  }
  return stack.length;
}

function carFleet(target, position, speed) {
  const cars = position.map((p, i) => [p, (target - p) / speed[i]]).sort((a, b) => b[0] - a[0]);
  let fleets = 0, slowest = 0;
  for (const [, time] of cars) {
    if (time > slowest) { fleets++; slowest = time; }              // it never catches the fleet in front
  }
  return fleets;
}

// 161. Valid Parenthesis String
function checkValidStringSet(s) {
  let depths = new Set([0]);
  for (const ch of s) {
    const next = new Set();
    for (const d of depths) {
      if (ch !== ')') next.add(d + 1);
      if (ch !== '(' && d > 0) next.add(d - 1);
      if (ch === '*') next.add(d);
    }
    depths = next;
  }
  return depths.has(0);
}

function checkValidString(s) {
  let lo = 0, hi = 0;                       // every depth from lo to hi is possible
  for (const ch of s) {
    lo += ch === '(' ? 1 : -1;              // read * as ")"
    hi += ch === ')' ? -1 : 1;              // read * as "("
    if (hi < 0) return false;               // too many ")" however we read the stars
    if (lo < 0) lo = 0;                     // a depth below 0 is not allowed: read a star as nothing instead
  }
  return lo === 0;
}

// 162. Minimum Number of Arrows to Burst Balloons
function findMinArrowShotsOverlap(points) {
  const byStart = [...points].sort((a, b) => a[0] - b[0]);
  let arrows = 0, sharedEnd = -Infinity;
  for (const [start, end] of byStart) {
    if (start > sharedEnd) { arrows++; sharedEnd = end; }   // no common point left: a new arrow
    else sharedEnd = Math.min(sharedEnd, end);
  }
  return arrows;
}

function findMinArrowShots(points) {
  const byEnd = [...points].sort((a, b) => a[1] - b[1]);
  let arrows = 0, arrow = -Infinity;
  for (const [start, end] of byEnd) {
    if (start > arrow) { arrows++; arrow = end; }           // the last arrow misses this one
  }
  return arrows;
}

// 163. Find Peak Element
function findPeakElementScan(nums) {
  for (let i = 0; i < nums.length - 1; i++) if (nums[i] > nums[i + 1]) return i;
  return nums.length - 1;
}

function findPeakElement(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;   // uphill to the right: a peak is there
    else hi = mid;                                 // mid is higher: it, or something to its left, is a peak
  }
  return lo;
}

// 164. Time Based Key-Value Store
class TimeMapScan {
  constructor() { this.versions = new Map(); }
  set(key, value, timestamp) {
    if (!this.versions.has(key)) this.versions.set(key, []);
    this.versions.get(key).push([timestamp, value]);
  }
  get(key, timestamp) {
    const list = this.versions.get(key) ?? [];
    for (let i = list.length - 1; i >= 0; i--) if (list[i][0] <= timestamp) return list[i][1];
    return '';
  }
}

class TimeMap {
  constructor() { this.versions = new Map(); }        // key -> [[timestamp, value], ...] in time order
  set(key, value, timestamp) {
    if (!this.versions.has(key)) this.versions.set(key, []);
    this.versions.get(key).push([timestamp, value]);
  }
  get(key, timestamp) {
    const list = this.versions.get(key) ?? [];
    let lo = 0, hi = list.length;                     // first version that is too new
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid][0] <= timestamp) lo = mid + 1;
      else hi = mid;
    }
    return lo ? list[lo - 1][1] : '';
  }
}

// 165. Basic Calculator
function calculateRecursive(s) {
  let i = 0;
  const read = () => {                                // reads until ")" or the end
    let total = 0, sign = 1;
    while (i < s.length) {
      const ch = s[i++];
      if (ch >= '0' && ch <= '9') {
        let num = Number(ch);
        while (s[i] >= '0' && s[i] <= '9') num = num * 10 + Number(s[i++]);
        total += sign * num;
      } else if (ch === '+') sign = 1;
      else if (ch === '-') sign = -1;
      else if (ch === '(') total += sign * read();
      else if (ch === ')') return total;
    }
    return total;
  };
  return read();
}

function calculate(s) {
  const stack = [];
  let total = 0, sign = 1, num = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') { num = num * 10 + Number(ch); continue; }
    if (ch === ' ') continue;
    total += sign * num;                              // any other character ends the number
    num = 0;
    if (ch === '+') sign = 1;
    else if (ch === '-') sign = -1;
    else if (ch === '(') { stack.push([total, sign]); total = 0; sign = 1; }
    else {
      const [outer, outerSign] = stack.pop();
      total = outer + outerSign * total;
      sign = 1;
    }
  }
  return total + sign * num;
}

// 166. Minimum Interval to Include Each Query
function minIntervalBrute(intervals, queries) {
  return queries.map((q) => {
    let best = Infinity;
    for (const [left, right] of intervals) if (left <= q && q <= right) best = Math.min(best, right - left + 1);
    return best === Infinity ? -1 : best;
  });
}

function minInterval(intervals, queries) {
  const byLeft = [...intervals].sort((a, b) => a[0] - b[0]);
  const order = queries.map((q, i) => [q, i]).sort((a, b) => a[0] - b[0]);
  const open = new MinHeap((a, b) => a.size - b.size);
  const out = new Array(queries.length).fill(-1);
  let next = 0;
  for (const [q, i] of order) {
    while (next < byLeft.length && byLeft[next][0] <= q) {        // these have started
      const [left, right] = byLeft[next++];
      open.push({ size: right - left + 1, right });
    }
    while (open.size() && open.peek().right < q) open.pop();      // these have ended, for all later queries too
    if (open.size()) out[i] = open.peek().size;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([searchInsertScan, searchInsert], () => [[...new Set(sorted(arr(ri(0, 9), 0, 15)))], ri(-1, 16)]);
agree([summaryRangesGroups, summaryRanges], () => [[...new Set(sorted(arr(ri(0, 10), -5, 9)))]]);
agree([canAttendMeetingsPairs, canAttendMeetings], () => [Array.from({ length: ri(0, 4) }, () => { const s = ri(0, 20); return [s, s + ri(1, 5)]; })]);
agree([simplifyPathString, simplifyPath], () => ['/' + Array.from({ length: ri(0, 8) }, () => ['a', 'b', '.', '..', '', '...'][ri(0, 5)]).join('/')], undefined, 600);
agree([carFleetStack, carFleet], () => { const p = shuffled([...new Set(arr(ri(1, 6), 0, 19))]); return [20, p, arr(p.length, 1, 5)]; });
agree([checkValidStringSet, checkValidString], () => [word(ri(0, 9), '()*')], undefined, 1500);
agree([findMinArrowShotsOverlap, findMinArrowShots], () => [Array.from({ length: ri(1, 7) }, () => { const s = ri(0, 12); return [s, s + ri(0, 5)]; })]);
for (let t = 0; t < 500; t++) {
  const nums = arr(ri(1, 9), 0, 9).filter((x, i, a) => x !== a[i - 1]), high = (i) => nums[i] ?? -Infinity;
  for (const f of [findPeakElementScan, findPeakElement]) { const i = f(nums); assert.ok(i in nums && nums[i] > high(i - 1) && nums[i] > high(i + 1), `${f.name} on ${nums}`); }
}
agreeClasses([TimeMapScan, TimeMap], () => [], () => { let time = 0; return Array.from({ length: 20 }, () => (rand() < 0.5 ? ['set', [word(1, 'ab'), word(2, 'xyz'), time += ri(1, 3)]] : ['get', [word(1, 'abc'), ri(0, time + 2)]])); });
agree([calculateRecursive, calculate], () => { const e = (d) => (d && rand() < 0.6 ? `(${e(d - 1)}${word(1, '+-')}${e(d - 1)})` : String(ri(0, 25))); return [`${rand() < 0.3 ? '-' : ''}${e(3)} ${word(1, '+-')} ${e(3)}`]; }, (x) => x || 0);
agree([minIntervalBrute, minInterval], () => [Array.from({ length: ri(1, 6) }, () => { const s = ri(0, 12); return [s, s + ri(0, 6)]; }), arr(ri(1, 6), 0, 18)]);

console.log('All Part 12 solutions pass (156-166, every approach agrees on random inputs).');
