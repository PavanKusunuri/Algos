# Coding Interview Guide, Part 4: Heaps, Graphs, Tries and Backtracking

Continues from [Part 1](./GUIDE.md) (1-8), [Part 2](./GUIDE-2.md) (9-19) and [Part 3](./GUIDE-3.md) (20-27). Code is in [`solutions4.js`](./solutions4.js) and is tested (`node interview-guide/solutions4.js`). **Time and space are always listed separately.**

This part fills the biggest gap on the [roadmap](../ROADMAP.md): priority queues, graph algorithms, tries and backtracking. Notation: `V` = vertices, `E` = edges, `n` = input size, `k` = the "k" in the problem.

JavaScript has no built-in heap, so [`solutions4.js`](./solutions4.js) includes a small `MinHeap` class (`push` and `pop` are O(log n), `peek` is O(1)). In an interview, say "I'll assume a heap with these operations" and write it only if asked.

---

## 28. Kth Largest Element in an Array (Medium), Pattern: Heap of Size k

**Problem:** Return the kth largest value in `nums` (`[3,2,1,5,6,4]`, `k=2` gives `5`).

| Approach | Time | Space |
|---|---|---|
| Sort descending, take index `k-1` | O(n log n) | O(1) to O(n) |
| **Min-heap capped at size k (best for streams / small k)** | **O(n log k)** | **O(k)** |
| Quickselect | O(n) average, O(n²) worst | O(1) |

```js
function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size > k) heap.pop(); // drop the smallest
  }
  return heap.peek();
}
```
- **Time: O(n log k).** Each of `n` elements costs one push and at most one pop on a heap of size `k+1`.
- **Space: O(k)** for the heap.

**Why this pattern?** "Top k" and "kth best" mean you only need to remember the `k` best so far. A **min**-heap (not max) is right because the root is the weakest of your top k, which is exactly what you want to evict. When `k` is close to `n`, sorting or quickselect is simpler.

---

## 29. Course Schedule (Medium), Pattern: Topological Sort (Cycle Detection)

