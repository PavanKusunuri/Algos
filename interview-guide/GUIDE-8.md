# Coding Interview Guide, Part 8: 15 More Most-Asked Questions (Trees, Graphs, DP, Backtracking)

Continues from [Part 7](./GUIDE-7.md). These 15 questions round out the patterns for trees, graphs, dynamic programming, backtracking and heaps. Each one shows the **brute force**, a **better** step where there is one, and the **optimal** approach, with **time and space listed separately**. Code is in [`solutions8.js`](./solutions8.js) and is tested (`node interview-guide/solutions8.js`), including random tests that check brute force and optimal agree.

**After this part:** more practice by topic in [Part 11](./GUIDE-11.md), or the hard questions in [Part 5](./GUIDE-5.md).

| Question | Built on |
|---|---|
| 86 Diameter of Binary Tree | DFS that returns one value and records another (49) |
| 87 Lowest Common Ancestor of a BST, 88 Kth Smallest in a BST | BST ordering (21) |
| 89 Binary Tree Right Side View | Level-order BFS (20) |
| 90 Construct Binary Tree from Preorder and Inorder | Recursion + hash map |
| 91 Clone Graph, 92 Pacific Atlantic Water Flow | Graph DFS/BFS (23, 38) |
| 93 Number of Connected Components | Union-Find |
| 94 Unique Paths, 95 Decode Ways, 97 Edit Distance | Dynamic programming (15, 30, 33) |
| 96 Longest Palindromic Substring | Expand around the centre |
| 98 Permutations, 99 Word Search | Backtracking (34, 35) |
| 100 Find Median from Data Stream | Two heaps (37) |

---

## 86. Diameter of Binary Tree (Easy), Pattern: DFS Returning Height, Recording the Best Path

**Problem:** The diameter is the number of **edges** on the longest path between any two nodes. The path does not have to pass through the root.
`1 / (2 / (4, 5), 3) → 3` (the path 4 → 2 → 1 → 3)

**Approach 1, brute force: compute heights again at every node.**
```js
const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
function diameterBrute(root) {
  if (!root) return 0;
  const through = height(root.left) + height(root.right);
  return Math.max(through, diameterBrute(root.left), diameterBrute(root.right));
}
```
- **Time: O(n²)** for a skewed tree: `height` re-walks each subtree from every ancestor.
- **Space: O(h)** for the recursion.

**Approach 2, optimal: one DFS that returns the height and records the diameter.**
```js
function diameterOfBinaryTree(root) {
  let best = 0;
  const depth = (node) => {
    if (!node) return 0;
    const l = depth(node.left), r = depth(node.right);
    best = Math.max(best, l + r);          // longest path through this node
    return 1 + Math.max(l, r);             // height, for the parent
  };
  depth(root);
  return best;
}
```
- **Time: O(n).** Each node is visited once.
- **Space: O(h).**

**Why this works:** the longest path through a node goes down its deepest left branch and its deepest right branch, so its length is `height(left) + height(right)`. The DFS already computes those heights bottom-up, so record the path at every node *while* returning the height. "Return one thing to the parent, update a global answer with another" is the same trick as Binary Tree Maximum Path Sum (49).

**How to choose:** One DFS that returns the height and records the best path. The brute force calculates each height many times. Remember that the diameter counts **edges**, and that the longest path need not pass through the root.

**Edge cases:** empty tree, one node (0), the longest path not through the root.

---

## 87. Lowest Common Ancestor of a Binary Search Tree (Medium), Pattern: Use the BST Ordering

**Problem:** Given a BST and two of its nodes `p` and `q`, return their lowest common ancestor: the deepest node that has both as descendants (a node counts as its own descendant).
`root = 6 / (2 / (0, 4 / (3, 5)), 8 / (7, 9)), p = 2, q = 8 → 6`; `p = 2, q = 4 → 2`

**Approach 1, brute force: compare root-to-node paths (works for any binary tree).**
```js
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
```
- **Time: O(n).** Each path search may visit every node.
- **Space: O(n)** for the paths.

**Approach 2, optimal: walk down from the root.**
```js
function lowestCommonAncestor(root, p, q) {
  let node = root;
  while (node) {
    if (p.val < node.val && q.val < node.val) node = node.left;
    else if (p.val > node.val && q.val > node.val) node = node.right;
    else return node;                       // they split here (or one of them is here)
  }
  return null;
}
```
- **Time: O(h).** One step per level.
- **Space: O(1).**

