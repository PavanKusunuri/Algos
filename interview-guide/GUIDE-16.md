# Coding Interview Guide, Part 16: 19 Backtracking and Graph Questions

Backtracking tries choices and takes them back. Graph search visits everything that can be reached, once. The hard part of a graph question is usually to see the graph: decide what a node is and what an edge is, and the algorithm follows from what you are asked for (reach, fewest steps, cheapest way, order). Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions16.js`](./solutions16.js) and is tested (`node interview-guide/solutions16.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topics 13 and 17 of [Prepare first](./PREPARE.md). **Before this part:** [Part 15](./GUIDE-15.md). **After it:** [Part 17](./GUIDE-17.md).

---

## 204. Combinations (Medium), Pattern: Backtracking with a Start Position

**Problem:** Return all ways to choose `k` different numbers from 1 to `n`. The order inside a combination does not matter.
`n = 4, k = 2 → [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]`

**Approach 1, take or skip: decide for each number whether to take it.**
```js
function combineTakeOrSkip(n, k) {
  const out = [], path = [];
  const decide = (i) => {
    if (path.length === k) { out.push([...path]); return; }
    if (i > n) return;
    path.push(i); decide(i + 1); path.pop();      // take i
    decide(i + 1);                                // skip i
  };
  decide(1);
  return out;
}
```
- **Time: O(2ⁿ).**
- **Space: O(n).**

**Approach 2, optimal: choose the next number, stop when too few are left.**
```js
function combine(n, k) {
  const out = [], path = [];
  const choose = (start) => {
    if (path.length === k) { out.push([...path]); return; }
    const missing = k - path.length;
    for (let i = start; i <= n - missing + 1; i++) {      // after i there must be enough numbers left
      path.push(i);
      choose(i + 1);
      path.pop();
    }
  };
  choose(1);
  return out;
}
```
- **Time: O(k · C(n, k)).**
- **Space: O(k).**

**Why this works:** each combination is built in increasing order only, so it appears once. The limit `n − missing + 1` cuts every path that could never be completed, so all the work goes into real answers.

**How to choose:** Give the loop version, with the early stop. This is the frame for Subsets, Combination Sum and Combination Sum II, and only the condition and the next start change. Remember to store a **copy** of the path.

**Edge cases:** `k = n` (one answer), `k = 1`, `n = 1`.

---

## 205. Subsets II (Medium), Pattern: Backtracking, Skip Equal Neighbours

**Problem:** `nums` may contain duplicates. Return all different subsets. The order does not matter.
`[1,2,2] → [[],[1],[1,2],[1,2,2],[2],[2,2]]`

