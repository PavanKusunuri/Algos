// Runnable solutions for GUIDE-6.md.  Run:  node interview-guide/solutions6.js
const assert = require('assert');

// 44. Min Cost to Connect All Points (Kruskal's MST + union-find) -------------
function minCostConnectPoints(points) {
  const n = points.length;
  const edges = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      edges.push([Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]), i, j]);
  edges.sort((a, b) => a[0] - b[0]);
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  let cost = 0, used = 0;
  for (const [w, a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) continue;
    parent[ra] = rb;
    cost += w;
    if (++used === n - 1) break;
  }
  return cost;
}

// 45. Cheapest Flights Within K Stops (Bellman-Ford, k+1 rounds) --------------
function findCheapestPrice(n, flights, src, dst, k) {
  let dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let round = 0; round <= k; round++) {
    const next = dist.slice(); // relax from last round's values only
    for (const [u, v, w] of flights) {
      if (dist[u] + w < next[v]) next[v] = dist[u] + w;
    }
    dist = next;
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}

// 46. Find the City (Floyd-Warshall all-pairs shortest paths) -----------------
function findTheCity(n, edges, distanceThreshold) {
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const [u, v, w] of edges) { d[u][v] = Math.min(d[u][v], w); d[v][u] = Math.min(d[v][u], w); }
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  let best = -1, bestCount = Infinity;
  for (let i = 0; i < n; i++) {
    let count = 0;
    for (let j = 0; j < n; j++) if (i !== j && d[i][j] <= distanceThreshold) count++;
    if (count <= bestCount) { bestCount = count; best = i; } // ties: larger index wins
  }
  return best;
}

// 47. Is Graph Bipartite? (BFS two-colouring) ---------------------------------
function isBipartite(graph) {
  const color = new Array(graph.length).fill(-1);
  for (let s = 0; s < graph.length; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      for (const v of graph[u]) {
        if (color[v] === -1) { color[v] = 1 - color[u]; queue.push(v); }
        else if (color[v] === color[u]) return false;
      }
    }
  }
  return true;
}

// 48. Range Sum Query - Mutable (Fenwick / Binary Indexed Tree) ---------------
class NumArray {
  constructor(nums) {
    this.n = nums.length;
    this.nums = new Array(this.n).fill(0);
    this.tree = new Array(this.n + 1).fill(0);
    nums.forEach((v, i) => this.update(i, v));
  }
  update(i, val) {
    const delta = val - this.nums[i];
    this.nums[i] = val;
    for (let x = i + 1; x <= this.n; x += x & -x) this.tree[x] += delta;
  }
  _prefix(i) { // sum of nums[0..i)
    let s = 0;
    for (let x = i; x > 0; x -= x & -x) s += this.tree[x];
    return s;
  }
  sumRange(l, r) { return this._prefix(r + 1) - this._prefix(l); }
}

// 49. Find the Index of the First Occurrence (KMP) ----------------------------
function strStr(haystack, needle) {
  if (needle === '') return 0;
  const fail = new Array(needle.length).fill(0); // fail[i] = longest proper prefix that is also a suffix of needle[0..i]
  for (let i = 1, k = 0; i < needle.length; i++) {
    while (k > 0 && needle[i] !== needle[k]) k = fail[k - 1];
    if (needle[i] === needle[k]) k++;
    fail[i] = k;
  }
  for (let i = 0, k = 0; i < haystack.length; i++) {
    while (k > 0 && haystack[i] !== needle[k]) k = fail[k - 1];
    if (haystack[i] === needle[k]) k++;
    if (k === needle.length) return i - k + 1;
  }
  return -1;
}

// 50. Repeated DNA Sequences (rolling hash, 2 bits per base) ------------------
function findRepeatedDnaSequences(s) {
  const L = 10;
  if (s.length < L) return [];
  const code = { A: 0, C: 1, G: 2, T: 3 };
  const mask = (1 << (2 * L)) - 1;
  const seen = new Set(), repeated = new Set();
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 2) | code[s[i]]) & mask;
    if (i >= L - 1) {
      if (seen.has(h)) repeated.add(s.slice(i - L + 1, i + 1));
      else seen.add(h);
    }
  }
  return [...repeated];
}

// 51. Critical Connections in a Network (Tarjan bridges) ----------------------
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
        if (low[v] > disc[u]) bridges.push([u, v]); // v's subtree cannot reach above u
      } else {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  }
  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);
  return bridges;
}

// Sorting: quick sort, heap sort, counting sort -------------------------------
function quickSort(arr) {
  const a = arr.slice();
  (function sort(lo, hi) {
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1); // median-of-three pivot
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
      // recurse into the smaller side, loop on the larger: stack depth O(log n)
      if (j - lo < hi - i) { sort(lo, j); lo = i; } else { sort(i, hi); hi = j; }
    }
  })(0, a.length - 1);
  return a;
}