**Why this works:** in a BST, everything smaller than a node is on its left and everything larger is on its right. While both values are smaller, both nodes are in the left subtree, so the ancestor is there too; likewise on the right. The first node where they go different ways (or where one of them *is* the node) is the lowest common ancestor. For a general binary tree, use a recursive DFS that returns whichever of p or q it finds (LeetCode 236).

**How to choose:** Use the order of the BST: O(h) with no memory. If the tree is **not** a BST, this does not work, and you need the general version that searches both sides.

**Edge cases:** one node is the ancestor of the other, p and q in opposite subtrees of the root.

---

## 88. Kth Smallest Element in a BST (Medium), Pattern: In-Order Traversal with Early Stop

**Problem:** Return the k-th smallest value (1-indexed) in a BST.
`3 / (1 / (-, 2), 4), k = 1 → 1`

**Approach 1, brute force: collect every value and sort.**
```js
function kthSmallestSort(root, k) {
  const vals = [];
  const walk = (n) => { if (n) { vals.push(n.val); walk(n.left); walk(n.right); } };
  walk(root);
  return vals.sort((a, b) => a - b)[k - 1];
}
```
- **Time: O(n log n).** It ignores that a BST is already ordered.
- **Space: O(n).**

**Approach 2, optimal: in-order traversal, stop at the k-th node.**
```js
function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }   // go as far left as possible
    node = stack.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
}
```
- **Time: O(h + k).** Walk down to the smallest node, then k steps.
- **Space: O(h)** for the stack.

**Why this works:** an in-order traversal (left, node, right) of a BST visits the values in **sorted order**, so the k-th node visited is the answer and you can stop there. The iterative version makes stopping early easy. **Follow-up:** if the tree changes often and you query often, store each node's subtree size so you can skip whole subtrees: O(h) per query.

**How to choose:** In-order with an early stop. Sorting all values ignores that the tree already is in order. If this is asked many times while the tree changes, store the size of each subtree in its node.

**Edge cases:** k = 1 (leftmost node), k = n (rightmost node), a skewed tree.

---

## 89. Binary Tree Right Side View (Medium), Pattern: Level-Order BFS

**Problem:** Standing on the right of the tree, which values do you see, top to bottom?
`1 / (2 / (-, 5), 3 / (-, 4)) → [1, 3, 4]`

**Approach 1, collect every level, then take the last of each.**
```js
function rightSideViewLevels(root) {
  const levels = [];
  const walk = (n, d) => { if (!n) return; (levels[d] ||= []).push(n.val); walk(n.left, d + 1); walk(n.right, d + 1); };
  walk(root, 0);
  return levels.map((lv) => lv[lv.length - 1]);
}
```
- **Time: O(n).**
- **Space: O(n).** It stores every value.

**Approach 2, optimal: BFS, record the last node of each level.**
```js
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
```
- **Time: O(n).**
- **Space: O(w)** for the widest level.

**Why this works:** the node you can see at each depth is the **last** node of that level in left-to-right order, and it is not always on the right branch: in the example, 4 hangs under the right child, but a deeper node on the left would show if the right side were shorter. Level-order BFS (20) gives you the levels directly. (A DFS that visits the right child first and records the first node at each new depth works too, with O(h) space.)

**How to choose:** BFS and take the last node of each level: easy to explain. DFS that visits the right child first is just as good, and shorter. Going only to the right child is wrong, because a left branch can be deeper.

**Edge cases:** empty tree, a left-leaning tree (the left nodes are visible), one node.

---

## 90. Construct Binary Tree from Preorder and Inorder Traversal (Medium), Pattern: Recursion + Index Map

**Problem:** Given the pre-order and in-order traversals of a tree with unique values, rebuild the tree.
`preorder = [3,9,20,15,7], inorder = [9,3,15,20,7] → 3 / (9, 20 / (15, 7))`

**Approach 1, recursion with slicing and `indexOf`.**
```js
function buildTreeSlice(preorder, inorder) {
  if (!preorder.length) return null;
  const root = new TreeNode(preorder[0]);
  const mid = inorder.indexOf(preorder[0]);
  root.left = buildTreeSlice(preorder.slice(1, mid + 1), inorder.slice(0, mid));
  root.right = buildTreeSlice(preorder.slice(mid + 1), inorder.slice(mid + 1));
  return root;
}
```
- **Time: O(n²).** `indexOf` and the slices cost O(n) at every node of a skewed tree.
- **Space: O(n²)** for the slices in the worst case.

