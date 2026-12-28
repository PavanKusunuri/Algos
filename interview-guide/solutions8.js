// Runnable solutions for GUIDE-8.md (questions 86-100).  Run:  node interview-guide/solutions8.js
// Each question has its brute force (or simpler version) and its optimal answer. Fixed examples check
// both, and a seeded random test checks that they agree on generated inputs.
const assert = require('assert');

class TreeNode { constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
// Level-order array (null for a missing child) to a tree, and back.
function tree(arr) {
  if (!arr.length || arr[0] == null) return null;
  const root = new TreeNode(arr[0]), q = [root];
  for (let i = 1, k = 0; i < arr.length; k++) {
    const node = q[k];
    if (arr[i] != null) q.push((node.left = new TreeNode(arr[i]))); i++;
    if (i < arr.length && arr[i] != null) q.push((node.right = new TreeNode(arr[i]))); i++;
  }
  return root;
}
function levels(root) {
  const out = [], q = [root];
  for (let i = 0; i < q.length; i++) { const n = q[i]; out.push(n ? n.val : null); if (n) q.push(n.left, n.right); }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
const findNode = (root, val) => { for (let n = root; n;) { if (n.val === val) return n; n = val < n.val ? n.left : n.right; } return null; };
function bstInsert(root, v) { if (!root) return new TreeNode(v); if (v < root.val) root.left = bstInsert(root.left, v); else root.right = bstInsert(root.right, v); return root; }

// A small binary heap with a comparator (used by 100).
class Heap {
  constructor(cmp) { this.a = []; this.cmp = cmp; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    for (let i = a.length - 1; i > 0;) { const p = (i - 1) >> 1; if (this.cmp(a[i], a[p]) >= 0) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.cmp(a[l], a[m]) < 0) m = l;
        if (r < a.length && this.cmp(a[r], a[m]) < 0) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]]; i = m;
      }
    }
    return top;
  }
}

// 86. Diameter of Binary Tree ------------------------------------------------
const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
function diameterBrute(root) {
  if (!root) return 0;
  const through = height(root.left) + height(root.right);
  return Math.max(through, diameterBrute(root.left), diameterBrute(root.right));
}
function diameterOfBinaryTree(root) {
  let best = 0;
  const depth = (node) => {
    if (!node) return 0;
    const l = depth(node.left), r = depth(node.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  depth(root);
  return best;
}

// 87. Lowest Common Ancestor of a BST ----------------------------------------
function lcaPaths(root, p, q) {
  const path = (node, target, acc = []) => {
    if (!node) return null;
    acc.push(node);
    if (node === target) return acc.slice();
    const found = path(node.left, target, acc) || path(node.right, target, acc);
    acc.pop();
    return found;
  };
  const a = path(root, p), b = path(root, q);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a[i - 1];
}
function lowestCommonAncestor(root, p, q) {
  let node = root;
  while (node) {
    if (p.val < node.val && q.val < node.val) node = node.left;
    else if (p.val > node.val && q.val > node.val) node = node.right;
    else return node;
  }
  return null;
}

// 88. Kth Smallest Element in a BST ------------------------------------------
function kthSmallestSort(root, k) {
  const vals = [];
  const walk = (n) => { if (n) { vals.push(n.val); walk(n.left); walk(n.right); } };
  walk(root);
  return vals.sort((a, b) => a - b)[k - 1];
}
function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
}

// 89. Binary Tree Right Side View --------------------------------------------
function rightSideViewLevels(root) {
  const levels = [];
  const walk = (n, d) => { if (!n) return; (levels[d] ||= []).push(n.val); walk(n.left, d + 1); walk(n.right, d + 1); };
  walk(root, 0);
  return levels.map((lv) => lv[lv.length - 1]);
}
function rightSideView(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level[level.length - 1].val);
    const next = [];
    for (const n of level) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); }
    level = next;
  }
  return out;
}