function heapSort(arr) {
  const a = arr.slice();
  const n = a.length;
  const siftDown = (i, size) => {
    for (;;) {
      let m = i;
      const l = 2 * i + 1, r = l + 1;
      if (l < size && a[l] > a[m]) m = l;
      if (r < size && a[r] > a[m]) m = r;
      if (m === i) return;
      [a[i], a[m]] = [a[m], a[i]];
      i = m;
    }
  };
  for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n); // build max-heap in O(n)
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    siftDown(0, end);
  }
  return a;
}

function countingSort(arr) { // non-negative integers
  if (!arr.length) return [];
  const max = Math.max(...arr);
  const count = new Array(max + 1).fill(0);
  for (const v of arr) count[v]++;
  for (let i = 1; i <= max; i++) count[i] += count[i - 1];
  const out = new Array(arr.length);
  for (let i = arr.length - 1; i >= 0; i--) out[--count[arr[i]]] = arr[i]; // backwards keeps it stable
  return out;
}

// Tests -----------------------------------------------------------------------
assert.strictEqual(minCostConnectPoints([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]), 20);
assert.strictEqual(minCostConnectPoints([[3, 12], [-2, 5], [-4, 1]]), 18);
assert.strictEqual(minCostConnectPoints([[0, 0]]), 0);

const flights = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]];
assert.strictEqual(findCheapestPrice(4, flights, 0, 3, 1), 700);
assert.strictEqual(findCheapestPrice(4, flights, 0, 3, 2), 400);
assert.strictEqual(findCheapestPrice(3, [[0, 1, 100]], 0, 2, 5), -1);

assert.strictEqual(findTheCity(4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4), 3);
assert.strictEqual(findTheCity(5, [[0, 1, 2], [0, 4, 8], [1, 2, 3], [1, 4, 2], [2, 3, 1], [3, 4, 1]], 2), 0);

assert.strictEqual(isBipartite([[1, 3], [0, 2], [1, 3], [0, 2]]), true);
assert.strictEqual(isBipartite([[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]), false);
assert.strictEqual(isBipartite([[], []]), true);

const na = new NumArray([1, 3, 5]);
assert.strictEqual(na.sumRange(0, 2), 9);
na.update(1, 2);
assert.strictEqual(na.sumRange(0, 2), 8);
assert.strictEqual(na.sumRange(1, 1), 2);

assert.strictEqual(strStr('sadbutsad', 'sad'), 0);
assert.strictEqual(strStr('leetcode', 'leeto'), -1);
assert.strictEqual(strStr('mississippi', 'issip'), 4);
assert.strictEqual(strStr('aabaaabaaac', 'aabaaac'), 4);
assert.strictEqual(strStr('abc', ''), 0);

assert.deepStrictEqual(findRepeatedDnaSequences('AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT').sort(), ['AAAAACCCCC', 'CCCCCAAAAA']);
assert.deepStrictEqual(findRepeatedDnaSequences('AAAAAAAAAAAAA'), ['AAAAAAAAAA']);
assert.deepStrictEqual(findRepeatedDnaSequences('ACGT'), []);

const norm = (b) => b.map((e) => e.slice().sort((x, y) => x - y).join('-')).sort();
assert.deepStrictEqual(norm(criticalConnections(4, [[0, 1], [1, 2], [2, 0], [1, 3]])), ['1-3']);
assert.deepStrictEqual(norm(criticalConnections(2, [[0, 1]])), ['0-1']);
assert.deepStrictEqual(criticalConnections(3, [[0, 1], [1, 2], [2, 0]]), []);

for (const sorter of [quickSort, heapSort, countingSort]) {
  assert.deepStrictEqual(sorter([5, 2, 9, 1, 5, 6, 0]), [0, 1, 2, 5, 5, 6, 9]);
  assert.deepStrictEqual(sorter([]), []);
  assert.deepStrictEqual(sorter([3]), [3]);
  assert.deepStrictEqual(sorter([4, 4, 4, 4]), [4, 4, 4, 4]);
  assert.deepStrictEqual(sorter([9, 8, 7, 6, 5, 4, 3, 2, 1]), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
}
// randomised cross-check against the built-in sort
for (let t = 0; t < 200; t++) {
  const arr = Array.from({ length: Math.floor(Math.random() * 40) }, () => Math.floor(Math.random() * 20));
  const want = arr.slice().sort((a, b) => a - b);
  for (const sorter of [quickSort, heapSort, countingSort]) assert.deepStrictEqual(sorter(arr), want);
}

console.log('All part-6 solutions pass.');
module.exports = { minCostConnectPoints, findCheapestPrice, findTheCity, isBipartite, NumArray, strStr, findRepeatedDnaSequences, criticalConnections, quickSort, heapSort, countingSort };