**Approach 2, optimal: a value-to-index map and index ranges.**
```js
function buildTree(preorder, inorder) {
  const pos = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;                                   // next root in preorder
  const build = (lo, hi) => {                     // inorder range [lo, hi]
    if (lo > hi) return null;
    const val = preorder[next++];
    const node = new TreeNode(val);
    node.left = build(lo, pos.get(val) - 1);
    node.right = build(pos.get(val) + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}
```
- **Time: O(n).** Each node is created once with an O(1) lookup.
- **Space: O(n)** for the map, plus O(h) recursion.

**Why this works:** pre-order lists a root before its subtrees, so `preorder[0]` is the root. In in-order, everything left of the root is its left subtree and everything right of it is its right subtree. Recursing left first consumes pre-order in exactly the right order, so one shared `next` index is enough, and the map replaces `indexOf`.

**How to choose:** Give the index map version for O(n). The slicing version is easier to write and is a good first step: just say that `indexOf` and `slice` make it O(n²) on a skewed tree.

**Edge cases:** empty input, one node, a completely left- or right-skewed tree.

---

## 91. Clone Graph (Medium), Pattern: DFS/BFS with an Old-to-New Map

**Problem:** Return a deep copy of a connected undirected graph. Each node has a `val` and a list of `neighbors`.

**Approach 1, the wrong instinct: copy without remembering what you copied.**
A plain recursive copy that clones every neighbor loops forever on the first cycle (A → B → A → ...), and even without cycles it creates duplicate copies of shared nodes. Every correct answer needs a map from original node to copy.

**Approach 2, optimal: DFS with a map.**
```js
function cloneGraph(node) {
  if (!node) return null;
  const copies = new Map();                       // original -> clone
  const clone = (n) => {
    if (copies.has(n)) return copies.get(n);
    const c = { val: n.val, neighbors: [] };
    copies.set(n, c);                             // register BEFORE visiting neighbours
    for (const nb of n.neighbors) c.neighbors.push(clone(nb));
    return c;
  };
  return clone(node);
}
```
- **Time: O(V + E).** Each node and edge is handled once.
- **Space: O(V)** for the map and the recursion.

**Approach 3, the same idea with BFS.**
```js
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
```
- **Time: O(V + E).**
- **Space: O(V).** No recursion, so a very long chain of nodes is safe.

**Why this works:** the map does two jobs: it is the *visited set* that stops infinite loops, and it gives every original node exactly one copy, so shared neighbours stay shared. Register the copy **before** recursing into neighbours; otherwise a cycle back to this node would create a second copy. BFS with a queue and the same map works equally well and avoids deep recursion.

**How to choose:** DFS is the shortest to write. BFS is safer when the graph can be a very long chain, since it does not use the call stack. What matters is the map, not the order of visiting.

**Edge cases:** null input, a single node with no neighbours, a node that is its own neighbour.

---

## 92. Pacific Atlantic Water Flow (Medium), Pattern: Multi-Source DFS from the Borders

**Problem:** `heights` is a grid. Water flows to a neighbour of equal or lower height. The Pacific touches the top and left edges; the Atlantic touches the bottom and right edges. Return every cell from which water can reach **both** oceans.

**Approach 1, brute force: search from every cell.**
```js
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
```
- **Time: O((m · n)²).** A full search from each of m · n cells.
- **Space: O(m · n)** per search.

**Approach 2, optimal: flow uphill from each ocean, then intersect.**
```js
function pacificAtlantic(h) {
  const m = h.length, n = h[0].length;
  const fill = (starts) => {
    const seen = Array.from({ length: m }, () => new Array(n).fill(false));
    const stack = starts.filter(([r, c]) => !seen[r][c] && (seen[r][c] = true));
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr < 0 || nc < 0 || nr >= m || nc >= n || seen[nr][nc] || h[nr][nc] < h[r][c]) continue;
        seen[nr][nc] = true; stack.push([nr, nc]);   // uphill or level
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
```
- **Time: O(m · n).** Each ocean's search visits each cell at most once.
- **Space: O(m · n).**

**Why this works:** "which cells can reach the ocean?" is the same as "which cells can the ocean reach going **uphill**?" Reversing the direction turns m · n searches into two, one per ocean, each starting from its whole border at once (multi-source, like Rotting Oranges (38)). A cell is in the answer when both searches marked it.

