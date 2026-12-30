import { fr } from '../kit.js';
import { sc } from '../kit.js';

const POS = { 5: [110, 60], 4: [110, 200], 2: [320, 60], 0: [320, 200], 3: [530, 60], 1: [740, 130] };
const EDGES = [[5, 2], [5, 0], [4, 0], [2, 3], [0, 1], [3, 1]];

export default {
  id: 'toposort', group: 'Patterns', title: 'Topological Sort', icon: '📚', color: '#34d399',
  tagline: 'Do things in dependency order: peel off whatever has nothing left to wait for.',
  ops: [{ id: 'kahn', label: "Kahn's algorithm (BFS)", args: [{ n: 'addCycle', d: 0 }] }, { id: 'dfs', label: 'DFS post-order', args: [{ n: 'addCycle', d: 0 }] }],
  intro: `Arrows mean "must come before": 5 → 2 says 5 is a prerequisite of 2. Run <b>Kahn's algorithm</b> and <b>DFS post-order</b>: two ways to order the tasks. Set <code>addCycle = 1</code> to add the edge 1 → 5 and watch both detect the cycle.`,
  actions: [],
  snippets: {
    kahn: { js: `
function topoSort(n, edges) {            // edge [a, b]: a before b
  const adj = Array.from({ length: n }, () => []);
  const indeg = Array(n).fill(0);
  for (const [a, b] of edges) { adj[a].push(b); indeg[b]++; }  //@init
  const q = [];
  for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);        //@seed
  const order = [];
  while (q.length) {                      //@loop
    const u = q.shift();                  //@pop
    order.push(u);                        //@emit
    for (const v of adj[u])               //@edges
      if (--indeg[v] === 0) q.push(v);    //@free
  }
  return order.length === n ? order : []; //@done
}`, py: `
from collections import deque
def topo_sort(n, edges):                  # edge (a, b): a before b
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in edges:                    #@init
        adj[a].append(b); indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)  #@seed
    order = []
    while q:                              #@loop
        u = q.popleft()                   #@pop
        order.append(u)                   #@emit
        for v in adj[u]:                  #@edges
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v) #@free
    return order if len(order) == n else []  #@done` },
    dfs: { js: `
// 0 = unvisited, 1 = on the current path, 2 = finished
function topoDFS(n, adj) {
  const state = Array(n).fill(0), post = [];
  function dfs(u) {
    state[u] = 1;                            //@visit
    for (const v of adj[u]) {                //@explore
      if (state[v] === 1) throw 'cycle';     //@cycle
      if (state[v] === 0) dfs(v);
    }
    state[u] = 2;
    post.push(u);                            //@finish
  }
  for (let u = 0; u < n; u++)
    if (state[u] === 0) dfs(u);              //@init
  return post.reverse();                     //@done
}`, py: `
# 0 = unvisited, 1 = on the current path, 2 = finished
def topo_dfs(n, adj):
    state, post = [0] * n, []
    def dfs(u):
        state[u] = 1                         #@visit
        for v in adj[u]:                     #@explore
            if state[v] == 1:                #@cycle
                raise ValueError("cycle")
            if state[v] == 0:
                dfs(v)
        state[u] = 2
        post.append(u)                       #@finish
    for u in range(n):
        if state[u] == 0:
            dfs(u)                           #@init
    return post[::-1]                        #@done` },
  },
  full: {
    js: `function topoSort(n, edges) {
  const adj = Array.from({ length: n }, () => []), indeg = Array(n).fill(0);
  for (const [a, b] of edges) { adj[a].push(b); indeg[b]++; }
  const q = [], order = [];
  for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  while (q.length) {
    const u = q.shift(); order.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return order.length === n ? order : [];          // [] means a cycle
}
const E = [[5, 2], [5, 0], [4, 0], [2, 3], [0, 1], [3, 1]];
console.log(topoSort(6, E));                       // [4,5,2,0,3,1]
console.log(topoSort(6, [...E, [1, 5]]));          // [] — cycle!

// Course Schedule: can you finish all courses? (prerequisite [course, pre])
const canFinish = (n, pre) => topoSort(n, pre.map(([c, p]) => [p, c])).length === n;
console.log(canFinish(2, [[1, 0]]), canFinish(2, [[1, 0], [0, 1]])); // true false`,
    py: `from collections import deque
def topo_sort(n, edges):
    adj = [[] for _ in range(n)]; indeg = [0] * n
    for a, b in edges: adj[a].append(b); indeg[b] += 1
    q = deque(i for i in range(n) if indeg[i] == 0); order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return order if len(order) == n else []        # [] means a cycle

E = [(5, 2), (5, 0), (4, 0), (2, 3), (0, 1), (3, 1)]
print(topo_sort(6, E))                             # [4, 5, 2, 0, 3, 1]
print(topo_sort(6, E + [(1, 5)]))                  # [] — cycle!

# Course Schedule: can you finish all courses? (prerequisite [course, pre])
can_finish = lambda n, pre: len(topo_sort(n, [(p, c) for c, p in pre])) == n
print(can_finish(2, [(1, 0)]), can_finish(2, [(1, 0), (0, 1)]))  # True False`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A task with <b>no unmet prerequisites</b> can safely go first. Count each node's <b>in-degree</b> (how many things it still waits for). Put every in-degree-0 node in a queue; pop one, output it, and <i>cross it off</i> — each neighbour's in-degree drops by 1, and any that reach 0 join the queue. This is <b>Kahn's algorithm</b>.</p>` },
    { h: 'Free cycle detector', html: `<p>If a cycle exists, its nodes keep waiting on each other and never reach in-degree 0 — so the output is shorter than n. Run it with <code>addCycle = 1</code> to watch it get stuck. Guide: <a href="/patterns/topological-sort">Topological Sort pattern page</a>.</p>` },
    { h: 'What to learn here', html: `<ul><li>Topological order only exists for a <b>DAG</b> (directed graph with no cycles).</li><li><b>Kahn's algorithm</b> (BFS): repeatedly take a node with in-degree 0. If some nodes never reach 0, there is a cycle.</li><li><b>DFS</b>: record nodes when they finish, then reverse. A node seen again while it is still "on path" means a cycle.</li><li>Both run in <b>O(V + E)</b> time and O(V) space.</li><li>Interview signals: "prerequisites", "course schedule", "build order", "task dependencies", "alien dictionary", "can all tasks be finished?".</li></ul>` },
  ],
  lang: [['JavaScript', `<code>q.shift()</code> is O(n) on big arrays — use an index pointer for huge inputs.`], ['Python', `<code>collections.deque</code> gives O(1) <code>popleft()</code>.`]],
  complexity: [['Time', 'O(V + E)'], ['Space', 'O(V + E)']],
  note: 'Many valid orders can exist; any one with all edges pointing forward is correct.',
  quiz: [
    { q: 'Which nodes start in the queue?', o: ['Highest degree', 'In-degree 0', 'Out-degree 0', 'Random'], a: 1, why: 'They have no prerequisites waiting.' },
    { q: 'Output has fewer than n nodes. What does that mean?', o: ['Bug', 'The graph has a cycle', 'Graph is empty', 'Too many edges'], a: 1, why: 'Nodes in a cycle never reach in-degree 0.' },
  ],
  create() {
    const draw = (edges, indeg, q, order, o = {}) => {
      const nodes = Object.keys(POS).map((k) => ({ id: 'n' + k, shape: 'circle', x: POS[k][0], y: POS[k][1], w: 46, h: 46, text: k, cls: (o.cls || {})[k] || '' }));
      const deg = Object.keys(POS).map((k) => ({ id: 'd' + k, shape: 'text', x: POS[k][0], y: POS[k][1] + 38, text: o.lbl ? o.lbl[k] : `in-degree ${indeg[k] ?? 0}`, cls: 'idx', fs: 12 }));
      const row = (arr, y, title, cls) => [{ id: 't' + title, shape: 'text', x: 30, y, text: title, cls: 'idx', anchor: 'start' }, ...arr.map((v, i) => ({ id: title + v, shape: 'rect', x: 150 + i * 50, y, w: 40, h: 34, text: v, cls, fx: 150 + i * 50, fy: y - 20 }))];
      return sc([...nodes, ...deg, ...row(q, 296, o.qTitle || 'queue', 'c1'), ...row(order, 350, o.oTitle || 'order', 'found')], edges.map(([a, b], i) => ({ id: `e${a}${b}`, a: 'n' + a, b: 'n' + b, ...(a === 1 && b === 5 ? { bend: 70 } : {}), cls: (o.ecls || {})[`${a}${b}`] || '' })), 860, 380);
    };
    // DFS: finish order (post-order) reversed is a topological order. A gray node seen again means a cycle.
    const dfsRun = (x) => {
      const F = [], E = x.addCycle >= 1 ? [...EDGES, [1, 5]] : EDGES;
      const st = {}, post = [], path = [];
      Object.keys(POS).forEach((k) => (st[k] = 0));
      const NAMES = ['unvisited', 'on path', 'done'];
      const V = {};
      const snap = (m, t, o = {}) => F.push(fr(draw(E, {}, path.slice(), post.slice(), { qTitle: 'path', oTitle: 'finished', lbl: Object.fromEntries(Object.keys(POS).map((k) => [k, NAMES[st[k]]])), cls: Object.fromEntries(Object.keys(POS).map((k) => [k, st[k] === 1 ? 'active' : st[k] === 2 ? 'sorted' : ''])), ...o }), m, t, { ...V, path, post }));
      snap(`DFS approach: a task can only be <b>finished</b> after everything that depends on it is finished. Record nodes in the order they finish, then reverse.${x.addCycle >= 1 ? ' (We added 1 → 5, a cycle.)' : ''}`, 'init');
      let cycle = null;
      const dfs = (u) => {
        st[u] = 1; path.push(u);
        V.u = u; delete V.v;
        snap(`Visit <b>${u}</b>. Mark it "on path" (it is on the current DFS chain).`, 'visit');
        for (const [a, b] of E) if (a === u && !cycle) {
          Object.assign(V, { u, v: b });
          if (st[b] === 1) { cycle = [u, b]; snap(`Edge ${u} → ${b}, but <b>${b}</b> is already on the current path. We walked in a circle: <b>cycle</b>, no valid order.`, 'cycle', { ecls: { [`${u}${b}`]: 'swap' }, cls: { [b]: 'swap', [u]: 'swap' } }); return; }
          if (st[b] === 2) { snap(`Edge ${u} → ${b}: ${b} is already done. Skip it.`, 'explore', { ecls: { [`${u}${b}`]: 'found' } }); continue; }
          snap(`Edge ${u} → ${b}: ${b} is unvisited. Go deeper.`, 'explore', { ecls: { [`${u}${b}`]: 'active' } });
          dfs(b); if (cycle) return;
        }
        st[u] = 2; path.pop(); post.push(u);
        V.u = u; delete V.v;
        snap(`Everything after <b>${u}</b> is done, so ${u} is <b>finished</b>. Append it to the finish list.`, 'finish');
      };
      for (const k of Object.keys(POS).map(Number).sort((p, q) => p - q)) {
        if (cycle) break;
        if (st[k] === 0) { snap(`Start a new DFS from <b>${k}</b>, the smallest unvisited node.`, 'init'); dfs(k); }
      }
      if (!cycle) snap(`Finish order: ${post.join(', ')}. Reverse it: <b>${post.slice().reverse().join(' → ')}</b>. Every arrow points forward. Time O(V + E), space O(V).`, 'done', { cls: Object.fromEntries(post.map((k) => [k, 'found'])) });
      return F;
    };
    return {
      scene: () => draw(EDGES, { 5: 0, 4: 0, 2: 1, 0: 2, 3: 1, 1: 2 }, [], []),
      reset() {},
      run(op, x) {
        if (op === 'dfs') return dfsRun(x);
        const F = [], E = x.addCycle >= 1 ? [...EDGES, [1, 5]] : EDGES;
        const indeg = {}; Object.keys(POS).forEach((k) => (indeg[k] = 0)); E.forEach(([, b]) => indeg[b]++);
        const V = {};
        const sn = (m, t, q, ord, o) => F.push(fr(draw(E, { ...indeg }, q.slice(), ord.slice(), o), m, t, { ...V, queue: q, order: ord, indeg: Object.keys(POS).map((k) => indeg[k]) }));
        const q = [], ord = [];
        sn(`Each node shows its <b>in-degree</b> — how many prerequisites are still unmet.${x.addCycle >= 1 ? ' We added the edge 1 → 5, creating a cycle!' : ''}`, 'init', q, ord);
        Object.keys(POS).sort().forEach((k) => { if (indeg[k] === 0) q.push(+k); });
        sn(`Nodes with in-degree 0 can go first: <b>${q.join(', ') || 'none!'}</b>. Put them in the queue.`, 'seed', q, ord, { cls: Object.fromEntries(q.map((k) => [k, 'new'])) });
        while (q.length) {
          const u = q.shift();
          V.u = u; delete V.v;
          sn(`Pop <b>${u}</b> from the queue.`, 'pop', q, ord, { cls: { [u]: 'compare' } });
          ord.push(u);
          sn(`Output <b>${u}</b>. Now cross it off: lower the in-degree of everything it points to.`, 'emit', q, ord, { cls: { [u]: 'found' } });
          for (const [a, b] of E) if (a === u) {
            V.v = b;
            indeg[b]--;
            if (indeg[b] === 0) { q.push(b); sn(`${b}'s in-degree drops to 0 → it joins the queue.`, 'free', q, ord, { cls: { [u]: 'found', [b]: 'new' }, ecls: { [`${a}${b}`]: 'found' } }); }
            else sn(`${b}'s in-degree drops to ${indeg[b]} — still waiting on something else.`, 'edges', q, ord, { cls: { [u]: 'found', [b]: 'compare' }, ecls: { [`${a}${b}`]: 'found' } });
          }
        }
        if (ord.length === 6) sn(`Done: <b>${ord.join(' → ')}</b>. Every arrow points forward in this order.`, 'done', q, ord, { cls: Object.fromEntries(ord.map((k) => [k, 'found'])) });
        else sn(`Queue is empty but only ${ord.length} of 6 nodes were output. The rest wait on each other forever → <b>cycle detected</b>, no valid order.`, 'done', q, ord, { cls: Object.fromEntries(Object.keys(POS).filter((k) => !ord.includes(+k)).map((k) => [k, 'swap'])) });
        return F;
      },
    };
  },
};
