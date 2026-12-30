import { sc, fr, need } from '../kit.js';
const P = { A: [90, 150], B: [250, 62], C: [250, 238], D: [430, 62], E: [430, 238], F: [610, 62], G: [610, 238], H: [770, 150] };
const E = [['A', 'B', 9], ['A', 'C', 2], ['B', 'D', 3], ['B', 'E', 1], ['C', 'E', 5], ['D', 'F', 4], ['E', 'F', 2], ['E', 'G', 6], ['F', 'H', 3], ['G', 'H', 1]];
const adj = {}; Object.keys(P).forEach((k) => (adj[k] = []));
E.forEach(([a, b, w]) => { adj[a].push([b, w]); adj[b].push([a, w]); });
const ek = (a, b) => [a, b].sort().join('');
const INF = '∞';

function view({ cls = {}, ecls = {}, dist = {}, pq = [], note = '' } = {}) {
  const nodes = [], edges = [];
  for (const k in P) {
    nodes.push({ id: 'g' + k, shape: 'circle', x: P[k][0], y: P[k][1], w: 46, h: 46, text: k, cls: cls[k] || '' });
    nodes.push({ id: 'd' + k, shape: 'text', x: P[k][0], y: P[k][1] + 40, text: dist[k] ?? INF, cls: 'big ' + (dist[k] != null ? 'found' : 'idx'), fs: 15 });
  }
  E.forEach(([a, b, w]) => edges.push({ id: 'e' + ek(a, b), a: 'g' + a, b: 'g' + b, arrow: false, label: w, cls: ecls[ek(a, b)] || '' }));
  nodes.push({ id: 'pqt', shape: 'text', x: 24, y: 338, text: 'priority queue (smallest first):', cls: 'idx', anchor: 'start' });
  pq.forEach(([d, k], i) => nodes.push({ id: 'q' + k + '_' + d, shape: 'rect', x: 290 + i * 64, y: 334, w: 58, h: 34, text: `${k}:${d}`, cls: i === 0 ? 'compare' : '', fs: 14, fx: 290 + i * 64 + 30, fy: 334 }));
  if (!pq.length) nodes.push({ id: 'pqe', shape: 'text', x: 290, y: 334, text: '(empty)', cls: 'idx', anchor: 'start' });
  if (note) nodes.push({ id: 'note', shape: 'text', x: 430, y: 18, text: note, cls: 'big found', fs: 16 });
  return sc(nodes, edges, 860, 372);
}

