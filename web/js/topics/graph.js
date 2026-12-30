import { sc, fr, need } from '../kit.js';
const P = { A: [90, 150], B: [250, 70], C: [250, 235], D: [430, 70], E: [430, 235], F: [610, 70], G: [610, 235], H: [770, 150] };
const E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['D', 'F'], ['E', 'G'], ['E', 'F'], ['F', 'H'], ['G', 'H']];
const adj = {}; Object.keys(P).forEach((k) => (adj[k] = []));
E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); Object.values(adj).forEach((l) => l.sort());
const ek = (a, b) => [a, b].sort().join('');

function view({ cls = {}, ecls = {}, frontier = [], fTitle = '', order = [] } = {}) {
  const nodes = [], edges = [];
  for (const k in P) nodes.push({ id: 'g' + k, shape: 'circle', x: P[k][0], y: P[k][1], w: 46, h: 46, text: k, cls: cls[k] || '' });
  E.forEach(([a, b]) => edges.push({ id: 'e' + ek(a, b), a: 'g' + a, b: 'g' + b, arrow: false, cls: ecls[ek(a, b)] || '' }));
  nodes.push({ id: 'ft', shape: 'text', x: 24, y: 318, text: fTitle, cls: 'idx', anchor: 'start' });
  frontier.forEach((k, i) => nodes.push({ id: 'f' + k + '_' + i, shape: 'rect', x: 190 + i * 46, y: 314, w: 40, h: 34, text: k, cls: 'compare', fs: 15, fx: 190 + i * 46 + 30, fy: 314 }));
  nodes.push({ id: 'ot', shape: 'text', x: 24, y: 366, text: 'visit order:', cls: 'idx', anchor: 'start' });
  order.forEach((k, i) => nodes.push({ id: 'o' + k, shape: 'rect', x: 190 + i * 46, y: 362, w: 40, h: 34, text: k, cls: 'found', fs: 15, fx: 190 + i * 46, fy: 362 }));
  return sc(nodes, edges, 860, 400);
}