**Approach 1, simple: all subsets, remove duplicates with a set.**
```js
function subsetsWithDupSet(nums) {
  const sorted = [...nums].sort((a, b) => a - b), seen = new Map();
  for (let mask = 0; mask < 1 << sorted.length; mask++) {
    const subset = sorted.filter((_, i) => mask & (1 << i));
    seen.set(subset.join(','), subset);
  }
  return [...seen.values()];
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(n · 2ⁿ).**

**Approach 2, optimal: sort, never start twice with the same value.**
```js
function subsetsWithDup(nums) {
  const sorted = [...nums].sort((a, b) => a - b), out = [], path = [];
  const choose = (start) => {
    out.push([...path]);                                    // every path is a subset
    for (let i = start; i < sorted.length; i++) {
      if (i > start && sorted[i] === sorted[i - 1]) continue;   // same value in the same position
      path.push(sorted[i]);
      choose(i + 1);
      path.pop();
    }
  };
  choose(0);
  return out;
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(n).**

**Why this works:** in one loop, every value is chosen for the same position in the subset. Trying an equal value there again would build the same subsets again. A second copy can still be used one level deeper, where `i === start`, so `[2,2]` is not lost.

**How to choose:** Give the second version. Explain `i > start` and not `i > 0`: it is the question interviewers always ask here. The same line solves Combination Sum II. The worst case (all numbers different) is the same for both, but the set also stores every key.

**Edge cases:** all numbers equal, no duplicates, one number.

---

## 206. Combination Sum II (Medium), Pattern: Backtracking, Each Number Once

**Problem:** Return all different combinations of numbers from `candidates` that add up to `target`. Each number in the list may be used once. The list may contain duplicates.
`candidates = [10,1,2,7,6,1,5], target = 8 → [[1,1,6],[1,2,5],[1,7],[2,6]]`

**Approach 1, counting: decide how many copies of each value to use.**
```js
function combinationSum2Counts(candidates, target) {
  const count = new Map();
  for (const x of candidates) count.set(x, (count.get(x) ?? 0) + 1);
  const values = [...count], out = [];
  const choose = (i, left, path) => {
    if (left === 0) { out.push(path); return; }
    if (i === values.length || left < 0) return;
    const [x, copies] = values[i];
    for (let c = 0; c <= copies; c++) choose(i + 1, left - c * x, [...path, ...new Array(c).fill(x)]);
  };
  choose(0, target, []);
  return out;
}
```
- **Time: O(2ⁿ).**
- **Space: O(n).**

**Approach 2, optimal: sort, skip equal values, stop early.**
```js
function combinationSum2(candidates, target) {
  const sorted = [...candidates].sort((a, b) => a - b), out = [], path = [];
  const choose = (start, left) => {
    if (left === 0) { out.push([...path]); return; }
    for (let i = start; i < sorted.length && sorted[i] <= left; i++) {   // sorted: all later ones are too large as well
      if (i > start && sorted[i] === sorted[i - 1]) continue;            // same value in the same position
      path.push(sorted[i]);
      choose(i + 1, left - sorted[i]);                                   // i + 1: each number once
      path.pop();
    }
  };
  choose(0, target);
  return out;
}
```
- **Time: O(2ⁿ).**
- **Space: O(n).**

**Why this works:** sorting helps twice: equal numbers are neighbours, so duplicates can be skipped, and once a number is too large the rest of the loop can be dropped. All candidates are positive, so a sum that is too large never gets smaller again.

**How to choose:** Give the second version. Know the four relatives by their differences: Combinations (fixed size), Subsets II (every path counts), Combination Sum (go on with `i`), Combination Sum II (go on with `i + 1` and skip equal ones).

**Edge cases:** no solution, a single number equal to the target, many equal numbers.

---

## 207. Palindrome Partitioning (Medium), Pattern: Backtracking over Cut Positions

**Problem:** Cut `s` into pieces so that every piece is a palindrome. Return all ways to do it.
`"aab" → [["a","a","b"],["aa","b"]]`

**Approach 1, standard: backtracking, test each piece with two pointers.**
```js
function partitionTwoPointers(s) {
  const out = [], pieces = [];
  const isPalindrome = (i, j) => { while (i < j) if (s[i++] !== s[j--]) return false; return true; };
  const choose = (start) => {
    if (start === s.length) { out.push([...pieces]); return; }
    for (let end = start; end < s.length; end++) {
      if (!isPalindrome(start, end)) continue;
      pieces.push(s.slice(start, end + 1));
      choose(end + 1);
      pieces.pop();
    }
  };
  choose(0);
  return out;
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(n).**

**Approach 2, faster: prepare a table of all palindromes first.**
```js
function partition(s) {
  const n = s.length, isPal = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i; j < n; j++) isPal[i][j] = s[i] === s[j] && (j - i < 2 || isPal[i + 1][j - 1]);
  }
  const out = [], pieces = [];
  const choose = (start) => {
    if (start === n) { out.push([...pieces]); return; }
    for (let end = start; end < n; end++) {
      if (!isPal[start][end]) continue;                 // O(1) instead of comparing letters again
      pieces.push(s.slice(start, end + 1));
      choose(end + 1);
      pieces.pop();
    }
  };
  choose(0);
  return out;
}
```
- **Time: O(n · 2ⁿ).**
- **Space: O(n²).**

**Why this works:** every way of cutting has exactly one first piece, so trying each possible first piece and solving the rest finds every way once. A string of `n` equal letters has 2ⁿ⁻¹ ways, so the time cannot be less than the size of the answer.

**How to choose:** Give the standard version first, since it is all most interviewers want. The table is an improvement in practice, not in Big-O, because the pieces have to be copied anyway. If only the **smallest number** of cuts is asked for, use dynamic programming.

**Edge cases:** one letter, all letters equal (the most answers), no palindrome longer than one letter (one answer).

---

## 208. N-Queens II (Hard), Pattern: Backtracking with Taken Lines

**Problem:** In how many ways can `n` queens stand on an `n × n` board so that no two attack each other (same row, column or diagonal)?
`n = 4 → 2`

**Approach 1, clear: three sets for columns and diagonals.**
```js
function totalNQueensSets(n) {
  const cols = new Set(), down = new Set(), up = new Set();
  const place = (r) => {
    if (r === n) return 1;
    let ways = 0;
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || down.has(r - c) || up.has(r + c)) continue;
      cols.add(c); down.add(r - c); up.add(r + c);
      ways += place(r + 1);
      cols.delete(c); down.delete(r - c); up.delete(r + c);
    }
    return ways;
  };
  return place(0);
}
```
- **Time: O(n!).**
- **Space: O(n).**

**Approach 2, fastest: the same with bit masks.**
```js
function totalNQueens(n) {
  const all = (1 << n) - 1;
  const place = (cols, down, up) => {                    // each mask marks attacked columns in this row
    if (cols === all) return 1;
    let ways = 0;
    for (let free = all & ~(cols | down | up); free; free &= free - 1) {
      const queen = free & -free;                        // the lowest free column
      ways += place(cols | queen, (down | queen) << 1, (up | queen) >> 1);
    }
    return ways;
  };
  return place(0, 0, 0);
}
```
- **Time: O(n!).**
- **Space: O(n).**

**Why this works:** a queen can be placed exactly when none of its three lines is taken, and the row is free because each row gets one queen. In the mask version, moving down one row shifts the diagonals by one column, so nothing has to be removed when the recursion comes back.

**How to choose:** Give the sets: they are quick to write and easy to check. The masks do the same work with much smaller constants, which is a good last remark. Counting needs no board, so do not build one. That is the only difference from N-Queens.

**Edge cases:** `n = 1` (1 way), `n = 2` and `n = 3` (0 ways).

---

## 209. Max Area of Island (Medium), Pattern: Flood Fill That Counts

**Problem:** In a grid of 0 (water) and 1 (land), an island is a group of land cells connected up, down, left or right. Return the size of the largest island, or 0.
`[[1,1,0],[0,1,0],[0,0,1]] → 3`

**Approach 1, loop: breadth-first search with a visited grid.**
```js
function maxAreaOfIslandBFS(grid) {
  const seen = grid.map((row) => row.map(() => false));
  let best = 0;
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[0].length; c++) {
    if (!grid[r][c] || seen[r][c]) continue;
    const queue = [[r, c]];
    seen[r][c] = true;
    for (const [i, j] of queue) {
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (grid[a]?.[b] && !seen[a][b]) { seen[a][b] = true; queue.push([a, b]); }
      }
    }
    best = Math.max(best, queue.length);              // the queue ends up holding the whole island
  }
  return best;
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, short: depth-first search that returns the size.**
```js
function maxAreaOfIsland(grid) {
  const area = (r, c) => {
    if (!grid[r]?.[c]) return 0;                      // outside, water, or counted already
    grid[r][c] = 0;                                   // sink it, so that it is counted once
    return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1);
  };
  let best = 0;
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[0].length; c++) best = Math.max(best, area(r, c));
  return best;
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Why this works:** a search from one land cell reaches its whole island and nothing else, and each cell is counted once because it is marked when it is reached. So all searches together cost O(m · n).

**How to choose:** Give the DFS, and ask first whether you may change the grid. If not, use a visited grid as in the first version. For very large grids prefer the loop: one island of a million cells would overflow the call stack.

**Edge cases:** no land, everything land, islands that touch only at corners (they are separate).

---

## 210. Walls and Gates (Medium), Pattern: BFS from All Gates at Once

**Problem:** In `rooms`, `-1` is a wall, `0` is a gate, and `2147483647` is an empty room. Fill every empty room with the distance to its nearest gate, **in place**. A room that no gate can reach stays as it is.

**Approach 1, one gate at a time: BFS from every gate, keep the smaller distance.**
```js
function wallsAndGatesEach(rooms) {
  rooms.forEach((row, r) => row.forEach((v, c) => {
    if (v !== 0) return;
    const queue = [[r, c, 0]];
    for (const [i, j, d] of queue) {
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (rooms[a]?.[b] > d + 1) { rooms[a][b] = d + 1; queue.push([a, b, d + 1]); }
      }
    }
  }));
}
```
- **Time: O(g · m · n).**
- **Space: O(m · n).**

**Approach 2, optimal: one BFS that starts at all gates.**
```js
function wallsAndGates(rooms) {
  const EMPTY = 2147483647, queue = [];
  rooms.forEach((row, r) => row.forEach((v, c) => { if (v === 0) queue.push([r, c]); }));
  for (const [r, c] of queue) {                                     // the loop also visits rooms added below
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (rooms[a]?.[b] !== EMPTY) continue;                        // outside, a wall, a gate, or already filled
      rooms[a][b] = rooms[r][c] + 1;
      queue.push([a, b]);
    }
  }
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Why this works:** BFS visits cells in order of distance. With all gates in the queue at distance 0, the first wave that reaches a room comes from its nearest gate, so each room is written once, and the number of gates does not matter.