// 90. Construct Binary Tree from Preorder and Inorder ------------------------
function buildTreeSlice(preorder, inorder) {
  if (!preorder.length) return null;
  const root = new TreeNode(preorder[0]);
  const mid = inorder.indexOf(preorder[0]);
  root.left = buildTreeSlice(preorder.slice(1, mid + 1), inorder.slice(0, mid));
  root.right = buildTreeSlice(preorder.slice(mid + 1), inorder.slice(mid + 1));
  return root;
}
function buildTree(preorder, inorder) {
  const pos = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const val = preorder[next++];
    const node = new TreeNode(val);
    node.left = build(lo, pos.get(val) - 1);
    node.right = build(pos.get(val) + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}

// 91. Clone Graph ------------------------------------------------------------
function cloneGraph(node) {
  if (!node) return null;
  const copies = new Map();
  const clone = (n) => {
    if (copies.has(n)) return copies.get(n);
    const c = { val: n.val, neighbors: [] };
    copies.set(n, c);
    for (const nb of n.neighbors) c.neighbors.push(clone(nb));
    return c;
  };
  return clone(node);
}

// 92. Pacific Atlantic Water Flow --------------------------------------------
function pacificAtlanticBrute(h) {
  const m = h.length, n = h[0].length, out = [];
  const reaches = (sr, sc) => {
    const seen = new Set([sr * n + sc]), stack = [[sr, sc]];
    let pac = false, atl = false;
    while (stack.length) {
      const [r, c] = stack.pop();
      if (r === 0 || c === 0) pac = true;
      if (r === m - 1 || c === n - 1) atl = true;
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr < 0 || nc < 0 || nr >= m || nc >= n || seen.has(nr * n + nc) || h[nr][nc] > h[r][c]) continue;
        seen.add(nr * n + nc); stack.push([nr, nc]);
      }
    }
    return pac && atl;
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (reaches(r, c)) out.push([r, c]);
  return out;
}
function pacificAtlantic(h) {
  const m = h.length, n = h[0].length;
  const fill = (starts) => {
    const seen = Array.from({ length: m }, () => new Array(n).fill(false));
    const stack = starts.filter(([r, c]) => !seen[r][c] && (seen[r][c] = true));
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr < 0 || nc < 0 || nr >= m || nc >= n || seen[nr][nc] || h[nr][nc] < h[r][c]) continue;
        seen[nr][nc] = true; stack.push([nr, nc]);
      }
    }
    return seen;
  };
  const pac = [], atl = [];
  for (let r = 0; r < m; r++) { pac.push([r, 0]); atl.push([r, n - 1]); }
  for (let c = 0; c < n; c++) { pac.push([0, c]); atl.push([m - 1, c]); }
  const P = fill(pac), A = fill(atl), out = [];
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (P[r][c] && A[r][c]) out.push([r, c]);
  return out;
}

// 93. Number of Connected Components -----------------------------------------
function countComponentsDFS(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const seen = new Array(n).fill(false);
  let count = 0;
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    count++;
    const stack = [s]; seen[s] = true;
    while (stack.length) for (const v of adj[stack.pop()]) if (!seen[v]) { seen[v] = true; stack.push(v); }
  }
  return count;
}
function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  let count = n;
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) { parent[ra] = rb; count--; }
  }
  return count;
}

// 94. Unique Paths -----------------------------------------------------------
function uniquePathsBrute(m, n) {
  if (m === 1 || n === 1) return 1;
  return uniquePathsBrute(m - 1, n) + uniquePathsBrute(m, n - 1);
}
function uniquePathsTable(m, n) {
  const dp = Array.from({ length: m }, () => new Array(n).fill(1));
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
  return dp[m - 1][n - 1];
}
function uniquePaths(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) row[c] += row[c - 1];
  return row[n - 1];
}

// 95. Decode Ways ------------------------------------------------------------
function numDecodingsBrute(s, i = 0) {
  if (i === s.length) return 1;
  if (s[i] === '0') return 0;
  let ways = numDecodingsBrute(s, i + 1);
  if (i + 1 < s.length && +s.slice(i, i + 2) <= 26) ways += numDecodingsBrute(s, i + 2);
  return ways;
}
function numDecodings(s) {
  let prev2 = 1, prev1 = s[0] === '0' ? 0 : 1;
  for (let i = 1; i < s.length; i++) {
    let cur = 0;
    if (s[i] !== '0') cur += prev1;
    const two = +s.slice(i - 1, i + 1);
    if (s[i - 1] !== '0' && two <= 26) cur += prev2;
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}

// 96. Longest Palindromic Substring ------------------------------------------
function longestPalindromeBrute(s) {
  const isPal = (l, r) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };
  let best = '';
  for (let i = 0; i < s.length; i++)
    for (let j = i; j < s.length; j++) if (j - i + 1 > best.length && isPal(i, j)) best = s.slice(i, j + 1);
  return best;
}
function longestPalindrome(s) {
  let start = 0, len = 0;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > len) { start = l + 1; len = r - l - 1; }
  };
  for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }
  return s.slice(start, start + len);
}