export default {
  id: 'graph', group: 'Data Structures', title: 'Graph: BFS & DFS', icon: '◎', color: '#818cf8',
  tagline: 'Nodes and connections — explore wide with a queue, deep with a stack.',
  ops: [
    { id: 'bfs', label: 'BFS (queue)', args: [{ n: 'start', t: 'str', d: 'A' }] },
    { id: 'dfs', label: 'DFS (stack)', args: [{ n: 'start', t: 'str', d: 'A' }] },
  ],
  snippets: {
    bfs: { js: `
function bfs(graph, start) {
  const seen = new Set([start]);           //@start
  const queue = [start];
  const order = [];
  while (queue.length) {                   //@loop
    const node = queue.shift();            //@dequeue
    order.push(node);                      //@visit
    for (const next of graph[node]) {      //@neighbors
      if (!seen.has(next)) {               //@check
        seen.add(next);
        queue.push(next);                  //@enqueue
      }
    }
  }
  return order;
}`, py: `
from collections import deque

def bfs(graph, start):
    seen = {start}                         #@start
    queue = deque([start])
    order = []
    while queue:                           #@loop
        node = queue.popleft()             #@dequeue
        order.append(node)                 #@visit
        for nxt in graph[node]:            #@neighbors
            if nxt not in seen:            #@check
                seen.add(nxt)
                queue.append(nxt)          #@enqueue
    return order` },
    dfs: { js: `
function dfs(graph, node, seen = new Set(), order = []) {
  seen.add(node);                          //@enter
  order.push(node);                        //@visit
  for (const next of graph[node]) {        //@neighbors
    if (!seen.has(next)) {                 //@check
      dfs(graph, next, seen, order);       //@recurse
    }
  }
  return order;                            //@leave
}`, py: `
def dfs(graph, node, seen=None, order=None):
    seen = seen if seen is not None else set()
    order = order if order is not None else []
    seen.add(node)                         #@enter
    order.append(node)                     #@visit
    for nxt in graph[node]:                #@neighbors
        if nxt not in seen:                #@check
            dfs(graph, nxt, seen, order)   #@recurse
    return order                           #@leave` },
  },
  full: {
    js: `const graph = {
  A: ['B', 'C'], B: ['A', 'D', 'E'], C: ['A', 'E'], D: ['B', 'F'],
  E: ['B', 'C', 'F', 'G'], F: ['D', 'E', 'H'], G: ['E', 'H'], H: ['F', 'G'],
};

function bfs(start) {
  const seen = new Set([start]), queue = [start], order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const next of graph[node]) if (!seen.has(next)) { seen.add(next); queue.push(next); }
  }
  return order;
}
function dfs(node, seen = new Set(), order = []) {
  seen.add(node); order.push(node);
  for (const next of graph[node]) if (!seen.has(next)) dfs(next, seen, order);
  return order;
}
console.log('BFS', bfs('A').join(' '));
console.log('DFS', dfs('A').join(' '));

// Shortest path (fewest edges) with BFS: remember who discovered each node.
function shortestPath(from, to) {
  const prev = { [from]: null }, queue = [from];
  while (queue.length) {
    const n = queue.shift();
    if (n === to) break;
    for (const m of graph[n]) if (!(m in prev)) { prev[m] = n; queue.push(m); }
  }
  const path = [];
  for (let n = to; n; n = prev[n]) path.unshift(n);
  return path;
}
console.log('A -> H:', shortestPath('A', 'H').join(' -> '));`,
    py: `from collections import deque

graph = {
    "A": ["B", "C"], "B": ["A", "D", "E"], "C": ["A", "E"], "D": ["B", "F"],
    "E": ["B", "C", "F", "G"], "F": ["D", "E", "H"], "G": ["E", "H"], "H": ["F", "G"],
}

def bfs(start):
    seen, queue, order = {start}, deque([start]), []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return order

def dfs(node, seen=None, order=None):
    seen = set() if seen is None else seen
    order = [] if order is None else order
    seen.add(node); order.append(node)
    for nxt in graph[node]:
        if nxt not in seen:
            dfs(nxt, seen, order)
    return order

print("BFS", " ".join(bfs("A")))
print("DFS", " ".join(dfs("A")))

# Shortest path (fewest edges) with BFS: remember who discovered each node.
def shortest_path(src, dst):
    prev, queue = {src: None}, deque([src])
    while queue:
        n = queue.popleft()
        if n == dst: break
        for m in graph[n]:
            if m not in prev:
                prev[m] = n
                queue.append(m)
    path, n = [], dst
    while n: path.append(n); n = prev[n]
    return path[::-1]

print("A -> H:", " -> ".join(shortest_path("A", "H")))`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A graph is just <b>things (nodes) and the connections between them (edges)</b>: cities and roads, people and friendships, web pages and links. Unlike a tree, a graph can have cycles — so we must remember which nodes we've already <b>seen</b>, or we'd loop forever.</p>` },
    { h: 'BFS vs DFS', html: `<ul><li><b>BFS</b> uses a <b>queue</b>. It explores all neighbours first, then their neighbours — ring by ring. It finds the <b>shortest path</b> (fewest edges).</li><li><b>DFS</b> uses a <b>stack</b> (often the call stack via recursion). It dives as deep as possible, then backtracks. Great for mazes, cycle detection, and exploring everything.</li></ul><p>Run both from <code>A</code> and compare the visit orders — same graph, same code shape, different data structure.</p>` },
  ],
  lang: [
    ['JavaScript', `Represent a graph as an object of arrays (adjacency list) or a <code>Map</code>. <code>Set</code> gives O(1) "have I seen this?" checks.`],
    ['Python', `Use a <code>dict</code> of lists and a <code>set</code> for seen nodes. <code>deque</code> for BFS queues. Mind the recursion limit for DFS on huge graphs — use an explicit stack.`],
  ],
  complexity: [['BFS / DFS time', 'O(V + E)'], ['Space', 'O(V)'], ['Adjacency list memory', 'O(V + E)']],
  note: 'V = nodes (vertices), E = edges.',
  quiz: [
    { q: 'Which gives the shortest path in an unweighted graph?', o: ['DFS', 'BFS', 'Both always', 'Neither'], a: 1, why: 'BFS reaches nodes in order of distance from the start.' },
    { q: 'Why keep a "seen" set?', o: ['To sort nodes', 'To avoid revisiting nodes and looping on cycles', 'To count edges', 'It is optional'], a: 1, why: 'Graphs can contain cycles; without seen you could go around forever.' },
  ],
  create() {
    return {
      scene: () => view(),
      reset() {},
      run(op, a) {
        const s = String(a.start || '').toUpperCase().trim();
        need(P[s], 'Pick a start node from A to H.');
        const V = {};
        const F = [], cls = {}, ecls = {}, snap = (msg, tag, o = {}) => F.push(fr(view({ cls: { ...cls }, ecls: { ...ecls }, ...o }), msg, tag, V));
        const order = [];
        if (op === 'bfs') {
          const q = [s], seen = new Set([s]); cls[s] = 'compare';
          Object.assign(V, { queue: q, seen, order });
          snap(`Start at <b>${s}</b>: mark it seen and put it in the queue.`, 'start', { frontier: q.slice(), fTitle: 'queue →', order });
          while (q.length) {
            const n = q.shift(); cls[n] = 'active';
            V.node = n; delete V.next;
            snap(`Dequeue <b>${n}</b> — it's next in line.`, 'dequeue', { frontier: q.slice(), fTitle: 'queue →', order });
            order.push(n);
            snap(`Visit <b>${n}</b>. Now look at its neighbours: ${adj[n].join(', ')}.`, 'visit', { frontier: q.slice(), fTitle: 'queue →', order: order.slice() });
            for (const m of adj[n]) {
              V.next = m;
              if (!seen.has(m)) { seen.add(m); q.push(m); cls[m] = 'compare'; ecls[ek(n, m)] = 'active'; snap(`<b>${m}</b> is new → mark seen and <b>enqueue</b>.`, 'enqueue', { frontier: q.slice(), fTitle: 'queue →', order: order.slice() }); }
              else snap(`<b>${m}</b> was already seen — skip.`, 'check', { frontier: q.slice(), fTitle: 'queue →', order: order.slice() });
            }
            cls[n] = 'found';
          }
          snap(`Queue empty. BFS order: <b>${order.join(' ')}</b>. Notice it fans out in rings from ${s}.`, 'loop', { fTitle: 'queue →', order });
        } else {
          const seen = new Set(), stack = [];
          Object.assign(V, { 'call stack': stack, seen, order });
          const rec = (n, from) => {
            seen.add(n); stack.push(n); cls[n] = 'active'; if (from) ecls[ek(from, n)] = 'active'; order.push(n);
            V.node = n; delete V.next;
            snap(`Enter <b>${n}</b> — visit it and push onto the call stack.`, 'enter', { frontier: stack.slice(), fTitle: 'call stack ↑', order: order.slice() });
            for (const m of adj[n]) {
              Object.assign(V, { node: n, next: m });
              if (!seen.has(m)) { snap(`<b>${m}</b> is unvisited → <b>go deeper</b>.`, 'recurse', { frontier: stack.slice(), fTitle: 'call stack ↑', order: order.slice() }); rec(m, n); cls[n] = 'active'; Object.assign(V, { node: n, next: m }); snap(`Back at <b>${n}</b>; try the next neighbour.`, 'neighbors', { frontier: stack.slice(), fTitle: 'call stack ↑', order: order.slice() }); }
              else snap(`<b>${m}</b> already visited — skip.`, 'check', { frontier: stack.slice(), fTitle: 'call stack ↑', order: order.slice() });
            }
            stack.pop(); cls[n] = 'found';
            V.node = n; delete V.next;
            snap(`No more neighbours: <b>backtrack</b> from ${n}.`, 'leave', { frontier: stack.slice(), fTitle: 'call stack ↑', order: order.slice() });
          };
          rec(s, null);
          snap(`DFS order: <b>${order.join(' ')}</b>. It dove deep before exploring siblings.`, 'leave', { fTitle: 'call stack ↑', order });
        }
        return F;
      },
    };
  },
};