**How to choose:** Give the multi-source BFS. It is the same code as Rotting Oranges, and 01 Matrix is the same question again. Whenever you read "distance to the nearest ...", start from all of them together.

**Edge cases:** no gates (nothing changes), rooms closed in by walls, only gates and walls.

---

## 211. Surrounded Regions (Medium), Pattern: Search from the Border

**Problem:** `board` contains `X` and `O`. Change every `O` region that is completely surrounded by `X` to `X`, **in place**. A region that touches the border is not surrounded.
`[["X","X","X"],["X","O","X"],["X","X","X"]]` becomes all `X`

**Approach 1, region by region: collect each region, note if it touches the border.**
```js
function solveRegions(board) {
  const rows = board.length, cols = board[0].length, seen = board.map((row) => row.map(() => false));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (board[r][c] !== 'O' || seen[r][c]) continue;
    const region = [[r, c]];
    let safe = false;
    seen[r][c] = true;
    for (const [i, j] of region) {
      if (i === 0 || j === 0 || i === rows - 1 || j === cols - 1) safe = true;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (board[a]?.[b] === 'O' && !seen[a][b]) { seen[a][b] = true; region.push([a, b]); }
      }
    }
    if (!safe) for (const [i, j] of region) board[i][j] = 'X';
  }
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, recommended: mark everything connected to the border.**
```js
function solve(board) {
  const rows = board.length, cols = board[0].length;
  const mark = (r, c) => {
    if (board[r]?.[c] !== 'O') return;
    board[r][c] = 'S';                                         // safe
    mark(r + 1, c); mark(r - 1, c); mark(r, c + 1); mark(r, c - 1);
  };
  for (let r = 0; r < rows; r++) { mark(r, 0); mark(r, cols - 1); }
  for (let c = 0; c < cols; c++) { mark(0, c); mark(rows - 1, c); }
  for (const row of board) for (let c = 0; c < cols; c++) row[c] = row[c] === 'S' ? 'O' : 'X';
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Why this works:** an `O` stays exactly when it is connected to an `O` on the border. The search from the border finds all of these and nothing else, so whatever is left over is surrounded.

**How to choose:** Give the second version: there is no list of cells to keep and no flag to carry. Turning the question round ("what is safe?") also solves Pacific Atlantic Water Flow and Number of Enclaves.

**Edge cases:** a board with one or two rows (everything touches the border), no `O`, a region that reaches the border through a narrow path.

---

## 212. Graph Valid Tree (Medium), Pattern: Count Edges, Then Connect

**Problem:** There are `n` nodes, 0 to `n − 1`, and a list of undirected `edges`. Do they form a tree (everything connected, no cycle)?
`n = 5, edges = [[0,1],[0,2],[0,3],[1,4]] → true`

**Approach 1, search: check n − 1 edges, then count reachable nodes.**
```js
function validTreeSearch(n, edges) {
  if (edges.length !== n - 1) return false;
  const next = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { next[a].push(b); next[b].push(a); }
  const seen = new Set([0]);
  for (const node of seen) for (const other of next[node]) seen.add(other);     // a Set can grow while you loop over it
  return seen.size === n;
}
```
- **Time: O(n + e).**
- **Space: O(n + e).**

**Approach 2, optimal: check n − 1 edges, then Union-Find.**
```js
function validTree(n, edges) {
  if (edges.length !== n - 1) return false;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return false;              // already connected: this edge closes a cycle
    parent[ra] = rb;
  }
  return true;                                // n - 1 joins without a cycle connect everything
}
```
- **Time: O(n · α(n)).**
- **Space: O(n).**

**Why this works:** `n` nodes need at least `n − 1` edges to be connected. With exactly that many, a cycle would waste an edge and leave something unconnected. So with the right count, "connected" and "no cycle" mean the same thing, and one check is enough.

**How to choose:** Both are good. The search needs no new structure, and Union-Find is better if the edges arrive one at a time. In either case, check the count first: it is one line, and it removes half of the reasoning. (`α(n)` is at most 4 for any real input. The short version here only shortens paths, which is fast enough in practice.)

**Edge cases:** `n = 1` without edges (a tree), too many edges, the right number of edges but a cycle and a separate node.

---

## 213. Course Schedule II (Medium), Pattern: Topological Sort

**Problem:** There are `numCourses` courses, and `[a, b]` in `prerequisites` means that you must take `b` before `a`. Return an order in which you can take all of them, or `[]` if there is none. Any correct order is fine.
`numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]] → [0,1,2,3]`

**Approach 1, depth-first: DFS, add a course after everything it needs.**
```js
function findOrderDFS(numCourses, prerequisites) {
  const needs = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) needs[a].push(b);
  const state = new Array(numCourses).fill(0), order = [];     // 0 new, 1 in progress, 2 done
  const take = (course) => {
    if (state[course] === 1) return false;                     // we came back to it: a cycle
    if (state[course] === 2) return true;
    state[course] = 1;
    if (!needs[course].every(take)) return false;
    state[course] = 2;
    order.push(course);
    return true;
  };
  for (let c = 0; c < numCourses; c++) if (!take(c)) return [];
  return order;
}
```
- **Time: O(n + e).**
- **Space: O(n + e).**

**Approach 2, recommended: kahn's algorithm, take what is free.**
```js
function findOrder(numCourses, prerequisites) {
  const unlocks = Array.from({ length: numCourses }, () => []), missing = new Array(numCourses).fill(0);
  for (const [a, b] of prerequisites) { unlocks[b].push(a); missing[a]++; }
  const order = [];
  for (let c = 0; c < numCourses; c++) if (missing[c] === 0) order.push(c);
  for (const course of order) {                                // order is also the queue
    for (const next of unlocks[course]) if (--missing[next] === 0) order.push(next);
  }
  return order.length === numCourses ? order : [];
}
```
- **Time: O(n + e).**
- **Space: O(n + e).**

**Why this works:** a course enters the order only when all its prerequisites are in it already, so the order is valid. Courses on a cycle always wait for each other and never reach 0, so they are missing at the end.

**How to choose:** Give Kahn's algorithm: the queue **is** the answer, and finding a cycle is a comparison of two lengths. The DFS version is just as fast. Its order comes out right without reversing, because a course is added after everything it needs.

**Edge cases:** no prerequisites, a cycle, a course that needs itself, several separate groups.

---

## 214. Redundant Connection (Medium), Pattern: Union-Find

**Problem:** A tree with `n` nodes (1 to `n`) got one extra edge. Return the edge that can be removed so that a tree is left. If there are several, return the one that comes last in `edges`.
`[[1,2],[1,3],[2,3]] → [2,3]`

**Approach 1, search: look for a path before adding each edge.**
```js
function findRedundantConnectionSearch(edges) {
  const next = new Map();
  const add = (a, b) => { if (!next.has(a)) next.set(a, []); next.get(a).push(b); };
  for (const [a, b] of edges) {
    const seen = new Set([a]);
    for (const node of seen) for (const other of next.get(node) ?? []) seen.add(other);
    if (seen.has(b)) return [a, b];
    add(a, b); add(b, a);
  }
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: union-Find.**
```js
function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return [a, b];            // already connected
    parent[ra] = rb;
  }
}
```
- **Time: O(n · α(n)).**
- **Space: O(n).**

**Why this works:** there is exactly one cycle. While you add edges in order, the last edge of that cycle is the first one whose ends are already connected. So it is both an edge you may remove and the last such edge in the list.

**How to choose:** Give Union-Find. This is its purest use, so learn the two functions by heart here. The search shows that you understand the question if you forget them. The directed version (Redundant Connection II) is much harder, so listen for the word "directed".

**Edge cases:** a cycle of three nodes, the extra edge being the very last one, a long cycle.

---

## 215. Evaluate Division (Medium), Pattern: Graph with Ratios on the Edges

**Problem:** `equations[i] = [a, b]` and `values[i]` mean `a / b = values[i]`. For each query `[c, d]` return `c / d`, or `-1` if it cannot be worked out or a variable is unknown.
`a/b = 2, b/c = 3`: `a/c → 6`, `b/a → 0.5`, `x/x → -1`

**Approach 1, search: one graph search for each query.**
```js
function calcEquation(equations, values, queries) {
  const next = new Map();
  const add = (a, b, factor) => { if (!next.has(a)) next.set(a, []); next.get(a).push([b, factor]); };
  equations.forEach(([a, b], i) => { add(a, b, values[i]); add(b, a, 1 / values[i]); });
  return queries.map(([c, d]) => {
    if (!next.has(c) || !next.has(d)) return -1;
    const product = new Map([[c, 1]]);                       // variable -> c / variable
    for (const [node, soFar] of product) {                   // a Map can grow while you loop over it
      if (node === d) return soFar;
      for (const [other, factor] of next.get(node)) if (!product.has(other)) product.set(other, soFar * factor);
    }
    return -1;
  });
}
```
- **Time: O(q · e).**
- **Space: O(e).**

**Approach 2, faster for many queries: give each variable a value inside its group.**
```js
function calcEquationGroups(equations, values, queries) {
  const next = new Map();
  const add = (a, b, factor) => { if (!next.has(a)) next.set(a, []); next.get(a).push([b, factor]); };
  equations.forEach(([a, b], i) => { add(a, b, values[i]); add(b, a, 1 / values[i]); });
  const known = new Map();                                   // variable -> [group, start / variable]
  for (const start of next.keys()) {
    if (known.has(start)) continue;
    const group = [start];
    known.set(start, [start, 1]);
    for (const node of group) {
      for (const [other, factor] of next.get(node)) {
        if (known.has(other)) continue;
        known.set(other, [start, known.get(node)[1] * factor]);
        group.push(other);
      }
    }
  }
  return queries.map(([c, d]) => {
    const x = known.get(c), y = known.get(d);
    return x && y && x[0] === y[0] ? y[1] / x[1] : -1;       // (start / d) / (start / c) = c / d
  });
}
```
- **Time: O(e + q).**
- **Space: O(e).**

**Why this works:** along a path, the middle variables cancel: (a/b) · (b/c) = a/c. The input has no contradictions, so every path between two variables gives the same result, and the first one you find is right.

**How to choose:** Give the search per query: it is the expected answer and simple to explain. If there are many queries, prepare the groups once, as in the second version. Union-Find with ratios does the same, and it also allows new equations between queries.

**Edge cases:** an unknown variable, `x/x` for an unknown `x` (it is −1 and not 1), variables in different groups, a variable divided by itself.

---

## 216. Snakes and Ladders (Medium), Pattern: BFS over Squares

**Problem:** The squares of an `n × n` board are numbered from the bottom left, changing direction in every row. From square `s` you roll 1 to 6 and move forward. If the square you land on has a number in `board` (not -1), you go on to that square, once per roll. Return the fewest rolls to reach square `n²`, or -1.
`[[-1,-1],[-1,3]] → 1`

**Approach 1, repeat until stable: improve the distances until nothing changes.**
```js
function snakesAndLaddersRelax(board) {
  const n = board.length, jump = [0], rolls = new Array(n * n + 1).fill(Infinity);
  [...board].reverse().forEach((row, i) => jump.push(...(i % 2 ? [...row].reverse() : row)));
  rolls[1] = 0;
  for (let changed = true; changed;) {
    changed = false;
    for (let s = 1; s < n * n; s++) for (let t = s + 1; t <= Math.min(s + 6, n * n); t++) {
      const to = jump[t] === -1 ? t : jump[t];
      if (rolls[s] + 1 < rolls[to]) { rolls[to] = rolls[s] + 1; changed = true; }
    }
  }
  return rolls[n * n] === Infinity ? -1 : rolls[n * n];
}
```
- **Time: O(n⁴).**
- **Space: O(n²).**

**Approach 2, optimal: unroll the board into a list, then BFS.**
```js
function snakesAndLadders(board) {
  const n = board.length, last = n * n;
  const jump = [0];                                              // jump[s] is the number on square s
  [...board].reverse().forEach((row, i) => jump.push(...(i % 2 ? [...row].reverse() : row)));
  const rolls = new Map([[1, 0]]);                               // square -> fewest rolls, also the queue
  for (const [square, count] of rolls) {
    if (square === last) return count;
    for (let t = square + 1; t <= Math.min(square + 6, last); t++) {
      const to = jump[t] === -1 ? t : jump[t];                   // take the snake or ladder, only once
      if (!rolls.has(to)) rolls.set(to, count + 1);
    }
  }
  return -1;
}
```
- **Time: O(n²).**
- **Space: O(n²).**

**Why this works:** every roll costs the same, so BFS reaches each square with the fewest rolls first. Each square has at most six edges, so the search is linear in the number of squares.

**How to choose:** Give the BFS, and unroll the board first: working out row and column inside the search is where most mistakes happen. Mark the square where you **end up**, not the one with the ladder on it. You may still pass that one in another way.

**Edge cases:** `n = 1` (0 rolls), a snake on every reachable square (−1), a ladder that leads to the start of another ladder (you do not take the second one).

---

## 217. Minimum Genetic Mutation (Medium), Pattern: BFS on an Implicit Graph

**Problem:** A gene is a string of 8 letters from `A`, `C`, `G`, `T`. One mutation changes one letter, and the result must be in `bank`. Return the fewest mutations from `startGene` to `endGene`, or -1.
`"AACCGGTT" → "AAACGGTA"` with `bank = ["AACCGGTA","AACCGCTA","AAACGGTA"]` needs 2

**Approach 1, compare: look for genes in the bank that differ in one letter.**
```js
function minMutationCompare(startGene, endGene, bank) {
  const oneApart = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length === 1;
  const steps = new Map([[startGene, 0]]);
  for (const [gene, count] of steps) {
    if (gene === endGene) return count;
    for (const other of bank) if (!steps.has(other) && oneApart(gene, other)) steps.set(other, count + 1);
  }
  return -1;
}
```
- **Time: O(b² · 8).**
- **Space: O(b).**

**Approach 2, optimal: try every change of one letter.**
```js
function minMutation(startGene, endGene, bank) {
  const unused = new Set(bank);
  let genes = [startGene];
  for (let steps = 0; genes.length; steps++) {
    const next = [];
    for (const gene of genes) {
      if (gene === endGene) return steps;
      for (let i = 0; i < gene.length; i++) {
        for (const letter of 'ACGT') {
          const changed = gene.slice(0, i) + letter + gene.slice(i + 1);
          if (unused.delete(changed)) next.push(changed);        // delete returns true if it was there
        }
      }
    }
    genes = next;
  }
  return -1;
}
```
- **Time: O(b · 8 · 4).**
- **Space: O(b).**

**Why this works:** BFS goes through the genes in order of distance, so the first time it reaches the end gene is the shortest way. Removing a gene from the set when it is found marks it as visited. `b` is the size of the bank.

**How to choose:** Both are fine for a small bank. The second does not depend on the bank size when it looks for neighbours, so it is the one to give, and the one Word Ladder needs. Point out that these two are the same question, with 4 letters in place of 26.

**Edge cases:** an end gene that is not in the bank (−1), start equal to end (0), a start that is not in the bank (allowed).

---

## 218. Min Cost to Connect All Points (Medium), Pattern: Minimum Spanning Tree (Prim)

**Problem:** Connecting two points costs `|x1 − x2| + |y1 − y2|`. Return the lowest total cost to connect all points, so that there is a way between any two of them.
`[[0,0],[2,2],[3,10],[5,2],[7,0]] → 20`

**Approach 1, kruskal: sort all pairs, join with Union-Find.**
```js
function minCostConnectPointsKruskal(points) {
  const n = points.length, edges = [], parent = points.map((_, i) => i);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    edges.push([Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]), i, j]);
  }
  let total = 0;
  for (const [cost, i, j] of edges.sort((a, b) => a[0] - b[0])) {
    const a = find(i), b = find(j);
    if (a !== b) { parent[a] = b; total += cost; }          // skip edges that would close a cycle
  }
  return total;
}
```
- **Time: O(n² log n).**
- **Space: O(n²).**

**Approach 2, optimal: prim, with an array of cheapest costs.**
```js
function minCostConnectPoints(points) {
  const n = points.length, cost = new Array(n).fill(Infinity), connected = new Array(n).fill(false);
  cost[0] = 0;
  let total = 0;
  for (let k = 0; k < n; k++) {
    let next = -1;
    for (let i = 0; i < n; i++) if (!connected[i] && (next < 0 || cost[i] < cost[next])) next = i;
    connected[next] = true;
    total += cost[next];
    for (let i = 0; i < n; i++) {                            // the new point may be a cheaper way to the others
      cost[i] = Math.min(cost[i], Math.abs(points[i][0] - points[next][0]) + Math.abs(points[i][1] - points[next][1]));
    }
  }
  return total;
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Why this works:** look at the connected group and everything outside. Any solution must cross that border somewhere, and the cheapest crossing can always replace a more expensive one. So taking the cheapest crossing is never a mistake, and this holds for both algorithms.

**How to choose:** Here every pair of points is an edge, so Prim with an array (O(n²)) beats sorting n² edges. For a graph with few edges, Kruskal is the shorter choice. Prim looks like Dijkstra, but it stores the cost of **one** edge and not of the whole way.

**Edge cases:** one point (0), two points, points in the same place (cost 0).

---

## 219. Cheapest Flights Within K Stops (Medium), Pattern: Bellman-Ford with a Limit

**Problem:** `flights[i] = [from, to, price]` between `n` cities. Return the lowest price from `src` to `dst` with **at most `k` stops** in between, or -1.
`n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 1 → 200`

**Approach 1, with a heap: dijkstra on [price, city, flights used].**
```js
function findCheapestPriceHeap(n, flights, src, dst, k) {
  const next = Array.from({ length: n }, () => []), fewest = new Array(n).fill(Infinity);
  for (const [from, to, price] of flights) next[from].push([to, price]);
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  heap.push([0, src, 0]);
  while (heap.size()) {
    const [price, city, used] = heap.pop();
    if (city === dst) return price;
    if (used > k || used >= fewest[city]) continue;           // seen before, cheaper and with no more flights
    fewest[city] = used;
    for (const [to, cost] of next[city]) heap.push([price + cost, to, used + 1]);
  }
  return -1;
}
```
- **Time: O(e · k log(e · k)).**
- **Space: O(e · k).**

**Approach 2, optimal: bellman-Ford, k + 1 rounds.**
```js
function findCheapestPrice(n, flights, src, dst, k) {
  let price = new Array(n).fill(Infinity);
  price[src] = 0;
  for (let round = 0; round <= k; round++) {                  // round r: at most r + 1 flights
    const next = [...price];
    for (const [from, to, cost] of flights) {
      if (price[from] + cost < next[to]) next[to] = price[from] + cost;   // read the old round, write the new one
    }
    price = next;
  }
  return price[dst] === Infinity ? -1 : price[dst];
}
```
- **Time: O(k · e).**
- **Space: O(n).**

**Why this works:** after round `r`, `price[c]` is the lowest price to reach `c` with at most `r + 1` flights. One more flight extends a way from the round before. So after `k + 1` rounds the answer respects the limit by construction.

**How to choose:** Give Bellman-Ford: it is short, and the limit is simply the number of rounds. Explain why Dijkstra needs a change: the cheapest way to a city may use too many flights, so a more expensive one with fewer flights must not be thrown away.

**Edge cases:** `src` equal to `dst` (0), no way at all, a cheaper way that needs one stop too many.

---

## 220. Swim in Rising Water (Hard), Pattern: Dijkstra on the Highest Cell

**Problem:** `grid[r][c]` is the height of a cell, and all heights are different. At time `t` you may swim between neighbouring cells whose heights are both at most `t`. Return the earliest time at which you can get from the top left to the bottom right.
`[[0,2],[1,3]] → 3`

**Approach 1, by testing: binary search on the time, flood fill to test it.**
```js
function swimInWaterSearch(grid) {
  const n = grid.length;
  const canReach = (time) => {
    if (grid[0][0] > time) return false;
    const seen = new Set([0]);                          // the cell (r, c) as the number r * n + c
    for (const cell of seen) {
      const r = Math.floor(cell / n), c = cell % n;
      for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (grid[a]?.[b] <= time) seen.add(a * n + b);
    }
    return seen.has(n * n - 1);
  };
  let lo = 0, hi = n * n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (canReach(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}
```
- **Time: O(n² log n).**
- **Space: O(n²).**

**Approach 2, recommended: dijkstra with the highest cell so far.**
```js
function swimInWater(grid) {
  const n = grid.length, seen = grid.map((row) => row.map(() => false));
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  heap.push([grid[0][0], 0, 0]);
  seen[0][0] = true;
  while (heap.size()) {
    const [time, r, c] = heap.pop();                    // the lowest time of all cells we can go to
    if (r === n - 1 && c === n - 1) return time;
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (grid[a]?.[b] === undefined || seen[a][b]) continue;
      seen[a][b] = true;
      heap.push([Math.max(time, grid[a][b]), a, b]);
    }
  }
}
```
- **Time: O(n² log n).**
- **Space: O(n²).**

**Why this works:** the highest cell on a path can only grow as the path gets longer, just as a sum of positive steps does. That is all Dijkstra needs: when a cell comes out of the heap, no other way can reach it earlier.

**How to choose:** Give Dijkstra, and say which line changed: `max` in place of `+`. The binary search is a very good alternative, because it uses two things you already know and is easy to check. Path With Minimum Effort is the same question with differences of heights.

**Edge cases:** a 1 × 1 grid, the highest cell at the start or at the end, a detour that is longer but lower.

---

## 221. Reconstruct Itinerary (Hard), Pattern: Use Every Edge Once (Hierholzer)

**Problem:** Each `[from, to]` in `tickets` is a flight ticket. Use **every ticket exactly once**, starting at `"JFK"`, and return the airports in order. If there are several ways, return the one that comes first in alphabetical order. There is always at least one way.
`[["MUC","LHR"],["JFK","MUC"],["LHR","SFO"]] → ["JFK","MUC","LHR","SFO"]`

**Approach 1, backtracking: try the tickets in order, undo dead ends.**
```js
function findItineraryBacktrack(tickets) {
  const sorted = [...tickets].sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  const used = sorted.map(() => false), route = ['JFK'];
  const go = () => {
    if (route.length === tickets.length + 1) return true;
    for (let i = 0; i < sorted.length; i++) {
      if (used[i] || sorted[i][0] !== route[route.length - 1]) continue;
      if (i && !used[i - 1] && sorted[i][0] === sorted[i - 1][0] && sorted[i][1] === sorted[i - 1][1]) continue;   // the same ticket failed just now
      used[i] = true; route.push(sorted[i][1]);
      if (go()) return true;
      used[i] = false; route.pop();
    }
    return false;
  };
  go();
  return route;
}
```
- **Time: exponential in the worst case.**
- **Space: O(e).**

**Approach 2, optimal: write an airport down when it has no tickets left.**
```js
function findItinerary(tickets) {
  const next = new Map();
  for (const [from, to] of [...tickets].sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0))) {   // z first, so that pop() gives a
    if (!next.has(from)) next.set(from, []);
    next.get(from).push(to);
  }
  const route = [], stack = ['JFK'];
  while (stack.length) {
    const tos = next.get(stack[stack.length - 1]);
    if (tos?.length) stack.push(tos.pop());            // use the first ticket in alphabetical order
    else route.push(stack.pop());                      // stuck: this is the end of what is left
  }
  return route.reverse();
}
```
- **Time: O(e log e).**
- **Space: O(e).**

**Why this works:** every ticket must be used, so the first place without a way out has to be the end of the route. The tickets that are left form round trips that start and end at places on the route, and each one is inserted where the stack goes back to such a place. Trying airports in alphabetical order makes the route the first one of all.

**How to choose:** If the name Hierholzer is new to you, give the backtracking: it is correct and fast on ordinary inputs. Then explain the second idea with a small drawing of a dead end. The key sentence is "write the airport down when you leave it for the last time".

**Edge cases:** a dead end that comes first in the alphabet, the same ticket twice, a round trip through JFK.

---

## 222. Alien Dictionary (Hard), Pattern: Topological Sort of Letters

**Problem:** `words` is sorted by the rules of an unknown language that uses our letters. Return its letters in a possible order, as one string, or `""` if the list contradicts itself. If several orders are possible, any of them is right.
`["wrt","wrf","er","ett","rftt"] → "wertf"`

**Approach 1, depth-first: rules from neighbours, then DFS.**
```js
function alienOrderDFS(words) {
  const after = new Map([...words.join('')].map((ch) => [ch, new Set()]));
  for (let i = 1; i < words.length; i++) {
    const a = words[i - 1], b = words[i];
    let k = 0;
    while (k < a.length && k < b.length && a[k] === b[k]) k++;
    if (k < a.length && k < b.length) after.get(a[k]).add(b[k]);
    else if (a.length > b.length) return '';
  }
  const state = new Map(), out = [];
  const visit = (ch) => {
    if (state.has(ch)) return state.get(ch) === 'done';           // "open" means that we are in a cycle
    state.set(ch, 'open');
    for (const next of after.get(ch)) if (!visit(next)) return false;
    state.set(ch, 'done');
    out.push(ch);                                                 // after all letters that must come later
    return true;
  };
  for (const ch of after.keys()) if (!visit(ch)) return '';
  return out.reverse().join('');
}
```
- **Time: O(total letters).**
- **Space: O(1).**

**Approach 2, recommended: rules from neighbours, then Kahn's algorithm.**
```js
function alienOrder(words) {
  const after = new Map(), missing = new Map();                   // letter -> letters after it, number of letters before it
  for (const ch of words.join('')) { after.set(ch, new Set()); missing.set(ch, 0); }
  for (let i = 1; i < words.length; i++) {
    const a = words[i - 1], b = words[i];
    const k = [...a].findIndex((ch, j) => ch !== b[j]);           // the first difference
    if (k === -1) continue;                                       // a is the beginning of b (or equal): no rule
    if (k >= b.length) return '';                                 // b is the beginning of a, but comes after it
    if (!after.get(a[k]).has(b[k])) { after.get(a[k]).add(b[k]); missing.set(b[k], missing.get(b[k]) + 1); }
  }
  const order = [...missing.keys()].filter((ch) => missing.get(ch) === 0);
  for (const ch of order) {
    for (const next of after.get(ch)) {
      missing.set(next, missing.get(next) - 1);
      if (missing.get(next) === 0) order.push(next);
    }
  }
  return order.length === missing.size ? order.join('') : '';
}
```
- **Time: O(total letters).**
- **Space: O(1).**

**Why this works:** in a sorted list, the first letter that differs decides the order of two words, so each pair of neighbours gives exactly one rule. An order of the letters fits the list exactly when it respects all the rules, which is a topological order. A cycle means a contradiction. With at most 26 letters, the graph has constant size.

**How to choose:** Give Kahn's algorithm. Split the answer into two parts and say so: "first collect the rules, then sort". Most failed attempts forget one of two details: adding the same rule twice (which breaks the counts), or the case of `"abc"` before `"ab"`.

**Edge cases:** one word (its letters in any order), equal words, a longer word before its beginning, a cycle, letters that appear in no rule.

---

## Summary table (Part 16)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 204 | Combinations | Choose the next number, stop when too few are left | O(k · C(n, k)) | O(k) | "all combinations of size k" |
| 205 | Subsets II | Sort, never start twice with the same value | O(n · 2ⁿ) | O(n) | "duplicates" + "all subsets" |
| 206 | Combination Sum II | Sort, skip equal values, stop early | O(2ⁿ) | O(n) | "each number once" + "sum" |
| 207 | Palindrome Partitioning | Prepare a table of all palindromes first | O(n · 2ⁿ) | O(n²) | "all ways to split" |
| 208 | N-Queens II | The same with bit masks | O(n!) | O(n) | "how many ways to place" |
| 209 | Max Area of Island | Depth-first search that returns the size | O(m · n) | O(m · n) | "largest connected region" |
| 210 | Walls and Gates | One BFS that starts at all gates | O(m · n) | O(m · n) | "distance to the nearest" |
| 211 | Surrounded Regions | Mark everything connected to the border | O(m · n) | O(m · n) | "surrounded", "captured" |
| 212 | Graph Valid Tree | Check n − 1 edges, then Union-Find | O(n · α(n)) | O(n) | "is it a tree" |
| 213 | Course Schedule II | Kahn's algorithm, take what is free | O(n + e) | O(n + e) | "an order that respects the prerequisites" |
| 214 | Redundant Connection | Union-Find | O(n · α(n)) | O(n) | "extra edge", "remove one edge" |
| 215 | Evaluate Division | Give each variable a value inside its group | O(e + q) | O(e) | "ratios", "equations" |
| 216 | Snakes and Ladders | Unroll the board into a list, then BFS | O(n²) | O(n²) | "fewest moves" |
| 217 | Minimum Genetic Mutation | Try every change of one letter | O(b · 8 · 4) | O(b) | "one change at a time" + "fewest" |
| 218 | Min Cost to Connect All Points | Prim, with an array of cheapest costs | O(n²) | O(n) | "connect everything as cheaply as possible" |
| 219 | Cheapest Flights Within K Stops | Bellman-Ford, k + 1 rounds | O(k · e) | O(n) | "at most k stops" |
| 220 | Swim in Rising Water | Dijkstra with the highest cell so far | O(n² log n) | O(n²) | "earliest time you can reach" |
| 221 | Reconstruct Itinerary | Write an airport down when it has no tickets left | O(e log e) | O(e) | "use all tickets once" |
| 222 | Alien Dictionary | Rules from neighbours, then Kahn's algorithm | O(total letters) | O(1) | "sorted by unknown rules" |
