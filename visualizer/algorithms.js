// Step-by-step algorithm animations. Each algorithm is a generator that yields "frames".
// A frame describes exactly what to draw, so the UI is just a player over a list of frames.
//   bars  frame: { type:'bars',  arr, cls:{index:className}, cap, line, aux }
//   grid  frame: { type:'grid',  rows:[{label, cells:[{t, cls}]}], cap, line, aux }
//   graph frame: { type:'graph', G:{nodes,edges,directed}, nodes:{id:cls}, edges:{key:cls}, labels:{id:text}, cap, line, aux }
// cap = caption shown to the learner, line = index into the algorithm's pseudo-code, aux = [{name, items}].

const INF = Infinity;
const fmt = (v) => (v === INF ? '∞' : v);

// ---------- frame builders ----------
const bars = (arr, cls, cap, line, aux) => ({ type: 'bars', arr: arr.slice(), cls: cls || {}, cap, line, aux });
const grid = (rows, cap, line, aux) => ({ type: 'grid', rows, cap, line, aux });
const gf = (G, o) => ({ type: 'graph', G, nodes: {}, edges: {}, labels: {}, ...o });
const ek = (a, b, directed) => (directed ? `${a}>${b}` : [a, b].sort().join('-'));

function adjOf(G) {
  const adj = {};
  G.nodes.forEach((n) => (adj[n.id] = []));
  G.edges.forEach((e) => {
    adj[e.a].push({ to: e.b, w: e.w, key: ek(e.a, e.b, G.directed) });
    if (!G.directed) adj[e.b].push({ to: e.a, w: e.w, key: ek(e.a, e.b, false) });
  });
  Object.values(adj).forEach((l) => l.sort((x, y) => (x.to < y.to ? -1 : 1)));
  return adj;
}

// ---------- sample graphs ----------
const pos = { A: [70, 170], B: [200, 70], C: [200, 270], D: [340, 70], E: [340, 270], F: [470, 170], G: [580, 80], H: [580, 260] };
const mk = (ids, edges, directed, p = pos) => ({ nodes: ids.map((id) => ({ id, x: p[id][0], y: p[id][1] })), edges, directed });
const U = mk('ABCDEFGH'.split(''), [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'], ['F', 'G'], ['F', 'H']].map(([a, b]) => ({ a, b })), false);
const W = mk('ABCDEFGH'.split(''), [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'E', 8], ['D', 'F', 3], ['E', 'F', 2], ['F', 'G', 4], ['F', 'H', 6], ['G', 'H', 3]].map(([a, b, w]) => ({ a, b, w })), false);
const DAG = mk('ABCDEFGH'.split(''), [['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'], ['E', 'G'], ['F', 'H'], ['G', 'H']].map(([a, b]) => ({ a, b })), true,
  { A: [60, 90], B: [60, 250], C: [200, 90], D: [200, 250], E: [340, 90], F: [340, 250], G: [470, 90], H: [580, 170] });
const BF = mk('SABCD'.split(''), [['C', 'D', -1], ['A', 'C', 3], ['B', 'A', -2], ['B', 'D', 6], ['S', 'B', 5], ['S', 'A', 4]].map(([a, b, w]) => ({ a, b, w })), true,
  { S: [70, 170], A: [240, 80], B: [240, 260], C: [420, 80], D: [560, 170] });

// =====================================================================
// SORTING (bars)
// =====================================================================
function* bubble({ arr }) {
  const a = arr.slice(), n = a.length, done = {};
  yield bars(a, {}, 'Repeatedly compare neighbours and swap them if they are out of order.', 0);
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      yield bars(a, { ...done, [j]: 'compare', [j + 1]: 'compare' }, `Compare ${a[j]} and ${a[j + 1]}.`, 3);
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
        yield bars(a, { ...done, [j]: 'swap', [j + 1]: 'swap' }, `Out of order, so swap: ${a[j]} now sits left of ${a[j + 1]}.`, 4);
      }
    }
    done[n - 1 - i] = 'done';
    yield bars(a, { ...done }, `Pass ${i + 1} done: ${a[n - 1 - i]} has bubbled to its final place.`, 5);
    if (!swapped) {
      for (let k = 0; k < n; k++) done[k] = 'done';
      yield bars(a, done, 'No swaps in that pass, so the array is already sorted. Stop early.', 6);
      return;
    }
  }
  yield bars(a, Object.fromEntries(a.map((_, k) => [k, 'done'])), 'Sorted.', 6);
}

function* mergeSort({ arr }) {
  const a = arr.slice();
  function* ms(lo, hi) {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    yield bars(a, Object.fromEntries(Array.from({ length: hi - lo + 1 }, (_, i) => [lo + i, 'active'])), `Split range [${lo}..${hi}] into [${lo}..${mid}] and [${mid + 1}..${hi}].`, 1);
    yield* ms(lo, mid);
    yield* ms(mid + 1, hi);
    const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    const range = () => Object.fromEntries(Array.from({ length: hi - lo + 1 }, (_, x) => [lo + x, 'active']));
    const aux = () => [{ name: 'Left run', items: L.slice(i) }, { name: 'Right run', items: R.slice(j) }];
    yield bars(a, range(), `Merge the sorted runs [${L}] and [${R}].`, 4, aux());
    while (i < L.length || j < R.length) {
      const takeL = j >= R.length || (i < L.length && L[i] <= R[j]);
      const v = takeL ? L[i++] : R[j++];
      a[k] = v;
      yield bars(a, { ...range(), [k]: 'swap' }, `Take the smaller front value, ${v}, and write it to position ${k}.`, 5, aux());
      k++;
    }
  }
  yield bars(a, {}, 'Divide and conquer: split in half, sort each half, then merge two sorted halves.', 0);
  yield* ms(0, a.length - 1);
  yield bars(a, Object.fromEntries(a.map((_, k) => [k, 'done'])), 'Sorted.', 6);
}

