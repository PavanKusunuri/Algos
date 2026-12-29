// Tested code for GUIDE-14.md. Run it with: node interview-guide/solutions14.js
const assert = require('assert');
const { TreeNode, toTree, fromTree } = require('./nodes');
const { rand, ri, arr, grid, tree, bst, agree } = require('./random');

// 176. Same Tree
function isSameTreeQueue(p, q) {
  const pairs = [[p, q]];
  while (pairs.length) {
    const [a, b] = pairs.pop();
    if (!a && !b) continue;
    if (!a || !b || a.val !== b.val) return false;
    pairs.push([a.left, b.left], [a.right, b.right]);
  }
  return true;
}

function isSameTree(p, q) {
  if (!p || !q) return p === q;                    // equal only if both are null
  return p.val === q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}

// 177. Symmetric Tree
function isSymmetricLevels(root) {
  let level = [root];
  while (level.some(Boolean)) {
    const values = level.map((node) => (node ? node.val : null));
    if (values.some((v, i) => v !== values[values.length - 1 - i])) return false;
    level = level.flatMap((node) => (node ? [node.left, node.right] : []));
  }
  return true;
}

function isSymmetric(root) {
  const mirror = (a, b) => {
    if (!a || !b) return a === b;
    return a.val === b.val && mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return mirror(root, root);
}

// 178. Path Sum
function hasPathSumStack(root, targetSum) {
  const stack = root ? [[root, root.val]] : [];
  while (stack.length) {
    const [node, sum] = stack.pop();
    if (!node.left && !node.right && sum === targetSum) return true;
    for (const child of [node.left, node.right]) if (child) stack.push([child, sum + child.val]);
  }
  return false;
}

function hasPathSum(root, targetSum) {
  if (!root) return false;
  if (!root.left && !root.right) return root.val === targetSum;        // only a leaf can end a path
  const rest = targetSum - root.val;
  return hasPathSum(root.left, rest) || hasPathSum(root.right, rest);
}

// 179. Balanced Binary Tree
function isBalancedTopDown(root) {
  const height = (node) => (node ? 1 + Math.max(height(node.left), height(node.right)) : 0);
  if (!root) return true;
  return Math.abs(height(root.left) - height(root.right)) <= 1 && isBalancedTopDown(root.left) && isBalancedTopDown(root.right);
}

function isBalanced(root) {
  const height = (node) => {                       // -1 means "not balanced somewhere below"
    if (!node) return 0;
    const left = height(node.left);
    if (left === -1) return -1;
    const right = height(node.right);
    if (right === -1 || Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  };
  return height(root) !== -1;
}

// 180. Subtree of Another Tree
function isSubtree(root, subRoot) {
  const same = (a, b) => (!a || !b ? a === b : a.val === b.val && same(a.left, b.left) && same(a.right, b.right));
  if (!root) return !subRoot;
  return same(root, subRoot) || isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}

function isSubtreeText(root, subRoot) {
  const text = (node) => (node ? `,${node.val}${text(node.left)}${text(node.right)}` : ',#');
  return text(root).includes(text(subRoot));
}

// 181. Average of Levels in Binary Tree
function averageOfLevelsDFS(root) {
  const sum = [], count = [];
  const visit = (node, depth) => {
    if (!node) return;
    sum[depth] = (sum[depth] ?? 0) + node.val;
    count[depth] = (count[depth] ?? 0) + 1;
    visit(node.left, depth + 1);
    visit(node.right, depth + 1);
  };
  visit(root, 0);
  return sum.map((s, d) => s / count[d]);
}

function averageOfLevels(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.reduce((sum, node) => sum + node.val, 0) / level.length);
    level = level.flatMap((node) => [node.left, node.right]).filter(Boolean);
  }
  return out;
}

// 182. Minimum Absolute Difference in BST
function getMinimumDifferenceArray(root) {
  const values = [];
  const visit = (node) => { if (node) { visit(node.left); values.push(node.val); visit(node.right); } };
  visit(root);
  let best = Infinity;
  for (let i = 1; i < values.length; i++) best = Math.min(best, values[i] - values[i - 1]);
  return best;
}