// 97. Edit Distance ----------------------------------------------------------
function minDistanceBrute(a, b, i = 0, j = 0) {
  if (i === a.length) return b.length - j;
  if (j === b.length) return a.length - i;
  if (a[i] === b[j]) return minDistanceBrute(a, b, i + 1, j + 1);
  return 1 + Math.min(
    minDistanceBrute(a, b, i + 1, j),
    minDistanceBrute(a, b, i, j + 1),
    minDistanceBrute(a, b, i + 1, j + 1));
}
function minDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    prev = cur;
  }
  return prev[b.length];
}

// 98. Permutations -----------------------------------------------------------
function permuteInsert(nums) {
  let perms = [[]];
  for (const x of nums) {
    const next = [];
    for (const p of perms) for (let i = 0; i <= p.length; i++) next.push([...p.slice(0, i), x, ...p.slice(i)]);
    perms = next;
  }
  return perms;
}
function permute(nums) {
  const out = [], path = [], used = new Array(nums.length).fill(false);
  const backtrack = () => {
    if (path.length === nums.length) { out.push(path.slice()); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(nums[i]);
      backtrack();
      path.pop(); used[i] = false;
    }
  };
  backtrack();
  return out;
}

// 99. Word Search ------------------------------------------------------------
function existCopy(board, word) {
  const m = board.length, n = board[0].length;
  const dfs = (r, c, k, seen) => {
    if (k === word.length) return true;
    if (r < 0 || c < 0 || r >= m || c >= n || seen.has(r * n + c) || board[r][c] !== word[k]) return false;
    const next = new Set(seen).add(r * n + c);
    return dfs(r + 1, c, k + 1, next) || dfs(r - 1, c, k + 1, next) || dfs(r, c + 1, k + 1, next) || dfs(r, c - 1, k + 1, next);
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (dfs(r, c, 0, new Set())) return true;
  return false;
}
function exist(board, word) {
  const m = board.length, n = board[0].length;
  const dfs = (r, c, k) => {
    if (k === word.length) return true;
    if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] !== word[k]) return false;
    const ch = board[r][c];
    board[r][c] = '#';
    const found = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);
    board[r][c] = ch;
    return found;
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (dfs(r, c, 0)) return true;
  return false;
}

// 100. Find Median from Data Stream ------------------------------------------
class MedianFinderSorted {
  constructor() { this.a = []; }
  addNum(x) {
    let i = this.a.length;
    while (i > 0 && this.a[i - 1] > x) i--;
    this.a.splice(i, 0, x);
  }
  findMedian() {
    const a = this.a, n = a.length;
    return n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2;
  }
}
class MedianFinder {
  constructor() {
    this.low = new Heap((a, b) => b - a);
    this.high = new Heap((a, b) => a - b);
  }
  addNum(x) {
    this.low.push(x);
    this.high.push(this.low.pop());
    if (this.high.size > this.low.size) this.low.push(this.high.pop());
  }
  findMedian() {
    return this.low.size > this.high.size ? this.low.peek() : (this.low.peek() + this.high.peek()) / 2;
  }
}

// ---- tests ------------------------------------------------------------------
let seed = 2024;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const randomBST = (n) => shuffle(Array.from({ length: n }, (_, i) => i * 2)).reduce((r, v) => bstInsert(r, v), null);
const randomTree = (n) => { // random shape, unique values 1..n
  if (!n) return null;
  const nodes = Array.from({ length: n }, (_, i) => new TreeNode(i + 1));
  for (let i = 1; i < n; i++) {
    for (;;) { const p = nodes[ri(0, i - 1)], side = rand() < 0.5 ? 'left' : 'right'; if (!p[side]) { p[side] = nodes[i]; break; } }
  }
  return nodes[0];
};
const preorderOf = (r, out = []) => (r ? (out.push(r.val), preorderOf(r.left, out), preorderOf(r.right, out), out) : out);
const inorderOf = (r, out = []) => (r ? (inorderOf(r.left, out), out.push(r.val), inorderOf(r.right, out), out) : out);