function* quickSort({ arr }) {
  const a = arr.slice(), done = {};
  function* qs(lo, hi) {
    if (lo > hi) return;
    if (lo === hi) { done[lo] = 'done'; yield bars(a, { ...done }, `A single element (${a[lo]}) is already in place.`, 1); return; }
    const p = a[hi];
    let i = lo;
    yield bars(a, { ...done, [hi]: 'pivot' }, `Choose the last element, ${p}, as the pivot for range [${lo}..${hi}].`, 2);
    for (let j = lo; j < hi; j++) {
      yield bars(a, { ...done, [hi]: 'pivot', [i]: 'active', [j]: 'compare' }, `Is ${a[j]} < pivot ${p}? Slot ${i} is where the next small value goes.`, 4);
      if (a[j] < p) {
        if (i !== j) [a[i], a[j]] = [a[j], a[i]];
        yield bars(a, { ...done, [hi]: 'pivot', [i]: 'swap', [j]: 'swap' }, `Yes: move ${a[i]} into the "smaller than pivot" zone.`, 5);
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    done[i] = 'done';
    yield bars(a, { ...done }, `Put the pivot ${p} at position ${i}. It is now in its final place.`, 6);
    yield* qs(lo, i - 1);
    yield* qs(i + 1, hi);
  }
  yield bars(a, {}, 'Pick a pivot, put smaller values on its left and larger on its right, then repeat on each side.', 0);
  yield* qs(0, a.length - 1);
  yield bars(a, Object.fromEntries(a.map((_, k) => [k, 'done'])), 'Sorted.', 7);
}

function* heapSort({ arr }) {
  const a = arr.slice(), n = a.length;
  const heapG = (size) => ({
    nodes: a.slice(0, size).map((v, i) => { const l = Math.floor(Math.log2(i + 1)); const idx = i + 1 - 2 ** l; return { id: String(i), t: v, x: ((idx + 0.5) / 2 ** l) * 600 + 20, y: 40 + l * 85 }; }),
    edges: a.slice(1, size).map((_, i) => ({ a: String(((i + 1) - 1) >> 1), b: String(i + 1) })), directed: false,
  });
  const f = (size, nodes, cap, line) => gf(heapG(size), {
    nodes, cap, line,
    aux: [{ name: 'Array', items: a.map((v, i) => ({ t: v, cls: i >= size ? 'done' : nodes[i] || '' })) }],
  });
  function* sift(i, size) {
    for (;;) {
      let m = i;
      const l = 2 * i + 1, r = l + 1;
      yield f(size, { [i]: 'active', ...(l < size ? { [l]: 'compare' } : {}), ...(r < size ? { [r]: 'compare' } : {}) }, `Sift down ${a[i]}: compare it with its children.`, 5);
      if (l < size && a[l] > a[m]) m = l;
      if (r < size && a[r] > a[m]) m = r;
      if (m === i) { yield f(size, { [i]: 'done' }, `${a[i]} is at least as big as its children, so it stays.`, 6); return; }
      [a[i], a[m]] = [a[m], a[i]];
      yield f(size, { [i]: 'swap', [m]: 'swap' }, `Swap with the larger child: ${a[i]} moves up, ${a[m]} moves down.`, 6);
      i = m;
    }
  }
  yield f(n, {}, 'Step 1: turn the array into a max-heap (every parent >= its children). The tree is the same array drawn as a binary tree.', 0);
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* sift(i, n);
  yield f(n, { 0: 'done' }, 'Heap built. The maximum is at the root.', 2);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    yield f(end, { 0: 'swap' }, `Swap the root (max) with the last heap slot: ${a[end]} is now in its final place.`, 3);
    yield* sift(0, end);
  }
  yield f(0, {}, 'Sorted.', 4);
}

// =====================================================================
// SEARCHING (grid)
// =====================================================================
function* binarySearch({ arr, target }) {
  let lo = 0, hi = arr.length - 1;
  const g = (cls, ptr, cap, line) => grid([
    { label: 'index', cells: arr.map((_, i) => ({ t: i, cls: 'hdr' })) },
    { label: 'value', cells: arr.map((v, i) => ({ t: v, cls: cls[i] || '' })) },
    { label: 'pointer', cells: arr.map((_, i) => ({ t: ptr[i] || '', cls: 'ptr' })) },
  ], cap, line);
  const outside = () => Object.fromEntries(arr.map((_, i) => [i, i < lo || i > hi ? 'dim' : '']));
  yield g({}, { 0: 'lo', [arr.length - 1]: 'hi' }, `Search for ${target} in a sorted array. Each step throws away half of what is left.`, 0);
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const ptr = {};
    const add = (i, s) => (ptr[i] = ptr[i] ? `${ptr[i]}/${s}` : s);
    add(lo, 'lo'); add(mid, 'mid'); add(hi, 'hi');
    yield g({ ...outside(), [mid]: 'compare' }, ptr, `Look at the middle value, ${arr[mid]} (index ${mid}).`, 2);
    if (arr[mid] === target) { yield g({ ...outside(), [mid]: 'done' }, ptr, `${arr[mid]} equals ${target}. Found at index ${mid}.`, 3); return; }
    if (arr[mid] < target) { lo = mid + 1; yield g(outside(), { [lo]: 'lo' }, `${arr[mid]} < ${target}: the target must be to the right. Discard the left half.`, 4); }
    else { hi = mid - 1; yield g(outside(), { [hi]: 'hi' }, `${arr[mid]} > ${target}: the target must be to the left. Discard the right half.`, 5); }
  }
  yield g(Object.fromEntries(arr.map((_, i) => [i, 'dim'])), {}, `The range is empty, so ${target} is not in the array.`, 6);
}

// =====================================================================
// GRAPHS
// =====================================================================
function* bfs({ G, src }) {
  const adj = adjOf(G), nodes = { [src]: 'queued' }, edges = {}, labels = { [src]: 0 }, queue = [src], order = [];
  const f = (cap, line) => gf(G, { nodes: { ...nodes }, edges: { ...edges }, labels: { ...labels }, cap, line, aux: [{ name: 'Queue (front on the left)', items: queue.slice() }, { name: 'Visit order', items: order.slice() }] });
  yield f(`Start at ${src}. Put it in the queue. Labels show distance (edges) from ${src}.`, 0);
  while (queue.length) {
    const u = queue.shift();
    nodes[u] = 'active'; order.push(u);
    yield f(`Take ${u} from the front of the queue.`, 2);
    for (const { to, key } of adj[u]) {
      if (labels[to] === undefined) {
        labels[to] = labels[u] + 1; nodes[to] = 'queued'; edges[key] = 'tree'; queue.push(to);
        yield f(`${to} is new: mark it, set distance ${labels[to]}, add it to the back of the queue.`, 5);
      } else if (edges[key] === undefined) {
        edges[key] = 'skip';
        yield f(`${to} was already seen, so ignore this edge.`, 4);
      }
    }
    nodes[u] = 'done';
    yield f(`${u} is finished.`, 7);
  }
  yield f('Queue empty: every reachable node has its shortest distance. Highlighted edges form the BFS tree.', 8);
}