function getMinimumDifference(root) {
  let best = Infinity, prev = -Infinity;
  const visit = (node) => {
    if (!node) return;
    visit(node.left);
    best = Math.min(best, node.val - prev);
    prev = node.val;
    visit(node.right);
  };
  visit(root);
  return best;
}

// 183. Convert Sorted Array to Binary Search Tree
function sortedArrayToBSTSlice(nums) {
  if (!nums.length) return null;
  const mid = nums.length >> 1;
  return new TreeNode(nums[mid], sortedArrayToBSTSlice(nums.slice(0, mid)), sortedArrayToBSTSlice(nums.slice(mid + 1)));
}

function sortedArrayToBST(nums) {
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, nums.length - 1);
}

// 184. Count Complete Tree Nodes
function countNodesAll(root) {
  return root ? 1 + countNodesAll(root.left) + countNodesAll(root.right) : 0;
}

function countNodes(root) {
  if (!root) return 0;
  let left = 0, right = 0;
  for (let node = root; node; node = node.left) left++;
  for (let node = root; node; node = node.right) right++;
  if (left === right) return 2 ** left - 1;                 // full: no need to look inside
  return 1 + countNodes(root.left) + countNodes(root.right);
}

// 185. Count Good Nodes in Binary Tree
function goodNodesPath(root) {
  const path = [];
  const visit = (node) => {
    if (!node) return 0;
    path.push(node.val);
    const good = path.every((v) => v <= node.val) ? 1 : 0;
    const total = good + visit(node.left) + visit(node.right);
    path.pop();
    return total;
  };
  return visit(root);
}

function goodNodes(root) {
  const visit = (node, max) => {
    if (!node) return 0;
    const next = Math.max(max, node.val);
    return (node.val >= max ? 1 : 0) + visit(node.left, next) + visit(node.right, next);
  };
  return visit(root, -Infinity);
}

// 186. Binary Tree Zigzag Level Order Traversal
function zigzagLevelOrderReverse(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    const values = level.map((node) => node.val);
    out.push(out.length % 2 ? values.reverse() : values);
    level = level.flatMap((node) => [node.left, node.right]).filter(Boolean);
  }
  return out;
}

function zigzagLevelOrder(root) {
  const out = [], queue = root ? [root] : [];
  let from = 0;
  while (from < queue.length) {
    const size = queue.length - from, values = new Array(size), backwards = out.length % 2 === 1;
    for (let k = 0; k < size; k++) {
      const node = queue[from++];
      values[backwards ? size - 1 - k : k] = node.val;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    out.push(values);
  }
  return out;
}

// 187. Sum Root to Leaf Numbers
function sumNumbersText(root) {
  const numbers = [];
  const visit = (node, path) => {
    if (!node) return;
    if (!node.left && !node.right) numbers.push(Number(path + node.val));
    visit(node.left, path + node.val);
    visit(node.right, path + node.val);
  };
  visit(root, '');
  return numbers.reduce((a, b) => a + b, 0);
}

function sumNumbers(root) {
  const visit = (node, number) => {
    if (!node) return 0;
    const next = number * 10 + node.val;
    if (!node.left && !node.right) return next;               // a leaf ends the number
    return visit(node.left, next) + visit(node.right, next);
  };
  return visit(root, 0);
}

// 188. Lowest Common Ancestor of a Binary Tree
function lowestCommonAncestorPaths(root, p, q) {
  const pathTo = (node, target) => {
    if (!node) return null;
    if (node === target) return [node];
    const below = pathTo(node.left, target) ?? pathTo(node.right, target);
    return below && [node, ...below];
  };
  const a = pathTo(root, p), b = pathTo(root, q);
  let i = 0;
  while (a[i + 1] && a[i + 1] === b[i + 1]) i++;
  return a[i];
}

function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;                  // one on each side: they meet here
  return left ?? right;                            // both on one side, or nothing found
}

// 189. Flatten Binary Tree to Linked List
function flattenList(root) {
  const nodes = [];
  const visit = (node) => { if (node) { nodes.push(node); visit(node.left); visit(node.right); } };
  visit(root);
  nodes.forEach((node, i) => { node.left = null; node.right = nodes[i + 1] ?? null; });
}

