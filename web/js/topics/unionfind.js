import { fr, need } from '../kit.js';
import { sc } from '../kit.js';

const N = 8;
export default {
  id: 'unionfind', group: 'Patterns', title: 'Union-Find', icon: '🔗', color: '#60a5fa',
  tagline: 'Track which items are connected — merging groups and asking “same group?” in near O(1).',
  ops: [{ id: 'union', label: 'union(a, b)', args: [{ n: 'a', d: 0 }, { n: 'b', d: 1 }] }, { id: 'find', label: 'find(x)', args: [{ n: 'x', d: 3 }] }, { id: 'connected', label: 'connected(a, b)', args: [{ n: 'a', d: 0 }, { n: 'b', d: 3 }] }, { id: 'edges', label: 'find a cycle in edges', args: [] }],
  intro: `The starting forest has three groups. The chain 3 → 2 → 1 → 0 is deliberately tall: run <b>find(3)</b> to watch <b>path compression</b> flatten it, then <b>union</b> two groups, and <b>find a cycle in edges</b> for the classic interview use.`,
  actions: [{ id: 'demo', label: '⚡ Auto-demo' }],
  snippets: {
    union: { js: `
const p = Array.from({ length: n }, (_, i) => i);   // parent
const size = Array(n).fill(1);
function union(a, b) {
  let ra = find(a), rb = find(b);        //@find
  if (ra === rb) return false;           //@same
  if (size[ra] < size[rb]) [ra, rb] = [rb, ra]; //@swap
  p[rb] = ra;                            //@link
  size[ra] += size[rb];                  //@size
  return true;
}`, py: `
p = list(range(n))                       # parent
size = [1] * n
def union(a, b):
    ra, rb = find(a), find(b)            #@find
    if ra == rb: return False            #@same
    if size[ra] < size[rb]: ra, rb = rb, ra   #@swap
    p[rb] = ra                           #@link
    size[ra] += size[rb]                 #@size
    return True` },
    find: { js: `
function find(x) {
  let root = x;                          //@init
  while (p[root] !== root) root = p[root]; //@walk
  while (p[x] !== root) {                //@compress
    const next = p[x]; p[x] = root; x = next;
  }
  return root;                           //@done
}`, py: `
def find(x):
    root = x                             #@init
    while p[root] != root: root = p[root] #@walk
    while p[x] != root:                  #@compress
        p[x], x = root, p[x]
    return root                          #@done` },
    edges: { js: `
// Which edge closes a cycle? (Redundant Connection)
function firstCycleEdge(n, edges) {
  const p = Array.from({ length: n }, (_, i) => i);
  for (const [a, b] of edges) {               //@loop
    const ra = find(a), rb = find(b);         //@find
    if (ra === rb) return [a, b];             //@same
    p[rb] = ra;                               //@link
  }
  return null;                                //@done
}`, py: `
# Which edge closes a cycle? (Redundant Connection)
def first_cycle_edge(n, edges):
    p = list(range(n))
    for a, b in edges:                        #@loop
        ra, rb = find(a), find(b)             #@find
        if ra == rb:                          #@same
            return [a, b]
        p[rb] = ra                            #@link
    return None                               #@done` },
    connected: { js: `
function connected(a, b) {
  return find(a) === find(b);            //@find,done
}`, py: `
def connected(a, b):
    return find(a) == find(b)            #@find,done` },
  },
  full: {
    js: `class DSU {
  constructor(n) { this.p = Array.from({ length: n }, (_, i) => i); this.size = Array(n).fill(1); this.count = n; }
  find(x) { while (this.p[x] !== x) { this.p[x] = this.p[this.p[x]]; x = this.p[x]; } return x; }  // path halving
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.p[rb] = ra; this.size[ra] += this.size[rb]; this.count--;
    return true;
  }
}
const d = new DSU(8);
d.union(0, 1); d.union(2, 3); d.union(1, 3); d.union(4, 5);
console.log(d.find(0) === d.find(2), d.find(0) === d.find(4)); // true false
console.log('groups:', d.count);                               // 4

// Number of connected components
function countComponents(n, edges) { const u = new DSU(n); edges.forEach(([a, b]) => u.union(a, b)); return u.count; }
console.log(countComponents(5, [[0, 1], [1, 2], [3, 4]]));     // 2

// Redundant connection: the edge that closes a cycle
function redundant(edges) { const u = new DSU(edges.length + 1); for (const [a, b] of edges) if (!u.union(a, b)) return [a, b]; }
console.log(redundant([[1, 2], [1, 3], [2, 3]]));              // [2,3]`,
    py: `class DSU:
    def __init__(self, n): self.p = list(range(n)); self.size = [1] * n; self.count = n
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]      # path halving
            x = self.p[x]
        return x
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.size[ra] < self.size[rb]: ra, rb = rb, ra
        self.p[rb] = ra; self.size[ra] += self.size[rb]; self.count -= 1
        return True

d = DSU(8)
d.union(0, 1); d.union(2, 3); d.union(1, 3); d.union(4, 5)
print(d.find(0) == d.find(2), d.find(0) == d.find(4))   # True False
print('groups:', d.count)                               # 4

# Number of connected components
def count_components(n, edges):
    u = DSU(n)
    for a, b in edges: u.union(a, b)
    return u.count
print(count_components(5, [(0, 1), (1, 2), (3, 4)]))    # 2

# Redundant connection: the edge that closes a cycle
def redundant(edges):
    u = DSU(len(edges) + 1)
    for a, b in edges:
        if not u.union(a, b): return [a, b]
print(redundant([(1, 2), (1, 3), (2, 3)]))              # [2, 3]`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Every group is a little tree; the <b>root</b> is the group's name. <code>find(x)</code> walks up parent links to the root. <code>union(a, b)</code> hooks one root under the other. “Are a and b connected?” = “do they have the same root?”.</p>` },
    { h: 'Two tricks that make it fast', html: `<ul><li><b>Union by size</b> — hang the smaller tree under the bigger one so trees stay shallow.</li><li><b>Path compression</b> — after a find, point every node on the path straight at the root.</li></ul><p>Together: almost O(1) per operation. Try <b>union(1,3)</b> then <b>find(0)</b> and watch the tree flatten. Guide: <a href="/patterns/union-find">Union-Find pattern page</a>.</p>` },
    { h: 'What to learn here', html: `<ul><li>The whole structure is one array: <code>p[i]</code> is i's parent, and a root is its own parent.</li><li><code>find</code> walks to the root; <code>union</code> links two roots; <code>connected</code> compares roots.</li><li>Why both tricks matter: without them a chain can grow to length n and <code>find</code> becomes O(n). With them, each operation is O(α(n)), where α grows so slowly it is under 5 for any real input.</li><li>Interview signals: "are these connected?", "number of connected components / provinces", "redundant connection", "graph valid tree", "accounts merge", and Kruskal's minimum spanning tree.</li><li>Limitation: it can merge groups but never split them.</li></ul>` },
  ],
  lang: [['JavaScript', `A plain array is the whole data structure — <code>p[i]</code> is i's parent.`], ['Python', `Same: a list. Avoid recursive <code>find</code> on huge inputs (recursion limit) — use the loop.`]],
  complexity: [['find / union', '≈ O(1)'], ['Build n sets', 'O(n)'], ['Space', 'O(n)']],
  note: 'Union-Find only merges — it cannot split a group again.',
  quiz: [
    { q: 'How do you test if a and b are connected?', o: ['Compare a == b', 'find(a) == find(b)', 'Loop through all items', 'p[a] == p[b]'], a: 1, why: 'Same root ⇒ same group (p[a] may just be a different parent in the same tree).' },
    { q: 'union(a, b) when find(a) == find(b) means…', o: ['They merge again', 'The edge would form a cycle — nothing changes', 'Error', 'Sizes double'], a: 1, why: 'Already connected; useful for detecting redundant edges.' },
    { q: 'What does path compression do?', o: ['Deletes nodes', 'Points every node on a find path straight at the root', 'Merges two groups', 'Sorts the parent array'], a: 1, why: 'After it, those nodes are one hop from the root, so later finds are almost instant.' },
  ],
  create() {
    let p, size;
    // A starting forest with a tall chain (3 → 2 → 1 → 0), so find() has a path to compress.
    const init = () => { p = [0, 0, 1, 2, 4, 4, 6, 6]; size = [4, 1, 1, 1, 2, 1, 2, 1]; };
    init();
    const layout = () => {
      const ch = {}; p.forEach((v, i) => { if (v !== i) (ch[v] ||= []).push(i); });
      let leaf = 0; const pos = {}, dep = {}; let maxD = 0;
      const rec = (u, d) => { maxD = Math.max(maxD, d); dep[u] = d; const c = ch[u] || []; if (!c.length) { pos[u] = leaf++; return; } c.forEach((k) => rec(k, d + 1)); pos[u] = (pos[c[0]] + pos[c[c.length - 1]]) / 2; };
      p.forEach((v, i) => { if (v === i) rec(i, 0); });
      const cw = Math.min(90, 780 / Math.max(leaf, 1)), x0 = 430 - ((leaf - 1) * cw) / 2;
      return { X: (u) => x0 + pos[u] * cw, Y: (u) => 88 + dep[u] * 70, h: 88 + maxD * 70 + 70 };
    };
    const draw = (o = {}) => {
      const L = layout(), nodes = [], edges = [];
      p.forEach((v, i) => {
        nodes.push({ id: 'u' + i, shape: 'circle', x: L.X(i), y: L.Y(i), w: 44, h: 44, text: i, cls: (o.cls || {})[i] || (v === i ? 'c1' : '') });
        if (v !== i) edges.push({ id: 'e' + i, a: 'u' + i, b: 'u' + v, cls: (o.ecls || {})[i] || '' });
        else nodes.push({ id: 'sz' + i, shape: 'text', x: L.X(i), y: L.Y(i) - 32, text: 'size ' + size[i], cls: 'idx', fs: 11 });
      });
      if (o.out) nodes.push({ id: 'out', shape: 'text', x: 840, y: 24, text: o.out, cls: 'big found', anchor: 'end' });
      const roots = p.filter((v, i) => v === i).length;
      nodes.push({ id: 'info', shape: 'text', x: 430, y: Math.max(L.h, 200) + 10, text: `${roots} group${roots === 1 ? '' : 's'}  ·  p = [${p.join(', ')}]`, cls: 'idx', fs: 13 });
      return sc(nodes, edges, 860, Math.max(L.h, 200) + 40);
    };
    // find with frames; compresses path
    const doFind = (x, F, tags, label = '') => {
      const path = [x]; let r = x;
      const push = (scene, msg, tag, at = x) => F.push(fr(scene, msg, tag, { x: at, root: r, p, size }));
      push(draw({ cls: { [x]: 'compare' } }), `${label}find(${x}): start at ${x}.`, tags.init);
      while (p[r] !== r) { r = p[r]; path.push(r); push(draw({ cls: Object.fromEntries(path.map((k) => [k, 'compare'])) }), `${label}Follow the parent up → ${r}.`, tags.walk); }
      push(draw({ cls: { [r]: 'found' } }), `${label}${r} is its own parent → it's the <b>root</b> (the group's name). That took ${path.length - 1} hop${path.length === 2 ? '' : 's'}.`, tags.walk);
      const fix = path.slice(0, -1).filter((k) => p[k] !== r);
      if (fix.length) push(draw({ cls: Object.fromEntries([...fix.map((k) => [k, 'compare']), [r, 'found']]) }), `${label}${fix.join(', ')} ${fix.length === 1 ? 'is' : 'are'} not pointing straight at the root. Fix that now so the next find is one hop.`, tags.compress);
      for (const k of fix) { p[k] = r; push(draw({ cls: { [k]: 'swap', [r]: 'found' } }), `${label}<b>Path compression</b>: point ${k} straight at the root ${r}.`, tags.compress, k); }
      if (fix.length) push(draw({ cls: { [r]: 'found' } }), `${label}The tree is flatter now: every node on that path is one hop from ${r}.`, tags.compress);
      return r;
    };
    const FT = { init: 'init', walk: 'walk', compress: 'compress' }, UT = { init: 'find', walk: 'find', compress: 'find' };
    return {
      scene: () => draw(),
      reset() { init(); },
      action() {
        const F = [], pairs = [[0, 1], [2, 3], [1, 3], [4, 5], [6, 7], [5, 7], [3, 7]];
        for (const [a, b] of pairs) F.push(...this.run('union', { a, b }));
        return F;
      },
      run(op, x) {
        const F = [];
        if (op === 'find') { const v = Math.round(x.x); need(v >= 0 && v < N, `Pick 0–${N - 1}.`); const r = doFind(v, F, FT); F.push(fr(draw({ cls: { [r]: 'found', [v]: 'compare' } }), `find(${v}) = <b>${r}</b>.`, 'done', { x: v, root: r, p })); return F; }
        if (op === 'edges') {
          init(); p = Array.from({ length: N }, (_, i) => i); size = Array(N).fill(1);
          const E = [[0, 1], [1, 2], [3, 4], [5, 6], [4, 5], [2, 0], [6, 3]];
          const done = [];
          const V = {};
          const step = (scene, msg, tag) => F.push(fr(scene, msg, tag, { ...V, p, size }));
          const lst = () => 'edges: ' + E.map(([u, v], k) => (k < done.length ? (done[k] ? '✓' : '✗') : '') + `${u}-${v}`).join('  ');
          step(draw({ out: lst() }), `Start with ${N} separate nodes. Add the edges one by one; an edge whose ends are <i>already connected</i> closes a cycle.`, 'loop');
          let cyc = null;
          for (const [u, v] of E) {
            Object.assign(V, { a: u, b: v, ra: undefined, rb: undefined });
            step(draw({ cls: { [u]: 'active', [v]: 'active' }, out: lst() }), `Edge ${u}–${v}: find both roots.`, 'loop');
            let ru = u; while (p[ru] !== ru) ru = p[ru];
            let rv = v; while (p[rv] !== rv) rv = p[rv];
            Object.assign(V, { ra: ru, rb: rv });
            if (ru === rv) {
              done.push(false); cyc = [u, v];
              step(draw({ cls: { [u]: 'swap', [v]: 'swap', [ru]: 'found' }, out: lst() }), `find(${u}) = find(${v}) = <b>${ru}</b>: they are already connected, so edge ${u}–${v} closes a <b>cycle</b>. This is the redundant edge.`, 'same');
              break;
            }
            step(draw({ cls: { [ru]: 'compare', [rv]: 'compare' }, out: lst() }), `Roots ${ru} and ${rv} differ: no cycle yet.`, 'find');
            let big = ru, small = rv; if (size[ru] < size[rv]) { big = rv; small = ru; }
            p[small] = big; size[big] += size[small]; done.push(true);
            step(draw({ cls: { [small]: 'new', [big]: 'found' }, ecls: { [small]: 'found' }, out: lst() }), `Link root ${small} under ${big}. Group size is now ${size[big]}.`, 'link');
          }
          const groups = p.filter((v, i) => v === i).length;
          step(draw({ out: cyc ? `cycle at ${cyc[0]}-${cyc[1]}` : 'no cycle' }), cyc ? `Answer: <b>[${cyc[0]}, ${cyc[1]}]</b>. Each edge cost about O(1), so the whole check is O(E · α(N)). The same loop answers "is this graph a valid tree?" and "how many connected components?" (${groups} groups here).` : 'No edge closed a cycle.', 'done');
          return F;
        }
        const a = Math.round(x.a), b = Math.round(x.b); need([a, b].every((v) => v >= 0 && v < N), `Pick values 0–${N - 1}.`);
        if (op === 'connected') {
          const ra = doFind(a, F, UT, ''), rb = doFind(b, F, UT, '');
          F.push(fr(draw({ cls: { [ra]: ra === rb ? 'found' : 'swap', [rb]: ra === rb ? 'found' : 'swap' } }), ra === rb ? `Both roots are <b>${ra}</b> → connected ✓` : `Roots ${ra} and ${rb} differ → <b>not connected</b>.`, 'done', { a, b, ra, rb }));
          return F;
        }
        const ra = doFind(a, F, UT, `[${a}] `), rb = doFind(b, F, UT, `[${b}] `);
        const step = (scene, msg, tag) => F.push(fr(scene, msg, tag, { a, b, ra: big ?? ra, rb: small ?? rb, p, size }));
        let big, small;
        if (ra === rb) { step(draw({ cls: { [ra]: 'found' } }), `Same root (${ra}) — already in the same group. Nothing to do (an edge here would form a cycle).`, 'same'); return F; }
        step(draw({ cls: { [ra]: 'compare', [rb]: 'compare' } }), `Roots differ: ${ra} (size ${size[ra]}) and ${rb} (size ${size[rb]}).`, 'find');
        big = ra; small = rb; if (size[ra] < size[rb]) { big = rb; small = ra; step(draw({ cls: { [big]: 'found', [small]: 'swap' } }), `Union by size: ${big} is bigger, so it stays the root.`, 'swap'); }
        p[small] = big;
        step(draw({ cls: { [small]: 'new', [big]: 'found' }, ecls: { [small]: 'found' } }), `Link: root ${small} now hangs under ${big}.`, 'link');
        size[big] += size[small];
        step(draw({ cls: { [big]: 'found' } }), `Size of ${big}'s group = ${size[big]}. Merged!`, 'size');
        return F;
      },
    };
  },
};