**▶ Watch:** [Topological Sort](../visualizer/index.html#topo-sort)

**Problem:** `numCourses` courses, and `[a, b]` means "take `b` before `a`". Can you finish all of them? (Equivalently: does the directed graph have a cycle?)

```js
function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indegree[course]++;
  }
  const queue = [];
  for (let i = 0; i < numCourses; i++) if (indegree[i] === 0) queue.push(i);
  let done = 0;
  for (let head = 0; head < queue.length; head++) {
    done++;
    for (const next of adj[queue[head]]) {
      if (--indegree[next] === 0) queue.push(next);
    }
  }
  return done === numCourses;
}
```
- **Time: O(V + E).** Each node and each edge is handled once.
- **Space: O(V + E)** for the adjacency list, indegrees and queue.

**Why this pattern?** This is **Kahn's algorithm**. Repeatedly take a course with no unmet prerequisites, "complete" it, and unlock what depends on it. If every course gets completed, there is a valid order. If some never reach indegree 0, they sit on a cycle. The processing order is itself a valid schedule, so the same code answers "Course Schedule II" (return the order). The alternative is DFS with three colours (unvisited, in-progress, done), where meeting an in-progress node means a cycle.

---

## 30. Number of Connected Components (Medium), Pattern: Union-Find (Disjoint Set)

**▶ Watch:** [Kruskal's MST (union-find at work)](../visualizer/index.html#kruskal)

**Problem:** `n` nodes labelled `0..n-1` and an undirected edge list. Count the connected components.

| Approach | Time | Space |
|---|---|---|
| Build adjacency list, DFS/BFS from each unvisited node | O(V + E) | O(V + E) |
| **Union-find with path compression and union by rank** | **O(E · α(V)) ≈ O(E)** | **O(V)** |

```js
function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]; // path halving
      x = parent[x];
    }
    return x;
  };
  let components = n;
  for (const [a, b] of edges) {
    let ra = find(a), rb = find(b);
    if (ra === rb) continue;          // already connected
    if (rank[ra] < rank[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    if (rank[ra] === rank[rb]) rank[ra]++;
    components--;                      // two groups merged into one
  }
  return components;
}
```
- **Time: O(E · α(V)).** `α` is the inverse Ackermann function, below 5 for any real input, so treat it as constant.
- **Space: O(V)** for `parent` and `rank`.

**Why this pattern?** When edges arrive one at a time and you keep asking "are these two connected?", union-find answers in near-constant time without rebuilding anything. It is also the engine of **Kruskal's MST** (add an edge only if its endpoints are in different sets) and of "Redundant Connection" (the first edge whose endpoints already share a root closes a cycle). Both optimisations matter: without them `find` can degrade to O(V).

---

## 31. Network Delay Time (Medium), Pattern: Dijkstra's Shortest Path

**▶ Watch:** [Dijkstra's Shortest Path](../visualizer/index.html#dijkstra)

**Problem:** A directed weighted graph given as `[u, v, w]` edges and `n` nodes labelled `1..n`. A signal starts at node `k`. How long until all nodes receive it? Return `-1` if some node is unreachable.

```js
function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const heap = new MinHeap((a, b) => a[0] - b[0]); // [distance, node]
  heap.push([0, k]);
  while (heap.size) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue;         // stale entry, skip
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        heap.push([dist[v], v]);
      }
    }
  }
  let max = 0;
  for (let i = 1; i <= n; i++) max = Math.max(max, dist[i]);
  return max === Infinity ? -1 : max;
}
```
- **Time: O((V + E) log V).** Each edge can push at most one heap entry, and each push or pop costs O(log).
- **Space: O(V + E)** for the adjacency list, distances and heap.

**Why this pattern?** BFS gives shortest paths only when every edge costs the same. With **non-negative weights**, always expand the closest unfinished node next. That greedy choice is safe because no later path can be shorter once a node is the closest. The `d > dist[u]` check discards outdated heap entries, which is simpler than a decrease-key operation. **Dijkstra breaks with negative weights**: use Bellman-Ford (O(V·E)) there.

---

## 32. Implement Trie (Medium), Pattern: Prefix Tree

**Problem:** Build a structure supporting `insert(word)`, `search(word)` (exact match) and `startsWith(prefix)`.

```js
class Trie {
  constructor() { this.root = { kids: new Map(), end: false }; }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.kids.has(ch)) node.kids.set(ch, { kids: new Map(), end: false });
      node = node.kids.get(ch);
    }
    node.end = true;
  }
  _walk(s) {
    let node = this.root;
    for (const ch of s) {
      node = node.kids.get(ch);
      if (!node) return null;
    }
    return node;
  }
  search(word) { const n = this._walk(word); return !!n && n.end; }
  startsWith(prefix) { return this._walk(prefix) !== null; }
}
```
- **Time: O(L)** per operation, where `L` is the word or prefix length. It does not depend on how many words are stored.
- **Space: O(total characters stored)** in the worst case, with shared prefixes stored once.

**Why this pattern?** A hash set answers "is this exact word present?" but cannot answer "does any word start with this?" without scanning everything. A trie shares prefixes, so prefix queries cost O(L). It powers autocomplete, spell check, IP routing, and word-search pruning (stop a grid search the moment the current path is not a prefix of any word). The `end` flag is what separates `search("app")` from `startsWith("app")`.

---

## 33. Rotting Oranges (Medium), Pattern: Multi-Source BFS

**Problem:** A grid where `0` = empty, `1` = fresh orange, `2` = rotten. Each minute, rotten oranges rot their 4 neighbours. Return the minutes until no fresh orange remains, or `-1` if impossible.

```js
function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map((r) => r.slice());   // do not mutate the input
  let queue = [], fresh = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  let minutes = 0;
  while (queue.length && fresh > 0) {
    const next = [];
    for (const [r, c] of queue)
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2; fresh--; next.push([nr, nc]);
        }
      }
    queue = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}
```
- **Time: O(R · C).** Every cell is enqueued at most once.
- **Space: O(R · C)** for the grid copy and queue.

**Why this pattern?** The rot spreads from many places at once, so start BFS with **all** rotten oranges in the queue. Each BFS level is one minute. Running a separate BFS per rotten orange would be far slower and gets the timing wrong. The same trick solves "walls and gates", "01 matrix" and "as far from land as possible".

---

## 34. Subsets (Medium), Pattern: Backtracking (Choose, Explore, Undo)

**Problem:** Return all subsets of a list of distinct integers (`[1,2,3]` gives 8 subsets, including `[]`).

```js
function subsets(nums) {
  const result = [];
  const path = [];
  function backtrack(start) {
    result.push(path.slice());          // every path is a valid subset
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);               // choose
      backtrack(i + 1);                 // explore
      path.pop();                       // undo
    }
  }
  backtrack(0);
  return result;
}
```
- **Time: O(n · 2ⁿ).** There are `2ⁿ` subsets and copying each costs up to `n`.
- **Space: O(n)** recursion depth and path, not counting the O(n · 2ⁿ) output.

**Why this pattern?** Backtracking builds a solution one decision at a time and undoes each decision to try the next. Passing `start` forward means each element is only considered after earlier ones, so no subset is generated twice. The same skeleton gives permutations (use a `used` array instead of `start`), combinations (stop at length `k`), and combination sum. For duplicates in the input, sort first and skip a value equal to the previous one at the same depth.

---

## 35. Word Search (Medium), Pattern: Grid Backtracking with Pruning

**Problem:** Is `word` present in a character grid, built from horizontally or vertically adjacent cells, using each cell at most once per path?

```js
function exist(board, word) {
  const rows = board.length, cols = board[0].length;
  function dfs(r, c, i) {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = '#';                  // mark visited
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) ||
                  dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = saved;                // undo
    return found;
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (dfs(r, c, 0)) return true;
  return false;
}
```
- **Time: O(R · C · 3^L).** There are `R·C` starting cells, `L` is the word length, and each step has at most 3 onward choices (one direction is where you came from).
- **Space: O(L)** recursion depth. The visited marks live in the board itself.

**Why this pattern?** Unlike Number of Islands (Q23), a cell can be reused by a *different* path, so a permanent visited set is wrong. You must unmark on the way back. This function mutates the board temporarily and restores it, so callers see no change. Mismatches prune the search immediately, which is why it is fast in practice despite the exponential bound. For many words at once, store them in a trie (Q32) and prune on prefixes.

---

## Summary table (Part 4)

| # | Question | Pattern | Time | Space |
|---|---|---|---|---|
| 28 | Kth Largest Element | Min-heap of size k | O(n log k) | O(k) |
| 29 | Course Schedule | Topological sort (Kahn) | O(V + E) | O(V + E) |
| 30 | Connected Components | Union-find | O(E · α(V)) | O(V) |
| 31 | Network Delay Time | Dijkstra | O((V + E) log V) | O(V + E) |
| 32 | Implement Trie | Prefix tree | O(L) per op | O(total chars) |
| 33 | Rotting Oranges | Multi-source BFS | O(R · C) | O(R · C) |
| 34 | Subsets | Backtracking | O(n · 2ⁿ) | O(n) |
| 35 | Word Search | Grid backtracking | O(R · C · 3^L) | O(L) |

## Extended pattern cheat sheet (additions to Part 3)

| If you see… | Try… | Questions |
|---|---|---|
| Top k, kth best, "keep the best k so far" | **Heap of size k** | 28 |
| Dependencies, ordering, "is there a cycle" (directed) | **Topological sort** | 29 |
| "Are these connected?", merging groups, cycle in undirected graph | **Union-find** | 30 |
| Shortest path with non-negative weights | **Dijkstra + heap** | 31 |
| Prefix queries, autocomplete, many words in a grid | **Trie** | 32 |
| Spread from many sources at once, minimum time | **Multi-source BFS** | 33 |
| "All subsets / permutations / combinations" | **Backtracking** | 34 |
| Path in a grid where cells can be reused across paths | **DFS with undo** | 35 |

## Not yet covered

Bellman-Ford and Floyd-Warshall, MST (Kruskal and Prim as full problems), strongly connected components, segment and Fenwick trees, and string algorithms (KMP, Rabin-Karp). See [ROADMAP.md](../ROADMAP.md).