function flatten(root) {
  for (let node = root; node; node = node.right) {
    if (!node.left) continue;
    let last = node.left;
    while (last.right) last = last.right;        // the last node of the left subtree in pre-order
    last.right = node.right;                     // the right subtree comes after it
    node.right = node.left;
    node.left = null;
  }
}

// 190. Construct Binary Tree from Inorder and Postorder Traversal
function buildTreeSlice(inorder, postorder) {
  if (!postorder.length) return null;
  const val = postorder[postorder.length - 1], at = inorder.indexOf(val);
  return new TreeNode(val,
    buildTreeSlice(inorder.slice(0, at), postorder.slice(0, at)),
    buildTreeSlice(inorder.slice(at + 1), postorder.slice(at, -1)));
}

function buildTree(inorder, postorder) {
  const at = new Map(inorder.map((v, i) => [v, i]));
  let next = postorder.length - 1;                    // the next root to use
  const build = (lo, hi) => {                         // the subtree with the values inorder[lo..hi]
    if (lo > hi) return null;
    const val = postorder[next--], mid = at.get(val);
    const right = build(mid + 1, hi);                 // right first: post-order ends with right, node
    const left = build(lo, mid - 1);
    return new TreeNode(val, left, right);
  };
  return build(0, inorder.length - 1);
}

// 191. Populating Next Right Pointers in Each Node II
function connectLevels(root) {
  let level = root ? [root] : [];
  while (level.length) {
    level.forEach((node, i) => { node.next = level[i + 1] ?? null; });
    level = level.flatMap((node) => [node.left, node.right]).filter(Boolean);
  }
  return root;
}

function connect(root) {
  let first = root;                                  // first node of a level that is already linked
  while (first) {
    const dummy = { next: null };
    let tail = dummy;                                // builds the list of the level below
    for (let node = first; node; node = node.next) {
      for (const child of [node.left, node.right]) if (child) tail = tail.next = child;
    }
    first = dummy.next;
  }
  return root;
}

// 192. Binary Search Tree Iterator
class BSTIteratorArray {
  constructor(root) {
    this.values = [];
    this.i = 0;
    const visit = (node) => { if (node) { visit(node.left); this.values.push(node.val); visit(node.right); } };
    visit(root);
  }
  next() { return this.values[this.i++]; }
  hasNext() { return this.i < this.values.length; }
}

class BSTIterator {
  constructor(root) {
    this.stack = [];                       // the top is the next node
    this.pushLeftEdge(root);
  }
  pushLeftEdge(node) {
    for (; node; node = node.left) this.stack.push(node);
  }
  next() {
    const node = this.stack.pop();
    this.pushLeftEdge(node.right);         // everything in here comes before the node's parent
    return node.val;
  }
  hasNext() { return this.stack.length > 0; }
}

// 193. Construct Quad Tree
function constructScan(grid) {
  const build = (r, c, size) => {
    const val = grid[r][c];
    let uniform = true;
    for (let i = r; i < r + size; i++) for (let j = c; j < c + size; j++) if (grid[i][j] !== val) uniform = false;
    if (uniform) return { val: val === 1, isLeaf: true, topLeft: null, topRight: null, bottomLeft: null, bottomRight: null };
    const h = size / 2;
    return { val: true, isLeaf: false, topLeft: build(r, c, h), topRight: build(r, c + h, h), bottomLeft: build(r + h, c, h), bottomRight: build(r + h, c + h, h) };
  };
  return build(0, 0, grid.length);
}