function* dfs({ G, src }) {
  const adj = adjOf(G), nodes = {}, edges = {}, labels = {}, stack = [], order = [];
  let t = 0;
  const f = (cap, line) => gf(G, { nodes: { ...nodes }, edges: { ...edges }, labels: { ...labels }, cap, line, aux: [{ name: 'Call stack (top on the right)', items: stack.slice() }, { name: 'Discovery order', items: order.slice() }] });
  function* visit(u) {
    nodes[u] = 'active'; labels[u] = ++t; stack.push(u); order.push(u);
    yield f(`Enter ${u} (discovery #${labels[u]}).`, 1);
    for (const { to, key } of adj[u]) {
      if (labels[to] === undefined) {
        edges[key] = 'tree';
        yield f(`Go deeper: ${u} → ${to}.`, 4);
        yield* visit(to);
        nodes[u] = 'active';
        yield f(`Back in ${u}. Look for another unvisited neighbour.`, 5);
      } else if (edges[key] === undefined) {
        edges[key] = 'skip';
        yield f(`${to} was already visited, so skip it.`, 3);
      }
    }
    stack.pop(); nodes[u] = 'done';
    yield f(`${u} has no more unvisited neighbours. Backtrack.`, 6);
  }
  yield f(`Depth-first: always go as deep as possible before backing up. Start at ${src}.`, 0);
  yield* visit(src);
  yield f('Done. Highlighted edges form the DFS tree.', 7);
}

function* dijkstra({ G, src }) {
  const adj = adjOf(G), dist = {}, prev = {}, nodes = {}, edges = {}, final = {}, pq = [[0, src]];
  G.nodes.forEach((n) => (dist[n.id] = INF));
  dist[src] = 0; nodes[src] = 'queued';
  const f = (cap, line) => gf(G, { nodes: { ...nodes }, edges: { ...edges }, labels: Object.fromEntries(G.nodes.map((n) => [n.id, fmt(dist[n.id])])), cap, line, aux: [{ name: 'Priority queue (distance, node), smallest first', items: pq.map(([d, u]) => `${d},${u}`) }] });
  yield f(`Every node starts at distance ∞ except ${src} = 0. Labels are the best distance found so far.`, 0);
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
    const [d, u] = pq.shift();
    if (d > dist[u]) { yield f(`Skip the stale entry (${d},${u}): ${u} already has a better distance, ${dist[u]}.`, 3); continue; }
    nodes[u] = 'active';
    yield f(`Pop the closest unfinished node: ${u} at distance ${d}. This distance is now final.`, 4);
    for (const { to, w, key } of adj[u]) {
      if (final[to]) continue;
      const prevCls = edges[key];
      edges[key] = 'compare';
      yield f(`Try ${u}→${to}: ${d} + ${w} = ${d + w} versus the current ${fmt(dist[to])}.`, 6);
      if (d + w < dist[to]) {
        if (prev[to] && prev[to] !== key) edges[prev[to]] = '';
        dist[to] = d + w; prev[to] = key; edges[key] = 'tree'; nodes[to] = 'queued';
        pq.push([dist[to], to]);
        yield f(`Shorter! Update ${to} to ${dist[to]} and add it to the queue.`, 7);
      } else {
        edges[key] = prevCls === 'tree' ? 'tree' : '';
        yield f(`Not shorter, keep ${fmt(dist[to])}.`, 6);
      }
    }
    final[u] = true; nodes[u] = 'done';
    yield f(`${u} is finished.`, 8);
  }
  yield f('Queue empty. Labels are the shortest distances from ' + src + '; highlighted edges are the shortest-path tree.', 9);
}

function* kruskal({ G }) {
  const parent = Object.fromEntries(G.nodes.map((n) => [n.id, n.id]));
  const find = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
  const sorted = G.edges.slice().sort((x, y) => x.w - y.w || (x.a + x.b < y.a + y.b ? -1 : 1));
  const nodes = {}, edges = {}, status = {};
  let total = 0, used = 0;
  const comps = () => { const m = {}; G.nodes.forEach((n) => (m[find(n.id)] = (m[find(n.id)] || []).concat(n.id))); return Object.values(m).map((c) => `{${c.join('')}}`); };
  const f = (cap, line) => gf(G, { nodes: { ...nodes }, edges: { ...edges }, cap, line, aux: [
    { name: 'Edges sorted by weight', items: sorted.map((e) => ({ t: `${e.a}${e.b}:${e.w}`, cls: status[ek(e.a, e.b)] || '' })) },
    { name: 'Components (union-find sets)', items: comps() }] });
  yield f('Sort all edges by weight. Walk through them cheapest first; keep an edge only if it joins two different components.', 0);
  for (const e of sorted) {
    const key = ek(e.a, e.b), ra = find(e.a), rb = find(e.b);
    nodes[e.a] = nodes[e.b] = 'active'; edges[key] = 'compare'; status[key] = 'compare';
    yield f(`Cheapest remaining: ${e.a}–${e.b} (weight ${e.w}). Are ${e.a} and ${e.b} already connected?`, 2);
    if (ra !== rb) {
      parent[ra] = rb; total += e.w; used++;
      edges[key] = 'tree'; status[key] = 'done';
      nodes[e.a] = nodes[e.b] = 'queued';
      yield f(`Different components, so keep it and merge them. Total weight so far: ${total}.`, 4);
      if (used === G.nodes.length - 1) break;
    } else {
      edges[key] = 'skip'; status[key] = 'dim'; nodes[e.a] = nodes[e.b] = 'queued';
      yield f(`Same component: this edge would close a cycle. Skip it.`, 5);
    }
  }
  yield f(`Spanning tree complete with ${used} edges (n − 1). Minimum total weight = ${total}.`, 7);
}

