// Runnable solutions for GUIDE-3.md.  Run:  node interview-guide/solutions3.js
const assert = require('assert');

class TreeNode {
  constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}

// 20. Binary Tree Level Order Traversal (BFS) ---------------------------------
function levelOrder(root) {
  if (!root) return [];
  const result = [];
  let queue = [root];
  while (queue.length) {
    const next = [];
    const level = [];
    for (const node of queue) {
      level.push(node.val);
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    result.push(level);
    queue = next;
  }
  return result;
}

// 21. Validate Binary Search Tree ---------------------------------------------
function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
}

// 22. Search in Rotated Sorted Array ------------------------------------------
function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {               // left half is sorted
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {                                   // right half is sorted
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}

// 23. Number of Islands (DFS flood fill) --------------------------------------
function numIslands(grid) {
  if (!grid.length) return 0;
  const rows = grid.length, cols = grid[0].length;
  const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));
  let count = 0;
  const sink = (r0, c0) => {                   // iterative DFS: no recursion-depth limit
    const stack = [[r0, c0]];
    seen[r0][c0] = true;
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === '1' && !seen[nr][nc]) {
          seen[nr][nc] = true;
          stack.push([nr, nc]);
        }
      }
    }
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (grid[r][c] === '1' && !seen[r][c]) { count++; sink(r, c); }
  return count;
}

// 24. Top K Frequent Elements (bucket sort) -----------------------------------
function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, f] of freq) buckets[f].push(n);
  const out = [];
  for (let f = buckets.length - 1; f > 0 && out.length < k; f--)
    for (const n of buckets[f]) { if (out.length < k) out.push(n); }
  return out;
}

// 25. Coin Change (bottom-up DP) ----------------------------------------------
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const coin of coins)
      if (coin <= a) dp[a] = Math.min(dp[a], dp[a - coin] + 1);
  return dp[amount] === Infinity ? -1 : dp[amount];
}

// 26. LRU Cache (Map keeps insertion order) -----------------------------------
class LRUCache {
  constructor(capacity) { this.capacity = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);          // refresh recency: remove and re-insert at the end
    this.map.set(key, val);
    return val;
  }
  put(key, val) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size === this.capacity) this.map.delete(this.map.keys().next().value); // evict oldest
    this.map.set(key, val);
  }
}

// 27. Move Zeroes (in place) ----------------------------------------------------
function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}

// Tests -------------------------------------------------------------------------
const tree = new TreeNode(3, new TreeNode(9), new TreeNode(20, new TreeNode(15), new TreeNode(7)));
assert.deepStrictEqual(levelOrder(tree), [[3], [9, 20], [15, 7]]);
assert.deepStrictEqual(levelOrder(null), []);

assert.strictEqual(isValidBST(new TreeNode(2, new TreeNode(1), new TreeNode(3))), true);
assert.strictEqual(isValidBST(new TreeNode(5, new TreeNode(1), new TreeNode(4, new TreeNode(3), new TreeNode(6)))), false);
// classic trap: 3 is in 5's right subtree but is less than 5
assert.strictEqual(isValidBST(new TreeNode(5, new TreeNode(4), new TreeNode(6, new TreeNode(3), new TreeNode(7)))), false);
assert.strictEqual(isValidBST(new TreeNode(2, new TreeNode(2), null)), false); // duplicates not allowed
assert.strictEqual(isValidBST(null), true);

assert.strictEqual(searchRotated([4, 5, 6, 7, 0, 1, 2], 0), 4);
assert.strictEqual(searchRotated([4, 5, 6, 7, 0, 1, 2], 3), -1);
assert.strictEqual(searchRotated([1], 0), -1);
assert.strictEqual(searchRotated([1], 1), 0);
assert.strictEqual(searchRotated([3, 1], 1), 1);
assert.strictEqual(searchRotated([5, 1, 3], 5), 0);