// 86
const T86 = tree([1, 2, 3, 4, 5]);
assert.strictEqual(diameterBrute(T86), 3); assert.strictEqual(diameterOfBinaryTree(T86), 3);
assert.strictEqual(diameterOfBinaryTree(null), 0); assert.strictEqual(diameterOfBinaryTree(tree([1])), 0);
assert.strictEqual(diameterOfBinaryTree(tree([1, 2, null, 3, 4, 5, null, null, 6])), 4);
for (let t = 0; t < 200; t++) { const r = randomTree(ri(0, 14)); assert.strictEqual(diameterOfBinaryTree(r), diameterBrute(r), '86 random'); }

// 87
const T87 = tree([6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]);
for (const [p, q, want] of [[2, 8, 6], [2, 4, 2], [3, 5, 4], [0, 5, 2], [7, 9, 8]]) {
  const P = findNode(T87, p), Q = findNode(T87, q);
  assert.strictEqual(lowestCommonAncestor(T87, P, Q).val, want, '87'); assert.strictEqual(lcaPaths(T87, P, Q).val, want, '87');
}
for (let t = 0; t < 200; t++) {
  const r = randomBST(ri(1, 15)), vals = inorderOf(r), P = findNode(r, vals[ri(0, vals.length - 1)]), Q = findNode(r, vals[ri(0, vals.length - 1)]);
  assert.strictEqual(lowestCommonAncestor(r, P, Q), lcaPaths(r, P, Q), '87 random');
}

// 88
assert.strictEqual(kthSmallest(tree([3, 1, 4, null, 2]), 1), 1);
assert.strictEqual(kthSmallest(tree([5, 3, 6, 2, 4, null, null, 1]), 3), 3);
for (let t = 0; t < 200; t++) { const n = ri(1, 15), r = randomBST(n), k = ri(1, n); assert.strictEqual(kthSmallest(r, k), kthSmallestSort(r, k), '88 random'); }

// 89
for (const f of [rightSideViewLevels, rightSideView]) {
  assert.deepStrictEqual(f(tree([1, 2, 3, null, 5, null, 4])), [1, 3, 4], '89');
  assert.deepStrictEqual(f(tree([1, 2, 3, 4])), [1, 3, 4], '89');
  assert.deepStrictEqual(f(null), [], '89');
}
for (let t = 0; t < 200; t++) { const r = randomTree(ri(0, 15)); assert.deepStrictEqual(rightSideView(r), rightSideViewLevels(r), '89 random'); }

// 90
for (const f of [buildTreeSlice, buildTree]) {
  assert.deepStrictEqual(levels(f([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])), [3, 9, 20, null, null, 15, 7], '90');
  assert.strictEqual(f([], []), null, '90');
  assert.deepStrictEqual(levels(f([-1], [-1])), [-1], '90');
}
for (let t = 0; t < 200; t++) {
  const r = randomTree(ri(0, 15)), pre = preorderOf(r), ino = inorderOf(r);
  assert.deepStrictEqual(levels(buildTree(pre, ino)), levels(r), '90 random'); assert.deepStrictEqual(levels(buildTreeSlice(pre, ino)), levels(r), '90 random');
}

// 91
{
  const g = [1, 2, 3, 4].map((val) => ({ val, neighbors: [] }));
  [[1, 3], [0, 2], [1, 3], [0, 2]].forEach((nb, i) => (g[i].neighbors = nb.map((k) => g[k])));
  const c = cloneGraph(g[0]);
  const seen = new Set(), stack = [c];
  while (stack.length) { const n = stack.pop(); if (seen.has(n)) continue; seen.add(n); assert.ok(!g.includes(n), '91: clone shares a node with the original'); stack.push(...n.neighbors); }
  assert.strictEqual(seen.size, 4, '91');
  assert.deepStrictEqual(c.neighbors.map((n) => n.val), [2, 4], '91');
  assert.strictEqual(c.neighbors[0].neighbors[0], c, '91: the cycle back to node 1 must reach the same clone');
  assert.strictEqual(cloneGraph(null), null, '91');
  const solo = { val: 1, neighbors: [] }; solo.neighbors.push(solo);
  const cs = cloneGraph(solo); assert.strictEqual(cs.neighbors[0], cs, '91 self-loop');
}

