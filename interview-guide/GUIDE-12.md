# Coding Interview Guide, Part 12: 11 Stack, Interval and Binary Search Questions

Three patterns that reward one clear idea each. A stack holds what is not finished yet. Intervals become easy once they are sorted. Binary search works on more than sorted arrays: you only need a question whose answer changes from no to yes once. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions12.js`](./solutions12.js) and is tested (`node interview-guide/solutions12.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topics 9 to 11 of [Prepare first](./PREPARE.md). **Before this part:** [Part 11](./GUIDE-11.md). **After it:** [Part 13](./GUIDE-13.md).

---

## 156. Search Insert Position (Easy), Pattern: Lower Bound

**Problem:** `nums` is sorted and has no duplicates. Return the index of `target`, or the index where it would be inserted to keep the order. Use O(log n) time.
`nums = [1,3,5,6], target = 2 → 1`

**Approach 1, linear: find the first value that is not smaller.**
```js
function searchInsertScan(nums, target) {
  const i = nums.findIndex((x) => x >= target);
  return i === -1 ? nums.length : i;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 2, optimal: binary search for the lower bound.**
```js
function searchInsert(nums, target) {
  let lo = 0, hi = nums.length;            // the answer is in lo..hi, and hi itself is possible
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1;  // mid is too small, so the answer is after it
    else hi = mid;                         // mid may be the answer, so keep it
  }
  return lo;
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** the test "is the value at least target?" is no for a while and then yes for good. The loop always keeps the first yes between `lo` and `hi`, and the range shrinks every time, so it ends on it.

**How to choose:** Always give the binary search here, since O(log n) is part of the question. Learn this exact form by heart: `hi` starts at `n`, `lo < hi`, `hi = mid`. It never needs a special case, and it is the base for First and Last Position and for binary search on the answer.

**Edge cases:** target smaller than everything (0), larger than everything (n), an empty array.

---

## 157. Summary Ranges (Easy), Pattern: Find Where Each Run Ends

**Problem:** `nums` is sorted and has no duplicates. Describe it with the fewest ranges that cover exactly its numbers. Write a range as `"a->b"`, or as `"a"` when it has one number.
`[0,1,2,4,5,7] → ["0->2","4->5","7"]`

