import { sc, fr, need } from '../kit.js';

const ISL = ['11000110', '10010010', '00110000', '00000101', '10001101', '11000000'];
const MAZE = ['S..#....', '.#.#.##.', '.#....#.', '.####.#.', '....#...', '###..#.T'];
const CS = 46;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export default {
  id: 'grid', group: 'Patterns', title: 'Grid / Matrix Search', icon: '🗺️', color: '#38bdf8',
  tagline: 'A grid is a hidden graph: each cell connects to its 4 neighbours.',
  ops: [{ id: 'islands', label: 'count islands (DFS)', args: [] }, { id: 'maze', label: 'shortest path (BFS)', args: [] }],
  actions: [],
  snippets: {
    islands: { js: `
function numIslands(g) {                   // 1 = land
  let count = 0;                           //@init
  const sink = (r, c) => {
    if (g[r]?.[c] !== 1) return;           //@stop
    g[r][c] = 2;                           //@mark
    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]])
      sink(r + dr, c + dc);                //@spread
  };
  for (let r = 0; r < g.length; r++)
    for (let c = 0; c < g[0].length; c++)
      if (g[r][c] === 1) { count++; sink(r, c); } //@new
  return count;                            //@done
}`, py: `
def num_islands(g):                        # 1 = land
    count = 0                              #@init
    def sink(r, c):
        if not (0 <= r < len(g) and 0 <= c < len(g[0])) or g[r][c] != 1:
            return                         #@stop
        g[r][c] = 2                        #@mark
        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
            sink(r + dr, c + dc)           #@spread
    for r in range(len(g)):
        for c in range(len(g[0])):
            if g[r][c] == 1:
                count += 1; sink(r, c)     #@new
    return count                           #@done` },
    maze: { js: `
function shortestPath(g, s, t) {           // '#' = wall
  const q = [[s[0], s[1], 0]];             //@init
  const seen = new Set([s.join()]);
  while (q.length) {                       //@loop
    const [r, c, d] = q.shift();           //@pop
    if (r === t[0] && c === t[1]) return d; //@found
    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nr = r + dr, nc = c + dc, k = nr + ',' + nc;
      if (!g[nr] || !g[nr][nc] || g[nr][nc] === '#' || seen.has(k)) continue;
      seen.add(k); q.push([nr, nc, d + 1]); //@push
    }
  }
  return -1;                               //@none
}`, py: `
from collections import deque
def shortest_path(g, s, t):                # '#' = wall
    q = deque([(s[0], s[1], 0)])           #@init
    seen = {s}
    while q:                               #@loop
        r, c, d = q.popleft()              #@pop
        if (r, c) == t: return d           #@found
        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(g) and 0 <= nc < len(g[0]) and g[nr][nc] != '#' and (nr, nc) not in seen:
                seen.add((nr, nc)); q.append((nr, nc, d + 1))  #@push
    return -1                              #@none` },
  },
  full: {
    js: `// Number of islands (DFS flood fill)
function numIslands(grid) {
  const g = grid.map((row) => [...row].map(Number)); let count = 0;
  const sink = (r, c) => {
    if (g[r]?.[c] !== 1) return;
    g[r][c] = 2;
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  };
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) if (g[r][c] === 1) { count++; sink(r, c); }
  return count;
}
console.log(numIslands(['11000110', '10010010', '00110000', '00000101', '10001101', '11000000'])); // 6

// Shortest path in a maze (BFS = fewest steps)
function shortestPath(g, s, t) {
  const q = [[s[0], s[1], 0]], seen = new Set([s.join()]);
  while (q.length) {
    const [r, c, d] = q.shift();
    if (r === t[0] && c === t[1]) return d;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (!g[nr] || !g[nr][nc] || g[nr][nc] === '#' || seen.has(nr + ',' + nc)) continue;
      seen.add(nr + ',' + nc); q.push([nr, nc, d + 1]);
    }
  }
  return -1;
}
console.log(shortestPath(['S..#....', '.#.#.##.', '.#....#.', '.####.#.', '....#...', '###..#.T'], [0, 0], [5, 7])); // 12

// Rotting oranges: multi-source BFS (start from ALL rotten cells at once)
function orangesRotting(g) {
  const q = [], R = g.length, C = g[0].length; let fresh = 0, t = 0;
  g.forEach((row, r) => row.forEach((v, c) => { if (v === 2) q.push([r, c]); if (v === 1) fresh++; }));
  while (q.length && fresh) {
    for (let k = q.length; k > 0; k--) {
      const [r, c] = q.shift();
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = r + dr, b = c + dc; if (g[a]?.[b] === 1) { g[a][b] = 2; fresh--; q.push([a, b]); } }
    }
    t++;
  }
  return fresh ? -1 : t;
}
console.log(orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]));  // 4`,
    py: `from collections import deque
# Number of islands (DFS flood fill)
def num_islands(grid):
    g = [[int(x) for x in row] for row in grid]; count = 0
    def sink(r, c):
        if not (0 <= r < len(g) and 0 <= c < len(g[0])) or g[r][c] != 1: return
        g[r][c] = 2
        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
    for r in range(len(g)):
        for c in range(len(g[0])):
            if g[r][c] == 1: count += 1; sink(r, c)
    return count
print(num_islands(['11000110', '10010010', '00110000', '00000101', '10001101', '11000000']))  # 6

# Shortest path in a maze (BFS = fewest steps)
def shortest_path(g, s, t):
    q, seen = deque([(s[0], s[1], 0)]), {s}
    while q:
        r, c, d = q.popleft()
        if (r, c) == t: return d
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(g) and 0 <= nc < len(g[0]) and g[nr][nc] != '#' and (nr, nc) not in seen:
                seen.add((nr, nc)); q.append((nr, nc, d + 1))
    return -1
print(shortest_path(['S..#....', '.#.#.##.', '.#....#.', '.####.#.', '....#...', '###..#.T'], (0, 0), (5, 7)))  # 12

# Rotting oranges: multi-source BFS (start from ALL rotten cells at once)
def oranges_rotting(g):
    q = deque((r, c) for r in range(len(g)) for c in range(len(g[0])) if g[r][c] == 2)
    fresh = sum(v == 1 for row in g for v in row); t = 0
    while q and fresh:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = r + dr, c + dc
                if 0 <= a < len(g) and 0 <= b < len(g[0]) and g[a][b] == 1:
                    g[a][b] = 2; fresh -= 1; q.append((a, b))
        t += 1
    return -1 if fresh else t
print(oranges_rotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]))  # 4`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Treat every cell as a graph node whose neighbours are up / down / left / right (check the bounds!). Then you already know the tools: <b>DFS</b> to explore a whole connected region (islands, flood fill), <b>BFS</b> to find the <i>fewest steps</i> (mazes, rotting oranges).</p>` },
    { h: 'Why BFS for shortest paths', html: `<p>BFS spreads out in rings — all cells 1 step away, then 2, then 3. The first time it reaches the target is guaranteed to be the shortest route. Cells show their distance as they're discovered. Guide: <a href="/patterns/grid">Grid pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `<code>g[r]?.[c]</code> safely handles out-of-bounds in one expression.`], ['Python', `Negative indexes wrap around! Always check <code>0 &lt;= r &lt; rows</code> explicitly.`]],
  complexity: [['Time', 'O(rows × cols)'], ['Space', 'O(rows × cols)']],
  note: 'Mark cells visited (change the grid or use a set) or you will loop forever.',
  quiz: [
    { q: 'You need the fewest steps through a maze. Use…', o: ['DFS', 'BFS', 'Sorting', 'Binary search'], a: 1, why: 'BFS explores in order of distance.' },
    { q: 'Python gotcha when checking neighbours?', o: ['None', 'Negative indexes silently wrap around', 'Lists are immutable', 'No 2-D lists'], a: 1, why: 'g[-1] is the last row — bounds-check first.' },
  ],
  create() {
    // Both operations read rows of characters; a learner's grid replaces both examples.
    let land = ISL, maze = MAZE;
    const asMaze = (rows) => rows.map((row, r) => [...row].map((c, k) => (r === 0 && k === 0 ? 'S' : r === rows.length - 1 && k === row.length - 1 ? 'T' : c === '1' ? '#' : '.')).join(''));
    const draw = (g, o = {}) => {
      const R = g.length, C = g[0].length, x0 = 430 - (C * CS) / 2 + CS / 2, nodes = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const k = `${r}_${c}`, ch = g[r][c];
        nodes.push({ id: 'c' + k, shape: 'rect', x: x0 + c * CS, y: 36 + r * CS, w: CS - 5, h: CS - 5, text: (o.txt || {})[k] ?? (ch === 'S' || ch === 'T' ? ch : ''), cls: (o.cls || {})[k] || (ch === '#' ? 'wall' : ch === '0' ? 'dim' : ch === '1' ? 'c1' : ''), fs: 13 });
      }
      if (o.msg) nodes.push({ id: 'info', shape: 'text', x: 430, y: 36 + R * CS + 12, text: o.msg, cls: 'big found', fs: 15 });
      return sc(nodes, [], 860, 36 + R * CS + 40);
    };
    return {
      scene: () => draw(land),
      reset() { land = ISL; maze = MAZE; },
      data: {
        label: 'rows of 0 and 1', hint: 'Up to 8 rows of up to 12 cells, separated by commas. 1 is land for counting islands and a wall in the maze, which runs from top left to bottom right.',
        get: () => land.join(', '),
        set(str) {
          const rows = String(str).split(/[,;\s]+/).filter(Boolean);
          need(rows.length >= 1 && rows.length <= 8 && rows.every((r) => /^[01]{1,12}$/.test(r) && r.length === rows[0].length), 'Enter 1 to 8 rows of 0s and 1s, all the same length (12 at most), such as 110, 010, 001.');
          land = rows; maze = asMaze(rows);
        },
        random(op) {
          const p = op === 'maze' ? 0.25 : 0.4;
          const rows = Array.from({ length: 6 }, () => Array.from({ length: 8 }, () => (Math.random() < p ? '1' : '0')).join(''));
          land = rows; maze = asMaze(rows);
        },
      },
      run(op) {
        const F = [];
        if (op === 'islands') {
          const g = land.map((r) => [...r].map(Number)), R = g.length, C = g[0].length, cls = {}, pal = ['found', 'c2', 'c3', 'c4', 'new', 'compare', 'swap'];
          let count = 0;
          const V = {};
          const view = (m, t, extra = {}) => F.push(fr(draw(land, { cls: { ...cls, ...extra }, msg: `islands: ${count}` }), m, t, { ...V, count }));
          view('Scan the grid. Light cells are land (1). We want to count the separate islands.', 'init');
          const sink = (r, c, col) => {
            if (g[r]?.[c] !== 1) return;
            g[r][c] = 2; cls[`${r}_${c}`] = col;
            Object.assign(V, { r, c });
            view(`Mark (${r},${c}) as visited and spread to its 4 neighbours.`, 'mark', { [`${r}_${c}`]: 'compare' });
            for (const [dr, dc] of DIRS) sink(r + dr, c + dc, col);
          };
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c] === 1) {
            Object.assign(V, { r, c });
            count++; view(`Found unvisited land at (${r},${c}) → <b>new island #${count}</b>. Flood-fill the whole island.`, 'new', { [`${r}_${c}`]: 'compare' });
            sink(r, c, pal[(count - 1) % pal.length]);
          }
          view(`Scan complete: <b>${count} islands</b>. Each land cell was visited once → O(rows × cols).`, 'done');
        } else {
          const g = maze, R = g.length, C = g[0].length, dist = { '0_0': 0 }, txt = { '0_0': 'S', [`${R - 1}_${C - 1}`]: 'T' }, cls = { '0_0': 'c1' }, par = {};
          const V = {};
          const view = (m, t, extra = {}, msg) => F.push(fr(draw(g, { cls: { ...cls, ...extra }, txt, msg }), m, t, V));
          view('S → T through a maze (# = wall). BFS explores outward in rings of equal distance.', 'init');
          const q = [[0, 0]];
          while (q.length) {
            const [r, c] = q.shift(), d = dist[`${r}_${c}`];
            const waiting = () => q.map(([x, y]) => `(${x},${y})`);
            Object.assign(V, { r, c, d, queue: waiting() });
            view(`Dequeue (${r},${c}), distance ${d}.`, 'pop', { [`${r}_${c}`]: 'compare' });
            if (r === R - 1 && c === C - 1) {
              const path = []; let k = `${r}_${c}`; while (k) { path.push(k); k = par[k]; }
              path.forEach((k) => (cls[k] = 'found'));
              view(`Reached T! Shortest path = <b>${d} steps</b>. Trace the parents back to draw the route.`, 'found', {}, `${d} steps`);
              return F;
            }
            const added = {};
            for (const [dr, dc] of DIRS) {
              const nr = r + dr, nc = c + dc, k = `${nr}_${nc}`;
              if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] === '#' || dist[k] !== undefined) continue;
              dist[k] = d + 1; par[k] = `${r}_${c}`; txt[k] ??= d + 1; cls[k] = 'c1'; added[k] = 'new'; q.push([nr, nc]);
            }
            V.queue = waiting();
            if (Object.keys(added).length) view(`Enqueue the unvisited neighbours at distance ${d + 1}.`, 'push', { ...added, [`${r}_${c}`]: 'dim' });
          }
          view('Queue empty — T unreachable.', 'none');
        }
        return F;
      },
    };
  },
};
