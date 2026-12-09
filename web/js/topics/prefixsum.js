import { fr, need, rnd } from '../kit.js';
import { cells, tags, note, sc } from '../arrview.js';

export default {
  id: 'prefixsum', group: 'Patterns', title: 'Prefix Sum', icon: '∑', color: '#f472b6',
  tagline: 'Pay O(n) once to build running totals — then any range sum is one subtraction.',
  ops: [{ id: 'build', label: 'build prefix array', args: [] }, { id: 'range', label: 'range sum (l, r)', args: [{ n: 'l', d: 2 }, { n: 'r', d: 5 }] }],
  actions: [{ id: 'new', label: '🎲 New array' }],
  snippets: {
    build: { js: `
function buildPrefix(a) {
  const p = [0];                          //@init
  for (let i = 0; i < a.length; i++)      //@loop
    p.push(p[i] + a[i]);                  //@add
  return p;                               //@done
}`, py: `
def build_prefix(a):
    p = [0]                               #@init
    for i in range(len(a)):               #@loop
        p.append(p[i] + a[i])             #@add
    return p                              #@done` },
    range: { js: `
// p = buildPrefix(a)
function rangeSum(p, l, r) {
  const hi = p[r + 1];                    //@hi
  const lo = p[l];                        //@lo
  return hi - lo;                         //@sub
}`, py: `
# p = build_prefix(a)
def range_sum(p, l, r):
    hi = p[r + 1]                         #@hi
    lo = p[l]                             #@lo
    return hi - lo                        #@sub` },
  },
  full: {
    js: `const a = [3, 1, 4, 1, 5, 9, 2, 6];
const p = [0]; for (const x of a) p.push(p[p.length - 1] + x);
console.log(p);                               // [0,3,4,8,9,14,23,25,31]
const rangeSum = (l, r) => p[r + 1] - p[l];
console.log(rangeSum(2, 5));                  // 4+1+5+9 = 19

// Subarray sum equals k  (prefix sums + hash map) — O(n)
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]); let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) || 0;          // earlier prefix = sum - k ?
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}
console.log(subarraySum([1, 2, 3, -2, 5], 6)); // 2  ([1,2,3] and [3,-2,5])

// Product except self: prefix product * suffix product
function productExceptSelf(a) {
  const out = Array(a.length).fill(1);
  let left = 1; for (let i = 0; i < a.length; i++) { out[i] = left; left *= a[i]; }
  let right = 1; for (let i = a.length - 1; i >= 0; i--) { out[i] *= right; right *= a[i]; }
  return out;
}
console.log(productExceptSelf([1, 2, 3, 4]));  // [24,12,8,6]`,
    py: `a = [3, 1, 4, 1, 5, 9, 2, 6]
p = [0]
for x in a: p.append(p[-1] + x)
print(p)                                       # [0,3,4,8,9,14,23,25,31]
range_sum = lambda l, r: p[r + 1] - p[l]
print(range_sum(2, 5))                         # 4+1+5+9 = 19

# Subarray sum equals k  (prefix sums + hash map) — O(n)
def subarray_sum(nums, k):
    seen = {0: 1}; s = count = 0
    for x in nums:
        s += x
        count += seen.get(s - k, 0)            # earlier prefix = s - k ?
        seen[s] = seen.get(s, 0) + 1
    return count
print(subarray_sum([1, 2, 3, -2, 5], 6))       # 2  ([1,2,3] and [3,-2,5])

# Product except self: prefix product * suffix product
def product_except_self(a):
    out = [1] * len(a)
    left = 1
    for i in range(len(a)): out[i] = left; left *= a[i]
    right = 1
    for i in range(len(a) - 1, -1, -1): out[i] *= right; right *= a[i]
    return out
print(product_except_self([1, 2, 3, 4]))       # [24, 12, 8, 6]`,
  },
  learn: [
    { h: 'The big idea', html: `<p>If you will ask “what is the sum from index l to r?” many times, don't loop each time. Precompute <code>p[i]</code> = sum of the first i items. Then <code>sum(l..r) = p[r+1] − p[l]</code> — the part before l cancels out. Build once O(n), query forever O(1).</p>` },
    { h: 'Where it shows up', html: `<ul><li>Range-sum queries, 2-D range sums.</li><li><b>Subarray sum = k</b>: keep a hash map of prefix sums seen so far.</li><li>Product of array except self (prefix × suffix).</li></ul><p>Guide: <a href="#/pattern/prefix-sum">Prefix Sum pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `<code>itertools.accumulate</code> doesn't exist — build with a loop or <code>reduce</code>.`], ['Python', `<code>list(itertools.accumulate(a, initial=0))</code> builds the prefix array in one line.`]],
  complexity: [['Build', 'O(n)'], ['Range query', 'O(1)'], ['Space', 'O(n)']],
  note: 'The leading 0 in p avoids special cases when l = 0.',
  quiz: [
    { q: 'p = [0,3,4,8,9]. Sum of a[1..3]?', o: ['5', '6', '8', '9'], a: 1, why: 'p[4] − p[1] = 9 − 3 = 6.' },
    { q: 'Why store a 0 at the front of p?', o: ['For speed', 'So a range starting at index 0 needs no special case', 'Python requires it', 'To store the length'], a: 1, why: 'p[0] = 0 means sum(0..r) = p[r+1] − p[0].' },
  ],
  create() {
    let a = [3, 1, 4, 1, 5, 9, 2, 6];
    const P = () => a.reduce((acc, x) => (acc.push(acc[acc.length - 1] + x), acc), [0]);
    const view = (o = {}) => {
      const p = o.p || [];
      const top = cells(a.map((v) => ({ v })), { y: 70, cls: o.cls || {}, pre: 'a', idx: false, cw: 80, x0: 110 });
      const bot = cells(Array.from({ length: a.length + 1 }, (_, i) => ({ v: i < p.length ? p[i] : '·' })), { y: 190, cls: o.pcls || {}, pre: 'p', idx: true, cw: 80, x0: 70 });
      return sc([{ id: 'la', shape: 'text', x: 20, y: 70, text: 'a', cls: 'idx', anchor: 'start' }, { id: 'lp', shape: 'text', x: 20, y: 190, text: 'p', cls: 'idx', anchor: 'start' }, ...top.map((n) => ({ ...n, w: 44, h: 44 })), ...bot.map((n) => n.shape === 'rect' ? { ...n, w: 44, h: 44 } : n), ...(o.note ? [note(o.note, o.nc, 280)] : [])], [], 860, 310);
    };
    return {
      scene: () => view(),
      reset() { a = [3, 1, 4, 1, 5, 9, 2, 6]; },
      action() { a = Array.from({ length: 8 }, () => rnd(1, 9)); return [fr(view(), 'New array.', null)]; },
      run(op, x) {
        const F = [], sn = (m, t, o) => F.push(fr(view(o), m, t)), full = P();
        if (op === 'build') {
          sn('Start with <code>p = [0]</code>. Each p[i+1] = p[i] + a[i].', 'init', { p: [0], pcls: { 0: 'new' } });
          for (let i = 0; i < a.length; i++) sn(`p[${i + 1}] = p[${i}] + a[${i}] = ${full[i]} + ${a[i]} = <b>${full[i + 1]}</b>.`, 'add', { p: full.slice(0, i + 2), cls: { [i]: 'compare' }, pcls: { [i]: 'compare', [i + 1]: 'new' } });
          sn('Done: built in one pass. Now any range sum is a single subtraction.', 'done', { p: full, pcls: Object.fromEntries(full.map((_, i) => [i, 'found'])) });
        } else {
          const l = Math.round(x.l), r = Math.round(x.r); need(l >= 0 && r < a.length && l <= r, `Need 0 ≤ l ≤ r ≤ ${a.length - 1}.`);
          const rng = Object.fromEntries(Array.from({ length: r - l + 1 }, (_, i) => [l + i, 'c1']));
          sn(`Want the sum of a[${l}..${r}] (${a.slice(l, r + 1).join(' + ')}). Prefix array already built.`, 'hi', { p: full, cls: rng, note: '' });
          sn(`p[${r + 1}] = <b>${full[r + 1]}</b> = sum of everything up to index ${r}.`, 'hi', { p: full, cls: rng, pcls: { [r + 1]: 'c2' } });
          sn(`p[${l}] = <b>${full[l]}</b> = the part <i>before</i> index ${l} — we don't want it.`, 'lo', { p: full, cls: rng, pcls: { [r + 1]: 'c2', [l]: 'swap' } });
          sn(`${full[r + 1]} − ${full[l]} = <b>${full[r + 1] - full[l]}</b>. No loop needed — O(1).`, 'sub', { p: full, cls: Object.fromEntries(Object.keys(rng).map((k) => [k, 'found'])), pcls: { [r + 1]: 'found', [l]: 'swap' }, note: `sum = ${full[r + 1] - full[l]}` });
        }
        return F;
      },
    };
  },
};
