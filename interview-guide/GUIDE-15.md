# Coding Interview Guide, Part 15: 10 Heap, Trie and Design Questions

A heap answers "which is the smallest (or largest) right now?" while things are added and removed. A trie answers "does any word start like this?". Design questions ask you to choose the structure yourself: write down what each operation must cost, and the choice often makes itself. The code uses the `MinHeap` from [`heap.js`](./heap.js), and the site gives it to you too. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions15.js`](./solutions15.js) and is tested (`node interview-guide/solutions15.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topics 16 and 20 of [Prepare first](./PREPARE.md). **Before this part:** [Part 14](./GUIDE-14.md). **After it:** [Part 16](./GUIDE-16.md).

---

## 194. Kth Largest Element in a Stream (Easy), Pattern: Min-Heap of the k Largest (Design)

**Problem:** Design a class with `constructor(k, nums)` and `add(val)`, which adds a number and returns the `k`-th largest number so far.
`k = 3, nums = [4,5,8,2]`: `add(3) → 4`, `add(5) → 5`, `add(10) → 5`

**Approach 1, simple: keep a sorted list.**
```js
class KthLargestSorted {
  constructor(k, nums) { this.k = k; this.nums = [...nums].sort((a, b) => b - a); }
  add(val) {
    let i = this.nums.findIndex((x) => x < val);
    if (i === -1) i = this.nums.length;
    this.nums.splice(i, 0, val);
    return this.nums[this.k - 1];
  }
}
```
- **Time: O(n) per add.**
- **Space: O(n).**

**Approach 2, optimal: min-heap with the k largest numbers.**
```js
class KthLargest {
  constructor(k, nums) {
    this.k = k;
    this.heap = new MinHeap();
    for (const x of nums) this.add(x);
  }
  add(val) {
    this.heap.push(val);
    if (this.heap.size() > this.k) this.heap.pop();       // the smallest of k + 1 is out for good
    return this.heap.peek();
  }
}
```
- **Time: O(log k) per add.**
- **Space: O(k).**

**Why this works:** the heap always holds the `k` largest numbers seen so far, so its smallest one is the `k`-th largest. A number that is thrown out has `k` larger ones, and since numbers are only added, it can never come back.

**How to choose:** Give the heap. In JavaScript you have to write it or ask whether you may assume one. Be ready for "why a min-heap for the largest numbers?": because the number you compare with, and remove, is the smallest of the group.

**Edge cases:** fewer than `k` numbers at the start, equal numbers, `k = 1` (the running maximum), negative numbers.

---

## 195. Last Stone Weight (Easy), Pattern: Max-Heap Simulation

**Problem:** Again and again, take the two heaviest stones and smash them together. If they are equal, both disappear. Otherwise the lighter one disappears, and the heavier one loses that much weight. Return the weight of the last stone, or 0 if none is left.
`[2,7,4,1,8,1] → 1`

**Approach 1, simple: sort again in every round.**
```js
function lastStoneWeightSort(stones) {
  const left = [...stones];
  while (left.length > 1) {
    left.sort((a, b) => a - b);
    const diff = left.pop() - left.pop();
    if (diff) left.push(diff);
  }
  return left[0] ?? 0;
}
```
- **Time: O(n² log n).**
- **Space: O(n).**