assert.strictEqual(numIslands([
  ['1', '1', '0', '0', '0'],
  ['1', '1', '0', '0', '0'],
  ['0', '0', '1', '0', '0'],
  ['0', '0', '0', '1', '1'],
]), 3);
assert.strictEqual(numIslands([['0']]), 0);
assert.strictEqual(numIslands([]), 0);

assert.deepStrictEqual(topKFrequent([1, 1, 1, 2, 2, 3], 2).sort(), [1, 2]);
assert.deepStrictEqual(topKFrequent([1], 1), [1]);

assert.strictEqual(coinChange([1, 2, 5], 11), 3);
assert.strictEqual(coinChange([2], 3), -1);
assert.strictEqual(coinChange([1], 0), 0);
assert.strictEqual(coinChange([186, 419, 83, 408], 6249), 20);

const lru = new LRUCache(2);
lru.put(1, 1); lru.put(2, 2);
assert.strictEqual(lru.get(1), 1);
lru.put(3, 3);                       // evicts key 2
assert.strictEqual(lru.get(2), -1);
lru.put(4, 4);                       // evicts key 1
assert.strictEqual(lru.get(1), -1);
assert.strictEqual(lru.get(3), 3);
assert.strictEqual(lru.get(4), 4);
lru.put(3, 30);                      // update refreshes recency
lru.put(5, 5);                       // evicts 4, not 3
assert.strictEqual(lru.get(4), -1);
assert.strictEqual(lru.get(3), 30);

assert.deepStrictEqual(moveZeroes([0, 1, 0, 3, 12]), [1, 3, 12, 0, 0]);
assert.deepStrictEqual(moveZeroes([0]), [0]);
assert.deepStrictEqual(moveZeroes([1, 2]), [1, 2]);

// ---------------------------------------------------------------------------
// Other ways to solve the questions above, as shown in the guide
// ---------------------------------------------------------------------------

// 20. Binary Tree Level Order Traversal
function levelOrderDFS(root) {
  const levels = [];
  (function walk(node, depth) {
    if (!node) return;
    (levels[depth] ??= []).push(node.val);      // the first node at this depth starts the list
    walk(node.left, depth + 1);
    walk(node.right, depth + 1);
  })(root, 0);
  return levels;
}

// 21. Validate Binary Search Tree
function isValidBSTInorder(root) {
  let prev = -Infinity;
  return (function walk(node) {
    if (!node) return true;
    if (!walk(node.left)) return false;
    if (node.val <= prev) return false;
    prev = node.val;
    return walk(node.right);
  })(root);
}

// 22. Search in Rotated Sorted Array
const searchRotatedScan = (nums, target) => nums.indexOf(target);
function searchRotatedPivot(nums, target) {
  const n = nums.length;
  let lo = 0, hi = n - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid; }
  const start = lo;                             // index of the smallest value
  lo = 0; hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, real = (mid + start) % n;
    if (nums[real] === target) return real;
    if (nums[real] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

// 23. Number of Islands
function numIslandsRecursive(grid) {
  const g = grid.map((row) => [...row]);        // work on a copy
  const sink = (r, c) => {
    if (g[r]?.[c] !== '1') return 0;            // off the grid, water, or already sunk
    g[r][c] = '0';
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
    return 1;
  };
  return g.reduce((sum, row, r) => row.reduce((s, _, c) => s + sink(r, c), sum), 0);
}

// 24. Top K Frequent Elements
function topKFrequentSort(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);
  return [...freq].sort((a, b) => b[1] - a[1]).slice(0, k).map(([n]) => n);
}

// 25. Coin Change
function coinChangeMemo(coins, amount) {
  const memo = new Map([[0, 0]]);
  const fewest = (a) => {
    if (a < 0) return Infinity;
    if (!memo.has(a)) memo.set(a, Math.min(...coins.map((c) => fewest(a - c) + 1)));
    return memo.get(a);
  };
  const best = fewest(amount);
  return best === Infinity ? -1 : best;
}