function* topoSort({ G }) {
  const adj = adjOf(G), indeg = Object.fromEntries(G.nodes.map((n) => [n.id, 0])), nodes = {}, edges = {}, queue = [], order = [];
  G.edges.forEach((e) => indeg[e.b]++);
  const f = (cap, line) => gf(G, { nodes: { ...nodes }, edges: { ...edges }, labels: { ...indeg }, cap, line, aux: [{ name: 'Queue of ready nodes', items: queue.slice() }, { name: 'Topological order so far', items: order.slice() }] });
  yield f('Labels show indegree: how many prerequisites are still unfinished.', 0);
  G.nodes.forEach((n) => { if (indeg[n.id] === 0) { queue.push(n.id); nodes[n.id] = 'queued'; } });
  yield f('Nodes with indegree 0 have no prerequisites, so they are ready. Put them in the queue.', 1);
  while (queue.length) {
    const u = queue.shift();
    nodes[u] = 'active'; order.push(u);
    yield f(`Take ${u}: do it, then release everything that depended on it.`, 3);
    for (const { to, key } of adj[u]) {
      edges[key] = 'compare'; indeg[to]--;
      yield f(`Remove edge ${u}→${to}: ${to} now has ${indeg[to]} unfinished prerequisite(s).`, 5);
      edges[key] = 'tree';
      if (indeg[to] === 0) { queue.push(to); nodes[to] = 'queued'; yield f(`${to} is ready. Add it to the queue.`, 6); }
    }
    nodes[u] = 'done';
  }
  yield f(order.length === G.nodes.length ? `All ${order.length} nodes ordered: ${order.join(' → ')}. A cycle would have left some nodes with indegree > 0.` : 'Some nodes never became ready: the graph has a cycle.', 7);
}

function* bellmanFord({ G, src }) {
  const dist = Object.fromEntries(G.nodes.map((n) => [n.id, INF])), prev = {}, nodes = {}, edges = {};
  dist[src] = 0;
  const V = G.nodes.length;
  const f = (cap, line) => gf(G, { nodes: { ...nodes }, edges: { ...edges }, labels: Object.fromEntries(G.nodes.map((n) => [n.id, fmt(dist[n.id])])), cap, line });
  yield f(`Relax every edge, in the given order, up to V−1 = ${V - 1} rounds. Negative weights are fine here (Dijkstra would break).`, 0);
  for (let round = 1; round <= V - 1; round++) {
    let changed = false;
    yield f(`Round ${round}: look at all ${G.edges.length} edges.`, 1);
    for (const e of G.edges) {
      const key = ek(e.a, e.b, true), before = edges[key];
      edges[key] = 'compare';
      yield f(`Round ${round}, edge ${e.a}→${e.b} (weight ${e.w}): ${fmt(dist[e.a])} + ${e.w} versus ${fmt(dist[e.b])}.`, 3);
      if (dist[e.a] !== INF && dist[e.a] + e.w < dist[e.b]) {
        if (prev[e.b] && prev[e.b] !== key) edges[prev[e.b]] = '';
        dist[e.b] = dist[e.a] + e.w; prev[e.b] = key; edges[key] = 'tree'; changed = true;
        yield f(`Improved: ${e.b} = ${dist[e.b]}.`, 4);
      } else edges[key] = before === 'tree' ? 'tree' : '';
    }
    if (!changed) { yield f(`Round ${round} changed nothing, so we can stop early. Distances are final.`, 5); return; }
  }
  yield f('V−1 rounds done. One more round with any improvement would prove a negative cycle. Distances are final.', 6);
}

// =====================================================================
// DYNAMIC PROGRAMMING (grid)
// =====================================================================
function dpFrame(headRow, rowHeads, T, cls, cap, line, aux) {
  const rows = [{ label: '', cells: headRow.map((t) => ({ t, cls: 'hdr' })) }];
  T.forEach((r, i) => rows.push({ label: '', cells: [{ t: rowHeads[i], cls: 'hdr' }, ...r.map((v, j) => ({ t: v === null ? '' : fmt(v), cls: cls[`${i},${j}`] || '' }))] }));
  return grid(rows, cap, line, aux);
}

function* editDistance({ a, b }) {
  const m = a.length, n = b.length;
  const T = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(null));
  const head = ['', 'ε', ...b.split('')], rh = ['ε', ...a.split('')];
  const cls = {};
  const f = (cap, line) => dpFrame(head, rh, T, cls, cap, line);
  yield f(`dp[i][j] = fewest edits to turn the first i letters of "${a}" into the first j letters of "${b}".`, 0);
  for (let j = 0; j <= n; j++) T[0][j] = j;
  yield f('Top row: turning "" into j letters takes j inserts.', 1);
  for (let i = 0; i <= m; i++) T[i][0] = i;
  yield f('Left column: turning i letters into "" takes i deletes.', 2);
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const same = a[i - 1] === b[j - 1];
    const keys = same ? [`${i - 1},${j - 1}`] : [`${i - 1},${j - 1}`, `${i - 1},${j}`, `${i},${j - 1}`];
    keys.forEach((k) => (cls[k] = 'compare')); cls[`${i},${j}`] = 'active';
    if (same) T[i][j] = T[i - 1][j - 1];
    else T[i][j] = 1 + Math.min(T[i - 1][j - 1], T[i - 1][j], T[i][j - 1]);
    yield f(same ? `'${a[i - 1]}' = '${b[j - 1]}': no edit needed, copy the diagonal value ${T[i - 1][j - 1]}.`
      : `'${a[i - 1]}' ≠ '${b[j - 1]}': 1 + min(replace ${T[i - 1][j - 1]}, delete ${T[i - 1][j]}, insert ${T[i][j - 1]}) = ${T[i][j]}.`, same ? 5 : 6);
    keys.forEach((k) => delete cls[k]); delete cls[`${i},${j}`];
  }
  // trace back
  let i = m, j = n; const ops = []; cls[`${i},${j}`] = 'done';
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && T[i][j] === T[i - 1][j - 1]) { ops.push(`keep ${a[i - 1]}`); i--; j--; }
    else if (i > 0 && j > 0 && T[i][j] === T[i - 1][j - 1] + 1) { ops.push(`replace ${a[i - 1]}→${b[j - 1]}`); i--; j--; }
    else if (i > 0 && T[i][j] === T[i - 1][j] + 1) { ops.push(`delete ${a[i - 1]}`); i--; }
    else { ops.push(`insert ${b[j - 1]}`); j--; }
    cls[`${i},${j}`] = 'done';
  }
  yield f(`Answer: ${T[m][n]} edits. Walking back from the corner: ${ops.reverse().join(', ')}.`, 9);
}

