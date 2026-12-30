import { sc, fr, need } from '../kit.js';

// Build the full call tree by actually running fib (optionally memoized).
function trace(n, memo) {
  let uid = 0; const cache = new Map(); const events = [];
  function go(k, parent) {
    const node = { id: uid++, k, kids: [], parent };
    events.push({ t: 'call', node });
    if (k < 2) { node.val = k; events.push({ t: 'base', node }); events.push({ t: 'ret', node }); return node; }
    if (memo && cache.has(k)) { node.val = cache.get(k); node.hit = true; events.push({ t: 'hit', node }); events.push({ t: 'ret', node }); return node; }
    const a = go(k - 1, node), b = go(k - 2, node); node.kids.push(a, b);
    node.val = a.val + b.val; if (memo) cache.set(k, node.val);
    events.push({ t: 'sum', node }); events.push({ t: 'ret', node });
    return node;
  }
  const root = go(n, null);
  return { root, events, calls: uid };
}
function place(root) {
  let leaf = 0, maxD = 0;
  (function p(n, d) { n.d = d; maxD = Math.max(maxD, d); if (!n.kids.length) n.x = leaf++; else { n.kids.forEach((c) => p(c, d + 1)); n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2; } })(root, 0);
  const sp = Math.min(54, 780 / Math.max(1, leaf - 1)), x0 = 430 - (sp * (leaf - 1)) / 2;
  const all = []; (function c(n) { all.push(n); n.kids.forEach(c); })(root);
  all.forEach((n) => { n.px = x0 + n.x * sp; n.py = 70 + n.d * 56; });
  return { all, h: 70 + (maxD + 1) * 56 + 40 };
}

function scene(T, shown, st, calls, extra = '') {
  const nodes = [], edges = [];
  for (const n of T.all) {
    if (!shown.has(n.id)) continue;
    const s = st[n.id] || 'active';
    nodes.push({ id: 'f' + n.id, shape: 'circle', x: n.px, y: n.py, w: 40, h: 40, text: s === 'ret' || s === 'hit' ? n.val : `f(${n.k})`, cls: s === 'ret' ? 'found' : s === 'hit' ? 'pivot' : s === 'active' ? 'active' : s === 'wait' ? 'compare' : '', fs: s === 'ret' || s === 'hit' ? 14 : 11, fx: n.parent ? n.parent.px : undefined, fy: n.parent ? n.parent.py : undefined });
    if (n.parent) edges.push({ id: 'e' + n.id, a: 'f' + n.parent.id, b: 'f' + n.id, cls: s === 'hit' ? 'dim' : '' });
  }
  nodes.push({ id: 'cnt', shape: 'text', x: 840, y: 22, text: `calls so far: ${calls}`, cls: 'idx', anchor: 'end', fs: 14 });
  return sc(nodes, edges, 860, T.h);
}