// 26. LRU Cache
class LRUCacheList {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();                       // key -> node
    this.old = {}; this.recent = {};            // fake ends: old side <-> ... <-> recent side
    this.old.next = this.recent; this.recent.prev = this.old;
  }
  _unlink(n) { n.prev.next = n.next; n.next.prev = n.prev; }
  _append(n) { n.prev = this.recent.prev; n.next = this.recent; n.prev.next = n; this.recent.prev = n; }
  get(key) {
    const n = this.map.get(key);
    if (!n) return -1;
    this._unlink(n); this._append(n);           // just used: move it to the recent side
    return n.val;
  }
  put(key, val) {
    if (this.map.has(key)) this._unlink(this.map.get(key));
    else if (this.map.size === this.capacity) {
      const oldest = this.old.next;
      this._unlink(oldest); this.map.delete(oldest.key);
    }
    const n = { key, val };
    this.map.set(key, n); this._append(n);
  }
}

// 27. Move Zeroes
function moveZeroesCopy(nums) {
  const kept = nums.filter((x) => x !== 0);
  for (let i = 0; i < nums.length; i++) nums[i] = i < kept.length ? kept[i] : 0;
  return nums;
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

const treeOf = (n, val) => (n <= 0 ? null : ((l) => new TreeNode(val(), treeOf(l, val), treeOf(n - 1 - l, val)))(ri(0, n - 1)));
const bstOf = (vals) => { if (!vals.length) return null; const m = ri(0, vals.length - 1); return new TreeNode(vals[m], bstOf(vals.slice(0, m)), bstOf(vals.slice(m + 1))); };
for (let t = 0; t < 300; t++) {
  const tree = treeOf(ri(0, 7), () => ri(0, 9));
  assert.deepStrictEqual(levelOrderDFS(tree), levelOrder(tree));
  assert.strictEqual(isValidBSTInorder(tree), isValidBST(tree));
  const bst = bstOf([...new Set(arr(ri(0, 8), 0, 30))].sort((a, b) => a - b));
  assert.strictEqual(isValidBST(bst), true); assert.strictEqual(isValidBSTInorder(bst), true);
}
agree([searchRotated, searchRotatedScan, searchRotatedPivot], () => {
  const a = [...new Set(arr(ri(1, 9), 0, 15))].sort((x, y) => x - y), k = ri(0, a.length - 1);
  return [[...a.slice(k), ...a.slice(0, k)], ri(0, 15)];
});
agree([numIslands, numIslandsRecursive], () => { const c = ri(1, 5); return [Array.from({ length: ri(1, 5) }, () => [...word(c, '01')])]; });
for (let t = 0; t < 300; t++) {                       // ties may come out in any order, so compare the counts
  const nums = arr(ri(1, 12), 0, 5), k = ri(1, new Set(nums).size), counts = (vs) => vs.map((v) => nums.filter((x) => x === v).length);
  assert.deepStrictEqual(counts(topKFrequentSort(nums, k)), counts(topKFrequent(nums, k)));
}
agree([coinChange, coinChangeMemo], () => [[...new Set(arr(ri(1, 3), 1, 7))], ri(0, 25)]);
for (let t = 0; t < 100; t++) {
  const cap = ri(1, 3), a = new LRUCache(cap), b = new LRUCacheList(cap);
  for (let i = 0; i < 40; i++) { const key = ri(0, 5); if (rand() < 0.5) assert.strictEqual(b.get(key), a.get(key)); else { a.put(key, i); b.put(key, i); } }
}
agree([moveZeroes, moveZeroesCopy], () => [arr(ri(0, 9), 0, 3)]);

console.log('All part-3 solutions pass.');
module.exports = { levelOrder, isValidBST, searchRotated, numIslands, topKFrequent, coinChange, LRUCache, moveZeroes };
