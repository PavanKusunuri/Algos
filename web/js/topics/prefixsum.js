import { fr, need, rnd, numberList, randomList } from '../kit.js';
import { cells, tags, note, sc } from '../arrview.js';

export default {
  id: 'prefixsum', group: 'Patterns', title: 'Prefix Sum', icon: '∑', color: '#f472b6',
  tagline: 'Pay O(n) once to build running totals — then any range sum is one subtraction.',
  ops: [{ id: 'build', label: 'build prefix array', args: [] }, { id: 'range', label: 'range sum (l, r)', args: [{ n: 'l', d: 2 }, { n: 'r', d: 5 }] }, { id: 'countk', label: 'subarrays summing to k', args: [{ n: 'k', d: 5 }] }],
  intro: `Build the prefix array once, then answer any range sum with one subtraction. <b>subarrays summing to k</b> combines prefix sums with a hash map: a top interview question (LeetCode 560).`,
  actions: [],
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
    countk: { js: `
function subarraySum(a, k) {
  const seen = new Map([[0, 1]]); // prefix sum -> count  //@init
  let sum = 0, count = 0;
  for (const x of a) {                       //@loop
    sum += x;                                //@add
    count += seen.get(sum - k) || 0;         //@look
    seen.set(sum, (seen.get(sum) || 0) + 1); //@store
  }
  return count;                              //@done
}`, py: `
def subarray_sum(a, k):
    seen = {0: 1}  # prefix sum -> count     #@init
    total = count = 0
    for x in a:                              #@loop
        total += x                           #@add
        count += seen.get(total - k, 0)      #@look
        seen[total] = seen.get(total, 0) + 1 #@store
    return count                             #@done` },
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
    { h: 'Where it shows up', html: `<ul><li>Range-sum queries, 2-D range sums.</li><li><b>Subarray sum = k</b>: keep a hash map of prefix sums seen so far.</li><li>Product of array except self (prefix × suffix).</li></ul><p>Guide: <a href="/patterns/prefix-sum">Prefix Sum pattern page</a>.</p>` },
    { h: 'What to learn here', html: `<ul><li>The formula <code>sum(l..r) = p[r+1] − p[l]</code>, and why <code>p</code> has one extra slot (<code>p[0] = 0</code>).</li><li>Build O(n) once, then each query is O(1). Worth it when there are many queries.</li><li><b>Prefix sum + hash map</b> counts subarrays with sum k in O(n), and it works with negative numbers, where a sliding window does not.</li><li>Variations: longest subarray with sum k (store the <i>first</i> index of each prefix sum), subarrays divisible by k (store prefix sum mod k), and 2-D prefix sums for matrix range queries.</li></ul>` },
  ],
  lang: [['JavaScript', `<code>itertools.accumulate</code> doesn't exist — build with a loop or <code>reduce</code>.`], ['Python', `<code>list(itertools.accumulate(a, initial=0))</code> builds the prefix array in one line.`]],
  complexity: [['Build', 'O(n)'], ['Range query', 'O(1)'], ['Space', 'O(n)']],
  note: 'The leading 0 in p avoids special cases when l = 0.',
  quiz: [
    { q: 'Running sum is 12 and k = 5. Which earlier prefix sum means a subarray ending here sums to k?', o: ['5', '7', '12', '17'], a: 1, why: 'sum − earlier = k, so earlier = 12 − 5 = 7.' },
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
      return sc([{ id: 'la', shape: 'text', x: 20, y: 70, text: 'a', cls: 'idx', anchor: 'start' }, { id: 'lp', shape: 'text', x: 20, y: 190, text: 'p', cls: 'idx', anchor: 'start' }, ...top.map((n) => ({ ...n, w: 44, h: 44 })), ...bot.map((n) => n.shape === 'rect' ? { ...n, w: 44, h: 44 } : n), ...(o.map ? [{ id: 'lm', shape: 'text', x: 20, y: 262, text: 'seen: ' + o.map, cls: 'idx', anchor: 'start', fs: 13 }] : []), ...(o.note ? [note(o.note, o.nc, o.map ? 296 : 280)] : [])], [], 860, o.map ? 320 : 310);
    };
    return {
      scene: () => view(),
      reset() { a = [3, 1, 4, 1, 5, 9, 2, 6]; },
      data: {
        label: 'a', hint: '2 to 9 whole numbers from -99 to 99.',
        get: () => a.join(', '),
        set(str, args) {
          a = numberList(str, { min: 2, max: 9, lo: -99, hi: 99 });
          // Keep a range query inside the new array.
          return args.r >= a.length ? { l: Math.min(args.l, a.length - 1), r: a.length - 1 } : undefined;
        },
        random() { a = randomList(8, 1, 9); return undefined; },
      },
      run(op, x) {
        const V = {};
        const F = [], sn = (m, t, o) => F.push(fr(view(o), m, t, V)), full = P();
        if (op === 'countk') {
          const k = Math.round(x.k);
          const seen = new Map([[0, 1]]); let sum = 0, count = 0; const found = [];
          Object.assign(V, { k, sum, count, seen });
          const ms = () => '{ ' + [...seen].map(([s, c]) => `${s}:${c}`).join(', ') + ' }';
          sn(`Count the subarrays that sum to <b>${k}</b>. Brute force tries all O(n²) pairs (i, j). Better: a subarray a[i..j] sums to k exactly when <code>p[j+1] − p[i] = k</code>, so for each running sum look up how many earlier prefix sums equal <code>sum − k</code>. Start with prefix sum 0 seen once.`, 'init', { p: [0], map: ms() });
          for (let i = 0; i < a.length; i++) {
            sum += a[i];
            Object.assign(V, { x: a[i], sum });
            sn(`Add a[${i}] = ${a[i]}: running sum = <b>${sum}</b>.`, 'add', { p: full.slice(0, i + 2), cls: { [i]: 'compare' }, pcls: { [i + 1]: 'new' }, map: ms() });
            const hits = seen.get(sum - k) || 0;
            if (hits) {
              const starts = full.slice(0, i + 1).map((v, j) => (v === sum - k ? j : -1)).filter((j) => j >= 0);
              starts.forEach((st) => found.push(`a[${st}..${i}]`));
              sn(`Need an earlier prefix sum of ${sum} − ${k} = <b>${sum - k}</b>. Seen ${hits} time${hits > 1 ? 's' : ''}: ${starts.map((st) => `a[${st}..${i}] = ${a.slice(st, i + 1).join(' + ')}`).join('; ')}. Count += ${hits}.`, 'look', { p: full.slice(0, i + 2), cls: Object.fromEntries(Array.from({ length: i - starts[0] + 1 }, (_, d) => [starts[0] + d, 'found'])), pcls: Object.fromEntries([[i + 1, 'found'], ...starts.map((st) => [st, 'c2'])]), map: ms() });
              count += hits;
              V.count = count;
            } else sn(`Need an earlier prefix sum of ${sum} − ${k} = ${sum - k}. Not seen, so no subarray ends here.`, 'look', { p: full.slice(0, i + 2), pcls: { [i + 1]: 'compare' }, map: ms() });
            seen.set(sum, (seen.get(sum) || 0) + 1);
            sn(`Record running sum ${sum} in the map.`, 'store', { p: full.slice(0, i + 2), map: ms() });
          }
          sn(`<b>${count}</b> subarray${count === 1 ? '' : 's'} sum to ${k}${found.length ? ': ' + found.join(', ') : ''}. One pass: <b>O(n)</b> time and O(n) space, instead of O(n²).`, 'done', { p: full, map: ms(), note: `count = ${count}` });
          return F;
        }
        if (op === 'build') {
          V.p = [0];
          sn('Start with <code>p = [0]</code>. Each p[i+1] = p[i] + a[i].', 'init', { p: [0], pcls: { 0: 'new' } });
          for (let i = 0; i < a.length; i++) {
            Object.assign(V, { i, p: full.slice(0, i + 2) });
            sn(`p[${i + 1}] = p[${i}] + a[${i}] = ${full[i]} + ${a[i]} = <b>${full[i + 1]}</b>.`, 'add', { p: full.slice(0, i + 2), cls: { [i]: 'compare' }, pcls: { [i]: 'compare', [i + 1]: 'new' } });
          }
          sn('Done: built in one pass. Now any range sum is a single subtraction.', 'done', { p: full, pcls: Object.fromEntries(full.map((_, i) => [i, 'found'])) });
        } else {
          const l = Math.round(x.l), r = Math.round(x.r); need(l >= 0 && r < a.length && l <= r, `Need 0 ≤ l ≤ r ≤ ${a.length - 1}.`);
          Object.assign(V, { l, r });
          const rng = Object.fromEntries(Array.from({ length: r - l + 1 }, (_, i) => [l + i, 'c1']));
          sn(`Want the sum of a[${l}..${r}] (${a.slice(l, r + 1).join(' + ')}). Prefix array already built.`, 'hi', { p: full, cls: rng, note: '' });
          V.hi = full[r + 1];
          sn(`p[${r + 1}] = <b>${full[r + 1]}</b> = sum of everything up to index ${r}.`, 'hi', { p: full, cls: rng, pcls: { [r + 1]: 'c2' } });
          V.lo = full[l];
          sn(`p[${l}] = <b>${full[l]}</b> = the part <i>before</i> index ${l} — we don't want it.`, 'lo', { p: full, cls: rng, pcls: { [r + 1]: 'c2', [l]: 'swap' } });
          sn(`${full[r + 1]} − ${full[l]} = <b>${full[r + 1] - full[l]}</b>. No loop needed — O(1).`, 'sub', { p: full, cls: Object.fromEntries(Object.keys(rng).map((k) => [k, 'found'])), pcls: { [r + 1]: 'found', [l]: 'swap' }, note: `sum = ${full[r + 1] - full[l]}` });
        }
        return F;
      },
    };
  },
};