function construct(grid) {
  const leaf = (val) => ({ val, isLeaf: true, topLeft: null, topRight: null, bottomLeft: null, bottomRight: null });
  const build = (r, c, size) => {
    if (size === 1) return leaf(grid[r][c] === 1);
    const h = size / 2;
    const topLeft = build(r, c, h), topRight = build(r, c + h, h);
    const bottomLeft = build(r + h, c, h), bottomRight = build(r + h, c + h, h);
    const all = [topLeft, topRight, bottomLeft, bottomRight];
    if (all.every((q) => q.isLeaf && q.val === topLeft.val)) return leaf(topLeft.val);   // four equal leaves are one leaf
    return { val: true, isLeaf: false, topLeft, topRight, bottomLeft, bottomRight };
  };
  return build(0, 0, grid.length);
}

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([isSameTreeQueue, isSameTree].map((f) => (a, b) => f(toTree(a), toTree(b))), () => [tree(ri(0, 3), 1, 2), tree(ri(0, 3), 1, 2)], undefined, 800);
agree([isSymmetricLevels, isSymmetric].map((f) => (a) => f(toTree(a))), () => [tree(ri(0, 5), 1, 1)], undefined, 800);
agree([hasPathSumStack, hasPathSum].map((f) => (a, t) => f(toTree(a), t)), () => [tree(ri(0, 7), -3, 4), ri(-4, 9)], undefined, 600);
agree([isBalancedTopDown, isBalanced].map((f) => (a) => f(toTree(a))), () => [tree(ri(0, 8), 1, 9)], undefined, 600);
agree([isSubtree, isSubtreeText].map((f) => (a, b) => f(toTree(a), toTree(b))), () => [tree(ri(1, 7), 1, 2), tree(ri(1, 3), 1, 2)], undefined, 600);
agree([averageOfLevelsDFS, averageOfLevels].map((f) => (a) => f(toTree(a))), () => [tree(ri(1, 9), 0, 9)]);
agree([getMinimumDifferenceArray, getMinimumDifference].map((f) => (a) => f(toTree(a))), () => [bst(9, 0, 60)]);
for (let n = 0; n < 40; n++) for (const f of [sortedArrayToBSTSlice, sortedArrayToBST]) { const nums = arr(n, 1, 9).reduce((a, x) => [...a, (a[a.length - 1] ?? 0) + x], []); assert.ok(isBalanced(f(nums))); assert.deepStrictEqual(fromTree(f(nums)).filter((x) => x !== null).sort((a, b) => a - b), nums); }
for (let n = 0; n < 70; n++) for (const f of [countNodesAll, countNodes]) assert.strictEqual(f(toTree(Array.from({ length: n }, (_, i) => i))), n);
agree([goodNodesPath, goodNodes].map((f) => (a) => f(toTree(a))), () => [tree(ri(1, 10), -5, 5)]);
agree([zigzagLevelOrderReverse, zigzagLevelOrder].map((f) => (a) => f(toTree(a))), () => [tree(ri(0, 10), 0, 9)]);
agree([sumNumbersText, sumNumbers].map((f) => (a) => f(toTree(a))), () => [tree(ri(1, 9), 0, 9)]);
for (let t = 0; t < 300; t++) { const root = toTree(tree(ri(1, 9), 0, 9)), nodes = [root]; for (const x of nodes) for (const c of [x.left, x.right]) if (c) nodes.push(c); const p = nodes[ri(0, nodes.length - 1)], q = nodes[ri(0, nodes.length - 1)]; assert.strictEqual(lowestCommonAncestor(root, p, q), lowestCommonAncestorPaths(root, p, q)); }
agree([flattenList, flatten].map((f) => (a) => { const root = toTree(a); f(root); return fromTree(root); }), () => [tree(ri(0, 9), 0, 9)]);
for (let t = 0; t < 200; t++) { const want = bst(ri(1, 10), 0, 50), root = toTree(want), ino = [], post = []; (function go(x) { if (!x) return; go(x.left); ino.push(x.val); go(x.right); post.push(x.val); })(root); for (const f of [buildTreeSlice, buildTree]) assert.deepStrictEqual(fromTree(f(ino, post)), want); }
agree([connectLevels, connect].map((f) => (a) => { const root = toTree(a), all = root ? [root] : []; for (const x of all) { x.next = null; for (const c of [x.left, x.right]) if (c) all.push(c); } f(root); return all.map((x) => all.indexOf(x.next)); }), () => [tree(ri(0, 10), 0, 9)]);
for (let t = 0; t < 200; t++) { const root = toTree(bst(ri(1, 12), 0, 60)), read = (C) => { const it = new C(root), out = []; while (it.hasNext()) out.push(it.next()); return out; }; assert.deepStrictEqual(read(BSTIterator), read(BSTIteratorArray)); }
agree([constructScan, construct], () => { const n = 2 ** ri(0, 3), g = grid(n, n, 0, 1); if (rand() < 0.5) for (let i = 0; i < n / 2; i++) g[i].fill(1); return [g]; }, undefined, 100);

console.log('All Part 14 solutions pass (176-193, every approach agrees on random inputs).');
