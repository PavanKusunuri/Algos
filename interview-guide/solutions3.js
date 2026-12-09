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

console.log('All part-3 solutions pass.');
module.exports = { levelOrder, isValidBST, searchRotated, numIslands, topKFrequent, coinChange, LRUCache, moveZeroes };