**How to choose:** Start from the oceans and walk uphill: two searches in total instead of one per cell. This idea of turning the direction around works whenever many starts share a few goals.

**Edge cases:** a single cell (it touches both oceans), a single row or column, a flat grid (every cell qualifies).

---

## 93. Number of Connected Components in an Undirected Graph (Medium), Pattern: Union-Find (or DFS)

**Problem:** `n` nodes labelled `0..n-1` and a list of undirected edges. How many connected components are there?
`n = 5, edges = [[0,1],[1,2],[3,4]] → 2`

**Approach 1, DFS from every unvisited node.**
```js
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
```
- **Time: O(V + E).**
- **Space: O(V + E)** for the adjacency list.

**Approach 2, Union-Find: start with n groups, merge on every edge.**
```js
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
```
- **Time: O(E · α(n))**, practically O(E), plus O(n) to set up.
- **Space: O(n).** No adjacency list needed.

**Why this works:** every edge that joins two different groups reduces the number of groups by one, and an edge inside a group changes nothing. Union-Find answers "same group?" in near-constant time with path compression (here the "path halving" variant inside `find`). Both approaches are optimal; Union-Find shines when edges arrive one at a time. Watch it on AlgoLab's Union-Find lesson.

**How to choose:** DFS is the most natural for a fixed graph. Choose Union-Find when edges **arrive over time** and you need the count after each one, because a new DFS every time would be too slow.

**Edge cases:** no edges (n components), duplicate edges, a single node.

---

## 94. Unique Paths (Medium), Pattern: 2-D Dynamic Programming

**Problem:** A robot on an `m × n` grid starts at the top-left and can only move right or down. How many paths lead to the bottom-right?
`m = 3, n = 7 → 28`

**Approach 1, brute force: recursion.**
```js
function uniquePathsBrute(m, n) {
  if (m === 1 || n === 1) return 1;
  return uniquePathsBrute(m - 1, n) + uniquePathsBrute(m, n - 1);
}
```
- **Time: O(2^(m+n)).** Overlapping subproblems are recomputed.
- **Space: O(m + n)** recursion depth.