// 92
const H92 = [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]];
const W92 = [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]];
assert.deepStrictEqual(pacificAtlantic(H92), W92); assert.deepStrictEqual(pacificAtlanticBrute(H92), W92);
assert.deepStrictEqual(pacificAtlantic([[1]]), [[0, 0]]);
for (let t = 0; t < 200; t++) { const m = ri(1, 5), n = ri(1, 5), h = Array.from({ length: m }, () => Array.from({ length: n }, () => ri(0, 4))); assert.deepStrictEqual(pacificAtlantic(h), pacificAtlanticBrute(h), '92 random'); }

// 93
for (const f of [countComponentsDFS, countComponents]) {
  assert.strictEqual(f(5, [[0, 1], [1, 2], [3, 4]]), 2, '93'); assert.strictEqual(f(5, [[0, 1], [1, 2], [2, 3], [3, 4]]), 1, '93');
  assert.strictEqual(f(3, []), 3, '93'); assert.strictEqual(f(2, [[0, 1], [1, 0], [0, 1]]), 1, '93');
}
for (let t = 0; t < 200; t++) { const n = ri(1, 12), e = Array.from({ length: ri(0, 12) }, () => [ri(0, n - 1), ri(0, n - 1)]); assert.strictEqual(countComponents(n, e), countComponentsDFS(n, e), '93 random'); }

// 94
for (const [m, n, want] of [[3, 7, 28], [3, 2, 3], [1, 1, 1], [7, 3, 28], [10, 10, 48620]]) for (const f of [uniquePathsBrute, uniquePathsTable, uniquePaths]) assert.strictEqual(f(m, n), want, `94 ${f.name}`);

// 95
for (const [s, want] of [['12', 2], ['226', 3], ['06', 0], ['10', 1], ['27', 1], ['100', 0], ['11106', 2], ['1', 1], ['2611055971756562', 4]]) {
  assert.strictEqual(numDecodingsBrute(s), want, `95 brute ${s}`); assert.strictEqual(numDecodings(s), want, `95 ${s}`);
}
for (let t = 0; t < 300; t++) { const s = Array.from({ length: ri(1, 12) }, () => '0123'[ri(0, 3)] ).join(''); assert.strictEqual(numDecodings(s), numDecodingsBrute(s), `95 random ${s}`); }

// 96 (several answers can be valid, so compare lengths and check the answer is a palindrome inside s)
const isPal = (x) => x === [...x].reverse().join('');
for (const [s, len] of [['babad', 3], ['cbbd', 2], ['a', 1], ['aaaa', 4], ['abcde', 1], ['forgeeksskeegfor', 10]]) {
  for (const f of [longestPalindromeBrute, longestPalindrome]) { const r = f(s); assert.strictEqual(r.length, len, `96 ${f.name}`); assert.ok(isPal(r) && s.includes(r), '96'); }
}
for (let t = 0; t < 300; t++) { const s = Array.from({ length: ri(1, 14) }, () => 'ab'[ri(0, 1)]).join(''); const r = longestPalindrome(s); assert.strictEqual(r.length, longestPalindromeBrute(s).length, '96 random'); assert.ok(isPal(r) && s.includes(r)); }

// 97
for (const [a, b, want] of [['horse', 'ros', 3], ['intention', 'execution', 5], ['', 'abc', 3], ['abc', '', 3], ['same', 'same', 0]]) {
  assert.strictEqual(minDistance(a, b), want, `97 ${a}->${b}`); if (a.length + b.length <= 12) assert.strictEqual(minDistanceBrute(a, b), want, `97 brute ${a}->${b}`);
}
for (let t = 0; t < 200; t++) { const w = () => Array.from({ length: ri(0, 5) }, () => 'abc'[ri(0, 2)]).join(''); const a = w(), b = w(); assert.strictEqual(minDistance(a, b), minDistanceBrute(a, b), '97 random'); }

