import { sc, fr, need, rnd, numberList } from '../kit.js';
const N = 15; // the size of a generated array

function view(a, { cls = {}, ptrs = [], dimBefore = -1, dimAfter = a.length, note = '' } = {}) {
  const X = (i) => 430 - ((a.length - 1) * 52) / 2 + i * 52;
  const nodes = [];
  a.forEach((v, i) => nodes.push({ id: 'c' + i, shape: 'rect', x: X(i), y: 120, w: 46, h: 54, text: v, cls: (i <= dimBefore || i >= dimAfter ? 'dim ' : '') + (cls[i] || ''), fs: 15 }));
  a.forEach((v, i) => nodes.push({ id: 'i' + i, shape: 'text', x: X(i), y: 162, text: i, cls: 'idx', fs: 11 }));
  const lane = {};
  ptrs.forEach((p) => { const k = lane[p.slot] = (lane[p.slot] ?? -1) + 1; nodes.push({ id: 'p' + p.name, shape: 'tag', x: X(p.slot), y: 186 + k * 30, text: p.name, dir: 'up', cls: p.cls || 'c1' }); });
  if (note) nodes.push({ id: 'note', shape: 'text', x: 430, y: 30, text: note, cls: 'big', fs: 17 });
  return sc(nodes, [], 860, 270);
}

export default {
  id: 'binarysearch', group: 'Algorithms', title: 'Binary Search', icon: '⌕', color: '#2dd4bf',
  tagline: 'Find a needle in a sorted haystack by halving the search space.',
  ops: [{ id: 'search', label: 'search', args: [{ n: 'target', d: 0 }] }, { id: 'linear', label: 'compare: linear', args: [{ n: 'target', d: 0 }] }],
  actions: [],
  snippets: {
    search: { js: `
function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;         //@init
  while (lo <= hi) {                       //@loop
    const mid = Math.floor((lo + hi) / 2); //@mid
    if (arr[mid] === target) return mid;   //@found
    if (arr[mid] < target) lo = mid + 1;   //@right
    else hi = mid - 1;                     //@left
  }
  return -1;                               //@miss
}`, py: `
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1               #@init
    while lo <= hi:                        #@loop
        mid = (lo + hi) // 2               #@mid
        if arr[mid] == target:             #@found
            return mid
        if arr[mid] < target:              #@right
            lo = mid + 1
        else:                              #@left
            hi = mid - 1
    return -1                              #@miss` },
    linear: { js: `
function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {   //@loop
    if (arr[i] === target) return i;       //@found
  }
  return -1;                               //@miss
}`, py: `
def linear_search(arr, target):
    for i in range(len(arr)):              #@loop
        if arr[i] == target:               #@found
            return i
    return -1                              #@miss` },
  },
  full: {
    js: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1, steps = 0;
  while (lo <= hi) {
    steps++;
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return { index: mid, steps };
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return { index: -1, steps };
}

const sorted = Array.from({ length: 1_000_000 }, (_, i) => i * 2);
console.log(binarySearch(sorted, 777778));   // found in ~20 steps, not 400k
console.log(binarySearch(sorted, 777777));   // odd -> not found, still ~20 steps

// Lower bound: first index where arr[i] >= x  (the useful variant!)
function lowerBound(arr, x) {
  let lo = 0, hi = arr.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] < x) lo = m + 1; else hi = m; }
  return lo;
}
console.log(lowerBound([1, 3, 3, 5, 8], 3), lowerBound([1, 3, 3, 5, 8], 4));  // 1 3