**Approach 2, better: a DP table.**
```js
function uniquePathsTable(m, n) {
  const dp = Array.from({ length: m }, () => new Array(n).fill(1));
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
  return dp[m - 1][n - 1];
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 3, optimal: one row.**
```js
function uniquePaths(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) row[c] += row[c - 1];
  return row[n - 1];
}
```
- **Time: O(m · n).**
- **Space: O(n).**

**Why this works:** the only ways into a cell are from above or from the left, so `paths(cell) = paths(above) + paths(left)`. Each row depends only on the row above, so one array updated left to right holds both: before the update `row[c]` is "above", and `row[c - 1]` is already "left". (Maths shortcut: the answer is the binomial coefficient C(m + n − 2, m − 1).)

**How to choose:** The single row: O(n) space and easy to write once you have seen the table. Keep the whole table if there are obstacles and you want to be sure of each cell. The formula with factorials is fastest but breaks as soon as a cell is blocked.

**Edge cases:** a single row or column (1 path), a 1×1 grid (1 path).

---

## 95. Decode Ways (Medium), Pattern: 1-D Dynamic Programming

**Problem:** Letters are encoded as `A=1 ... Z=26`. How many ways can a digit string be decoded?
`"12" → 2` ("AB" or "L"), `"226" → 3`, `"06" → 0`

**Approach 1, brute force: try one digit and two digits at each position.**
```js
function numDecodingsBrute(s, i = 0) {
  if (i === s.length) return 1;
  if (s[i] === '0') return 0;
  let ways = numDecodingsBrute(s, i + 1);
  if (i + 1 < s.length && +s.slice(i, i + 2) <= 26) ways += numDecodingsBrute(s, i + 2);
  return ways;
}
```
- **Time: O(2ⁿ).** The same suffixes are decoded many times.
- **Space: O(n)** recursion depth.

**Approach 2, optimal: DP over prefixes, keeping two values.**
```js
function numDecodings(s) {
  let prev2 = 1, prev1 = s[0] === '0' ? 0 : 1;   // ways for "" and for s[0]
  for (let i = 1; i < s.length; i++) {
    let cur = 0;
    if (s[i] !== '0') cur += prev1;                       // s[i] as a single letter
    const two = +s.slice(i - 1, i + 1);
    if (s[i - 1] !== '0' && two <= 26) cur += prev2;      // s[i-1..i] as one letter
    prev2 = prev1; prev1 = cur;
  }
  return prev1;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the number of ways to decode the first i characters is (ways for the first i−1, if the last digit alone is a letter) + (ways for the first i−2, if the last two digits form 10-26). It is Climbing Stairs (15) with conditions on each step. Zeros are the trap: "0" alone is never a letter, and "30" is not one either.

**How to choose:** Two variables, built from the recursion. The danger here is zeros, not speed: `"0"` alone is never valid, and `"30"` has no reading at all. Test those before you make it faster.

**Edge cases:** a leading `0` (0 ways), `"10"` and `"20"` (1 way), `"27"` (1 way), `"100"` (0 ways).

---

## 96. Longest Palindromic Substring (Medium), Pattern: Expand Around the Centre

**Problem:** Return the longest substring that is a palindrome.
`"babad" → "bab"` (or "aba"), `"cbbd" → "bb"`

**Approach 1, brute force: check every substring.**
```js
function longestPalindromeBrute(s) {
  const isPal = (l, r) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };
  let best = '';
  for (let i = 0; i < s.length; i++)
    for (let j = i; j < s.length; j++) if (j - i + 1 > best.length && isPal(i, j)) best = s.slice(i, j + 1);
  return best;
}
```
- **Time: O(n³).** O(n²) substrings, O(n) to check each.
- **Space: O(1)** extra.

**Approach 2, optimal (for interviews): expand from each centre.**
```js
function longestPalindrome(s) {
  let start = 0, len = 0;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; }
    if (r - l - 1 > len) { start = l + 1; len = r - l - 1; }
  };
  for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }   // odd, even
  return s.slice(start, start + len);
}
```
- **Time: O(n²).** 2n − 1 centres, each expanding up to n/2.
- **Space: O(1).**

**Why this works:** every palindrome is symmetric around its centre, which is either one character (odd length) or the gap between two (even length). Growing outward from all 2n − 1 centres finds every palindrome, and each expansion stops at the first mismatch, so no substring is checked from scratch. A DP table (`dp[i][j]` = is `s[i..j]` a palindrome) is also O(n²) time but needs O(n²) space. Manacher's algorithm is O(n), but interviewers rarely expect it.

**How to choose:** Expand around each centre: O(n²) time, O(1) space, short code. Manacher's algorithm is O(n), but is almost never expected. Mention that it exists, and do not try to write it.

**Edge cases:** one character, all the same character, no palindrome longer than 1, even-length answers.

---

## 97. Edit Distance (Medium), Pattern: 2-D Dynamic Programming on Two Strings

**Problem:** The minimum number of insertions, deletions and replacements that turn `word1` into `word2`.
`"horse" → "ros"` is `3`

**Approach 1, brute force: recursion over the three choices.**
```js
function minDistanceBrute(a, b, i = 0, j = 0) {
  if (i === a.length) return b.length - j;              // insert the rest of b
  if (j === b.length) return a.length - i;              // delete the rest of a
  if (a[i] === b[j]) return minDistanceBrute(a, b, i + 1, j + 1);
  return 1 + Math.min(
    minDistanceBrute(a, b, i + 1, j),                   // delete a[i]
    minDistanceBrute(a, b, i, j + 1),                   // insert b[j]
    minDistanceBrute(a, b, i + 1, j + 1));              // replace a[i] with b[j]
}
```
- **Time: O(3^(m+n)).**
- **Space: O(m + n)** recursion depth.

**Approach 2, optimal: a DP table, kept to two rows.**
```js
function minDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);   // "" -> b[0..j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];                                              // a[0..i) -> ""
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);         // delete, insert, replace
    }
    prev = cur;
  }
  return prev[b.length];
}
```
- **Time: O(m · n).**
- **Space: O(n)** with two rows (O(m · n) for the full table).

**Why this works:** `dp[i][j]` is the cost of turning the first i letters of `a` into the first j letters of `b`. If the last letters match, they cost nothing: `dp[i-1][j-1]`. Otherwise the last operation was a delete (`dp[i-1][j]`), an insert (`dp[i][j-1]`) or a replace (`dp[i-1][j-1]`), plus one. It has the same shape as Longest Common Subsequence (33), and it is how spell checkers and diff tools rank suggestions.

**How to choose:** The table (or its one-row version). Start with the recursion to get the three choices right: insert, delete, replace. If they ask for the actual edits, keep the full table, because you need it to walk back.

**Edge cases:** an empty string on either side (the answer is the other's length), identical strings (0).

---

## 98. Permutations (Medium), Pattern: Backtracking with a Used Set

**Problem:** Return all orderings of an array of distinct numbers.
`[1,2,3] → [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]`

**Approach 1, build by insertion (iterative).**
```js
function permuteInsert(nums) {
  let perms = [[]];
  for (const x of nums) {
    const next = [];
    for (const p of perms) for (let i = 0; i <= p.length; i++) next.push([...p.slice(0, i), x, ...p.slice(i)]);
    perms = next;
  }
  return perms;
}
```
- **Time: O(n · n!).** n! results, each of length n.
- **Space: O(n · n!)** for the output.

**Approach 2, backtracking: choose, explore, un-choose.**
```js
function permute(nums) {
  const out = [], path = [], used = new Array(nums.length).fill(false);
  const backtrack = () => {
    if (path.length === nums.length) { out.push(path.slice()); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(nums[i]);      // choose
      backtrack();                             // explore
      path.pop(); used[i] = false;             // un-choose
    }
  };
  backtrack();
  return out;
}
```
- **Time: O(n · n!).** You cannot beat the size of the output.
- **Space: O(n)** extra for the path, flags and recursion, besides the output.

**Why this works:** each level of the recursion fills one position with any number not used yet, so the recursion tree has exactly n! leaves, one per permutation. Undoing the choice after exploring it lets one `path` array be reused for every branch. This template, with small changes, solves Subsets (34), Combination Sum (35), N-Queens (47) and Permutations II (skip equal neighbours after sorting).

**How to choose:** Backtracking with a used set, because it extends easily to duplicates (47 on LeetCode) and to early stopping. Building by insertion is short and also correct, but keeps every partial list in memory.

**Edge cases:** one element, an empty array (one empty permutation).

---

## 99. Word Search (Medium), Pattern: Grid Backtracking

**Problem:** Can `word` be traced through adjacent (up, down, left, right) cells of a letter grid, using each cell at most once?
`board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED" → true`

**Approach 1, search with a copied visited set (slow but simple).**
```js
function existCopy(board, word) {
  const m = board.length, n = board[0].length;
  const dfs = (r, c, k, seen) => {
    if (k === word.length) return true;
    if (r < 0 || c < 0 || r >= m || c >= n || seen.has(r * n + c) || board[r][c] !== word[k]) return false;
    const next = new Set(seen).add(r * n + c);           // copies the set on every step
    return dfs(r + 1, c, k + 1, next) || dfs(r - 1, c, k + 1, next) || dfs(r, c + 1, k + 1, next) || dfs(r, c - 1, k + 1, next);
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (dfs(r, c, 0, new Set())) return true;
  return false;
}
```
- **Time: O(m · n · 4^L · L)** for a word of length L, because each step copies a set of up to L cells.
- **Space: O(L²)** for the copies along one path.

**Approach 2, optimal: mark cells in place and undo on the way back.**
```js
function exist(board, word) {
  const m = board.length, n = board[0].length;
  const dfs = (r, c, k) => {
    if (k === word.length) return true;
    if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] !== word[k]) return false;
    const ch = board[r][c];
    board[r][c] = '#';                                   // mark as used
    const found = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);
    board[r][c] = ch;                                    // undo
    return found;
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (dfs(r, c, 0)) return true;
  return false;
}
```
- **Time: O(m · n · 3^L).** After the first step there are at most 3 new directions.
- **Space: O(L)** recursion depth.

**Why this works:** it is backtracking on a grid: try a cell, recurse into its neighbours for the next letter, and undo the mark when you return so other paths can use the cell. Marking the board itself replaces the visited set. Prune early: a mismatched letter stops a branch at once. **Speed-up:** if the word uses a letter more often than the board has it, return false before searching.

**How to choose:** Mark the cell in place and restore it: O(1) per step. Copying the board is easier to reason about but much slower. If there are **many** words, put them in a trie and search once (Word Search II).

**Edge cases:** a one-letter word, a word longer than the number of cells, a path that would need to reuse a cell (`"ABCB"` in the example is false).

---

## 100. Find Median from Data Stream (Hard), Pattern: Two Heaps

**Problem:** Design a structure with `addNum(x)` and `findMedian()` for a stream of numbers.
`add 1, add 2 → median 1.5; add 3 → median 2`

**Approach 1, brute force: keep a sorted array.**
```js
class MedianFinderSorted {
  constructor() { this.a = []; }
  addNum(x) {
    let i = this.a.length;
    while (i > 0 && this.a[i - 1] > x) i--;              // find the slot
    this.a.splice(i, 0, x);                              // O(n) shift
  }
  findMedian() {
    const a = this.a, n = a.length;
    return n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2;
  }
}
```
- **Time:** `addNum` **O(n)** (binary search finds the slot in O(log n), but the insert still shifts), `findMedian` O(1).
- **Space: O(n).**

**Approach 2, optimal: a max-heap for the smaller half, a min-heap for the larger half.**
```js
class MedianFinder {
  constructor() {
    this.low = new MinHeap((a, b) => b - a);    // max-heap: the smaller half
    this.high = new MinHeap((a, b) => a - b);   // min-heap: the larger half
  }
  addNum(x) {
    this.low.push(x);
    this.high.push(this.low.pop());          // move low's largest to high
    if (this.high.size() > this.low.size()) this.low.push(this.high.pop());   // keep low >= high
  }
  findMedian() {
    return this.low.size() > this.high.size() ? this.low.peek() : (this.low.peek() + this.high.peek()) / 2;
  }
}
```
- **Time:** `addNum` **O(log n)**, `findMedian` **O(1)**.
- **Space: O(n).**

`MinHeap` is a small binary heap that takes a comparator; it is in [`heap.js`](./heap.js), and the editor on this page has it too (JavaScript has no built-in heap; Python has `heapq`, which is a min-heap, so store negated numbers for the max-heap).

**Why this works:** the median only depends on the middle of the data. Split the numbers into a lower half and an upper half: the max-heap gives the largest of the lower half and the min-heap the smallest of the upper half, both in O(1). Each `addNum` passes the new number through `low` to `high`, which keeps every number in `low` ≤ every number in `high`, then rebalances so `low` has the same size as `high` or one more. The median is then `low`'s top, or the average of both tops.

**How to choose:** Two heaps. Keeping a sorted array and inserting with binary search is a reasonable answer for small data: finding the place is O(log n), but shifting the items is O(n). Say so, and then offer the heaps.

**Edge cases:** one number, an even count, negative numbers, duplicates.

---

## Summary table (Part 8)

| # | Question | Brute force | Optimal | Time | Space |
|---|---|---|---|---|---|
| 86 | Diameter of Binary Tree | Height at every node O(n²) | DFS returning height | O(n) | O(h) |
| 87 | LCA of a BST | Compare root paths | Walk down by value | O(h) | O(1) |
| 88 | Kth Smallest in a BST | Collect + sort | In-order, stop at k | O(h + k) | O(h) |
| 89 | Right Side View | Store all levels | BFS, last of each level | O(n) | O(w) |
| 90 | Build Tree from Pre/Inorder | Slicing + indexOf O(n²) | Index map + ranges | O(n) | O(n) |
| 91 | Clone Graph | (copying without a map loops) | DFS + old→new map | O(V + E) | O(V) |
| 92 | Pacific Atlantic Water Flow | Search from every cell | Uphill from both borders | O(m·n) | O(m·n) |
| 93 | Connected Components | DFS per component | Union-Find | O(E·α(n)) | O(n) |
| 94 | Unique Paths | Recursion O(2^(m+n)) | One-row DP | O(m·n) | O(n) |
| 95 | Decode Ways | Recursion O(2ⁿ) | Two-variable DP | O(n) | O(1) |
| 96 | Longest Palindromic Substring | All substrings O(n³) | Expand around centres | O(n²) | O(1) |
| 97 | Edit Distance | Recursion O(3^(m+n)) | Two-row DP | O(m·n) | O(n) |
| 98 | Permutations | Insert-into-every-slot | Backtracking | O(n·n!) | O(n) extra |
| 99 | Word Search | Copy the visited set | Mark in place + undo | O(m·n·3^L) | O(L) |
| 100 | Find Median from Data Stream | Sorted array, O(n) add | Two heaps | O(log n) add, O(1) median | O(n) |

Next: [Part 11](./GUIDE-11.md) to [Part 18](./GUIDE-18.md) give you more practice, topic by topic. If your interview is close, go straight to the hard questions in [Part 5](./GUIDE-5.md), which combine these patterns.