// 98
const sortPerms = (ps) => ps.map((p) => p.join(',')).sort();
assert.deepStrictEqual(sortPerms(permute([1, 2, 3])), ['1,2,3', '1,3,2', '2,1,3', '2,3,1', '3,1,2', '3,2,1']);
assert.deepStrictEqual(sortPerms(permuteInsert([1, 2, 3])), sortPerms(permute([1, 2, 3])));
assert.deepStrictEqual(permute([1]), [[1]]); assert.deepStrictEqual(permute([]), [[]]);
assert.strictEqual(permute([1, 2, 3, 4, 5]).length, 120);

// 99
const B99 = () => [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']];
for (const [w, want] of [['ABCCED', true], ['SEE', true], ['ABCB', false], ['A', true], ['ABCESEEDASFC', true], ['Z', false]]) {
  for (const f of [existCopy, exist]) { const b = B99(); assert.strictEqual(f(b, w), want, `99 ${f.name} ${w}`); assert.deepStrictEqual(b, B99(), '99: board must be restored'); }
}
for (let t = 0; t < 200; t++) { const m = ri(1, 3), n = ri(1, 3), b = Array.from({ length: m }, () => Array.from({ length: n }, () => 'ab'[ri(0, 1)])); const w = Array.from({ length: ri(1, 5) }, () => 'ab'[ri(0, 1)]).join(''); assert.strictEqual(exist(b, w), existCopy(b, w), '99 random'); }

// 100
for (const F of [MedianFinderSorted, MedianFinder]) {
  const mf = new F();
  mf.addNum(1); mf.addNum(2); assert.strictEqual(mf.findMedian(), 1.5, '100');
  mf.addNum(3); assert.strictEqual(mf.findMedian(), 2, '100');
}
for (let t = 0; t < 100; t++) {
  const a = new MedianFinderSorted(), b = new MedianFinder();
  for (let k = 0; k < 30; k++) { const v = ri(-20, 20); a.addNum(v); b.addNum(v); assert.strictEqual(b.findMedian(), a.findMedian(), '100 random'); }
}

// ---------------------------------------------------------------------------
// Other ways to solve the questions above, as shown in the guide
// ---------------------------------------------------------------------------

// 91. Clone Graph
function cloneGraphBFS(node) {
  if (!node) return null;
  const copies = new Map([[node, { val: node.val, neighbors: [] }]]), queue = [node];
  for (const n of queue)                          // the queue grows while we walk it
    for (const nb of n.neighbors) {
      if (!copies.has(nb)) { copies.set(nb, { val: nb.val, neighbors: [] }); queue.push(nb); }
      copies.get(n).neighbors.push(copies.get(nb));
    }
  return copies.get(node);
}

{
  // cloneGraphBFS: a random connected graph must come back with the same shape and only new nodes.
  for (let t = 0; t < 100; t++) {
    const nodes = Array.from({ length: ri(1, 7) }, (_, i) => ({ val: i, neighbors: [] }));
    const link = (a, b) => { a.neighbors.push(b); if (a !== b) b.neighbors.push(a); };
    nodes.forEach((n, i) => { if (i) link(n, nodes[ri(0, i - 1)]); });
    link(nodes[ri(0, nodes.length - 1)], nodes[ri(0, nodes.length - 1)]);
    const shape = (start) => { const seen = [start]; for (const n of seen) for (const m of n.neighbors) if (!seen.includes(m)) seen.push(m); return seen; };
    const before = shape(nodes[0]), after = shape(cloneGraphBFS(nodes[0]));
    assert.deepStrictEqual(after.map((n) => [n.val, n.neighbors.map((m) => m.val)]), before.map((n) => [n.val, n.neighbors.map((m) => m.val)]), '91 BFS');
    assert.ok(after.every((n) => !nodes.includes(n)), '91 BFS copies every node');
  }
  assert.strictEqual(cloneGraphBFS(null), null);
}

console.log('All Part 8 solutions pass (86-100, brute force and optimal agree on fixed and random inputs).');