export default {
  id: 'recursion', group: 'Algorithms', title: 'Recursion & Memoization', icon: '↻', color: '#c084fc',
  tagline: 'See the call tree of Fibonacci — then watch caching prune it.',
  ops: [
    { id: 'naive', label: 'plain recursion', args: [{ n: 'n', d: 5 }] },
    { id: 'memo', label: 'with memoization', args: [{ n: 'n', d: 5 }] },
  ],
  snippets: {
    naive: { js: `
function fib(n) {
  if (n < 2) return n;                     //@base
  return fib(n - 1) + fib(n - 2);          //@sum
}`, py: `
def fib(n):
    if n < 2:                              #@base
        return n
    return fib(n - 1) + fib(n - 2)         #@sum` },
    memo: { js: `
function fib(n, memo = {}) {
  if (n < 2) return n;                     //@base
  if (n in memo) return memo[n];           //@hit
  memo[n] = fib(n - 1, memo)
          + fib(n - 2, memo);              //@sum
  return memo[n];
}`, py: `
def fib(n, memo={}):
    if n < 2:                              #@base
        return n
    if n in memo:                          #@hit
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)      #@sum
    return memo[n]` },
  },
  full: {
    js: `let calls = 0;
function fib(n) { calls++; return n < 2 ? n : fib(n - 1) + fib(n - 2); }
for (const n of [10, 20, 30]) { calls = 0; const t = performance.now(); const r = fib(n);
  console.log('plain n=' + n, '=>', r, '| calls:', calls, '|', (performance.now() - t).toFixed(1) + 'ms'); }

function fibMemo(n, memo = new Map()) {
  calls++;
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const r = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
  memo.set(n, r);
  return r;
}
for (const n of [10, 20, 30, 90]) { calls = 0; const r = fibMemo(n);
  console.log('memo  n=' + n, '=>', r, '| calls:', calls); }

// Bottom-up (tabulation): no recursion at all, O(n) time and O(1) space
function fibIter(n) { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; }
console.log(fibIter(50));`,
    py: `import time
from functools import lru_cache

calls = 0
def fib(n):
    global calls; calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

for n in (10, 20, 27):
    calls = 0; t = time.perf_counter(); r = fib(n)
    print(f"plain n={n} => {r} | calls: {calls} | {(time.perf_counter()-t)*1000:.1f}ms")

@lru_cache(maxsize=None)          # one decorator = memoization
def fib_memo(n):
    return n if n < 2 else fib_memo(n - 1) + fib_memo(n - 2)

print(fib_memo(90))               # instant
print(fib_memo.cache_info())

# Bottom-up (tabulation): no recursion, O(n) time, O(1) space
def fib_iter(n):
    a, b = 0, 1
    for _ in range(n): a, b = b, a + b
    return a
print(fib_iter(50))`,
  },
  learn: [
    { h: 'Recursion in one sentence', html: `<p>A function that solves a problem by calling <b>itself on a smaller piece</b>, until it hits a <b>base case</b> it can answer directly. <code>fib(5)</code> = <code>fib(4) + fib(3)</code>, and so on down to <code>fib(1)</code> and <code>fib(0)</code>.</p>` },
    { h: 'The hidden waste', html: `<p>Run <b>plain recursion</b> for n = 6 and notice the repeats — <code>f(3)</code> is recomputed again and again. The number of calls grows exponentially (<b>O(2ⁿ)</b>).</p><p><b>Memoization</b> remembers answers: the first time we compute <code>f(k)</code> we store it; later calls are instant <b>cache hits</b> (purple). The tree collapses to a thin spine and time drops to <b>O(n)</b>. This idea — dynamic programming — turns many "impossible" problems into easy ones.</p>` },
  ],
  lang: [
    ['JavaScript', `Cache with an object or <code>Map</code>. Deep recursion (~10k frames) throws <code>RangeError: Maximum call stack size exceeded</code>; JS has no tail-call optimisation in practice.`],
    ['Python', `Add <code>@functools.lru_cache</code> (or <code>@cache</code>) for instant memoization. The default recursion limit is 1000 — see <code>sys.setrecursionlimit</code>, or convert to a loop.`],
  ],
  complexity: [['Plain Fibonacci', 'O(2ⁿ)'], ['Memoized Fibonacci', 'O(n)'], ['Call-stack space', 'O(n)']],
  quiz: [
    { q: 'Why is plain recursive Fibonacci so slow?', o: ['Python/JS are slow', 'It recomputes the same sub-problems repeatedly', 'It uses too much memory', 'Addition is expensive'], a: 1, why: 'fib(3) is recalculated in many branches; the work doubles with each increase in n.' },
    { q: 'What does memoization trade?', o: ['Time for memory', 'Memory for time', 'Accuracy for speed', 'Nothing'], a: 1, why: 'We spend memory to store results and save repeated computation.' },
  ],
  create() {
    let last = null;
    return {
      scene: () => last || sc([{ id: 'hint', shape: 'text', x: 430, y: 100, text: 'Pick n and run — the call tree will grow here.', cls: 'idx' }], [], 860, 220),
      reset() { last = null; },
      run(op, a) {
        need(Number.isInteger(a.n) && a.n >= 1 && a.n <= 7, 'Choose n between 1 and 7 (the tree gets huge fast!).');
        const memo = op === 'memo', T = trace(a.n, memo); const { all, h } = place(T.root); T.all = all; T.h = h;
        const F = [], shown = new Set(), st = {}; let calls = 0;
        const V = {}, cache = new Map(); // cache: the memo, rebuilt as the calls return
        const snap = (msg, tag) => F.push(fr(scene(T, shown, { ...st }, calls), msg, tag, { ...V, calls, memo: memo ? cache : undefined }));
        for (const ev of T.events) {
          const n = ev.node;
          V.n = n.k;
          if (ev.t === 'sum' && memo) cache.set(n.k, n.val);
          if (ev.t === 'call') delete V.result; else V.result = n.val;
          if (ev.t === 'call') { calls++; shown.add(n.id); st[n.id] = 'active'; if (n.parent) st[n.parent.id] = 'wait'; snap(`Call <b>fib(${n.k})</b>${n.parent ? ` (from fib(${n.parent.k}))` : ''}.`, memo && n.k >= 2 ? 'base' : 'base'); }
          else if (ev.t === 'base') snap(`fib(${n.k}) is a <b>base case</b> → returns ${n.val} immediately.`, 'base');
          else if (ev.t === 'hit') { st[n.id] = 'hit'; snap(`<b>Cache hit!</b> fib(${n.k}) = ${n.val} was already computed — return it without recursing.`, 'hit'); }
          else if (ev.t === 'sum') { st[n.id] = 'active'; snap(`Both sub-calls returned: fib(${n.k}) = ${n.kids[0].val} + ${n.kids[1].val} = <b>${n.val}</b>.`, 'sum'); }
          else if (ev.t === 'ret') { if (st[n.id] !== 'hit') st[n.id] = 'ret'; if (n.parent) st[n.parent.id] = 'wait'; if (ev.node.k >= 2 || ev.node.parent == null) snap(`fib(${n.k}) returns ${n.val}.`, 'sum'); }
        }
        const done = `fib(${a.n}) = ${T.root.val}. ${memo ? 'With memoization' : 'Plain recursion'} made <b>${T.calls}</b> calls${memo ? ' — compare with plain recursion!' : ` — try memoization to see how many are wasted.`}`;
        snap(done, 'sum');
        last = F[F.length - 1].scene;
        return F;
      },
    };
  },
};
