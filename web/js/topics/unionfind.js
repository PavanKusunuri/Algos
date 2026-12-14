import { fr, need } from '../kit.js';
import { sc } from '../kit.js';

const N = 8;
export default {
  id: 'unionfind', group: 'Patterns', title: 'Union-Find', icon: '🔗', color: '#60a5fa',
  tagline: 'Track which items are connected — merging groups and asking “same group?” in near O(1).',
  ops: [{ id: 'union', label: 'union(a, b)', args: [{ n: 'a', d: 0 }, { n: 'b', d: 1 }] }, { id: 'find', label: 'find(x)', args: [{ n: 'x', d: 3 }] }, { id: 'connected', label: 'connected(a, b)', args: [{ n: 'a', d: 0 }, { n: 'b', d: 3 }] }],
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
    { h: 'Two tricks that make it fast', html: `<ul><li><b>Union by size</b> — hang the smaller tree under the bigger one so trees stay shallow.</li><li><b>Path compression</b> — after a find, point every node on the path straight at the root.</li></ul><p>Together: almost O(1) per operation. Try <b>union(1,3)</b> then <b>find(0)</b> and watch the tree flatten. Guide: <a href="#/pattern/union-find">Union-Find pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `A plain array is the whole data structure — <code>p[i]</code> is i's parent.`], ['Python', `Same: a list. Avoid recursive <code>find</code> on huge inputs (recursion limit) — use the loop.`]],
  complexity: [['find / union', '≈ O(1)'], ['Build n sets', 'O(n)'], ['Space', 'O(n)']],
  note: 'Union-Find only merges — it cannot split a group again.',
  quiz: [
    { q: 'How do you test if a and b are connected?', o: ['Compare a == b', 'find(a) == find(b)', 'Loop through all items', 'p[a] == p[b]'], a: 1, why: 'Same root ⇒ same group (p[a] may just be a different parent in the same tree).' },
    { q: 'union(a, b) when find(a) == find(b) means…', o: ['They merge again', 'The edge would form a cycle — nothing changes', 'Error', 'Sizes double'], a: 1, why: 'Already connected; useful for detecting redundant edges.' },
  ],
  create() {
    let p, size;
    const init = () => { p = Array.from({ length: N }, (_, i) => i); size = Array(N).fill(1); };
    init();
    const layout = () => {
      const ch = {}; p.forEach((v, i) => { if (v !== i) (ch[v] ||= []).push(i); });
      let leaf = 0; const pos = {}, dep = {}; let maxD = 0;
      const rec = (u, d) => { maxD = Math.max(maxD, d); dep[u] = d; const c = ch[u] || []; if (!c.length) { pos[u] = leaf++; return; } c.forEach((k) => rec(k, d + 1)); pos[u] = (pos[c[0]] + pos[c[c.length - 1]]) / 2; };
      p.forEach((v, i) => { if (v === i) rec(i, 0); });
      const cw = Math.min(90, 780 / Math.max(leaf, 1)), x0 = 430 - ((leaf - 1) * cw) / 2;
      return { X: (u) => x0 + pos[u] * cw, Y: (u) => 60 + dep[u] * 75, h: 60 + maxD * 75 + 70 };
    };
    const draw = (o = {}) => {
      const L = layout(), nodes = [], edges = [];
      p.forEach((v, i) => {
        nodes.push({ id: 'u' + i, shape: 'circle', x: L.X(i), y: L.Y(i), w: 44, h: 44, text: i, cls: (o.cls || {})[i] || (v === i ? 'c1' : '') });
        if (v !== i) edges.push({ id: 'e' + i, a: 'u' + i, b: 'u' + v, cls: (o.ecls || {})[i] || '' });
      });
      const roots = p.filter((v, i) => v === i).length;
      nodes.push({ id: 'info', shape: 'text', x: 430, y: Math.max(L.h, 200) + 10, text: `${roots} group${roots === 1 ? '' : 's'}  ·  p = [${p.join(', ')}]`, cls: 'idx', fs: 13 });
      return sc(nodes, edges, 860, Math.max(L.h, 200) + 40);
    };
    // find with frames; compresses path
    const doFind = (x, F, tags, label = '') => {
      const path = [x]; let r = x;
      F.push(fr(draw({ cls: { [x]: 'compare' } }), `${label}find(${x}): start at ${x}.`, tags.init));
      while (p[r] !== r) { r = p[r]; path.push(r); F.push(fr(draw({ cls: Object.fromEntries(path.map((k) => [k, 'compare'])) }), `${label}Follow the parent up → ${r}.`, tags.walk)); }
      F.push(fr(draw({ cls: { [r]: 'found' } }), `${label}${r} is its own parent → it's the <b>root</b> (the group's name).`, tags.walk));
      const fix = path.slice(0, -1).filter((k) => p[k] !== r);
      for (const k of fix) { p[k] = r; F.push(fr(draw({ cls: { [k]: 'swap', [r]: 'found' } }), `<b>Path compression</b>: point ${k} straight at the root ${r}.`, tags.compress)); }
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
        if (op === 'find') { const v = Math.round(x.x); need(v >= 0 && v < N, `Pick 0–${N - 1}.`); const r = doFind(v, F, FT); F.push(fr(draw({ cls: { [r]: 'found', [v]: 'compare' } }), `find(${v}) = <b>${r}</b>.`, 'done')); return F; }
        const a = Math.round(x.a), b = Math.round(x.b); need([a, b].every((v) => v >= 0 && v < N), `Pick values 0–${N - 1}.`);
        if (op === 'connected') {
          const ra = doFind(a, F, UT, ''), rb = doFind(b, F, UT, '');
          F.push(fr(draw({ cls: { [ra]: ra === rb ? 'found' : 'swap', [rb]: ra === rb ? 'found' : 'swap' } }), ra === rb ? `Both roots are <b>${ra}</b> → connected ✓` : `Roots ${ra} and ${rb} differ → <b>not connected</b>.`, 'done'));
          return F;
        }
        const ra = doFind(a, F, UT, `[${a}] `), rb = doFind(b, F, UT, `[${b}] `);
        if (ra === rb) { F.push(fr(draw({ cls: { [ra]: 'found' } }), `Same root (${ra}) — already in the same group. Nothing to do (an edge here would form a cycle).`, 'same')); return F; }
        F.push(fr(draw({ cls: { [ra]: 'compare', [rb]: 'compare' } }), `Roots differ: ${ra} (size ${size[ra]}) and ${rb} (size ${size[rb]}).`, 'find'));
        let big = ra, small = rb; if (size[ra] < size[rb]) { big = rb; small = ra; F.push(fr(draw({ cls: { [big]: 'found', [small]: 'swap' } }), `Union by size: ${big} is bigger, so it stays the root.`, 'swap')); }
        p[small] = big;
        F.push(fr(draw({ cls: { [small]: 'new', [big]: 'found' }, ecls: { [small]: 'found' } }), `Link: root ${small} now hangs under ${big}.`, 'link'));
        size[big] += size[small];
        F.push(fr(draw({ cls: { [big]: 'found' } }), `Size of ${big}'s group = ${size[big]}. Merged!`, 'size'));
        return F;
      },
    };
  },
};