function* lcs({ a, b }) {
  const m = a.length, n = b.length;
  const T = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(null));
  const head = ['', 'ε', ...b.split('')], rh = ['ε', ...a.split('')];
  const cls = {};
  const f = (cap, line) => dpFrame(head, rh, T, cls, cap, line);
  yield f(`dp[i][j] = length of the longest common subsequence of the first i letters of "${a}" and the first j of "${b}".`, 0);
  for (let i = 0; i <= m; i++) T[i][0] = 0;
  for (let j = 0; j <= n; j++) T[0][j] = 0;
  yield f('An empty string shares nothing with anything, so the first row and column are 0.', 1);
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const same = a[i - 1] === b[j - 1];
    const keys = same ? [`${i - 1},${j - 1}`] : [`${i - 1},${j}`, `${i},${j - 1}`];
    keys.forEach((k) => (cls[k] = 'compare')); cls[`${i},${j}`] = 'active';
    T[i][j] = same ? T[i - 1][j - 1] + 1 : Math.max(T[i - 1][j], T[i][j - 1]);
    yield f(same ? `'${a[i - 1]}' = '${b[j - 1]}': a match! Extend the diagonal: ${T[i - 1][j - 1]} + 1 = ${T[i][j]}.`
      : `'${a[i - 1]}' ≠ '${b[j - 1]}': take the better of up (${T[i - 1][j]}) and left (${T[i][j - 1]}) = ${T[i][j]}.`, same ? 4 : 6);
    keys.forEach((k) => delete cls[k]); delete cls[`${i},${j}`];
  }
  let i = m, j = n; const seq = [];
  while (i > 0 && j > 0) {
    cls[`${i},${j}`] = 'done';
    if (a[i - 1] === b[j - 1]) { seq.push(a[i - 1]); i--; j--; }
    else if (T[i - 1][j] >= T[i][j - 1]) i--; else j--;
  }
  yield f(`Answer: length ${T[m][n]}. Walking back from the corner through matches gives "${seq.reverse().join('')}".`, 7);
}

function* knapsack({ items, cap }) {
  const n = items.length;
  const T = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(null));
  const head = ['', ...Array.from({ length: cap + 1 }, (_, c) => c)];
  const rh = ['none', ...items.map((it, i) => `#${i + 1} w${it[0]} v${it[1]}`)];
  const cls = {};
  const f = (c, line) => dpFrame(head, rh, T, cls, c, line);
  yield f(`dp[i][c] = best total value using the first i items with capacity c. Each item can be taken once. Capacity = ${cap}.`, 0);
  for (let c = 0; c <= cap; c++) T[0][c] = 0;
  yield f('With no items, the value is 0 at every capacity.', 1);
  for (let i = 1; i <= n; i++) {
    const [w, v] = items[i - 1];
    for (let c = 0; c <= cap; c++) {
      cls[`${i},${c}`] = 'active'; cls[`${i - 1},${c}`] = 'compare';
      let cap2;
      if (c < w) { T[i][c] = T[i - 1][c]; cap2 = `Item ${i} (weight ${w}) does not fit in capacity ${c}: copy the cell above (${T[i][c]}).`; }
      else {
        cls[`${i - 1},${c - w}`] = 'compare';
        const skip = T[i - 1][c], take = T[i - 1][c - w] + v;
        T[i][c] = Math.max(skip, take);
        cap2 = `Capacity ${c}: skip item ${i} = ${skip}, or take it = ${T[i - 1][c - w]} + ${v} = ${take}. Best is ${T[i][c]}.`;
      }
      yield f(cap2, c < w ? 3 : 4);
      delete cls[`${i},${c}`]; delete cls[`${i - 1},${c}`]; delete cls[`${i - 1},${c - w}`];
    }
  }
  let c = cap; const chosen = []; cls[`${n},${c}`] = 'done';
  for (let i = n; i >= 1; i--) {
    if (T[i][c] !== T[i - 1][c]) { chosen.push(i); c -= items[i - 1][0]; }
    cls[`${i - 1},${c}`] = 'done';
  }
  yield f(`Answer: best value ${T[n][cap]}. Walking back, the value changes at items ${chosen.reverse().join(', ')}, so those are taken.`, 6);
}

function* floyd({ D }) {
  const n = D.length, d = D.map((r) => r.slice());
  const cls = {};
  const f = (cap, line) => grid([{ label: '', cells: ['', ...d.map((_, j) => j)].map((t) => ({ t, cls: 'hdr' })) },
    ...d.map((r, i) => ({ label: '', cells: [{ t: i, cls: 'hdr' }, ...r.map((v, j) => ({ t: fmt(v), cls: cls[`${i},${j}`] || '' }))] }))], cap, line);
  yield f('d[i][j] = shortest known distance from i to j. Start with direct edges only (∞ = no edge).', 0);
  for (let k = 0; k < n; k++) {
    for (let x = 0; x < n; x++) { cls[`${k},${x}`] = 'compare'; cls[`${x},${k}`] = 'compare'; }
    yield f(`Allow node ${k} as an intermediate stop. Highlighted row and column ${k} are the two halves of every detour i → ${k} → j.`, 1);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (d[i][k] + d[k][j] < d[i][j]) {
        const old = d[i][j];
        d[i][j] = d[i][k] + d[k][j]; cls[`${i},${j}`] = 'swap';
        yield f(`d[${i}][${j}]: via ${k} costs ${fmt(d[i][k])} + ${fmt(d[k][j])} = ${d[i][j]}, better than ${fmt(old)}. Update.`, 5);
      }
    }
    Object.keys(cls).forEach((x) => delete cls[x]);
  }
  yield f('All nodes tried as intermediates. Every cell is now the shortest path between that pair.', 6);
}