export default {
  id: 'dijkstra', group: 'Algorithms', title: "Dijkstra's Shortest Path", icon: '⇢', color: '#f43f5e',
  tagline: 'Always settle the closest unsettled node — shortest routes in a weighted graph.',
  ops: [{ id: 'run', label: 'find shortest paths', args: [{ n: 'start', t: 'str', d: 'A' }, { n: 'target', t: 'str', d: 'H' }] }],
  snippets: {
    run: { js: `
function dijkstra(graph, start) {
  const dist = {}, prev = {}, done = new Set();
  for (const n in graph) dist[n] = Infinity;   //@init
  dist[start] = 0;
  const pq = [[0, start]];                     //@init
  while (pq.length) {                          //@loop
    pq.sort((a, b) => a[0] - b[0]);
    const [d, node] = pq.shift();              //@pop
    if (done.has(node)) continue;              //@skip
    done.add(node);                            //@settle
    for (const [next, w] of graph[node]) {     //@neighbors
      const nd = d + w;                        //@relax
      if (nd < dist[next]) {                   //@better
        dist[next] = nd;                       //@update
        prev[next] = node;
        pq.push([nd, next]);                   //@update
      }
    }
  }
  return { dist, prev };                       //@path
}`, py: `
import heapq

def dijkstra(graph, start):
    dist = {n: float("inf") for n in graph}    #@init
    dist[start] = 0
    prev, done = {}, set()
    pq = [(0, start)]                          #@init
    while pq:                                  #@loop
        d, node = heapq.heappop(pq)            #@pop
        if node in done:                       #@skip
            continue
        done.add(node)                         #@settle
        for nxt, w in graph[node]:             #@neighbors
            nd = d + w                         #@relax
            if nd < dist[nxt]:                 #@better
                dist[nxt] = nd                 #@update
                prev[nxt] = node
                heapq.heappush(pq, (nd, nxt))  #@update
    return dist, prev                          #@path` },
  },
  full: {
    js: `const graph = {
  A: [['B', 9], ['C', 2]], B: [['A', 9], ['D', 3], ['E', 1]], C: [['A', 2], ['E', 5]],
  D: [['B', 3], ['F', 4]], E: [['B', 1], ['C', 5], ['F', 2], ['G', 6]],
  F: [['D', 4], ['E', 2], ['H', 3]], G: [['E', 6], ['H', 1]], H: [['F', 3], ['G', 1]],
};

function dijkstra(start) {
  const dist = Object.fromEntries(Object.keys(graph).map((n) => [n, Infinity]));
  const prev = {}, done = new Set();
  dist[start] = 0;
  const pq = [[0, start]];
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);          // a real heap would be O(log n) here
    const [d, node] = pq.shift();
    if (done.has(node)) continue;
    done.add(node);
    for (const [next, w] of graph[node]) {
      if (d + w < dist[next]) { dist[next] = d + w; prev[next] = node; pq.push([dist[next], next]); }
    }
  }
  return { dist, prev };
}

const { dist, prev } = dijkstra('A');
console.log(dist);
const path = [];
for (let n = 'H'; n; n = prev[n]) path.unshift(n);
console.log('A -> H:', path.join(' -> '), 'cost', dist.H);

// Warning: Dijkstra needs NON-NEGATIVE weights. With a negative edge a settled node
// could still be improved, so the greedy "settle the closest" step is no longer safe.`,
    py: `import heapq

graph = {
    "A": [("B", 9), ("C", 2)], "B": [("A", 9), ("D", 3), ("E", 1)], "C": [("A", 2), ("E", 5)],
    "D": [("B", 3), ("F", 4)], "E": [("B", 1), ("C", 5), ("F", 2), ("G", 6)],
    "F": [("D", 4), ("E", 2), ("H", 3)], "G": [("E", 6), ("H", 1)], "H": [("F", 3), ("G", 1)],
}

def dijkstra(start):
    dist = {n: float("inf") for n in graph}
    dist[start] = 0
    prev, done = {}, set()
    pq = [(0, start)]
    while pq:
        d, node = heapq.heappop(pq)          # smallest distance first, O(log n)
        if node in done:
            continue
        done.add(node)
        for nxt, w in graph[node]:
            if d + w < dist[nxt]:
                dist[nxt] = d + w
                prev[nxt] = node
                heapq.heappush(pq, (dist[nxt], nxt))
    return dist, prev

dist, prev = dijkstra("A")
print(dist)
path, n = [], "H"
while n:
    path.append(n)
    n = prev.get(n)
print("A -> H:", " -> ".join(reversed(path)), "cost", dist["H"])`,
  },
  learn: [
    { h: 'The big idea', html: `<p>BFS finds the path with the fewest <i>edges</i>. But real roads, flights and network links have different <b>costs</b>. Dijkstra finds the path with the smallest <b>total weight</b>.</p><p>It keeps a <b>best-known distance</b> for every node (starting at ∞, and 0 for the start), and repeatedly <b>settles the unsettled node with the smallest distance</b>. Why is that safe? Every other route to it would have to go through a node that is <i>at least as far away</i>, and weights are never negative, so it can't get shorter.</p>` },
    { h: 'Relaxation', html: `<p>When a node is settled, we look at each neighbour: is <code>dist[node] + weight</code> smaller than what we knew? If so we <b>relax</b> the edge — update the distance and remember who we came from. Watch node <b>B</b> in the demo: it first gets distance 9 straight from A, then is improved to 8 when a cheaper route via C and E is found.</p><p>The <b>priority queue</b> (a heap!) hands us the next closest node quickly. Stale entries (older, larger distances) are simply skipped.</p>` },
  ],
  lang: [
    ['JavaScript', `No built-in heap, so the demo re-sorts an array (fine for small graphs). For big graphs write a binary heap (see the Min-Heap lesson) to get O((V+E) log V).`],
    ['Python', `<code>heapq</code> stores <code>(distance, node)</code> tuples and compares them in order — exactly what Dijkstra needs. This is the standard idiom.`],
  ],
  complexity: [['With a binary heap', 'O((V+E) log V)'], ['With a plain array scan', 'O(V²)'], ['Negative edge weights', 'not allowed']],
  note: 'Need negative weights? Use Bellman–Ford instead.',
  quiz: [
    { q: 'Why does Dijkstra fail with negative edge weights?', o: ['The heap overflows', 'A settled node might later get a shorter path', 'It loops forever on every graph', 'It only works on trees'], a: 1, why: 'The “closest node is final” guarantee relies on paths never getting shorter as they grow.' },
    { q: 'What does the priority queue give us?', o: ['The next unsettled node with the smallest distance', 'The path with fewest edges', 'A sorted list of edges', 'Cycle detection'], a: 0, why: 'Popping the minimum is exactly “settle the closest node”.' },
  ],
  create() {
    return {
      scene: () => view(),
      reset() {},
      run(op, a) {
        const s = String(a.start || '').toUpperCase().trim(), t = String(a.target || '').toUpperCase().trim();
        need(P[s], 'Start must be a node from A to H.'); need(!t || P[t], 'Target must be a node from A to H (or empty).');
        const F = [], cls = {}, ecls = {}, dist = {}, prev = {}, done = new Set();
        let pq = [];
        const V = {};
        const snap = (msg, tag, o = {}) => F.push(fr(view({ cls: { ...cls }, ecls: { ...ecls }, dist: { ...dist }, pq: pq.map((x) => x.slice()), ...o }), msg, tag, { ...V, dist: { ...dist }, queue: pq.map(([d, n]) => `${n}:${d}`) }));
        dist[s] = 0; pq.push([0, s]); cls[s] = 'compare';
        snap(`All distances start at <b>∞</b>, except the start node <b>${s}</b> = 0. Put (0, ${s}) in the priority queue.`, 'init');
        while (pq.length) {
          pq.sort((x, y) => x[0] - y[0] || x[1].localeCompare(y[1]));
          const [d, n] = pq.shift();
          Object.assign(V, { node: n, d, neighbour: undefined, weight: undefined });
          if (done.has(n)) { snap(`Pop <b>${n}</b> (distance ${d}) — but ${n} is already settled with a better distance. <b>Skip</b> the stale entry.`, 'skip'); continue; }
          cls[n] = 'active';
          snap(`Pop the closest unsettled node: <b>${n}</b> at distance <b>${d}</b>.`, 'pop');
          done.add(n); cls[n] = 'found';
          snap(`<b>${n}</b> is <b>settled</b>: ${d} is the shortest possible distance to it.`, 'settle');
          for (const [m, w] of adj[n]) {
            if (done.has(m)) continue;
            const nd = d + w; const k = ek(n, m); ecls[k] = 'active';
            Object.assign(V, { neighbour: m, weight: w });
            const better = dist[m] === undefined || nd < dist[m];
            snap(`Via ${n}: <code>${d} + ${w} = ${nd}</code> to reach <b>${m}</b> (currently ${dist[m] ?? '∞'}).`, 'relax', { dist: { ...dist, [m]: dist[m] } });
            if (better) {
              const was = dist[m]; dist[m] = nd; prev[m] = n; pq.push([nd, m]); if (!done.has(m)) cls[m] = 'compare';
              snap(`${nd} < ${was ?? '∞'} → <b>update</b> dist[${m}] = ${nd} and push to the queue${was !== undefined ? ' <b>(a better route!)</b>' : ''}.`, 'update');
            } else snap(`${nd} is not better than ${dist[m]} — keep the old distance.`, 'better');
            ecls[k] = '';
          }
        }
        const target = t || null;
        if (target && dist[target] !== undefined) {
          const path = []; for (let n = target; n; n = prev[n]) path.unshift(n);
          path.forEach((n, i) => { cls[n] = 'pivot'; if (i) ecls[ek(path[i - 1], n)] = 'active'; });
          snap(`Shortest path ${s} → ${target}: <b>${path.join(' → ')}</b> with total cost <b>${dist[target]}</b> (follow the “came from” links backwards).`, 'path', { note: `${path.join(' → ')}  ·  cost ${dist[target]}` });
        } else snap(`Queue empty — every reachable node now has its shortest distance.`, 'path');
        return F;
      },
    };
  },
};
