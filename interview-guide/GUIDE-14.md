# Coding Interview Guide, Part 14: 18 Binary Tree Questions

Nearly every tree question is answered by one of three plans: a recursive function that returns something about its subtree, a walk that carries something down, or a level-by-level walk with a queue. For each question, decide first which plan it is, and write one sentence that says what your function returns. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions14.js`](./solutions14.js) and is tested (`node interview-guide/solutions14.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topics 13 and 15 of [Prepare first](./PREPARE.md). **Before this part:** [Part 13](./GUIDE-13.md). **After it:** [Part 15](./GUIDE-15.md).

---

## 176. Same Tree (Easy), Pattern: Recursion on Two Trees at Once

**Problem:** Do two binary trees have the same shape and the same values?
`p = [1,2,3], q = [1,2,3] → true` and `p = [1,2], q = [1,null,2] → false`

**Approach 1, queue: compare pairs of nodes in a loop.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: recursion on both trees.**
```js
function isSameTree(p, q) {
  if (!p || !q) return p === q;                    // equal only if both are null
  return p.val === q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** the definition is already recursive: equal roots, equal left subtrees, equal right subtrees. The walk stops at the first difference. `h` is the height of the tree, and `n` the size of the smaller one.

**How to choose:** Give the recursion. This small function is a building block: Subtree of Another Tree calls it, and Symmetric Tree changes two words in it. The loop version is for trees so deep that recursion would overflow.

**Edge cases:** both empty, one empty, the same values in a different shape.

---

## 177. Symmetric Tree (Easy), Pattern: Recursion on Mirror Pairs

**Problem:** Is the tree a mirror image of itself around its centre?
`[1,2,2,3,4,4,3] → true` and `[1,2,2,null,3,null,3] → false`

**Approach 1, levels: check that every level is a palindrome.**
```js
function isSymmetricLevels(root) {
  let level = [root];
  while (level.some(Boolean)) {
    const values = level.map((node) => (node ? node.val : null));
    if (values.some((v, i) => v !== values[values.length - 1 - i])) return false;
    level = level.flatMap((node) => (node ? [node.left, node.right] : []));
  }
  return true;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: recursion on mirror pairs.**
```js
function isSymmetric(root) {
  const mirror = (a, b) => {
    if (!a || !b) return a === b;
    return a.val === b.val && mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return mirror(root, root);
}
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** two trees are mirror images when their roots are equal, the outer subtrees mirror each other, and so do the inner ones. Calling it with the root twice avoids a special case for an empty tree.

**How to choose:** Give the recursion: it is Same Tree with left and right swapped on one side. For the level version, the empty children must be in the list too, or different shapes look equal.

**Edge cases:** an empty tree, one node, equal values in the wrong places.

---

## 178. Path Sum (Easy), Pattern: Carry the Rest Down

**Problem:** Is there a path from the root to a **leaf** whose values add up to `targetSum`? A leaf has no children.
`root = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22 → true`: 5 + 4 + 11 + 2

**Approach 1, stack: loop with [node, sum so far].**
```js
function hasPathSumStack(root, targetSum) {
  const stack = root ? [[root, root.val]] : [];
  while (stack.length) {
    const [node, sum] = stack.pop();
    if (!node.left && !node.right && sum === targetSum) return true;
    for (const child of [node.left, node.right]) if (child) stack.push([child, sum + child.val]);
  }
  return false;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: recursion with the remaining sum.**
```js
function hasPathSum(root, targetSum) {
  if (!root) return false;
  if (!root.left && !root.right) return root.val === targetSum;        // only a leaf can end a path
  const rest = targetSum - root.val;
  return hasPathSum(root.left, rest) || hasPathSum(root.right, rest);
}
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** every path from the root to a leaf is tried once, and the rest that is passed down is exactly what is still missing. Values may be negative, so you cannot stop early when the sum gets too large.

**How to choose:** Give the recursion. The mistake to avoid is ending at an empty child: a node with one child is **not** a leaf, so `[1,2]` with target 1 is false. Path Sum II wants the paths themselves: add a list and backtrack.

**Edge cases:** an empty tree (false, even for 0), a node with one child, negative values.

---

## 179. Balanced Binary Tree (Easy), Pattern: Return the Height, or "Not Balanced"

**Problem:** A tree is balanced if, at **every** node, the heights of the two subtrees differ by at most 1. Is the tree balanced?
`[3,9,20,null,null,15,7] → true` and `[1,2,2,3,3,null,null,4,4] → false`

**Approach 1, direct: measure both heights at every node.**
```js
function isBalancedTopDown(root) {
  const height = (node) => (node ? 1 + Math.max(height(node.left), height(node.right)) : 0);
  if (!root) return true;
  return Math.abs(height(root.left) - height(root.right)) <= 1 && isBalancedTopDown(root.left) && isBalancedTopDown(root.right);
}
```
- **Time: O(n²).**
- **Space: O(h).**

**Approach 2, optimal: one walk that returns the height or -1.**
```js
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
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** a node can only be judged once the heights of its children are known, and those come back anyway when the walk goes from the bottom up. The value -1 can never be a real height, so it can carry the bad news to the top.

**How to choose:** Say the first version, notice the repeated work, then give the second. "Return what the parent needs, and note the answer on the way" is the same plan as in Diameter of Binary Tree and Maximum Path Sum.

**Edge cases:** an empty tree, a long chain, a root whose sides have equal heights while a node below is unbalanced.

---

## 180. Subtree of Another Tree (Easy), Pattern: Same Tree, Tried at Every Node

**Problem:** Does `root` contain a node whose whole subtree is identical to `subRoot`?
`root = [3,4,5,1,2], subRoot = [4,1,2] → true`

**Approach 1, direct: compare the trees at every node.**
```js
function isSubtree(root, subRoot) {
  const same = (a, b) => (!a || !b ? a === b : a.val === b.val && same(a.left, b.left) && same(a.right, b.right));
  if (!root) return !subRoot;
  return same(root, subRoot) || isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}
```
- **Time: O(n · m).**
- **Space: O(h).**

**Approach 2, faster: write both trees as text and search.**
```js
function isSubtreeText(root, subRoot) {
  const text = (node) => (node ? `,${node.val}${text(node.left)}${text(node.right)}` : ',#');
  return text(root).includes(text(subRoot));
}
```
- **Time: O(n + m) expected.**
- **Space: O(n + m).**

**Why this works:** in a pre-order text with marks for empty children, every subtree is one unbroken piece, and a piece can belong to only one shape. The comma in front of each value keeps `,12` from matching `,2`. JavaScript's `includes` is fast on ordinary text, and KMP would guarantee O(n + m).

**How to choose:** Give the direct version first: it is short, safe, and fast enough unless many nodes look alike. Offer the text version as the improvement, and explain the comma and the `#`. Without them it gives wrong answers.

**Edge cases:** a match only at a leaf, equal values with an extra child below (not a match), values such as 12 and 2.

---

## 181. Average of Levels in Binary Tree (Easy), Pattern: BFS, One Level at a Time

**Problem:** Return the average value of the nodes on each level, from the top down.
`[3,9,20,null,null,15,7] → [3, 14.5, 11]`

**Approach 1, depth-first: add up sums and counts by depth.**
```js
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
```
- **Time: O(n).**
- **Space: O(h) besides the output.**

**Approach 2, natural: breadth-first, level by level.**
```js
function averageOfLevels(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.reduce((sum, node) => sum + node.val, 0) / level.length);
    level = level.flatMap((node) => [node.left, node.right]).filter(Boolean);
  }
  return out;
}
```
- **Time: O(n).**
- **Space: O(width).**

**Why this works:** `level` holds exactly the nodes at one depth, and their children are exactly the nodes at the next. So each round gives one average.

**How to choose:** Give the breadth-first version, because the question talks about levels. The depth-first one is worth knowing: passing the depth along lets any traversal answer level questions, and it needs less memory on wide trees.

**Edge cases:** one node, levels of different widths, negative values.

---

## 182. Minimum Absolute Difference in BST (Easy), Pattern: In-Order Walk with the Previous Value

**Problem:** Return the smallest difference between the values of any two different nodes in a binary search tree.
`[4,2,6,1,3] → 1`

**Approach 1, collect: collect the sorted values, compare neighbours.**
```js
function getMinimumDifferenceArray(root) {
  const values = [];
  const visit = (node) => { if (node) { visit(node.left); values.push(node.val); visit(node.right); } };
  visit(root);
  let best = Infinity;
  for (let i = 1; i < values.length; i++) best = Math.min(best, values[i] - values[i - 1]);
  return best;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: in-order walk that remembers one value.**
```js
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
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** in sorted order, the closest value to any value is one of its neighbours. The in-order walk of a BST produces exactly that order, so one previous value is all you need.

**How to choose:** Give the second version. Do not compare each node only with its children: the closest value can be far away in the tree, for example the largest value in the left subtree.

**Edge cases:** two nodes, the closest pair being a node and a distant descendant, a tree that is one long chain.

---

## 183. Convert Sorted Array to Binary Search Tree (Easy), Pattern: The Middle Becomes the Root

**Problem:** Turn a sorted array of different numbers into a **height-balanced** binary search tree. Any balanced one is accepted.
`[-10,-3,0,5,9] → [0,-3,9,-10,null,5]` is one right answer

**Approach 1, simple: slice the array for each half.**
```js
function sortedArrayToBSTSlice(nums) {
  if (!nums.length) return null;
  const mid = nums.length >> 1;
  return new TreeNode(nums[mid], sortedArrayToBSTSlice(nums.slice(0, mid)), sortedArrayToBSTSlice(nums.slice(mid + 1)));
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: pass positions and copy nothing.**
```js
function sortedArrayToBST(nums) {
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return new TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, nums.length - 1);
}
```
- **Time: O(n).**
- **Space: O(log n) besides the output.**

**Why this works:** everything left of the middle is smaller and everything right of it is larger, which is the BST rule. The two halves differ by at most one element, and this holds again inside each half, so the heights never differ by more than 1.

**How to choose:** Give the version with positions, and say that slicing copies O(n) elements on each of the `log n` levels. Inserting the numbers one by one in order would build a chain, which is the mistake this question is about.

**Edge cases:** one number, two numbers (either may be the root), an even length.

---

## 184. Count Complete Tree Nodes (Easy), Pattern: Compare the Two Edges

**Problem:** Count the nodes of a **complete** tree: every level is full, except perhaps the last, which is filled from the left. Do better than O(n).
`[1,2,3,4,5,6] → 6`

**Approach 1, simple: visit every node.**
```js
function countNodesAll(root) {
  return root ? 1 + countNodesAll(root.left) + countNodesAll(root.right) : 0;
}
```
- **Time: O(n).**
- **Space: O(log n).**

**Approach 2, optimal: skip full subtrees by comparing the edges.**
```js
function countNodes(root) {
  if (!root) return 0;
  let left = 0, right = 0;
  for (let node = root; node; node = node.left) left++;
  for (let node = root; node; node = node.right) right++;
  if (left === right) return 2 ** left - 1;                 // full: no need to look inside
  return 1 + countNodes(root.left) + countNodes(root.right);
}
```
- **Time: O(log² n).**
- **Space: O(log n).**

**Why this works:** in a complete tree, the last level ends either in the left or in the right subtree of a node. So at least one of the two subtrees is full, and it is counted by the formula at once. That leaves one path of length `log n`, with two edge walks of `log n` at each step.

**How to choose:** Give the second version. Say first that the simple count is O(n) and ignores the word "complete". A binary search over the last level has the same speed, but it is longer to write.

**Edge cases:** an empty tree, one node, a full tree, one node on the last level.

---

## 185. Count Good Nodes in Binary Tree (Medium), Pattern: Carry the Maximum Down

**Problem:** A node is **good** if no node on the path from the root to it has a larger value. Count the good nodes.
`[3,1,4,3,null,1,5] → 4`

**Approach 1, whole path: carry the path, check it at every node.**
```js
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
```
- **Time: O(n · h).**
- **Space: O(h).**

**Approach 2, optimal: carry only the largest value.**
```js
function goodNodes(root) {
  const visit = (node, max) => {
    if (!node) return 0;
    const next = Math.max(max, node.val);
    return (node.val >= max ? 1 : 0) + visit(node.left, next) + visit(node.right, next);
  };
  return visit(root, -Infinity);
}
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** "no larger value on the path" is the same as "at least the maximum of the path", and that maximum is updated in O(1) on the way down. Each call has its own `max`, so nothing has to be undone when the walk comes back up.

**How to choose:** Give the second version. When you design a tree recursion, ask two questions: what does a node need from above (a parameter), and what does it need from below (the return value)? Validate BST is the same plan with two values from above.

**Edge cases:** the root (always good), equal values (they count), negative values, a chain.

---

## 186. Binary Tree Zigzag Level Order Traversal (Medium), Pattern: Level Order with a Direction

**Problem:** Return the values level by level: the first level from left to right, the second from right to left, and so on in turn.
`[3,9,20,null,null,15,7] → [[3],[20,9],[15,7]]`

**Approach 1, simple: level order, reverse every second level.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, without reversing: put each value straight into its place.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** the nodes of a level are the same whichever way you read them, so the walk stays the ordinary one. Only the place where a value is written depends on the direction.

**How to choose:** Both are O(n), and the reversed version is easier to explain, so start with it. The mistake to avoid is changing the order in which children are added: then the next level comes out wrong.

**Edge cases:** an empty tree, one node, levels with gaps.

---

## 187. Sum Root to Leaf Numbers (Medium), Pattern: Carry the Number Down

**Problem:** Every node holds a digit. Each path from the root to a leaf spells a number: `1 → 2 → 3` is 123. Return the sum of all these numbers.
`[1,2,3] → 25`, because 12 + 13 = 25

**Approach 1, text: collect every path as text, then add.**
```js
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
```
- **Time: O(n · h).**
- **Space: O(n · h).**

**Approach 2, optimal: carry number · 10 + digit.**
```js
function sumNumbers(root) {
  const visit = (node, number) => {
    if (!node) return 0;
    const next = number * 10 + node.val;
    if (!node.left && !node.right) return next;               // a leaf ends the number
    return visit(node.left, next) + visit(node.right, next);
  };
  return visit(root, 0);
}
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** going one step down adds one digit at the end, which is a multiplication by 10 and an addition. Each leaf ends exactly one number, so adding what the leaves return counts every path once.

**How to choose:** Give the second version. If an empty child returned the number instead of 0, a node with two empty children would count twice and a node with one child would count too early. That is why the leaf has its own line.

**Edge cases:** one node, a leading zero at the root, a node with one child.

---

## 188. Lowest Common Ancestor of a Binary Tree (Medium), Pattern: DFS That Reports What It Found

**Problem:** Return the deepest node that has both `p` and `q` in its subtree. A node counts as part of its own subtree. The tree is not a BST, and both nodes are in it.
In `[3,5,1,6,2,0,8]`, the answer for 5 and 1 is 3, and for 5 and 6 it is 5.

**Approach 1, by paths: find both paths, take the last common node.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: one DFS that returns what it found.**
```js
function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;                  // one on each side: they meet here
  return left ?? right;                            // both on one side, or nothing found
}
```
- **Time: O(n).**
- **Space: O(h).**

**Why this works:** a call returns the answer if both nodes are below, otherwise the one it found, otherwise `null`. If `p` is an ancestor of `q`, the search stops at `p` and never sees `q`. That is fine: nothing is found elsewhere, so `p` is passed up, and `p` is the answer.

**How to choose:** Give the DFS, and first say in one sentence what a call returns. The version with paths (building them by copying costs up to O(h²) on a chain, or O(n) with push and pop) is easier to invent and also works when one of the nodes may be missing. For a BST, use the ordering: that question is much easier.

**Edge cases:** one node being the ancestor of the other, the root being the answer, nodes on the deepest level.

---

## 189. Flatten Binary Tree to Linked List (Medium), Pattern: Hang the Right Side Under the Left

**Problem:** Change the tree **in place** into a "list" in pre-order: every `right` points to the next node, and every `left` is `null`.
`[1,2,5,3,4,null,6]` becomes `1 → 2 → 3 → 4 → 5 → 6`

**Approach 1, simple: list the nodes in pre-order, then link them.**
```js
function flattenList(root) {
  const nodes = [];
  const visit = (node) => { if (node) { nodes.push(node); visit(node.left); visit(node.right); } };
  visit(root);
  nodes.forEach((node, i) => { node.left = null; node.right = nodes[i + 1] ?? null; });
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: hang the right subtree under the end of the left one.**
```js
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
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** pre-order is: the node, then its whole left subtree, then its whole right subtree. Hanging the right subtree under the end of the left one gives exactly that order without changing it anywhere else. Each edge is walked at most twice, so the inner loop adds up to O(n).

**How to choose:** Give the simple version, then the O(1) one, which is the usual follow-up. The "end of the left subtree" trick is the idea behind Morris traversal, which walks any tree without a stack.

**Edge cases:** an empty tree, a tree with only left children, one with only right children (nothing changes).

---

## 190. Construct Binary Tree from Inorder and Postorder Traversal (Medium), Pattern: The Last Value Is the Root

**Problem:** Rebuild the tree from its in-order and post-order lists. All values are different.
`inorder = [9,3,15,20,7], postorder = [9,15,7,20,3] → [3,9,20,null,null,15,7]`

**Approach 1, direct: find the root, slice both lists.**
```js
function buildTreeSlice(inorder, postorder) {
  if (!postorder.length) return null;
  const val = postorder[postorder.length - 1], at = inorder.indexOf(val);
  return new TreeNode(val,
    buildTreeSlice(inorder.slice(0, at), postorder.slice(0, at)),
    buildTreeSlice(inorder.slice(at + 1), postorder.slice(at, -1)));
}
```
- **Time: O(n²).**
- **Space: O(n²).**

**Approach 2, optimal: map of positions, take roots from the end.**
```js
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
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** read backwards, post-order is: node, right, left. So the roots come in exactly the order in which this recursion needs them, as long as the right side is built first. The in-order positions tell each call which values belong to it, and an empty range means there is no child.

**How to choose:** Give the slicing version if you are unsure, and say that `indexOf` and `slice` make it O(n²). The version with a map is the one from Preorder and Inorder with two changes: start at the end, and build the right side first. Pre-order with post-order alone is not enough, because a single child could be on either side.

**Edge cases:** one node, a chain to the left, a chain to the right.

---

## 191. Populating Next Right Pointers in Each Node II (Medium), Pattern: Use the Finished Level as the Queue

**Problem:** Every node also has `next`. Set it to the node to the right on the same level, or to `null` if there is none. The tree can have any shape. Return the root.
In `[1,2,3,4,5,null,7]`: 2 → 3, 4 → 5 → 7

**Approach 1, simple: level order with an array.**
```js
function connectLevels(root) {
  let level = root ? [root] : [];
  while (level.length) {
    level.forEach((node, i) => { node.next = level[i + 1] ?? null; });
    level = level.flatMap((node) => [node.left, node.right]).filter(Boolean);
  }
  return root;
}
```
- **Time: O(n).**
- **Space: O(width).**

**Approach 2, optimal: walk the finished level, link the next one.**
```js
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
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** walking along `next` visits a level from left to right, which is all a queue would do. The children are found in that same order, so linking them one after another is right, whatever gaps there are. The last child's `next` stays `null`.

**How to choose:** Give the level-order version, then the O(1) one. The dummy node saves you from asking "is this the first child of the level?". It is the same trick as in linked list questions, because each level **is** a linked list.

**Edge cases:** an empty tree, missing children in the middle, a level with one node.

---

## 192. Binary Search Tree Iterator (Medium), Pattern: In-Order Walk You Can Pause (Design)

**Problem:** Design a class for a binary search tree. `next()` returns the next smallest value, and `hasNext()` says whether there is one. Use O(h) memory, and O(1) time per call on average.
For `[7,3,15,null,null,9,20]`, `next()` returns 3, 7, 9, 15, 20 in turn.

**Approach 1, simple: collect all values in advance.**
```js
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
```
- **Time: O(n) once, then O(1).**
- **Space: O(n).**

**Approach 2, optimal: stack of the nodes still to visit.**
```js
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
```
- **Time: O(1) on average.**
- **Space: O(h).**

**Why this works:** the stack holds exactly the nodes whose left side is finished but which have not been returned, and the smallest is on top. Each node is pushed once and popped once, so `n` calls cost O(n) together: O(1) on average, although one call may take O(h).

**How to choose:** Give the stack. The array is right if everything will be read anyway, and it is worth one sentence. The words "on average" matter: say why one expensive call is paid for by the cheap ones. JavaScript generators (`function*`) hide the same stack.

**Edge cases:** a chain to the left (the stack holds everything), a chain to the right (it holds one node), one node.

---

## 193. Construct Quad Tree (Medium), Pattern: Divide into Four Quarters

**Problem:** `grid` is an `n × n` grid of 0 and 1, where `n` is a power of 2. Build its quad tree. If a square has only one value, it becomes a leaf `{ val, isLeaf: true }`. Otherwise it becomes a node with `isLeaf: false` and four children: `topLeft`, `topRight`, `bottomLeft` and `bottomRight`.
`[[0,1],[1,0]]` becomes one inner node with four leaves

**Approach 1, direct: scan the square, then divide.**
```js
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
```
- **Time: O(n² log n).**
- **Space: O(log n) besides the output.**

**Approach 2, optimal: divide first, merge four equal leaves.**
```js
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
```
- **Time: O(n²).**
- **Space: O(log n) besides the output.**

**Why this works:** a square has one value exactly when its four quarters do and the values agree. Going from the bottom up, each square is decided from four finished answers in O(1), and there are about `4/3 · n²` squares in all.

**How to choose:** Say the scan first, since it follows the definition. It reads each cell once per level, so O(n² log n). Merging from the bottom removes the scan, exactly as in Balanced Binary Tree. The `val` of an inner node can be anything.

**Edge cases:** a 1 × 1 grid, a grid with one value (a single leaf), a grid where only one quarter is mixed.

---

## Summary table (Part 14)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 176 | Same Tree | Recursion on both trees | O(n) | O(h) | "identical trees" |
| 177 | Symmetric Tree | Recursion on mirror pairs | O(n) | O(h) | "mirror of itself" |
| 178 | Path Sum | Recursion with the remaining sum | O(n) | O(h) | "root to leaf" + "sum" |
| 179 | Balanced Binary Tree | One walk that returns the height or -1 | O(n) | O(h) | "height" + "every node" |
| 180 | Subtree of Another Tree | Write both trees as text and search | O(n + m) expected | O(n + m) | "contains this tree" |
| 181 | Average of Levels in Binary Tree | Breadth-first, level by level | O(n) | O(width) | "each level" |
| 182 | Minimum Absolute Difference in BST | In-order walk that remembers one value | O(n) | O(h) | "BST" + "difference" |
| 183 | Convert Sorted Array to Binary Search Tree | Pass positions and copy nothing | O(n) | O(log n) besides the output | "sorted array" + "balanced" |
| 184 | Count Complete Tree Nodes | Skip full subtrees by comparing the edges | O(log² n) | O(log n) | "complete tree" + "less than O(n)" |
| 185 | Count Good Nodes in Binary Tree | Carry only the largest value | O(n) | O(h) | "on the path from the root" |
| 186 | Binary Tree Zigzag Level Order Traversal | Put each value straight into its place | O(n) | O(n) | "zigzag", "alternating" |
| 187 | Sum Root to Leaf Numbers | Carry number · 10 + digit | O(n) | O(h) | "path spells a number" |
| 188 | Lowest Common Ancestor of a Binary Tree | One DFS that returns what it found | O(n) | O(h) | "lowest common ancestor" |
| 189 | Flatten Binary Tree to Linked List | Hang the right subtree under the end of the left one | O(n) | O(1) | "flatten" + "in place" |
| 190 | Construct Binary Tree from Inorder and Postorder Traversal | Map of positions, take roots from the end | O(n) | O(n) | "inorder" + "postorder" |
| 191 | Populating Next Right Pointers in Each Node II | Walk the finished level, link the next one | O(n) | O(1) | "next node on the same level" |
| 192 | Binary Search Tree Iterator | Stack of the nodes still to visit | O(1) on average | O(h) | "iterator", "next smallest" |
| 193 | Construct Quad Tree | Divide first, merge four equal leaves | O(n²) | O(log n) besides the output | "divide the grid into four" |