// =====================================================================
// STRINGS
// =====================================================================
function* kmp({ text, pat }) {
  const m = pat.length, fail = new Array(m).fill(null);
  const idx = (len) => ({ label: 'index', cells: Array.from({ length: len }, (_, i) => ({ t: i, cls: 'hdr' })) });
  const buildF = (i, k, state, cap, line) => grid([
    idx(m),
    { label: 'pattern', cells: pat.split('').map((c, x) => ({ t: c, cls: x === i ? state : x === k ? 'active' : x < k ? 'done' : '' })) },
    { label: 'fail[]', cells: fail.map((v) => ({ t: v === null ? '' : v, cls: '' })) },
  ], cap, line);
  yield buildF(-1, -1, '', `Step 1: build fail[]. fail[i] = length of the longest proper prefix of the pattern that is also a suffix of pat[0..i]. It tells us how far we can safely fall back after a mismatch.`, 0);
  fail[0] = 0;
  yield buildF(0, 0, 'done', 'fail[0] is always 0.', 1);
  for (let i = 1, k = 0; i < m; i++) {
    for (;;) {
      yield buildF(i, k, 'compare', `Compare pat[${i}]='${pat[i]}' with pat[${k}]='${pat[k]}' (k = length of the prefix matched so far).`, 3);
      if (pat[i] === pat[k]) { k++; fail[i] = k; yield buildF(i, k, 'done', `Match: the prefix grows to ${k}. fail[${i}] = ${k}.`, 5); break; }
      if (k > 0) { const nk = fail[k - 1]; yield buildF(i, k, 'swap', `Mismatch: fall back k from ${k} to fail[${k - 1}] = ${nk} instead of starting over.`, 4); k = nk; continue; }
      fail[i] = 0; yield buildF(i, 0, 'swap', `Mismatch with k = 0: fail[${i}] = 0.`, 5); break;
    }
  }
  const matchF = (i, k, state, cap, line, hit) => {
    const start = i - k;
    const textCells = text.split('').map((c, x) => ({ t: c, cls: hit !== undefined && x >= hit && x < hit + m ? 'done' : x === i ? state : x >= start && x < i ? 'active' : '' }));
    const patCells = [...Array(Math.max(0, start)).fill(0).map(() => ({ t: '', cls: 'blank' })), ...pat.split('').map((c, x) => ({ t: c, cls: hit !== undefined ? 'done' : x === k ? state : x < k ? 'active' : '' }))];
    return grid([idx(text.length), { label: 'text', cells: textCells }, { label: 'pattern', cells: patCells },
      { label: 'fail[]', cells: fail.map((v) => ({ t: v, cls: '' })) }], cap, line);
  };
  yield matchF(0, 0, '', `Step 2: scan the text once. The text pointer i never moves backwards; only the pattern pointer k does, using fail[].`, 8);
  for (let i = 0, k = 0; i < text.length; i++) {
    for (;;) {
      yield matchF(i, k, 'compare', `Compare text[${i}]='${text[i]}' with pat[${k}]='${pat[k]}'.`, 9);
      if (text[i] === pat[k]) { k++; yield matchF(i + 1, k, 'done', `Match. ${k} of ${m} pattern letters matched.`, 11); break; }
      if (k > 0) { const nk = fail[k - 1]; yield matchF(i, k, 'swap', `Mismatch: slide the pattern so k falls back from ${k} to fail[${k - 1}] = ${nk}. The text letters already matched are not rechecked.`, 10); k = nk; continue; }
      yield matchF(i + 1, 0, 'swap', `Mismatch with k = 0: just move on in the text.`, 10); break;
    }
    if (k === m) { yield matchF(i + 1, k, 'done', `Full match! The pattern starts at index ${i - m + 1}.`, 12, i - m + 1); return; }
  }
  yield matchF(text.length, 0, 'dim', 'End of text: the pattern does not occur.', 13);
}

