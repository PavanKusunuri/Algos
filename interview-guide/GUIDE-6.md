# Coding Interview Guide, Part 6: Spanning Trees, Shortest Paths, Range Queries, Strings and Sorting

Continues from [Part 5](./GUIDE-5.md) (36-43). Code is in [`solutions6.js`](./solutions6.js) and is tested (`node interview-guide/solutions6.js`). **Time and space are always listed separately.**

> **▶ Watch it run.** Most algorithms in this part have a step-by-step animation in the [visualizer](../visualizer/) (open `visualizer/index.html` locally, or the hosted copy once GitHub Pages is on: <https://pavankusunuri.github.io/Algos/visualizer/>). Each question below has a **▶ Watch** link. Every animation shows the data structure, a one-sentence explanation of each step, and the pseudo-code line being executed. Where an animation isn't available, the question has a hand-traced diagram instead.

This part covers what earlier parts left on the [roadmap](../ROADMAP.md): minimum spanning trees, negative-weight and all-pairs shortest paths, bipartite checks, bridges, Fenwick trees, string search, hashing windows, and the remaining sorts. Notation: `V` = vertices, `E` = edges, `n` = input size.

---

## 44. Min Cost to Connect All Points (Medium), Pattern: Kruskal's MST + Union-Find

**▶ Watch:** [Kruskal's Minimum Spanning Tree](../visualizer/index.html#kruskal)

**Problem:** Points on a plane; connecting two costs their Manhattan distance. Connect all points as cheaply as possible (`[[0,0],[2,2],[3,10],[5,2],[7,0]]` gives `20`).

```js
function minCostConnectPoints(points) {
  const n = points.length;
  const edges = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      edges.push([Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]), i, j]);
  edges.sort((a, b) => a[0] - b[0]);
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let cost = 0, used = 0;
  for (const [w, a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) continue;      // already connected: this edge would close a cycle
    parent[ra] = rb; cost += w;
    if (++used === n - 1) break;  // a tree on n nodes has n-1 edges
  }
  return cost;
}
```
- **Time: O(n² log n).** The complete graph has about n²/2 edges and sorting dominates. In general Kruskal is O(E log E).
- **Space: O(n²)** for the edge list (O(V) for union-find).

**Hand trace.** Points `P0(0,0) P1(2,2) P2(3,10) P3(5,2) P4(7,0)`. Sorted by weight, Kruskal looks at:

| Edge | Weight | Already connected? | Decision | Total |
|---|---|---|---|---|
| P1–P3 | 3 | no | keep | 3 |
| P0–P1 | 4 | no | keep | 7 |
| P3–P4 | 4 | no | keep | 11 |
| P0–P3 | 7 | yes (P0–P1–P3) | skip, would close a cycle | 11 |
| P0–P4 | 7 | yes | skip | 11 |
| P1–P4 | 7 | yes | skip | 11 |
| P1–P2 | 9 | no | keep (4th edge = n − 1, stop) | **20** |

**Open the animation to see each decision live**, including the rejected cycle edges (dashed red) and the list of components shrinking as sets merge.

**Why this pattern?** A *minimum spanning tree* connects every node with the least total weight and no cycles. The greedy rule "always take the cheapest edge that does not form a cycle" is provably optimal (the *cut property*: the cheapest edge crossing any split of the graph is in some MST). Union-find (Q30) answers "would this form a cycle?" in near-constant time. **Prim's algorithm** is the alternative: grow one tree from a start node, always adding the cheapest edge leaving it, using a heap. On a dense graph like this one, array-based Prim is O(n²) and beats Kruskal.

---

## 45. Cheapest Flights Within K Stops (Medium), Pattern: Bellman-Ford

**▶ Watch:** [Bellman-Ford](../visualizer/index.html#bellman-ford)

**Problem:** Directed weighted flights `[from, to, price]`. Cheapest price from `src` to `dst` with at most `k` stops (so at most `k + 1` flights), or `-1`.

```js
function findCheapestPrice(n, flights, src, dst, k) {
  let dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let round = 0; round <= k; round++) {   // k + 1 rounds = at most k + 1 edges
    const next = dist.slice();                 // relax using LAST round's values only
    for (const [u, v, w] of flights) {
      if (dist[u] + w < next[v]) next[v] = dist[u] + w;
    }
    dist = next;
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}
```
- **Time: O(k · E).** Each of `k + 1` rounds scans every edge.
- **Space: O(V)** for two distance arrays.

**Hand trace**, flights `0→1:100, 1→2:100, 2→0:100, 1→3:600, 2→3:200`, `src=0, dst=3`:

```
round        dist[0] dist[1] dist[2] dist[3]
start           0       ∞       ∞       ∞
after 1 flight  0      100      ∞       ∞
after 2 flights 0      100     200     700     ← k = 1 stops allows 2 flights: answer 700
after 3 flights 0      100     200     400     ← k = 2 stops allows 3 flights: answer 400
```

**Why this pattern?** After round `r`, `dist[v]` is the cheapest cost using **at most `r` edges**. That is exactly what a "stops" limit asks. Copying `dist` each round is essential: without the copy, one round could chain several edges (because an edge relaxed earlier in the same round feeds a later one), and you would silently allow more than `k + 1` flights. Without a stop limit, plain Bellman-Ford runs `V − 1` rounds (a shortest path never needs more than `V − 1` edges) and one extra round that still improves something proves a **negative cycle**. Unlike Dijkstra (Q31) it handles negative weights. The animation uses a graph with negative edges and shows the early exit when a round changes nothing.

---

## 46. Find the City With the Smallest Number of Neighbors (Medium), Pattern: Floyd-Warshall

**▶ Watch:** [Floyd-Warshall](../visualizer/index.html#floyd-warshall)

**Problem:** Undirected weighted graph of `n` cities. For a distance threshold, find the city that can reach the fewest other cities within the threshold. On ties, return the largest index.

```js
function findTheCity(n, edges, distanceThreshold) {
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const [u, v, w] of edges) { d[u][v] = Math.min(d[u][v], w); d[v][u] = Math.min(d[v][u], w); }
  for (let k = 0; k < n; k++)            // k MUST be the outermost loop
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  let best = -1, bestCount = Infinity;
  for (let i = 0; i < n; i++) {
    let count = 0;
    for (let j = 0; j < n; j++) if (i !== j && d[i][j] <= distanceThreshold) count++;
    if (count <= bestCount) { bestCount = count; best = i; }   // <= so later (larger) index wins ties
  }
  return best;
}
```
- **Time: O(V³).**
- **Space: O(V²)** for the distance matrix.

**Why this pattern?** Floyd-Warshall is DP over *which intermediate nodes are allowed*: after processing `k = 0..m`, `d[i][j]` is the shortest path from `i` to `j` using only nodes `0..m` as stops. The state "allowed intermediates" is the outer loop, which is why `k` must come first. Swapping the loop order is the single most common bug. Use it when you need **all pairs** and `V` is small (about 400 or fewer). For a single source, Dijkstra or Bellman-Ford is far cheaper. The animation highlights row `k` and column `k` (the two halves of each detour `i → k → j`) and flashes each cell the moment a detour beats the current distance.

---

## 47. Is Graph Bipartite? (Medium), Pattern: BFS Two-Colouring

**Problem:** Can the nodes be split into two groups so that every edge connects the groups? (Equivalently: is the graph free of odd cycles?)

```js
function isBipartite(graph) {
  const color = new Array(graph.length).fill(-1);
  for (let s = 0; s < graph.length; s++) {        // the graph may be disconnected
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      for (const v of graph[u]) {
        if (color[v] === -1) { color[v] = 1 - color[u]; queue.push(v); }
        else if (color[v] === color[u]) return false;   // an edge inside one group
      }
    }
  }
  return true;
}
```
- **Time: O(V + E).**
- **Space: O(V)** for colours and the queue.

```
Even cycle (2-colourable)         Odd cycle (NOT 2-colourable)
 A(0) ─── B(1)                     A(0) ─── B(1)
  │        │                         \       /
 D(1) ─── C(0)                        C(?)  ← neighbours of both colours: contradiction
```

**Why this pattern?** Colour a start node 0, then force every neighbour to the opposite colour. If an edge ever joins two nodes of the *same* colour, no valid split exists. This is BFS (Q20) with one extra rule; DFS works equally well. Union-find is another route (union each node's neighbours together, fail if a node shares a set with a neighbour). Typical uses: "Possible Bipartition" (split people who dislike each other), two-team assignment, and detecting odd cycles. Loop over all start nodes, or disconnected pieces are never checked.

---

## 48. Range Sum Query - Mutable (Medium), Pattern: Fenwick Tree (Binary Indexed Tree)

**Problem:** Support `update(i, val)` (set `nums[i]`) and `sumRange(l, r)` repeatedly.

| Approach | update | query | Build |
|---|---|---|---|
| Plain array | O(1) | O(n) | O(n) |
| Prefix-sum array | O(n) | O(1) | O(n) |
| **Fenwick tree** | **O(log n)** | **O(log n)** | O(n log n) as written (O(n) possible) |
| Segment tree | O(log n) | O(log n) | O(n) |

```js
class NumArray {
  constructor(nums) {
    this.n = nums.length;
    this.nums = new Array(this.n).fill(0);
    this.tree = new Array(this.n + 1).fill(0);   // 1-indexed
    nums.forEach((v, i) => this.update(i, v));
  }
  update(i, val) {
    const delta = val - this.nums[i];
    this.nums[i] = val;
    for (let x = i + 1; x <= this.n; x += x & -x) this.tree[x] += delta;   // climb UP
  }
  _prefix(i) {                                   // sum of nums[0..i)
    let s = 0;
    for (let x = i; x > 0; x -= x & -x) s += this.tree[x];                 // climb DOWN
    return s;
  }
  sumRange(l, r) { return this._prefix(r + 1) - this._prefix(l); }
}
```
- **Time: O(log n)** per `update` and per `sumRange`.
- **Space: O(n).**

**The picture.** `tree[i]` stores the sum of the `lowbit(i)` elements ending at `i` (`lowbit(i) = i & -i`, the lowest set bit). For 8 elements (1-indexed):

```
index:   1    2    3    4    5    6    7    8
tree[1] = a1
tree[2] = a1 a2
tree[3] =         a3
tree[4] = a1 a2 a3 a4
tree[5] =                   a5
tree[6] =                   a5 a6
tree[7] =                             a7
tree[8] = a1 a2 a3 a4 a5 a6 a7 a8

prefix(7): 7 (111) → tree[7] = a7
           6 (110) → tree[6] = a5+a6
           4 (100) → tree[4] = a1..a4        total = a1..a7   (3 steps = number of 1-bits)
update(a3): 3 (011) → tree[3]; +1 → 4 (100) → tree[4]; +4 → 8 → tree[8]   (every range containing a3)
```

**Why this pattern?** A prefix-sum array makes queries instant but updates slow; a plain array does the opposite. A Fenwick tree stores partial sums so that both walk about `log n` nodes: the loop `x -= x & -x` strips the lowest set bit to jump from one stored range to the next. It is tiny and fast compared with a segment tree. Reach for a **segment tree** when the operation is not invertible (range minimum or maximum) or you need range *updates* with lazy propagation.

---

## 49. Find the Index of the First Occurrence (Easy), Pattern: Knuth-Morris-Pratt

**▶ Watch:** [KMP String Search](../visualizer/index.html#kmp)

**Problem:** Return the first index where `needle` occurs in `haystack`, or `-1` (`"mississippi"`, `"issip"` gives `4`).

| Approach | Time | Space |
|---|---|---|
| Naive: try every start, compare | O(n · m) worst case | O(1) |
| **KMP** | **O(n + m)** | **O(m)** |
| Rabin-Karp (rolling hash, see Q50) | O(n + m) average | O(1) |

```js
function strStr(haystack, needle) {
  if (needle === '') return 0;
  const fail = new Array(needle.length).fill(0);       // fail[i]: longest proper prefix of needle[0..i] that is also a suffix
  for (let i = 1, k = 0; i < needle.length; i++) {
    while (k > 0 && needle[i] !== needle[k]) k = fail[k - 1];
    if (needle[i] === needle[k]) k++;
    fail[i] = k;
  }
  for (let i = 0, k = 0; i < haystack.length; i++) {
    while (k > 0 && haystack[i] !== needle[k]) k = fail[k - 1];   // reuse what already matched
    if (haystack[i] === needle[k]) k++;
    if (k === needle.length) return i - k + 1;
  }
  return -1;
}
```
- **Time: O(n + m).** `i` only moves forward, and `k` can fall back at most as many times as it has gone up, so total work is linear.
- **Space: O(m)** for the failure table.

**The failure table** for `ABABCABAB`:

```
index:    0  1  2  3  4  5  6  7  8
pattern:  A  B  A  B  C  A  B  A  B
fail[]:   0  0  1  2  0  1  2  3  4
```
`fail[3] = 2` because the prefix `AB` is also a suffix of `ABAB`. If a mismatch happens after 4 letters matched, the last 2 matched letters are already a valid start of a new match, so continue from there instead of from 0.

**Why this pattern?** After a mismatch the naive method forgets everything it learned. KMP keeps it: the text pointer never moves back, and the pattern pointer falls back only as far as the table allows. It is the standard example of preprocessing the *pattern* to make the *search* linear. The animation builds the failure table step by step (with fallbacks shown), then slides the pattern along the text.

---

## 50. Repeated DNA Sequences (Medium), Pattern: Rolling Hash over a Fixed Window

**Problem:** Return every 10-letter substring (over `A C G T`) that occurs more than once in `s`.

| Approach | Time | Space |
|---|---|---|
| Put every substring in a set | O(n · L) (hashing/copying a length-L string) | O(n · L) |
| **Rolling 2-bit encoding** | **O(n)** | **O(n)** (integers, not strings) |

```js
function findRepeatedDnaSequences(s) {
  const L = 10;
  if (s.length < L) return [];
  const code = { A: 0, C: 1, G: 2, T: 3 };          // 2 bits per letter
  const mask = (1 << (2 * L)) - 1;                   // keep the last 20 bits only
  const seen = new Set(), repeated = new Set();
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 2) | code[s[i]]) & mask;              // slide: drop oldest letter, add newest
    if (i >= L - 1) {
      if (seen.has(h)) repeated.add(s.slice(i - L + 1, i + 1));
      else seen.add(h);
    }
  }
  return [...repeated];
}
```
- **Time: O(n).** Each step is a shift, an OR and a mask; slicing happens only for hits.
- **Space: O(n)** for up to `n − 9` stored integers.

```
window "ACGTACGTAC" → 00 01 10 11 00 01 10 11 00 01  (20-bit number)
next letter G:  shift left 2 bits, OR in 10, mask to 20 bits
                → drops the oldest letter "A", appends "G" → one O(1) update, no re-reading the window
```

**Why this pattern?** Comparing or hashing a fresh 10-character string for every window costs O(L) each. When the window slides by one letter you can update the number in O(1): shift out the oldest, shift in the newest. With only 4 letters and 2 bits each, the 20-bit number is a **perfect** encoding, so there are no collisions. This is the idea behind **Rabin-Karp** for general text, where you hash with `hash = (hash · base − old · base^L + new) mod prime`; there collisions are possible, so a hash hit must be verified by comparing the actual strings.

---

## 51. Critical Connections in a Network (Hard), Pattern: Tarjan's Bridges (DFS Low-Link)

**Problem:** An undirected connected network. Return every connection (edge) whose removal disconnects it: the **bridges**.

```js
function criticalConnections(n, connections) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of connections) { adj[a].push(b); adj[b].push(a); }
  const disc = new Array(n).fill(-1), low = new Array(n).fill(0);
  const bridges = [];
  let time = 0;
  function dfs(u, parent) {
    disc[u] = low[u] = time++;
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (disc[v] === -1) {
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) bridges.push([u, v]);   // v's subtree cannot reach above u
      } else {
        low[u] = Math.min(low[u], disc[v]);           // a back edge to an earlier node
      }
    }
  }
  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);
  return bridges;
}
```
- **Time: O(V + E).** One DFS.
- **Space: O(V + E)** for the adjacency list, plus O(V) recursion depth (use an explicit stack for very deep graphs).

**Worked example**, edges `0-1, 1-2, 2-0, 1-3`:

```
      0
     / \          DFS from 0:   disc: 0=0  1=1  2=2  3=3
    1───2                       low : 0=0  1=0  2=0  3=3
    │                           edge 2→0 is a back edge, so low[2]=0, and low[1]=0.
    3                           node 3: low[3]=3 > disc[1]=1  →  1–3 is a BRIDGE.
```

**Why this pattern?** `disc[u]` is when DFS first reaches `u`; `low[u]` is the earliest-discovered node reachable from `u`'s subtree using at most one back edge. If a child `v` has `low[v] > disc[u]`, nothing in `v`'s subtree connects back to `u` or above, so the edge `u–v` is the only link and cutting it disconnects `v`'s subtree. The same `disc`/`low` numbers, with a slightly different test (`low[v] >= disc[u]`), find **articulation points** (cut vertices), and a stack on top gives **strongly connected components** in directed graphs (Tarjan's SCC). Skipping the parent edge (`v === parent`) matters in simple graphs; with parallel edges you must skip only that one edge by id.

---

## Sorting algorithms compared

**▶ Watch:** [Bubble](../visualizer/index.html#bubble-sort) · [Merge](../visualizer/index.html#merge-sort) · [Quick](../visualizer/index.html#quick-sort) · [Heap](../visualizer/index.html#heap-sort). All are implemented and tested in [`solutions6.js`](./solutions6.js) (quick, heap, counting) and the [`exercises/sorting`](../exercises/sorting/) stubs (bubble, selection, merge).

| Algorithm | Best | Average | Worst | Space | Stable? | Notes |
|---|---|---|---|---|---|---|
| Bubble / selection / insertion | O(n) / O(n²) / O(n) | O(n²) | O(n²) | O(1) | bubble yes, selection no, insertion yes | Insertion sort is fastest on tiny or nearly-sorted data |
| **Merge sort** | O(n log n) | O(n log n) | O(n log n) | O(n) | yes | Predictable; ideal for linked lists and external (disk) sorting |
| **Quick sort** | O(n log n) | O(n log n) | O(n²) | O(log n) | no | Usually fastest in practice; bad pivots cause the worst case |
| **Heap sort** | O(n log n) | O(n log n) | O(n log n) | O(1) | no | In place with a guaranteed bound, but poor cache behaviour |
| **Counting sort** | O(n + k) | O(n + k) | O(n + k) | O(n + k) | yes (as written) | Non-comparison; only when keys are small integers in `0..k` |

```js
function quickSort(arr) {                // in-place, median-of-three pivot, recurse into the SMALLER side
  const a = arr.slice();
  (function sort(lo, hi) {
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (a[mid] < a[lo]) [a[mid], a[lo]] = [a[lo], a[mid]];
      if (a[hi] < a[lo]) [a[hi], a[lo]] = [a[lo], a[hi]];
      if (a[hi] < a[mid]) [a[hi], a[mid]] = [a[mid], a[hi]];
      const pivot = a[mid];
      let i = lo, j = hi;
      while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j) { [a[i], a[j]] = [a[j], a[i]]; i++; j--; }
      }
      if (j - lo < hi - i) { sort(lo, j); lo = i; } else { sort(i, hi); hi = j; }   // stack depth stays O(log n)
    }
  })(0, a.length - 1);
  return a;
}
```
- **Time: O(n log n) average, O(n²) worst.** Median-of-three makes sorted and reverse-sorted inputs fast. Many equal keys are also handled well because the scan stops on equal values and both pointers cross in the middle.
- **Space: O(log n)** stack, since recursion always goes into the smaller half.

**Why this matters.** A comparison sort cannot beat Ω(n log n) in the worst case (a decision tree with `n!` leaves has height at least `log₂ n!`). Counting sort sidesteps that by not comparing at all, which is why it needs small integer keys. In an interview, "which sort and why?" is answered by stability needs, memory limits, input shape (nearly sorted, many duplicates, small key range) and whether you need a guaranteed worst case. JavaScript's built-in `Array.prototype.sort` is stable (guaranteed since ES2019).

---

## Summary table (Part 6)

| # | Question | Pattern | Time | Space |
|---|---|---|---|---|
| 44 | Min Cost to Connect All Points | Kruskal MST + union-find | O(n² log n) | O(n²) |
| 45 | Cheapest Flights Within K Stops | Bellman-Ford | O(k · E) | O(V) |
| 46 | Find the City | Floyd-Warshall | O(V³) | O(V²) |
| 47 | Is Graph Bipartite? | BFS two-colouring | O(V + E) | O(V) |
| 48 | Range Sum Query - Mutable | Fenwick tree | O(log n) per op | O(n) |
| 49 | First Occurrence in a String | KMP | O(n + m) | O(m) |
| 50 | Repeated DNA Sequences | Rolling hash | O(n) | O(n) |
| 51 | Critical Connections | Tarjan bridges | O(V + E) | O(V + E) |

## Cheat sheet additions

| If you see… | Try… | Questions |
|---|---|---|
| Connect everything at minimum total cost | **MST** (Kruskal sparse, Prim dense) | 44 |
| Shortest path with negative weights, or "at most k edges" | **Bellman-Ford** | 45 |
| Distances between every pair, small graph | **Floyd-Warshall** | 46 |
| Two groups, "no two adjacent in the same group", odd cycle | **2-colouring (BFS/DFS)** | 47 |
| Point updates and prefix/range sums, repeated | **Fenwick tree** (segment tree if min/max) | 48 |
| Find a pattern in text in linear time | **KMP** (or rolling hash) | 49, 50 |
| Fixed-size window comparisons over a small alphabet | **Rolling hash / bit encoding** | 50 |
| "Which edge/node's removal disconnects the graph?" | **Tarjan disc/low DFS** | 51 |
| Need a sort: small integer keys / stability / worst-case guarantee | **Counting / merge / heap** | sorting section |

## Still not covered

Segment trees with lazy propagation, Prim's algorithm as its own problem, Tarjan or Kosaraju SCC in directed graphs, articulation points, interval DP, tree DP, bitmask DP, state-machine DP (stock problems), digit DP, balanced BSTs (AVL, red-black), B-trees, skip lists, bloom filters, number theory (sieve, modular arithmetic) and complexity classes (P vs NP). See [ROADMAP.md](../ROADMAP.md).
