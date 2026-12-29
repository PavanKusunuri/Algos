// Tested code for GUIDE-16.md. Run it with: node interview-guide/solutions16.js
const assert = require('assert');
const { MinHeap } = require('./heap');
const { ri, arr, grid, word, sorted, shuffled, agree, anyOrder, anyOrderSets } = require('./random');

// 204. Combinations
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

// 205. Subsets II
function subsetsWithDupSet(nums) {
  const sorted = [...nums].sort((a, b) => a - b), seen = new Map();
  for (let mask = 0; mask < 1 << sorted.length; mask++) {
    const subset = sorted.filter((_, i) => mask & (1 << i));
    seen.set(subset.join(','), subset);
  }
  return [...seen.values()];
}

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

// 206. Combination Sum II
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

// 207. Palindrome Partitioning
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

// 208. N-Queens II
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

// 209. Max Area of Island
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

// 210. Walls and Gates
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

// 211. Surrounded Regions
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

// 212. Graph Valid Tree
function validTreeSearch(n, edges) {
  if (edges.length !== n - 1) return false;
  const next = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { next[a].push(b); next[b].push(a); }
  const seen = new Set([0]);
  for (const node of seen) for (const other of next[node]) seen.add(other);     // a Set can grow while you loop over it
  return seen.size === n;
}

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

// 213. Course Schedule II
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

// 214. Redundant Connection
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

function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return [a, b];            // already connected
    parent[ra] = rb;
  }
}

// 215. Evaluate Division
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

// 216. Snakes and Ladders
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

// 217. Minimum Genetic Mutation
function minMutationCompare(startGene, endGene, bank) {
  const oneApart = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length === 1;
  const steps = new Map([[startGene, 0]]);
  for (const [gene, count] of steps) {
    if (gene === endGene) return count;
    for (const other of bank) if (!steps.has(other) && oneApart(gene, other)) steps.set(other, count + 1);
  }
  return -1;
}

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

// 218. Min Cost to Connect All Points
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

// 219. Cheapest Flights Within K Stops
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

// 220. Swim in Rising Water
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

// 221. Reconstruct Itinerary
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

// 222. Alien Dictionary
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

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases-2.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([combineTakeOrSkip, combine], () => { const n = ri(1, 7); return [n, ri(1, n)]; }, anyOrder, 60);
agree([subsetsWithDupSet, subsetsWithDup], () => [arr(ri(0, 6), 1, 3)], anyOrderSets, 100);
agree([combinationSum2Counts, combinationSum2], () => [arr(ri(1, 8), 1, 6), ri(1, 12)], anyOrderSets, 200);
agree([partitionTwoPointers, partition], () => [word(ri(1, 8), 'ab')], anyOrder, 100);
for (let n = 1; n < 9; n++) assert.strictEqual(totalNQueens(n), totalNQueensSets(n));
agree([maxAreaOfIslandBFS, maxAreaOfIsland], () => [grid(ri(1, 5), ri(1, 5), 0, 1)]);
agree([wallsAndGatesEach, wallsAndGates].map((f) => (g) => { f(g); return g; }), () => [grid(ri(1, 5), ri(1, 5), 0, 5).map((row) => row.map((x) => (x === 0 ? 0 : x === 1 ? -1 : 2147483647)))]);
agree([solveRegions, solve].map((f) => (b) => { f(b); return b; }), () => { const c = ri(1, 6); return [Array.from({ length: ri(1, 6) }, () => [...word(c, 'XO')])]; });
agree([validTreeSearch, validTree], () => { const n = ri(1, 5), all = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push([a, b]); return [n, shuffled(all).slice(0, ri(Math.max(0, n - 2), n))]; }, undefined, 500);
agree([findOrderDFS, findOrder].map((f) => (n, pre) => { const o = f(n, pre); return o.length === n && new Set(o).size === n ? pre.every(([a, b]) => o.indexOf(b) < o.indexOf(a)) : o; }), () => { const n = ri(1, 5); return [n, Array.from({ length: ri(0, 5) }, () => arr(2, 0, n - 1))]; }, undefined, 500);
agree([findRedundantConnectionSearch, findRedundantConnection], () => { const n = ri(3, 8), edges = []; for (let v = 2; v <= n; v++) edges.push([ri(1, v - 1), v]); for (;;) { const a = ri(1, n), b = ri(1, n); if (a < b && !edges.some(([x, y]) => x === a && y === b)) { edges.push([a, b]); break; } } return [shuffled(edges)]; });
agree([calcEquation, calcEquationGroups], () => { const names = 'abcde', power = arr(5, 0, 4), eq = Array.from({ length: ri(1, 5) }, () => arr(2, 0, 4)); return [eq.map(([a, b]) => [names[a], names[b]]), eq.map(([a, b]) => 2 ** (power[a] - power[b])), Array.from({ length: 6 }, () => [word(1, 'abcdex'), word(1, 'abcdex')])]; });
agree([snakesAndLaddersRelax, snakesAndLadders], () => { const n = ri(1, 5), b = grid(n, n, 0, 9).map((row) => row.map((x) => (x < 3 ? ri(1, n * n) : -1))); b[n - 1][0] = -1; b[0][n % 2 ? n - 1 : 0] = -1; return [b]; });
agree([minMutationCompare, minMutation], () => [word(3, 'ACG'), word(3, 'ACG'), Array.from({ length: ri(0, 12) }, () => word(3, 'ACG'))]);
agree([minCostConnectPointsKruskal, minCostConnectPoints], () => [Array.from({ length: ri(1, 8) }, () => arr(2, -9, 9))]);
agree([findCheapestPriceHeap, findCheapestPrice], () => { const n = ri(2, 5), seen = new Map(); for (let t = ri(1, 9); t > 0; t--) { const [a, b] = arr(2, 0, n - 1); if (a !== b) seen.set(`${a},${b}`, [a, b, ri(1, 9)]); } return [n, [...seen.values()], 0, n - 1, ri(0, 3)]; }, undefined, 800);
agree([swimInWaterSearch, swimInWater], () => { const n = ri(1, 5), all = shuffled(Array.from({ length: n * n }, (_, i) => i)); return [Array.from({ length: n }, (_, r) => all.slice(r * n, (r + 1) * n))]; });
agree([findItineraryBacktrack, findItinerary], () => { const names = ['JFK', 'AAA', 'KKK', 'ZZZ'], tickets = []; let at = 'JFK'; for (let t = ri(1, 7); t > 0; t--) { const to = names[ri(0, 3)]; tickets.push([at, to]); at = to; } return [shuffled(tickets)]; });
for (let t = 0; t < 500; t++) {
  const words = Array.from({ length: ri(1, 4) }, () => word(ri(1, 3), 'abc'));
  const fits = (order) => { const less = (a, b) => { for (let i = 0; i < a.length && i < b.length; i++) if (a[i] !== b[i]) return order.indexOf(a[i]) < order.indexOf(b[i]); return a.length <= b.length; }; return words.every((w, i) => i === 0 || less(words[i - 1], w)); };
  const possible = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'].some(fits), letters = new Set(words.join('')).size;
  for (const f of [alienOrderDFS, alienOrder]) { const got = f(words); assert.ok(possible ? got.length === letters && fits(got) : got === '', `${f.name} on ${words}: ${got}`); }
}

console.log('All Part 16 solutions pass (204-222, every approach agrees on random inputs).');