**Approach 2, optimal: max-heap.**
```js
function lastStoneWeight(stones) {
  const heap = new MinHeap((a, b) => b - a);       // reversed comparison: the largest is on top
  for (const s of stones) heap.push(s);
  while (heap.size() > 1) {
    const diff = heap.pop() - heap.pop();          // the heavier one comes out first
    if (diff) heap.push(diff);
  }
  return heap.peek() ?? 0;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Why this works:** every round removes at least one stone, so there are fewer than `n` rounds, and each does at most three heap operations of O(log n).

**How to choose:** Give the heap. The signal is not "largest" alone, since sorting would do for that. It is that the collection changes between the questions. In Last Stone Weight II you may choose the stones, and that is a completely different question (a knapsack).

**Edge cases:** one stone, two equal stones (0), all stones equal.

---

## 196. K Closest Points to Origin (Medium), Pattern: Heap of Size k

**Problem:** Return the `k` points that are closest to `(0, 0)`, in any order.
`points = [[1,3],[-2,2]], k = 1 → [[-2,2]]`

**Approach 1, simple: sort by distance.**
```js
function kClosestSort(points, k) {
  const dist = ([x, y]) => x * x + y * y;
  return [...points].sort((a, b) => dist(a) - dist(b)).slice(0, k);
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: max-heap with the k closest.**
```js
function kClosest(points, k) {
  const dist = ([x, y]) => x * x + y * y;
  const heap = new MinHeap((a, b) => dist(b) - dist(a));      // the farthest is on top
  for (const p of points) {
    heap.push(p);
    if (heap.size() > k) heap.pop();
  }
  return heap.items;                                          // the k closest, in heap order
}
```
- **Time: O(n log k).**
- **Space: O(k).**

**Why this works:** the heap holds the `k` closest points so far, and the farthest of them is the one to beat. A point that is thrown out has `k` closer ones, so it cannot be part of the answer.

**How to choose:** The sort is one line and good enough for small inputs, so say it first. The heap wins when `k` is small or the points arrive one at a time. Quickselect takes O(n) on average, but it needs all points in memory and is longer to write.

**Edge cases:** `k` equal to the number of points, points at the same distance (any choice is right), the origin itself.

---

## 197. Task Scheduler (Medium), Pattern: Fill the Gaps of the Most Frequent Task

**Problem:** Each letter in `tasks` is a job that takes one unit of time. Two jobs with the same letter must be at least `n` units apart: there must be `n` other units between them, used by other jobs or idle. Return the shortest total time. The order is up to you.
`tasks = ["A","A","A","B","B","B"], n = 2 → 8`: `A B idle A B idle A B`

**Approach 1, simulation: heap of counts, one round of n + 1 units at a time.**
```js
function leastIntervalHeap(tasks, n) {
  const count = new Map();
  for (const t of tasks) count.set(t, (count.get(t) ?? 0) + 1);
  const heap = new MinHeap((a, b) => b - a);
  for (const c of count.values()) heap.push(c);
  let time = 0;
  while (heap.size()) {
    const rest = [];
    let used = 0;
    for (; used <= n && heap.size(); used++) {            // one job each of the most frequent letters
      const c = heap.pop() - 1;
      if (c) rest.push(c);
    }
    for (const c of rest) heap.push(c);
    time += heap.size() ? n + 1 : used;                   // the last round has no idle time at its end
  }
  return time;
}
```
- **Time: O(time).**
- **Space: O(1).**

**Approach 2, optimal: formula from the most frequent letter.**
```js
function leastInterval(tasks, n) {
  const count = new Map();
  for (const t of tasks) count.set(t, (count.get(t) ?? 0) + 1);
  const max = Math.max(...count.values());
  const ties = [...count.values()].filter((c) => c === max).length;
  return Math.max(tasks.length, (max - 1) * (n + 1) + ties);
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the most frequent letter alone needs `(max − 1) · (n + 1) + 1` units, and every tie adds one more at the end, so the formula is a lower limit. The other jobs fill the gaps. If they fill all of them, extra jobs make the blocks longer and nothing is idle, so the time is simply the number of jobs. There are at most 26 letters, so the space is constant.

**How to choose:** Give the formula together with a drawing of the blocks, because without the reason it is worth little. The heap version is the better answer when you are asked for the order itself, or if you cannot justify the formula.

**Edge cases:** `n = 0` (the number of jobs), one letter only, several letters with the same highest count.

---

## 198. Find K Pairs with Smallest Sums (Medium), Pattern: Heap of Next Candidates

**Problem:** `nums1` and `nums2` are sorted. Return the `k` pairs `[u, v]`, with `u` from the first and `v` from the second array, that have the smallest sums. If there are fewer than `k` pairs, return all of them.
`nums1 = [1,7,11], nums2 = [2,4,6], k = 3 → [[1,2],[1,4],[1,6]]`

**Approach 1, brute force: build all pairs, sort.**
```js
function kSmallestPairsSort(nums1, nums2, k) {
  return nums1.flatMap((u) => nums2.map((v) => [u, v])).sort((a, b) => a[0] + a[1] - b[0] - b[1]).slice(0, k);
}
```
- **Time: O(n · m log(n · m)).**
- **Space: O(n · m).**

**Approach 2, optimal: heap with the next pair of every row.**
```js
function kSmallestPairs(nums1, nums2, k) {
  const heap = new MinHeap((a, b) => a.sum - b.sum), out = [];
  if (nums2.length) nums1.slice(0, k).forEach((u, i) => heap.push({ sum: u + nums2[0], i, j: 0 }));
  while (out.length < k && heap.size()) {
    const { i, j } = heap.pop();
    out.push([nums1[i], nums2[j]]);
    if (j + 1 < nums2.length) heap.push({ sum: nums1[i] + nums2[j + 1], i, j: j + 1 });   // next in this row
  }
  return out;
}
```
- **Time: O(k log k).**
- **Space: O(k).**

**Why this works:** in row `i`, the sums grow with `j`, so a pair cannot be needed before the one to its left was taken. The heap holds one candidate for each row, so its top is the smallest pair that is left. Rows beyond the first `k` can never be needed.

**How to choose:** Give the heap, and name the pattern: merging k sorted lists. The same solution finds the k-th smallest number in a sorted matrix. Starting with only the first `k` rows is what makes the time depend on `k` and not on the array sizes.

**Edge cases:** fewer than `k` pairs, equal sums (any choice is right), one array with a single number.

---

## 199. Design Twitter (Medium), Pattern: Merge the Newest Posts of Each List (Design)

**Problem:** Design `postTweet(userId, tweetId)`, `follow(followerId, followeeId)`, `unfollow(followerId, followeeId)` and `getNewsFeed(userId)`, which returns the 10 newest tweet ids by the user and the people they follow, newest first.

**Approach 1, simple: collect all tweets, sort, take 10.**
```js
class TwitterSort {
  constructor() { this.time = 0; this.tweets = []; this.following = new Map(); }
  postTweet(userId, tweetId) { this.tweets.push({ userId, tweetId, time: this.time++ }); }
  getNewsFeed(userId) {
    const seen = this.following.get(userId) ?? new Set();
    return this.tweets.filter((t) => t.userId === userId || seen.has(t.userId)).sort((a, b) => b.time - a.time).slice(0, 10).map((t) => t.tweetId);
  }
  follow(a, b) { if (!this.following.has(a)) this.following.set(a, new Set()); this.following.get(a).add(b); }
  unfollow(a, b) { this.following.get(a)?.delete(b); }
}
```
- **Time: feed O(t log t).**
- **Space: O(t).**

**Approach 2, optimal: one list per user, heap of their newest tweets.**
```js
class Twitter {
  constructor() {
    this.time = 0;
    this.tweets = new Map();                 // user -> [[time, tweetId], ...], oldest first
    this.following = new Map();              // user -> set of users
  }
  postTweet(userId, tweetId) {
    if (!this.tweets.has(userId)) this.tweets.set(userId, []);
    this.tweets.get(userId).push([this.time++, tweetId]);
  }
  getNewsFeed(userId) {
    const heap = new MinHeap((a, b) => b.time - a.time), feed = [];     // the newest is on top
    const push = (list, i) => { if (i >= 0) heap.push({ time: list[i][0], id: list[i][1], list, i }); };
    for (const user of new Set([userId, ...(this.following.get(userId) ?? [])])) {
      const list = this.tweets.get(user) ?? [];
      push(list, list.length - 1);
    }
    while (feed.length < 10 && heap.size()) {
      const { id, list, i } = heap.pop();
      feed.push(id);
      push(list, i - 1);                     // the tweet before it, by the same user
    }
    return feed;
  }
  follow(followerId, followeeId) {
    if (!this.following.has(followerId)) this.following.set(followerId, new Set());
    this.following.get(followerId).add(followeeId);
  }
  unfollow(followerId, followeeId) { this.following.get(followerId)?.delete(followeeId); }
}
```
- **Time: feed O(f log f).**
- **Space: O(t).**

**Why this works:** every user's list is in time order, so the newest unread tweet is always one of the list ends, and the heap picks it. Only up to 10 tweets are taken, however many exist. The set removes the user's own id if they follow themselves, so no tweet appears twice. `f` is the number of people followed and `t` the number of tweets.

**How to choose:** Start with the maps and say what each operation costs. Then describe the feed as "merge k sorted lists, stop after 10". A real service would prepare feeds in advance when a tweet is posted: mention that trade-off only if the interviewer asks about scale.

**Edge cases:** a user with no tweets, unfollowing someone you do not follow, following yourself, fewer than 10 tweets.

---

## 200. Design Add and Search Words Data Structure (Medium), Pattern: Trie with Backtracking (Design)

**Problem:** Design `addWord(word)` and `search(word)`. In a search, a dot `.` stands for any one letter.
After adding `"bad"` and `"dad"`: `search("pad") → false`, `search(".ad") → true`, `search("b..") → true`

**Approach 1, simple: words grouped by length, compare each one.**
```js
class WordDictionaryList {
  constructor() { this.byLength = new Map(); }
  addWord(word) {
    if (!this.byLength.has(word.length)) this.byLength.set(word.length, new Set());
    this.byLength.get(word.length).add(word);
  }
  search(word) {
    const words = this.byLength.get(word.length) ?? new Set();
    return [...words].some((w) => [...word].every((ch, i) => ch === '.' || ch === w[i]));
  }
}
```
- **Time: search O(n · m).**
- **Space: O(total letters).**

**Approach 2, optimal: trie, a dot tries every child.**
```js
class WordDictionary {
  constructor() { this.root = { children: new Map(), end: false }; }
  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), end: false });
      node = node.children.get(ch);
    }
    node.end = true;
  }
  search(word) {
    const find = (node, i) => {
      if (i === word.length) return node.end;                    // a word must end here, not only pass through
      if (word[i] !== '.') { const child = node.children.get(word[i]); return !!child && find(child, i + 1); }
      for (const child of node.children.values()) if (find(child, i + 1)) return true;
      return false;
    };
    return find(this.root, 0);
  }
}
```
- **Time: add O(m), search O(m) without dots.**
- **Space: O(total letters).**

**Why this works:** a letter leaves one way to go, and a dot leaves up to 26, so the search branches only at dots. All words with the same beginning share one path, and a beginning that no word has ends the search at once. With only dots, the search may visit the whole trie.

**How to choose:** Give the trie. The list grouped by length is a respectable first answer, and it can even be faster for searches with many dots. Give the worst case honestly: O(26^dots · m), limited by the size of the trie.

**Edge cases:** a search that is only the beginning of a word (false), only dots, a word added twice, a search longer than every word.

---

## 201. Detect Squares (Medium), Pattern: Fix the Diagonal, Look Up the Rest (Design)

**Problem:** Design `add([x, y])`, which stores a point (the same point may be added again), and `count([x, y])`, which returns how many squares with sides parallel to the axes can be made from this point and three stored ones. A square must have an area, and points added twice count twice.
After adding `[3,10]`, `[11,2]`, `[3,2]`: `count([11,10]) → 1`

**Approach 1, brute force: try all triples of stored points.**
```js
class DetectSquaresBrute {
  constructor() { this.points = []; }
  add(point) { this.points.push(point); }
  count([x, y]) {
    const p = this.points;
    let total = 0;
    for (const [a, b] of p) {                                    // the opposite corner
      if (Math.abs(a - x) !== Math.abs(b - y) || a === x) continue;
      for (const [c, d] of p) if (c === x && d === b) for (const [e, f] of p) if (e === a && f === y) total++;
    }
    return total;
  }
}
```
- **Time: count O(n³).**
- **Space: O(n).**

**Approach 2, optimal: list of points and a map of counts.**
```js
class DetectSquares {
  constructor() { this.points = []; this.countOf = new Map(); }
  add([x, y]) {
    this.points.push([x, y]);
    const key = `${x},${y}`;
    this.countOf.set(key, (this.countOf.get(key) ?? 0) + 1);
  }
  count([x, y]) {
    let total = 0;
    for (const [a, b] of this.points) {
      if (a === x || Math.abs(a - x) !== Math.abs(b - y)) continue;   // not the opposite corner of a square
      total += (this.countOf.get(`${x},${b}`) ?? 0) * (this.countOf.get(`${a},${y}`) ?? 0);
    }
    return total;
  }
}
```
- **Time: add O(1), count O(n).**
- **Space: O(n).**

**Why this works:** a square with sides parallel to the axes is fixed by two opposite corners. The list contains repeated points as often as they were added, so the opposite corner is counted correctly, and the map gives the number of ways to choose the other two.

**How to choose:** Give the second version, and explain why you go through the **opposite** corner: any other corner still leaves two possible squares. Then point out the array key: `[1,2]` as a `Map` key compares by identity, so it has to become text.

**Edge cases:** points added twice, the queried point itself being stored (it does not count), points in one line, a "square" with side 0.

---

## 202. IPO (Hard), Pattern: Sort by Cost, Heap by Profit

**Problem:** You have `w` money and may finish at most `k` projects, one after the other. Project `i` needs `capital[i]` to start, and gives `profits[i]` when it is done. The capital is not spent. Return the most money you can end up with.
`k = 2, w = 0, profits = [1,2,3], capital = [0,1,1] → 4`

**Approach 1, brute force: search all affordable projects each time.**
```js
function findMaximizedCapitalScan(k, w, profits, capital) {
  const done = new Set();
  for (; k > 0; k--) {
    let best = -1;
    for (let i = 0; i < profits.length; i++) if (!done.has(i) && capital[i] <= w && (best < 0 || profits[i] > profits[best])) best = i;
    if (best < 0) break;
    done.add(best);
    w += profits[best];
  }
  return w;
}
```
- **Time: O(k · n).**
- **Space: O(n).**

**Approach 2, optimal: sorted by capital, max-heap of profits.**
```js
function findMaximizedCapital(k, w, profits, capital) {
  const byCapital = capital.map((c, i) => [c, profits[i]]).sort((a, b) => a[0] - b[0]);
  const affordable = new MinHeap((a, b) => b - a);                  // largest profit on top
  let next = 0;
  for (; k > 0; k--) {
    while (next < byCapital.length && byCapital[next][0] <= w) affordable.push(byCapital[next++][1]);
    if (!affordable.size()) break;                                  // nothing can be started
    w += affordable.pop();
  }
  return w;
}
```
- **Time: O((n + k) log n).**
- **Space: O(n).**

**Why this works:** profits are never negative, so your money never goes down, and a project you could afford stays affordable. Doing the best affordable one first leaves at least as many choices as any other order. The sorted list is read only once, because the money only grows.

**How to choose:** Give the heap version. The structure "sort by when it becomes available, heap by how good it is" appears often: Meeting Rooms, task scheduling, Minimum Interval to Include Each Query. Say the greedy argument in one sentence.

**Edge cases:** nothing affordable at the start, `k` larger than the number of projects, projects with profit 0.

---

## 203. Word Search II (Hard), Pattern: Trie Plus Grid Backtracking

**Problem:** Return all words from `words` that can be found on `board`. A word follows neighbouring cells (up, down, left, right) and uses no cell twice.
`board = [["o","a"],["t","e"]], words = ["oat","tea"] → ["tea"]`

**Approach 1, brute force: run Word Search for each word.**
```js
function findWordsEach(board, words) {
  const exists = (word) => {
    const walk = (r, c, i) => {
      if (board[r]?.[c] !== word[i]) return false;
      if (i === word.length - 1) return true;
      const ch = board[r][c];
      board[r][c] = '#';
      const found = walk(r + 1, c, i + 1) || walk(r - 1, c, i + 1) || walk(r, c + 1, i + 1) || walk(r, c - 1, i + 1);
      board[r][c] = ch;
      return found;
    };
    return board.some((row, r) => row.some((_, c) => walk(r, c, 0)));
  };
  return words.filter(exists);
}
```
- **Time: O(w · m · n · 3ᴸ).**
- **Space: O(L).**

**Approach 2, optimal: one walk of the board with a trie of all words.**
```js
function findWords(board, words) {
  const root = new Map();
  for (const word of words) {
    let node = root;
    for (const ch of word) { if (!node.has(ch)) node.set(ch, new Map()); node = node.get(ch); }
    node.word = word;                                      // the whole word, stored where it ends
  }
  const out = [];
  const walk = (r, c, parent) => {
    const ch = board[r]?.[c], node = parent.get(ch);
    if (!node) return;                                     // off the board, a used cell, or no word goes on like this
    if (node.word) { out.push(node.word); node.word = null; }   // found: do not report it again
    board[r][c] = '#';
    walk(r + 1, c, node); walk(r - 1, c, node); walk(r, c + 1, node); walk(r, c - 1, node);
    board[r][c] = ch;
    if (!node.size && !node.word) parent.delete(ch);       // nothing left below: never come here again
  };
  board.forEach((row, r) => row.forEach((_, c) => walk(r, c, root)));
  return out;
}
```
- **Time: O(m · n · 3ᴸ).**
- **Space: O(total letters).**

**Why this works:** the walk follows a path only while some word still begins that way, so all words are searched together, and the number of words no longer multiplies the time. Deleting finished branches makes later walks even shorter. `L` is the length of the longest word: after the first step there are at most 3 ways to go, since you cannot step back.

**How to choose:** Give the trie version, and build it up from Word Search so that only one new idea is left to explain. Storing the word at its last node saves you from carrying the path along. Mention the pruning at the end even if you do not have time to write it: on hard inputs it makes the largest difference.

**Edge cases:** a word that is the beginning of another one, a word that appears twice on the board, one cell, words that use a cell twice (not allowed).

---

## Summary table (Part 15)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 194 | Kth Largest Element in a Stream | Min-heap with the k largest numbers | O(log k) per add | O(k) | "k-th largest" + "stream" |
| 195 | Last Stone Weight | Max-heap | O(n log n) | O(n) | "the two heaviest, repeatedly" |
| 196 | K Closest Points to Origin | Max-heap with the k closest | O(n log k) | O(k) | "k closest" |
| 197 | Task Scheduler | Formula from the most frequent letter | O(n) | O(1) | "cooldown", "at least n apart" |
| 198 | Find K Pairs with Smallest Sums | Heap with the next pair of every row | O(k log k) | O(k) | "sorted arrays" + "k smallest sums" |
| 199 | Design Twitter | One list per user, heap of their newest tweets | feed O(f log f) | O(t) | "news feed", "most recent 10" |
| 200 | Design Add and Search Words Data Structure | Trie, a dot tries every child | add O(m), search O(m) without dots | O(total letters) | "wildcard search" |
| 201 | Detect Squares | List of points and a map of counts | add O(1), count O(n) | O(n) | "count squares", "axis-aligned" |
| 202 | IPO | Sorted by capital, max-heap of profits | O((n + k) log n) | O(n) | "at most k projects, maximise" |
| 203 | Word Search II | One walk of the board with a trie of all words | O(m · n · 3ᴸ) | O(total letters) | "find all words on the board" |