**Approach 1, grouping: build the ranges, then format them.**
```js
function summaryRangesGroups(nums) {
  const ranges = [];
  for (const x of nums) {
    const last = ranges[ranges.length - 1];
    if (last && last[1] + 1 === x) last[1] = x;
    else ranges.push([x, x]);
  }
  return ranges.map(([a, b]) => (a === b ? `${a}` : `${a}->${b}`));
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: one pass, write a range when its run ends.**
```js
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
```
- **Time: O(n).**
- **Space: O(1) besides the output.**

**Why this works:** a run ends exactly where the next number is not the current one plus one. Reading past the end gives `undefined`, which is never equal, so the last run is closed by the same line and needs no extra code after the loop.

**How to choose:** They are equally good. The grouping version looks like Merge Intervals and is easy to extend. The one-pass version shows the "is the next one different?" trick, which also solves String Compression.

**Edge cases:** an empty array, one number, no neighbours at all, negative numbers.

---

## 158. Meeting Rooms (Easy), Pattern: Sort, Then Compare Neighbours

**Problem:** Each `[start, end]` in `intervals` is a meeting. Can one person attend all of them? A meeting may start at the moment another one ends.
`[[0,30],[5,10],[15,20]] → false` and `[[7,10],[2,4]] → true`

**Approach 1, brute force: compare every pair.**
```js
function canAttendMeetingsPairs(intervals) {
  for (let i = 0; i < intervals.length; i++) {
    for (let j = i + 1; j < intervals.length; j++) {
      if (intervals[i][0] < intervals[j][1] && intervals[j][0] < intervals[i][1]) return false;
    }
  }
  return true;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, optimal: sort by start, compare each with the one before.**
```js
function canAttendMeetings(intervals) {
  const byStart = [...intervals].sort((a, b) => a[0] - b[0]);
  return byStart.every((meeting, i) => i === 0 || byStart[i - 1][1] <= meeting[0]);
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Why this works:** after sorting, suppose two meetings overlap but are not neighbours. Then the meeting between them starts before the first one ends, so it overlaps the first one too. So if there is any overlap, some pair of neighbours overlaps.

**How to choose:** Give the sort, and copy the array first so that you do not change the caller's data. Expect the follow-up "how many rooms do you need?", which is Meeting Rooms II.

**Edge cases:** no meetings, one meeting, meetings that touch (`[1,2],[2,3]` is fine), the same meeting twice.

---

## 159. Simplify Path (Medium), Pattern: Stack of Folder Names

**Problem:** Turn an absolute Unix path into its shortest form. `.` is the current folder, `..` goes one folder up (and does nothing at the root), and several slashes count as one. The result starts with `/` and does not end with one, unless it is the root itself.
`"/home/user/../docs//file" → "/home/docs/file"`

**Approach 1, text only: cut the result string back at its last slash.**
```js
function simplifyPathString(path) {
  let out = '';
  for (const part of path.split('/')) {
    if (part === '..') out = out.slice(0, Math.max(0, out.lastIndexOf('/')));
    else if (part && part !== '.') out += '/' + part;
  }
  return out || '/';
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: stack of folder names.**
```js
function simplifyPath(path) {
  const stack = [];
  for (const part of path.split('/')) {
    if (part === '..') stack.pop();
    else if (part !== '' && part !== '.') stack.push(part);
  }
  return '/' + stack.join('/');
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** the stack always holds the folders from the root to where you are now. `..` leaves the folder you entered last, which is the top of the stack. Splitting at `/` turns repeated slashes into empty pieces, which are simply skipped.

**How to choose:** Give the stack. Point out that names like `...` or `.hidden` are ordinary folder names, because only an exact `.` or `..` is special. Interviewers like to ask about that.

**Edge cases:** `"/../" → "/"`, `"/..."` stays as it is, slashes at the end, only slashes.

---

## 160. Car Fleet (Medium), Pattern: Sort, Then Compare Arrival Times

**Problem:** Cars drive on one lane towards `target`. Car `i` is at `position[i]` with speed `speed[i]`. A car cannot pass another one: when it catches up, it slows down and they drive on together as a **fleet**. A car on its own is a fleet too. How many fleets arrive? Catching up exactly at the target counts as one fleet.
`target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3] → 3`

**Approach 1, stack: stack of fleet arrival times.**
```js
function carFleetStack(target, position, speed) {
  const cars = position.map((p, i) => [p, (target - p) / speed[i]]).sort((a, b) => a[0] - b[0]);
  const stack = [];
  for (const [, time] of cars) {                                   // from the back of the road to the front
    while (stack.length && stack[stack.length - 1] <= time) stack.pop();   // those behind catch up with this car
    stack.push(time);
  }
  return stack.length;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: go from the front, keep the slowest time.**
```js
function carFleet(target, position, speed) {
  const cars = position.map((p, i) => [p, (target - p) / speed[i]]).sort((a, b) => b[0] - a[0]);
  let fleets = 0, slowest = 0;
  for (const [, time] of cars) {
    if (time > slowest) { fleets++; slowest = time; }              // it never catches the fleet in front
  }
  return fleets;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Why this works:** a car can only be held up by cars in front of it. If it would arrive no later than the fleet in front, it catches that fleet and arrives with it. If it would arrive later, it never catches up and leads a new fleet, and its time is now the one that matters for the cars behind.

**How to choose:** Give the second version. It is known as a stack question, but only the top of the stack is ever used, so one variable is enough. Saying that shows real understanding. Do not simulate the movement step by step: meeting points are fractions.

**Edge cases:** one car, cars that meet exactly at the target, all cars with the same speed (no one catches up).

---

## 161. Valid Parenthesis String (Medium), Pattern: Track the Range of Possible Depths

**Problem:** `s` contains `(`, `)` and `*`. Each `*` can be read as `(`, as `)`, or as nothing. Can the string be made valid?
`"(*))" → true` and `")(" → false`

**Approach 1, clear: set of all possible depths.**
```js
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
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: keep only the smallest and largest depth.**
```js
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
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** `hi` is the depth when every star opens, and `lo` the depth when stars close as much as they may. If even `hi` drops below 0, no reading can help. If `lo` reaches 0 at the end, some reading closes everything.

**How to choose:** Start with the set of depths, since it is easy to believe. Then notice that the set is always a range, so two numbers describe it. If neither comes to mind, two stacks (positions of `(` and of `*`) also give O(n).

**Edge cases:** an empty string (valid), only stars, a star that comes before the bracket it would have to close (`"*("` is not valid).

---

## 162. Minimum Number of Arrows to Burst Balloons (Medium), Pattern: Greedy by Earliest End

**Problem:** Each balloon covers the x-range `[start, end]`. An arrow shot straight up at `x` bursts every balloon with `start ≤ x ≤ end`. Return the smallest number of arrows that bursts all of them.
`[[10,16],[2,8],[1,6],[7,12]] → 2`: shoot at 6 and at 11

**Approach 1, merging: sort by start, shrink the shared part.**
```js
function findMinArrowShotsOverlap(points) {
  const byStart = [...points].sort((a, b) => a[0] - b[0]);
  let arrows = 0, sharedEnd = -Infinity;
  for (const [start, end] of byStart) {
    if (start > sharedEnd) { arrows++; sharedEnd = end; }   // no common point left: a new arrow
    else sharedEnd = Math.min(sharedEnd, end);
  }
  return arrows;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: sort by end, shoot at the earliest end.**
```js
function findMinArrowShots(points) {
  const byEnd = [...points].sort((a, b) => a[1] - b[1]);
  let arrows = 0, arrow = -Infinity;
  for (const [start, end] of byEnd) {
    if (start > arrow) { arrows++; arrow = end; }           // the last arrow misses this one
  }
  return arrows;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Why this works:** the balloon that ends first needs an arrow at or before its end. Any balloon hit by an earlier arrow is also hit at the end itself, because every other balloon ends later. So the end is never a worse choice. The balloons that make you shoot do not overlap each other, so no solution can use fewer arrows.

**How to choose:** Prefer sorting by end: there is nothing to update except the arrow. It is the same greedy choice as in Non-overlapping Intervals, and the answer here is the number of intervals you could keep there. The only difference is that touching counts as overlapping.

**Edge cases:** balloons that only touch (`[1,2],[2,3]` need one arrow), one balloon, a balloon inside another.

---

## 163. Find Peak Element (Medium), Pattern: Binary Search Uphill

**Problem:** A peak is an element that is larger than its neighbours. Neighbouring elements are never equal, and the places outside the array count as minus infinity. Return the index of **any** peak, in O(log n) time.
`[1,2,3,1] → 2`

**Approach 1, linear: find the first number that is larger than the next.**
```js
function findPeakElementScan(nums) {
  for (let i = 0; i < nums.length - 1; i++) if (nums[i] > nums[i + 1]) return i;
  return nums.length - 1;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 2, optimal: binary search, always go uphill.**
```js
function findPeakElement(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;   // uphill to the right: a peak is there
    else hi = mid;                                 // mid is higher: it, or something to its left, is a peak
  }
  return lo;
}
```
- **Time: O(log n).**
- **Space: O(1).**

**Why this works:** the range `lo..hi` always contains a peak. Going uphill you must reach one, because the numbers cannot rise past the edge of the array. Half of the range disappears each time, and the last element left is a peak.

**How to choose:** Give the binary search and explain why the half you drop may contain peaks too: you only need **one**. This is the best example that binary search needs a guarantee and not a sorted array.

**Edge cases:** one element, a peak at either edge, several peaks (any of them is right).

---

## 164. Time Based Key-Value Store (Medium), Pattern: Binary Search on Timestamps (Design)

**Problem:** Design `set(key, value, timestamp)` and `get(key, timestamp)`. `get` returns the value that was set at the latest time **not after** `timestamp`, or `""` if there is none. The timestamps passed to `set` always increase.
`set("a","x",1)`, `get("a",3) → "x"`, `set("a","y",4)`, `get("a",5) → "y"`

**Approach 1, simple: search the versions from the newest back.**
```js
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
```
- **Time: set O(1), get O(n).**
- **Space: O(n).**

**Approach 2, optimal: binary search in the sorted list of versions.**
```js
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
```
- **Time: set O(1), get O(log n).**
- **Space: O(n).**

**Why this works:** the versions of a key are in time order, so "too new?" is no for a while and then yes for good. That is all binary search needs. The version just before the first one that is too new is the answer.

**How to choose:** Give the binary search. The scan is fine when people mostly ask for recent values, and it is worth saying so. If timestamps could arrive out of order, you would insert into the list with binary search or use a balanced tree.

**Edge cases:** an unknown key, a time before the first version, a time exactly equal to one, many versions.

---

## 165. Basic Calculator (Hard), Pattern: Stack for Brackets

**Problem:** Evaluate `s`, which contains digits, `+`, `-`, brackets and spaces. A minus may also stand in front of a number or a bracket. Do not use `eval`.
`"(1+(4+5+2)-3)+(6+8)" → 23` and `"-(2+3)" → -5`

**Approach 1, natural: recursion, one call per bracket.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: stack of outer totals and signs.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** `+` and `-` are worked out from left to right, so a running total is enough until a bracket opens. The bracket's value is then one number with the sign that stood in front of it. The stack stores that sign and the total before it, one entry for each open bracket.

**How to choose:** Both are right, so give the one you can write without mistakes. The recursion reads more easily, and the stack cannot overflow on very deep brackets. Basic Calculator II adds `*` and `/` but has no brackets, and version III needs both ideas together.

**Edge cases:** a minus at the start or after `(`, numbers with several digits, spaces inside, brackets around everything.

---

## 166. Minimum Interval to Include Each Query (Hard), Pattern: Sort Queries, Heap of Open Intervals

**Problem:** For each number in `queries`, return the size of the smallest interval `[left, right]` that contains it, or `-1` if there is none. The size is `right − left + 1`.
`intervals = [[1,4],[2,4],[3,6],[4,4]], queries = [2,3,4,5] → [3,3,1,4]`

**Approach 1, brute force: check every interval for every query.**
```js
function minIntervalBrute(intervals, queries) {
  return queries.map((q) => {
    let best = Infinity;
    for (const [left, right] of intervals) if (left <= q && q <= right) best = Math.min(best, right - left + 1);
    return best === Infinity ? -1 : best;
  });
}
```
- **Time: O(n · q).**
- **Space: O(1) besides the output.**

**Approach 2, optimal: queries in order, min-heap by size.**
```js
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
```
- **Time: O(n log n + q log q).**
- **Space: O(n + q).**

**Why this works:** the queries grow, so an interval that has started stays started, and one that has ended stays ended. Each interval is pushed once and popped at most once. An ended interval that is not on top does no harm, because only the top is ever used.

**How to choose:** Give the brute force in one sentence, then the heap. Name the two tricks: "sort the queries and remember their positions" and "delete from the heap lazily". Both appear in many hard questions.

**Edge cases:** a query that no interval contains, the same query twice, intervals with one number, equal sizes.

---

## Summary table (Part 12)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 156 | Search Insert Position | Binary search for the lower bound | O(log n) | O(1) | "where would it be inserted" |
| 157 | Summary Ranges | One pass, write a range when its run ends | O(n) | O(1) besides the output | "sorted" + "ranges" |
| 158 | Meeting Rooms | Sort by start, compare each with the one before | O(n log n) | O(n) | "attend all meetings" |
| 159 | Simplify Path | Stack of folder names | O(n) | O(n) | "path", "go back up" |
| 160 | Car Fleet | Go from the front, keep the slowest time | O(n log n) | O(n) | "cannot pass", "catches up" |
| 161 | Valid Parenthesis String | Keep only the smallest and largest depth | O(n) | O(1) | "can be read as" |
| 162 | Minimum Number of Arrows to Burst Balloons | Sort by end, shoot at the earliest end | O(n log n) | O(n) | "fewest points that hit every interval" |
| 163 | Find Peak Element | Binary search, always go uphill | O(log n) | O(1) | "any peak" + "O(log n)" |
| 164 | Time Based Key-Value Store | Binary search in the sorted list of versions | set O(1), get O(log n) | O(n) | "value at that time" |
| 165 | Basic Calculator | Stack of outer totals and signs | O(n) | O(n) | "evaluate" + "brackets" |
| 166 | Minimum Interval to Include Each Query | Queries in order, min-heap by size | O(n log n + q log q) | O(n + q) | "for each query, the smallest" |