// Binary search works on ANY monotonic yes/no question, e.g. "smallest n with n*n >= 5000"
let lo = 0, hi = 5000;
while (lo < hi) { const m = (lo + hi) >> 1; if (m * m >= 5000) hi = m; else lo = m + 1; }
console.log(lo);   // 71`,
    py: `import bisect

def binary_search(arr, target):
    lo, hi, steps = 0, len(arr) - 1, 0
    while lo <= hi:
        steps += 1
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid, steps
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1, steps

sorted_list = list(range(0, 2_000_000, 2))
print(binary_search(sorted_list, 777778))   # ~20 steps for 1,000,000 items
print(binary_search(sorted_list, 777777))

# The standard library does it for you:
print(bisect.bisect_left([1, 3, 3, 5, 8], 3), bisect.bisect_left([1, 3, 3, 5, 8], 4))  # 1 3

# Works on any monotonic yes/no question: smallest n with n*n >= 5000
lo, hi = 0, 5000
while lo < hi:
    m = (lo + hi) // 2
    if m * m >= 5000: hi = m
    else: lo = m + 1
print(lo)   # 71`,
  },
  learn: [
    { h: 'The big idea', html: `<p>If a list is <b>sorted</b>, you don't have to check every item. Look at the <b>middle</b>: if it's too small, everything to its left is too small as well — throw away that whole half. Repeat. Each step halves the problem, so 1,000,000 items need only about <b>20 steps</b> (<code>log₂ 1,000,000 ≈ 20</code>).</p>` },
    { h: 'Common pitfalls', html: `<ul><li>The array <b>must be sorted</b>.</li><li>Off-by-one errors with <code>lo</code>/<code>hi</code>: after checking <code>mid</code>, move to <code>mid ± 1</code>, otherwise you can loop forever.</li><li>In languages with fixed-size ints, <code>(lo+hi)/2</code> can overflow — use <code>lo + (hi-lo)/2</code>. (Not an issue in JS/Python.)</li></ul><p>Try <b>compare: linear</b> on the same target to feel the difference.</p>` },
  ],
  lang: [
    ['JavaScript', `No built-in binary search for arrays — write it (see the playground). Remember <code>Math.floor</code> or <code>&gt;&gt; 1</code> for the midpoint.`],
    ['Python', `Use <code>bisect.bisect_left / bisect_right</code> from the standard library — fast C implementation. Integer division is <code>//</code>.`],
  ],
  complexity: [['Binary search', 'O(log n)'], ['Linear search', 'O(n)'], ['Sorting first (once)', 'O(n log n)']],
  quiz: [
    { q: 'About how many steps for binary search on 1,000,000 sorted items?', o: ['20', '1,000', '500,000', '1,000,000'], a: 0, why: 'log₂(1,000,000) ≈ 20.' },
    { q: 'What must be true before binary searching?', o: ['Items are unique', 'Items are sorted', 'The length is a power of 2', 'Items are numbers'], a: 1, why: 'Discarding half only works if order tells you which half can\'t contain the target.' },
  ],
  create() {
    let arr;
    const make = () => { arr = []; let v = rnd(1, 6); for (let i = 0; i < N; i++) { arr.push(v); v += rnd(2, 7); } };
    make();
    return {
      defaults: { target: () => arr[rnd(0, arr.length - 1)] },
      data: {
        label: 'arr', hint: '1 to 15 whole numbers. Binary search needs sorted data, so they are sorted for you.',
        get: () => arr.join(', '),
        set(str) { arr = numberList(str, { max: N }).sort((x, y) => x - y); },
        random() { make(); return { target: arr[rnd(0, arr.length - 1)] }; },
      },
      scene: () => view(arr),
      reset: make,
      run(op, a) {
        const V = { target: a.target };
        const F = [], t = a.target, snap = (msg, tag, o) => F.push(fr(view(arr, o), msg, tag, V));
        if (op === 'linear') {
          let hit = -1;
          for (let i = 0; i < arr.length; i++) {
            Object.assign(V, { i, 'arr[i]': arr[i] });
            snap(`Check index ${i}: ${arr[i]} ${arr[i] === t ? '=' : '≠'} ${t}. (${i + 1} comparison${i ? 's' : ''})`, 'loop', { cls: { [i]: arr[i] === t ? 'found' : 'compare' }, ptrs: [{ name: 'i', slot: i }] });
            if (arr[i] === t) { hit = i; break; }
          }
          const most = Math.ceil(Math.log2(arr.length + 1));
          snap(hit >= 0 ? `Found after <b>${hit + 1}</b> comparison${hit ? 's' : ''}. Binary search would need at most ${most}.` : `Not found after checking all ${arr.length} items. Binary search needs at most ${most}.`, hit >= 0 ? 'found' : 'miss', hit >= 0 ? { cls: { [hit]: 'found' } } : {});
          return F;
        }
        let lo = 0, hi = arr.length - 1, steps = 0;
        const P = (mid) => [{ name: 'lo', slot: lo, cls: 'c3' }, ...(mid != null ? [{ name: 'mid', slot: mid, cls: 'c2' }] : []), { name: 'hi', slot: hi, cls: 'c4' }];
        Object.assign(V, { lo, hi });
        snap(`Looking for <b>${t}</b>. The whole array is still a candidate: <code>lo = 0</code>, <code>hi = ${hi}</code>.`, 'init', { ptrs: P() });
        while (lo <= hi) {
          const mid = (lo + hi) >> 1; steps++;
          Object.assign(V, { lo, hi, mid, 'arr[mid]': arr[mid] });
          snap(`Pick the middle: <code>mid = (${lo} + ${hi}) / 2 = ${mid}</code> → value <b>${arr[mid]}</b>.`, 'mid', { cls: { [mid]: 'compare' }, dimBefore: lo - 1, dimAfter: hi + 1, ptrs: P(mid) });
          if (arr[mid] === t) { snap(`${arr[mid]} = ${t} → <b>found at index ${mid}</b> in just ${steps} step${steps > 1 ? 's' : ''}!`, 'found', { cls: { [mid]: 'found' }, dimBefore: lo - 1, dimAfter: hi + 1, ptrs: P(mid) }); return F; }
          if (arr[mid] < t) { snap(`${arr[mid]} < ${t}: the target must be to the <b>right</b>. Discard indices ${lo}–${mid}.`, 'right', { cls: { [mid]: 'swap' }, dimBefore: mid, dimAfter: hi + 1, ptrs: P(mid) }); lo = mid + 1; V.lo = lo; }
          else { snap(`${arr[mid]} > ${t}: the target must be to the <b>left</b>. Discard indices ${mid}–${hi}.`, 'left', { cls: { [mid]: 'swap' }, dimBefore: lo - 1, dimAfter: mid, ptrs: P(mid) }); hi = mid - 1; V.hi = hi; }
        }
        snap(`<code>lo</code> passed <code>hi</code> — nothing left to check. <b>${t}</b> is not in the array (${steps} steps).`, 'miss', { dimBefore: arr.length, dimAfter: 0, ptrs: [] });
        return F;
      },
    };
  },
};
