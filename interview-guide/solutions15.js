// Tested code for GUIDE-15.md. Run it with: node interview-guide/solutions15.js
const { MinHeap } = require('./heap');
const { rand, ri, arr, word, sorted, agree, agreeClasses, anyOrder } = require('./random');

// 194. Kth Largest Element in a Stream
class KthLargestSorted {
  constructor(k, nums) { this.k = k; this.nums = [...nums].sort((a, b) => b - a); }
  add(val) {
    let i = this.nums.findIndex((x) => x < val);
    if (i === -1) i = this.nums.length;
    this.nums.splice(i, 0, val);
    return this.nums[this.k - 1];
  }
}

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

// 195. Last Stone Weight
function lastStoneWeightSort(stones) {
  const left = [...stones];
  while (left.length > 1) {
    left.sort((a, b) => a - b);
    const diff = left.pop() - left.pop();
    if (diff) left.push(diff);
  }
  return left[0] ?? 0;
}

function lastStoneWeight(stones) {
  const heap = new MinHeap((a, b) => b - a);       // reversed comparison: the largest is on top
  for (const s of stones) heap.push(s);
  while (heap.size() > 1) {
    const diff = heap.pop() - heap.pop();          // the heavier one comes out first
    if (diff) heap.push(diff);
  }
  return heap.peek() ?? 0;
}

// 196. K Closest Points to Origin
function kClosestSort(points, k) {
  const dist = ([x, y]) => x * x + y * y;
  return [...points].sort((a, b) => dist(a) - dist(b)).slice(0, k);
}

function kClosest(points, k) {
  const dist = ([x, y]) => x * x + y * y;
  const heap = new MinHeap((a, b) => dist(b) - dist(a));      // the farthest is on top
  for (const p of points) {
    heap.push(p);
    if (heap.size() > k) heap.pop();
  }
  return heap.items;                                          // the k closest, in heap order
}

// 197. Task Scheduler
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

function leastInterval(tasks, n) {
  const count = new Map();
  for (const t of tasks) count.set(t, (count.get(t) ?? 0) + 1);
  const max = Math.max(...count.values());
  const ties = [...count.values()].filter((c) => c === max).length;
  return Math.max(tasks.length, (max - 1) * (n + 1) + ties);
}

// 198. Find K Pairs with Smallest Sums
function kSmallestPairsSort(nums1, nums2, k) {
  return nums1.flatMap((u) => nums2.map((v) => [u, v])).sort((a, b) => a[0] + a[1] - b[0] - b[1]).slice(0, k);
}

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

// 199. Design Twitter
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

// 200. Design Add and Search Words Data Structure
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

// 201. Detect Squares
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

// 202. IPO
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

// 203. Word Search II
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

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agreeClasses([KthLargestSorted, KthLargest], () => [3, arr(ri(2, 6), 0, 20)], () => Array.from({ length: 12 }, () => ['add', [ri(0, 25)]]));
agree([lastStoneWeightSort, lastStoneWeight], () => [arr(ri(1, 9), 1, 20)]);
agree([kClosestSort, kClosest], () => { const p = Array.from({ length: ri(1, 8) }, () => arr(2, -9, 9)); return [p, ri(1, p.length)]; }, (list) => list.map(([x, y]) => x * x + y * y).sort((a, b) => a - b));
agree([leastIntervalHeap, leastInterval], () => [[...word(ri(1, 12), 'ABCD')], ri(0, 4)], undefined, 600);
agree([kSmallestPairsSort, kSmallestPairs], () => [sorted(arr(ri(1, 5), 0, 20)), sorted(arr(ri(1, 5), 0, 20)), ri(1, 10)], (list) => list.map(([a, b]) => a + b).sort((a, b) => a - b));
agreeClasses([TwitterSort, Twitter], () => [], () => Array.from({ length: 40 }, (_, i) => [['postTweet', [ri(1, 3), i]], ['getNewsFeed', [ri(1, 3)]], ['follow', [ri(1, 3), ri(1, 3)]], ['unfollow', [ri(1, 3), ri(1, 3)]]][ri(0, 3)]));
agreeClasses([WordDictionaryList, WordDictionary], () => [], () => Array.from({ length: 25 }, () => (rand() < 0.4 ? ['addWord', [word(ri(1, 4), 'ab')]] : ['search', [word(ri(1, 4), 'ab.')]])));
agreeClasses([DetectSquaresBrute, DetectSquares], () => [], () => Array.from({ length: 30 }, () => [rand() < 0.7 ? 'add' : 'count', [arr(2, 0, 3)]]));
agree([findMaximizedCapitalScan, findMaximizedCapital], () => { const n = ri(1, 7); return [ri(1, 5), ri(0, 4), arr(n, 0, 6), arr(n, 0, 9)]; });
agree([findWordsEach, findWords], () => { const cols = ri(1, 3); return [Array.from({ length: ri(1, 3) }, () => [...word(cols, 'ab')]), [...new Set(Array.from({ length: ri(1, 5) }, () => word(ri(1, 4), 'ab')))]]; }, anyOrder);

console.log('All Part 15 solutions pass (194-203, every approach agrees on random inputs).');
