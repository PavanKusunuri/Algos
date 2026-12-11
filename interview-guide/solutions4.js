// Runnable solutions for GUIDE-4.md.  Run:  node interview-guide/solutions4.js
const assert = require('assert');

// Minimal binary min-heap. comparator(a, b) < 0 means a comes out first.
class MinHeap {
  constructor(cmp = (a, b) => a - b) { this.h = []; this.cmp = cmp; }
  get size() { return this.h.length; }
  peek() { return this.h[0]; }
  push(v) {
    const h = this.h;
    h.push(v);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(h[i], h[p]) >= 0) break;
      [h[i], h[p]] = [h[p], h[i]];
      i = p;
    }
  }
  pop() {
    const h = this.h;
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < h.length && this.cmp(h[l], h[m]) < 0) m = l;
        if (r < h.length && this.cmp(h[r], h[m]) < 0) m = r;
        if (m === i) break;
        [h[i], h[m]] = [h[m], h[i]];
        i = m;
      }
    }
    return top;
  }
}

// 28. Kth Largest Element (min-heap of size k) --------------------------------
function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size > k) heap.pop();
  }
  return heap.peek();
}

// 29. Course Schedule (topological sort, Kahn's algorithm) --------------------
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

// 30. Number of Connected Components (union-find) -----------------------------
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
    if (ra === rb) continue;
    if (rank[ra] < rank[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    if (rank[ra] === rank[rb]) rank[ra]++;
    components--;
  }
  return components;
}

// 31. Network Delay Time (Dijkstra) -------------------------------------------
function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const heap = new MinHeap((a, b) => a[0] - b[0]); // [distance, node]
  heap.push([0, k]);
  while (heap.size) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue; // stale entry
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

// 32. Implement Trie ----------------------------------------------------------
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

// 33. Rotting Oranges (multi-source BFS) --------------------------------------
function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map((r) => r.slice()); // do not mutate the input
  let queue = [], fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  }
  let minutes = 0;
  while (queue.length && fresh > 0) {
    const next = [];
    for (const [r, c] of queue) {
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          next.push([nr, nc]);
        }
      }
    }
    queue = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}

// 34. Subsets (backtracking) --------------------------------------------------
function subsets(nums) {
  const result = [];
  const path = [];
  function backtrack(start) {
    result.push(path.slice());
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      backtrack(i + 1);
      path.pop();
    }
  }
  backtrack(0);
  return result;
}

// 35. Word Search (grid backtracking) -----------------------------------------
function exist(board, word) {
  const rows = board.length, cols = board[0].length;
  function dfs(r, c, i) {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = '#'; // mark visited
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) ||
                  dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = saved; // undo
    return found;
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (dfs(r, c, 0)) return true;
  return false;
}

// Tests -----------------------------------------------------------------------
assert.strictEqual(findKthLargest([3, 2, 1, 5, 6, 4], 2), 5);
assert.strictEqual(findKthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4);
assert.strictEqual(findKthLargest([1], 1), 1);

assert.strictEqual(canFinish(2, [[1, 0]]), true);
assert.strictEqual(canFinish(2, [[1, 0], [0, 1]]), false);
assert.strictEqual(canFinish(4, [[1, 0], [2, 1], [3, 2]]), true);
assert.strictEqual(canFinish(1, []), true);

assert.strictEqual(countComponents(5, [[0, 1], [1, 2], [3, 4]]), 2);
assert.strictEqual(countComponents(5, [[0, 1], [1, 2], [2, 3], [3, 4]]), 1);
assert.strictEqual(countComponents(3, []), 3);

assert.strictEqual(networkDelayTime([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2), 2);
assert.strictEqual(networkDelayTime([[1, 2, 1]], 2, 1), 1);
assert.strictEqual(networkDelayTime([[1, 2, 1]], 2, 2), -1);

const trie = new Trie();
trie.insert('apple');
assert.strictEqual(trie.search('apple'), true);
assert.strictEqual(trie.search('app'), false);
assert.strictEqual(trie.startsWith('app'), true);
trie.insert('app');
assert.strictEqual(trie.search('app'), true);
assert.strictEqual(trie.startsWith('b'), false);

assert.strictEqual(orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]), 4);
assert.strictEqual(orangesRotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]), -1);
assert.strictEqual(orangesRotting([[0, 2]]), 0);

const sub = subsets([1, 2, 3]).map((s) => s.join(',')).sort();
assert.deepStrictEqual(sub, ['', '1', '1,2', '1,2,3', '1,3', '2', '2,3', '3']);
assert.strictEqual(subsets([]).length, 1);

const board = [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']];
assert.strictEqual(exist(board, 'ABCCED'), true);
assert.strictEqual(exist(board, 'SEE'), true);
assert.strictEqual(exist(board, 'ABCB'), false);

console.log('All part-4 solutions pass.');
module.exports = { MinHeap, findKthLargest, canFinish, countComponents, networkDelayTime, Trie, orangesRotting, subsets, exist };