// =====================================================================
// CATALOGUE
// =====================================================================
const rnd = (n, max = 30) => Array.from({ length: n }, () => 3 + Math.floor(Math.random() * max));
const ALGOS = [
  { id: 'bubble-sort', group: 'Sorting', title: 'Bubble Sort', gen: bubble, guide: 'GUIDE-6.md#sorting-algorithms-compared', time: 'O(n²), O(n) if already sorted', space: 'O(1)',
    about: 'Neighbouring values are compared and swapped until the largest one "bubbles" to the end. Simple, but slow: every pass fixes just one element.',
    code: ['for i in 0 .. n-2:', '  swapped = false', '  for j in 0 .. n-2-i:', '    if a[j] > a[j+1]:', '      swap(a[j], a[j+1]); swapped = true', '  a[n-1-i] is now final', '  if not swapped: stop'],
    examples: () => [{ arr: [7, 3, 9, 4, 1, 8, 2] }, { arr: rnd(8) }], random: true },
  { id: 'merge-sort', group: 'Sorting', title: 'Merge Sort', gen: mergeSort, guide: 'GUIDE-6.md#sorting-algorithms-compared', time: 'O(n log n) always', space: 'O(n)',
    about: 'Split the array in half, sort each half recursively, then merge two sorted halves by repeatedly taking the smaller front value. Stable, with guaranteed O(n log n).',
    code: ['mergeSort(lo, hi):', '  if lo >= hi: return', '  mergeSort(lo, mid)', '  mergeSort(mid+1, hi)', '  merge the two sorted halves:', '    write the smaller front value, advance that side', 'done'],
    examples: () => [{ arr: [6, 2, 8, 4, 5, 1, 7, 3] }, { arr: rnd(8) }], random: true },
  { id: 'quick-sort', group: 'Sorting', title: 'Quick Sort', gen: quickSort, guide: 'GUIDE-6.md#sorting-algorithms-compared', time: 'O(n log n) average, O(n²) worst', space: 'O(log n) stack',
    about: 'Pick a pivot, move smaller values to its left and larger to its right (partition), then repeat on both sides. Fast in practice and sorts in place.',
    code: ['quickSort(lo, hi):', '  if lo >= hi: return', '  pivot = a[hi]; i = lo', '  for j in lo .. hi-1:', '    if a[j] < pivot:', '      swap(a[i], a[j]); i++', '  swap(a[i], a[hi])   // pivot final', '  quickSort(lo, i-1); quickSort(i+1, hi)'],
    examples: () => [{ arr: [5, 2, 9, 1, 7, 3, 8, 4] }, { arr: rnd(8) }], random: true },
  { id: 'heap-sort', group: 'Sorting', legend: [['active', 'node being sifted down'], ['compare', 'its children'], ['swap', 'swapped'], ['done', 'in final place / heap settled']], title: 'Heap Sort', gen: heapSort, guide: 'GUIDE-6.md#sorting-algorithms-compared', time: 'O(n log n) always', space: 'O(1)',
    about: 'The array is viewed as a binary tree. Build a max-heap, then repeatedly swap the maximum (the root) to the end and restore the heap. Also the engine behind priority queues.',
    code: ['// build max-heap', 'for i from n/2-1 down to 0: siftDown(i)', '// extract', 'swap(a[0], a[end])  // max goes to its final slot', 'end = end - 1', 'siftDown(i): compare with both children', '  swap with the larger child if it is bigger'],
    examples: () => [{ arr: [4, 10, 3, 5, 1, 8, 7] }, { arr: rnd(7) }], random: true },
  { id: 'binary-search', group: 'Searching', legend: [['compare', 'middle value checked'], ['done', 'found'], ['dim', 'discarded half']], title: 'Binary Search', gen: binarySearch, guide: 'GUIDE.md', time: 'O(log n)', space: 'O(1)',
    about: 'On a sorted array, look at the middle. If it is too small, the target must be to the right; if too big, to the left. Each step discards half of the remaining range.',
    code: ['lo = 0; hi = n-1', 'while lo <= hi:', '  mid = (lo+hi)/2', '  if a[mid] == target: return mid', '  if a[mid] < target: lo = mid+1', '  else: hi = mid-1', 'return -1'],
    examples: () => [{ arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 }, { arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 7 }, { arr: [1, 3, 5, 7, 9, 11, 13], target: 13 }] },
  { id: 'bfs', group: 'Graphs', title: 'Breadth-First Search', gen: bfs, guide: 'GUIDE-3.md', time: 'O(V + E)', space: 'O(V)',
    about: 'Explore the graph level by level using a queue. Because it finishes all nodes at distance d before any at d+1, it finds shortest paths in unweighted graphs.',
    code: ['queue = [src]; dist[src] = 0', 'while queue is not empty:', '  u = queue.popFront()', '  for each neighbour v of u:', '    if v already seen: skip', '    dist[v] = dist[u] + 1', '    queue.pushBack(v)', '  u is finished', 'done'],
    examples: () => [{ G: U, src: 'A' }, { G: U, src: 'H' }] },
  { id: 'dfs', group: 'Graphs', title: 'Depth-First Search', gen: dfs, guide: 'GUIDE-3.md', time: 'O(V + E)', space: 'O(V)',
    about: 'Go as deep as possible along one path, then backtrack. The call stack remembers where to return to. Used for cycle detection, components, topological sort and backtracking.',
    code: ['visit(u):', '  mark u visited', '  for each neighbour v of u:', '    if v already visited: skip', '    visit(v)         // go deeper', '    (back in u)', '  u is finished: backtrack', 'done'],
    examples: () => [{ G: U, src: 'A' }, { G: U, src: 'F' }] },
  { id: 'dijkstra', group: 'Graphs', title: "Dijkstra's Shortest Path", gen: dijkstra, guide: 'GUIDE-4.md#31-network-delay-time-medium-pattern-dijkstras-shortest-path', time: 'O((V + E) log V)', space: 'O(V + E)',
    about: 'For non-negative weights: repeatedly finalise the closest unfinished node, then see whether going through it shortens the route to its neighbours. A priority queue always hands back the closest node.',
    code: ['dist[*] = ∞; dist[src] = 0; pq = [(0, src)]', 'while pq is not empty:', '  (d, u) = pq.popMin()', '  if d > dist[u]: continue   // stale', '  u is final', '  for each edge u → v with weight w:', '    if d + w < dist[v]:', '      dist[v] = d + w; pq.push(dist[v], v)', '  (u finished)', 'done'],
    examples: () => [{ G: W, src: 'A' }, { G: W, src: 'H' }] },
  { id: 'bellman-ford', group: 'Graphs', title: 'Bellman-Ford (negative edges)', gen: bellmanFord, guide: 'GUIDE-6.md#45-cheapest-flights-within-k-stops-medium-pattern-bellman-ford', time: 'O(V · E)', space: 'O(V)',
    about: 'Relax every edge, over and over. After round r, every shortest path that uses at most r edges is correct. A shortest path has at most V−1 edges, so V−1 rounds suffice, and negative weights are fine.',
    code: ['dist[*] = ∞; dist[src] = 0', 'repeat V-1 times:', '  for each edge (u → v, w):', '    if dist[u] + w < dist[v]:', '      dist[v] = dist[u] + w', '  if nothing changed: stop early', 'one more pass: any improvement means a negative cycle'],
    examples: () => [{ G: BF, src: 'S' }] },
  { id: 'kruskal', group: 'Graphs', title: "Kruskal's Minimum Spanning Tree", gen: kruskal, guide: 'GUIDE-6.md#44-min-cost-to-connect-all-points-medium-pattern-kruskals-mst--union-find', time: 'O(E log E)', space: 'O(V)',
    about: 'Connect all nodes as cheaply as possible. Sort edges by weight; take each edge only if it links two groups that are not yet connected. Union-find answers "same group?" quickly.',
    code: ['sort edges by weight', 'make each node its own set', 'for edge (a, b, w) in order:', '  if find(a) != find(b):', '    union(a, b); add edge to tree', '  else: skip (would form a cycle)', '  stop when the tree has V-1 edges', 'done'],
    examples: () => [{ G: W }] },
  { id: 'topo-sort', group: 'Graphs', title: 'Topological Sort (Kahn)', gen: topoSort, guide: 'GUIDE-4.md#29-course-schedule-medium-pattern-topological-sort-cycle-detection', time: 'O(V + E)', space: 'O(V + E)',
    about: 'Order tasks so every prerequisite comes first. Repeatedly take a task with no unfinished prerequisites. If some tasks never become ready, there is a cycle.',
    code: ['indegree[v] = number of prerequisites', 'queue = all nodes with indegree 0', 'while queue is not empty:', '  u = queue.popFront(); output u', '  for each edge u → v:', '    indegree[v]--', '    if indegree[v] == 0: queue.push(v)', 'if output has V nodes: valid order'],
    examples: () => [{ G: DAG }] },
  { id: 'floyd-warshall', group: 'Graphs', title: 'Floyd-Warshall (all pairs)', gen: floyd, guide: 'GUIDE-6.md#46-find-the-city-with-the-smallest-number-of-neighbors-medium-pattern-floyd-warshall', time: 'O(V³)', space: 'O(V²)',
    about: 'Shortest paths between every pair of nodes. For each node k in turn, ask: is going through k shorter than the best route known so far?',
    code: ['d = matrix of direct edge weights', 'for k in 0 .. n-1:       // intermediate', '  for i in 0 .. n-1:', '    for j in 0 .. n-1:', '      if d[i][k] + d[k][j] < d[i][j]:', '        d[i][j] = d[i][k] + d[k][j]', 'every d[i][j] is now the shortest distance'],
    examples: () => [{ D: [[0, 3, INF, 7], [8, 0, 2, INF], [5, INF, 0, 1], [2, INF, INF, 0]] }] },
  { id: 'edit-distance', group: 'Dynamic programming', title: 'Edit Distance', gen: editDistance, guide: 'GUIDE-5.md#40-edit-distance-hard-pattern-two-string-dp-with-three-operations', time: 'O(m · n)', space: 'O(m · n) shown, O(n) possible',
    about: 'Minimum inserts, deletes and replaces to turn one word into another. Each cell depends on three neighbours, one per operation, so the table fills from the top-left.',
    code: ['dp[i][j] = edits for a[0..i) → b[0..j)', 'dp[0][j] = j        // insert j letters', 'dp[i][0] = i        // delete i letters', 'for i in 1..m, j in 1..n:', '  if a[i-1] == b[j-1]:', '    dp[i][j] = dp[i-1][j-1]', '  else: dp[i][j] = 1 + min(dp[i-1][j-1] replace,', '                           dp[i-1][j] delete,', '                           dp[i][j-1] insert)', 'answer = dp[m][n]'],
    examples: () => [{ a: 'horse', b: 'ros' }, { a: 'kitten', b: 'sitting' }, { a: 'sunday', b: 'saturday' }] },
  { id: 'lcs', group: 'Dynamic programming', title: 'Longest Common Subsequence', gen: lcs, guide: 'GUIDE-5.md#39-longest-common-subsequence-medium-pattern-two-string-dp', time: 'O(m · n)', space: 'O(m · n) shown, O(min(m,n)) possible',
    about: 'The longest sequence of letters that appears in both strings in the same order (not necessarily adjacent). A match extends the diagonal; a mismatch takes the better of up or left.',
    code: ['dp[i][j] = LCS of a[0..i) and b[0..j)', 'dp[0][*] = dp[*][0] = 0', 'for i in 1..m, j in 1..n:', '  if a[i-1] == b[j-1]:', '    dp[i][j] = dp[i-1][j-1] + 1', '  else:', '    dp[i][j] = max(dp[i-1][j], dp[i][j-1])', 'answer = dp[m][n]'],
    examples: () => [{ a: 'ABCBDAB', b: 'BDCABA' }, { a: 'abcde', b: 'ace' }] },
  { id: 'knapsack', group: 'Dynamic programming', title: '0/1 Knapsack', gen: knapsack, guide: 'GUIDE-5.md#38-partition-equal-subset-sum-medium-pattern-01-knapsack', time: 'O(n · W)', space: 'O(n · W) shown, O(W) possible',
    about: 'Each item can be taken once. For every item and capacity, choose the better of skipping the item or taking it (and using the best value at the reduced capacity).',
    code: ['dp[i][c] = best value, first i items, capacity c', 'dp[0][*] = 0', 'for item i (weight w, value v), capacity c:', '  if w > c: dp[i][c] = dp[i-1][c]', '  else: dp[i][c] = max(dp[i-1][c],', '                       dp[i-1][c-w] + v)', 'answer = dp[n][W]; walk back to find items'],
    examples: () => [{ items: [[1, 1], [3, 4], [4, 5], [5, 7]], cap: 7 }, { items: [[2, 3], [3, 4], [4, 5]], cap: 5 }] },
  { id: 'kmp', group: 'Strings', legend: [['compare', 'letters being compared'], ['active', 'matched so far'], ['swap', 'mismatch: fall back using fail[]'], ['done', 'match confirmed']], title: 'KMP String Search', gen: kmp, guide: 'GUIDE-6.md#49-find-the-index-of-the-first-occurrence-easy-pattern-knuth-morris-pratt', time: 'O(n + m)', space: 'O(m)',
    about: 'Naive search restarts from scratch after every mismatch. KMP precomputes, for each pattern prefix, the longest border that is also a suffix, so after a mismatch it slides the pattern without ever moving backwards in the text.',
    code: ['// build fail[] for the pattern', 'fail[0] = 0', 'for i in 1..m-1:', '  while k > 0 and pat[i] != pat[k]:', '    k = fail[k-1]', '  if pat[i] == pat[k]: k++', '  fail[i] = k', '// search', 'for i in 0..n-1:', '  while k > 0 and text[i] != pat[k]:', '    k = fail[k-1]', '  if text[i] == pat[k]: k++', '  if k == m: return i-m+1', 'return -1'],
    examples: () => [{ text: 'ABABDABACDABABCABAB', pat: 'ABABCABAB' }, { text: 'AAAAB', pat: 'AAB' }] },
];

if (typeof module !== 'undefined') module.exports = { ALGOS, INF };
else window.ALGOS = ALGOS;
