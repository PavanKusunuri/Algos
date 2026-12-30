import { sc, fr, shuffle, numberList, distinctList, rnd } from '../kit.js';
const N = 14; // the size of a generated array; a learner's own data can be shorter

// bars: {id, v}; order: array of ids by slot (null allowed); lifted: Set of ids drawn in aux lane
function view(S, { cls = {}, ptrs = [], lifted = new Set(), liftSlot = {}, tall = false } = {}) {
  // Merge sort lifts items into a second lane above the first, so its drawing is taller.
  // Count values, not slots: during a merge the lifted items are listed after the slots.
  const n = Object.keys(S.val).length, top = Math.max(1, ...Object.values(S.val));
  const BASE = tall ? 370 : 250, H = (v) => 12 + (v * (tall ? 150 : 182)) / top;
  const BX = (s) => 430 - ((n - 1) * 55) / 2 + s * 55;
  const nodes = [];
  S.order.forEach((id, slot) => { if (id == null) return;
    const v = S.val[id], up = lifted.has(id);
    nodes.push({ id: 'b' + id, shape: 'bar', x: BX(liftSlot[id] ?? slot), y: (up ? BASE - 190 : BASE) - H(v) / 2, w: 40, h: H(v), text: v, cls: (cls[id] || '') + (S.done.has(id) ? ' sorted' : ''), fs: 13 });
  });
  for (let s = 0; s < n; s++) nodes.push({ id: 'ix' + s, shape: 'text', x: BX(s), y: BASE + 20, text: s, cls: 'idx', fs: 11 });
  ptrs.forEach((p) => nodes.push({ id: 'p' + p.name, shape: 'tag', x: BX(p.slot), y: BASE + 52, text: p.name, dir: 'up', cls: p.cls || 'c1' }));
  nodes.push({ id: 'stats', shape: 'text', x: 840, y: 20, text: `comparisons: ${S.cmp}   swaps/writes: ${S.sw}`, cls: 'idx', anchor: 'end', fs: 13 });
  return sc(nodes, [], 860, BASE + 70);
}

export default {
  id: 'sorting', group: 'Algorithms', title: 'Sorting', icon: '▮▮', color: '#f472b6',
  tagline: 'Five classic ways to put things in order — watch how differently they think.',
  ops: [
    { id: 'bubble', label: 'Bubble', args: [] },
    { id: 'selection', label: 'Selection', args: [] },
    { id: 'insertion', label: 'Insertion', args: [] },
    { id: 'merge', label: 'Merge', args: [] },
    { id: 'quick', label: 'Quick', args: [] },
  ],
  actions: [{ id: 'shuffle', label: '🎲 Shuffle' }, { id: 'sorted', label: '▁▃▅ Sorted' }, { id: 'reversed', label: '⇅ Reversed' }, { id: 'nearly', label: '≈ Nearly sorted' }],
  snippets: {
    bubble: { js: `
function bubbleSort(a) {
  for (let end = a.length - 1; end > 0; end--) {   //@outer
    let swapped = false;
    for (let i = 0; i < end; i++) {                //@inner
      if (a[i] > a[i + 1]) {                       //@compare
        [a[i], a[i + 1]] = [a[i + 1], a[i]];       //@swap
        swapped = true;
      }
    }
    if (!swapped) break;                           //@early
  }
  return a;
}`, py: `
def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):           #@outer
        swapped = False
        for i in range(end):                       #@inner
            if a[i] > a[i + 1]:                    #@compare
                a[i], a[i + 1] = a[i + 1], a[i]    #@swap
                swapped = True
        if not swapped:                            #@early
            break
    return a` },
    selection: { js: `
function selectionSort(a) {
  for (let i = 0; i < a.length - 1; i++) {         //@outer
    let min = i;                                   //@pick
    for (let j = i + 1; j < a.length; j++) {       //@inner
      if (a[j] < a[min]) min = j;                  //@compare
    }
    [a[i], a[min]] = [a[min], a[i]];               //@swap
  }
  return a;
}`, py: `
def selection_sort(a):
    for i in range(len(a) - 1):                    #@outer
        mn = i                                     #@pick
        for j in range(i + 1, len(a)):             #@inner
            if a[j] < a[mn]:                       #@compare
                mn = j
        a[i], a[mn] = a[mn], a[i]                  #@swap
    return a` },
    insertion: { js: `
function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {             //@outer
    const key = a[i];                              //@pick
    let j = i - 1;
    while (j >= 0 && a[j] > key) {                 //@compare
      a[j + 1] = a[j];                             //@shift
      j--;
    }
    a[j + 1] = key;                                //@place
  }
  return a;
}`, py: `
def insertion_sort(a):
    for i in range(1, len(a)):                     #@outer
        key = a[i]                                 #@pick
        j = i - 1
        while j >= 0 and a[j] > key:               #@compare
            a[j + 1] = a[j]                        #@shift
            j -= 1
        a[j + 1] = key                             #@place
    return a` },
    merge: { js: `
function mergeSort(a) {
  if (a.length <= 1) return a;                     //@base
  const mid = a.length >> 1;                       //@split
  const left = mergeSort(a.slice(0, mid));         //@split
  const right = mergeSort(a.slice(mid));           //@split
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {    //@compare
    out.push(left[i] <= right[j] ? left[i++] : right[j++]); //@take
  }
  return out.concat(left.slice(i), right.slice(j));//@rest
}`, py: `
def merge_sort(a):
    if len(a) <= 1:                                #@base
        return a
    mid = len(a) // 2                              #@split
    left = merge_sort(a[:mid])                     #@split
    right = merge_sort(a[mid:])                    #@split
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):        #@compare
        if left[i] <= right[j]:
            out.append(left[i]); i += 1            #@take
        else:
            out.append(right[j]); j += 1           #@take
    return out + left[i:] + right[j:]              #@rest` },
    quick: { js: `
function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;                            //@base
  const pivot = a[hi];                             //@pivot
  let i = lo;
  for (let j = lo; j < hi; j++) {                  //@scan
    if (a[j] < pivot) {                            //@compare
      [a[i], a[j]] = [a[j], a[i]];                 //@swap
      i++;
    }
  }
  [a[i], a[hi]] = [a[hi], a[i]];                   //@place
  quickSort(a, lo, i - 1);                         //@recurse
  quickSort(a, i + 1, hi);                         //@recurse
}`, py: `
def quick_sort(a, lo=0, hi=None):
    hi = len(a) - 1 if hi is None else hi
    if lo >= hi:                                   #@base
        return
    pivot = a[hi]                                  #@pivot
    i = lo
    for j in range(lo, hi):                        #@scan
        if a[j] < pivot:                           #@compare
            a[i], a[j] = a[j], a[i]                #@swap
            i += 1
    a[i], a[hi] = a[hi], a[i]                      #@place
    quick_sort(a, lo, i - 1)                       #@recurse
    quick_sort(a, i + 1, hi)                       #@recurse` },
  },
  full: {
    js: `const data = [29, 3, 17, 8, 41, 12, 5, 33];

const bubble = (a) => { a = [...a]; for (let e = a.length - 1; e > 0; e--) for (let i = 0; i < e; i++) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a; };

const insertion = (a) => { a = [...a]; for (let i = 1; i < a.length; i++) { const k = a[i]; let j = i - 1; while (j >= 0 && a[j] > k) { a[j + 1] = a[j]; j--; } a[j + 1] = k; } return a; };

const merge = (a) => {
  if (a.length < 2) return a;
  const m = a.length >> 1, L = merge(a.slice(0, m)), R = merge(a.slice(m)), out = [];
  while (L.length && R.length) out.push(L[0] <= R[0] ? L.shift() : R.shift());
  return [...out, ...L, ...R];
};

const quick = (a) => {
  if (a.length < 2) return a;
  const [p, ...rest] = a;
  return [...quick(rest.filter((x) => x < p)), p, ...quick(rest.filter((x) => x >= p))];
};

for (const [name, fn] of Object.entries({ bubble, insertion, merge, quick })) console.log(name.padEnd(9), fn(data).join(' '));

// Built-in sort is Timsort-like (O(n log n)). Careful: default sort is LEXICOGRAPHIC!
console.log([10, 9, 1, 100].sort());              // [1, 10, 100, 9]  <- surprise
console.log([10, 9, 1, 100].sort((a, b) => a - b)); // [1, 9, 10, 100]

// Race them on 3000 random numbers
const big = Array.from({ length: 3000 }, () => Math.random());
for (const [name, fn] of Object.entries({ bubble, insertion, merge, quick })) {
  const t = performance.now(); fn(big); console.log(name.padEnd(9), (performance.now() - t).toFixed(1), 'ms');
}`,
    py: `import random, time

data = [29, 3, 17, 8, 41, 12, 5, 33]

def bubble(a):
    a = a[:]
    for e in range(len(a) - 1, 0, -1):
        for i in range(e):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
    return a

def insertion(a):
    a = a[:]
    for i in range(1, len(a)):
        k, j = a[i], i - 1
        while j >= 0 and a[j] > k:
            a[j + 1] = a[j]; j -= 1
        a[j + 1] = k
    return a

def merge(a):
    if len(a) < 2: return a
    m = len(a) // 2
    L, R, out = merge(a[:m]), merge(a[m:]), []
    i = j = 0
    while i < len(L) and j < len(R):
        if L[i] <= R[j]: out.append(L[i]); i += 1
        else:            out.append(R[j]); j += 1
    return out + L[i:] + R[j:]

def quick(a):
    if len(a) < 2: return a
    p, rest = a[0], a[1:]
    return quick([x for x in rest if x < p]) + [p] + quick([x for x in rest if x >= p])

for fn in (bubble, insertion, merge, quick):
    print(fn.__name__.ljust(9), fn(data))

# Built in: Timsort, O(n log n), stable
print(sorted(data), sorted(data, reverse=True))
print(sorted(["pear", "fig", "banana"], key=len))

big = [random.random() for _ in range(2000)]
for fn in (bubble, insertion, merge, quick):
    t = time.perf_counter(); fn(big)
    print(fn.__name__.ljust(9), round((time.perf_counter() - t) * 1000, 1), "ms")`,
  },
  learn: [
    { h: 'Same goal, different strategies', html: `<ul><li><b>Bubble</b> — repeatedly swap neighbours that are out of order; the biggest value "bubbles" to the end each pass. Simple, slow: O(n²).</li><li><b>Selection</b> — find the smallest of the rest and drop it into place. Always O(n²), but few swaps.</li><li><b>Insertion</b> — grow a sorted prefix by sliding each new item left into position. O(n²) worst, but <b>O(n) on nearly-sorted data</b> — try <i>Nearly sorted</i>!</li><li><b>Merge</b> — split in halves, sort each, <b>merge</b> two sorted lists. Always O(n log n), needs extra space.</li><li><b>Quick</b> — pick a <b>pivot</b>, put smaller items left and bigger right, recurse. O(n log n) on average, O(n²) if pivots are unlucky.</li></ul>` },
    { h: 'What to watch', html: `<p>Compare the counters in the corner of the stage: run bubble sort on <i>Reversed</i> and then merge sort. For merge sort the bars lift into an upper lane — that's the temporary space the merge needs. Quick sort's violet bar is the pivot.</p>` },
  ],
  lang: [
    ['JavaScript', `<code>arr.sort()</code> sorts <b>as strings</b> by default! Always pass a comparator: <code>arr.sort((a, b) => a - b)</code>. Sort is stable in modern engines.`],
    ['Python', `<code>sorted(x)</code> returns a new list; <code>x.sort()</code> sorts in place. Both use <b>Timsort</b> (O(n log n), stable) and accept <code>key=</code> and <code>reverse=</code>.`],
  ],
  complexity: [['Bubble / Selection / Insertion', 'O(n²)'], ['Insertion (nearly sorted)', 'O(n)'], ['Merge sort', 'O(n log n)'], ['Quick sort (avg / worst)', 'O(n log n) / O(n²)']],
  quiz: [
    { q: 'Which sort is fastest on an already (nearly) sorted array?', o: ['Selection', 'Insertion', 'Quick sort with last-element pivot', 'Bubble without early exit'], a: 1, why: 'Insertion sort only slides items a short distance → close to O(n).' },
    { q: 'What does merge sort need that the others here don\'t?', o: ['A random pivot', 'Extra memory for merging', 'A sorted input', 'Recursion depth of n'], a: 1, why: 'Merging two halves writes into a temporary array — O(n) extra space.' },
  ],
  create() {
    let S, keepSorted = false, mine = null; // mine: the learner's own numbers, if they gave any
    let start = []; // the array as it was before the latest run
    const init = (vals) => { start = vals.slice(); S = { val: {}, order: [], done: new Set(), cmp: 0, sw: 0 }; vals.forEach((v, i) => { S.val[i] = v; S.order.push(i); }); };
    const rand = () => shuffle(Array.from({ length: N }, (_, i) => i + 1));
    init(rand());
    const reset = () => { S.done = new Set(); S.cmp = S.sw = 0; };
    const swap = (i, j) => { [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; S.sw++; };
    const V = (slot) => S.val[S.order[slot]], ID = (slot) => S.order[slot];
    return {
      scene: () => view(S),
      reset() { mine = null; init(rand()); },
      data: {
        label: 'a', hint: '2 to 14 whole numbers from 0 to 999. Every algorithm then sorts these.',
        get: () => (mine || start).join(', '),
        set(str) { mine = numberList(str, { min: 2, max: N, lo: 0 }); keepSorted = true; init(mine); },
        random() { mine = distinctList(rnd(8, N)); keepSorted = false; init(mine); },
      },
      action(id) {
        // With the learner's own data, these buttons reorder their numbers instead.
        const base = mine ? mine.slice().sort((a, b) => a - b) : Array.from({ length: N }, (_, i) => i + 1);
        keepSorted = id === 'sorted';
        let next = base.slice();
        if (id === 'shuffle') next = shuffle(base);
        if (id === 'reversed') next.reverse();
        if (id === 'nearly') for (let k = 0; k < 3; k++) { const i = Math.floor(Math.random() * (next.length - 1)); [next[i], next[i + 1]] = [next[i + 1], next[i]]; }
        if (mine) mine = next;
        init(next);
        return [fr(view(S), id === 'sorted' ? 'Already sorted — the best case. See how few steps smart algorithms need.' : id === 'nearly' ? 'Almost sorted — only a few neighbours are swapped. Try insertion sort here!' : id === 'reversed' ? 'Reversed: the worst case for many algorithms.' : 'Fresh random order. Pick an algorithm!', null)];
      },
      run(op) {
        const wasSorted = S.order.every((id, i) => i === 0 || S.val[S.order[i - 1]] <= S.val[id]);
        const reshuffled = wasSorted && !keepSorted; if (reshuffled) init(mine || rand());
        const N = S.order.length, tall = op === 'merge';
        start = S.order.map((id) => S.val[id]);
        reset();
        const F = [], P = {}; // P: the indices and values the code is holding
        const values = () => S.order.map((id) => (id == null ? '·' : S.val[id]));
        const snap = (msg, tag, o) => F.push(fr(view(S, { tall, ...o }), msg, tag, { a: values(), ...P }));
        const sorted0 = S.order.every((id, i) => i === 0 || S.val[S.order[i - 1]] <= S.val[id]);
        if (op === 'bubble') {
          for (let end = N - 1; end > 0; end--) {
            let swapped = false;
            Object.assign(P, { end, i: undefined, swapped });
            snap(`Pass: bubble the largest of the first ${end + 1} items to position ${end}.`, 'outer', { ptrs: [{ name: 'end', slot: end, cls: 'c3' }] });
            for (let i = 0; i < end; i++) {
              S.cmp++; P.i = i;
              snap(`Compare ${V(i)} and ${V(i + 1)}.`, 'compare', { cls: { [ID(i)]: 'compare', [ID(i + 1)]: 'compare' }, ptrs: [{ name: 'i', slot: i }, { name: 'end', slot: end, cls: 'c3' }] });
              if (V(i) > V(i + 1)) {
                const a = ID(i), b = ID(i + 1); swap(i, i + 1); swapped = true; P.swapped = true;
                snap(`${S.val[a]} > ${S.val[b]} → swap.`, 'swap', { cls: { [a]: 'swap', [b]: 'swap' }, ptrs: [{ name: 'i', slot: i + 1 }, { name: 'end', slot: end, cls: 'c3' }] });
              }
            }
            S.done.add(ID(end));
            snap(`${V(end)} is in its final place.`, 'inner', {});
            if (!swapped) { snap(`No swaps this pass → already sorted. Stop early!`, 'early'); break; }
          }
        } else if (op === 'selection') {
          for (let i = 0; i < N - 1; i++) {
            let mn = i;
            Object.assign(P, { i, min: mn, j: undefined });
            snap(`Find the smallest item from index ${i} onward. Assume it's ${V(i)}.`, 'pick', { cls: { [ID(i)]: 'pivot' }, ptrs: [{ name: 'i', slot: i }] });
            for (let j = i + 1; j < N; j++) {
              S.cmp++; Object.assign(P, { j, min: mn });
              snap(`Is ${V(j)} smaller than the current minimum ${V(mn)}?`, 'compare', { cls: { [ID(j)]: 'compare', [ID(mn)]: 'pivot' }, ptrs: [{ name: 'i', slot: i }, { name: 'j', slot: j, cls: 'c2' }, { name: 'min', slot: mn, cls: 'c3' }] });
              if (V(j) < V(mn)) mn = j;
            }
            P.min = mn;
            if (mn !== i) { const a = ID(i), b = ID(mn); swap(i, mn); snap(`Swap the minimum (${S.val[b]}) into position ${i}.`, 'swap', { cls: { [a]: 'swap', [b]: 'swap' } }); }
            S.done.add(ID(i));
            snap(`${V(i)} is placed. Sorted prefix grows.`, 'outer');
          }
          S.done.add(ID(N - 1));
        } else if (op === 'insertion') {
          S.done.add(ID(0));
          snap(`A single item (${V(0)}) is trivially sorted.`, 'outer');
          for (let i = 1; i < N; i++) {
            const key = ID(i); let j = i - 1;
            Object.assign(P, { i, j, key: S.val[key] });
            snap(`Take <b>${S.val[key]}</b> and slide it left into the sorted part.`, 'pick', { cls: { [key]: 'pivot' }, ptrs: [{ name: 'i', slot: i }] });
            while (j >= 0) {
              S.cmp++; P.j = j;
              snap(`Is ${V(j)} greater than ${S.val[key]}?`, 'compare', { cls: { [ID(j)]: 'compare', [key]: 'pivot' }, ptrs: [{ name: 'j', slot: j, cls: 'c2' }] });
              if (V(j) > S.val[key]) { swap(j, j + 1); snap(`Yes → shift ${V(j + 1)} right (${S.val[key]} moves left).`, 'shift', { cls: { [key]: 'pivot', [ID(j + 1)]: 'swap' } }); j--; }
              else break;
            }
            S.done.add(key);
            snap(`${S.val[key]} lands in place.`, 'place', { cls: { [key]: 'found' } });
          }
        } else if (op === 'merge') {
          const rec = (lo, hi) => {
            if (lo >= hi) { S.done.add(ID(lo)); return; }
            const mid = (lo + hi) >> 1;
            Object.assign(P, { lo, mid, hi, left: undefined, right: undefined, out: undefined });
            snap(`Split [${lo}..${hi}] into [${lo}..${mid}] and [${mid + 1}..${hi}].`, 'split', { cls: Object.fromEntries(Array.from({ length: hi - lo + 1 }, (_, k) => [ID(lo + k), 'visited'])) });
            rec(lo, mid); rec(mid + 1, hi);
            S.done = new Set([...S.done].filter((x) => !Array.from({ length: hi - lo + 1 }, (_, k) => ID(lo + k)).includes(x)));
            const ids = Array.from({ length: hi - lo + 1 }, (_, k) => ID(lo + k));
            const orig = Object.fromEntries(ids.map((id, k) => [id, lo + k]));
            const lifted = new Set(ids);
            const L = ids.slice(0, mid - lo + 1), R = ids.slice(mid - lo + 1), merged = [];
            const held = () => ({ lo, mid, hi, left: L.map((x) => S.val[x]), right: R.map((x) => S.val[x]), out: merged.map((x) => S.val[x]) });
            Object.assign(P, held());
            snap(`Merge the sorted halves [${L.map((x) => S.val[x])}] and [${R.map((x) => S.val[x])}]: lift them into the upper lane.`, 'compare', { lifted, liftSlot: orig, cls: Object.fromEntries(ids.map((x) => [x, 'visited'])) });
            let i = 0, j = 0, k = lo;
            const draw = (msg, tag, hl) => {
              const still = ids.filter((x) => !merged.includes(x));
              const ord = S.order.slice();
              for (let sl = lo; sl <= hi; sl++) ord[sl] = null;
              merged.forEach((id, n) => { ord[lo + n] = id; });
              const cls = { ...Object.fromEntries(still.map((x) => [x, 'visited'])), ...hl };
              F.push(fr(view({ ...S, order: ord.concat(still) }, { cls, lifted: new Set(still), liftSlot: orig, tall }), msg, tag, { a: values(), ...held(), i, j, k }));
            };
            while (i < L.length || j < R.length) {
              let take;
              if (i < L.length && j < R.length) { S.cmp++; draw(`Compare the fronts: ${S.val[L[i]]} vs ${S.val[R[j]]}.`, 'compare', { [L[i]]: 'compare', [R[j]]: 'compare' }); take = S.val[L[i]] <= S.val[R[j]] ? L[i++] : R[j++]; }
              else take = i < L.length ? L[i++] : R[j++];
              merged.push(take); S.sw++;
              draw(`Take ${S.val[take]} → drop it into slot ${k}.`, 'take', { [take]: 'found' }); k++;
            }
            ids.forEach((x, n) => { S.order[lo + n] = merged[n]; });
            Object.assign(P, held());
            if (hi - lo + 1 === N) merged.forEach((x) => S.done.add(x));
            snap(`Merged: [${merged.map((x) => S.val[x])}] is sorted.`, 'rest', { cls: Object.fromEntries(merged.map((x) => [x, 'found'])) });
          };
          rec(0, N - 1);
        } else if (op === 'quick') {
          const rec = (lo, hi) => {
            if (lo > hi) return;
            if (lo === hi) { S.done.add(ID(lo)); snap(`Single item ${V(lo)} — already in place.`, 'base', { cls: { [ID(lo)]: 'found' } }); return; }
            const pv = ID(hi); let i = lo;
            Object.assign(P, { lo, hi, pivot: S.val[pv], i, j: undefined });
            snap(`Sort [${lo}..${hi}]. Choose the last item, <b>${S.val[pv]}</b>, as the pivot.`, 'pivot', { cls: { [pv]: 'pivot' }, ptrs: [{ name: 'lo', slot: lo, cls: 'c3' }, { name: 'hi', slot: hi, cls: 'c3' }] });
            for (let j = lo; j < hi; j++) {
              S.cmp++; Object.assign(P, { i, j });
              snap(`Is ${V(j)} < pivot ${S.val[pv]}?`, 'compare', { cls: { [ID(j)]: 'compare', [pv]: 'pivot' }, ptrs: [{ name: 'i', slot: i }, { name: 'j', slot: j, cls: 'c2' }] });
              if (V(j) < S.val[pv]) { if (i !== j) { const a = ID(i), b = ID(j); swap(i, j); snap(`Yes → move it to the "smaller" zone (swap with index ${i}).`, 'swap', { cls: { [a]: 'swap', [b]: 'swap', [pv]: 'pivot' }, ptrs: [{ name: 'i', slot: i }, { name: 'j', slot: j, cls: 'c2' }] }); } i++; }
            }
            if (i !== hi) swap(i, hi);
            S.done.add(pv);
            snap(`Put the pivot ${S.val[pv]} between the smaller (left) and larger (right) items — it is now in its <b>final</b> position ${i}.`, 'place', { cls: { [pv]: 'found' } });
            rec(lo, i - 1); rec(i + 1, hi);
          };
          rec(0, N - 1);
        }
        S.done = new Set(S.order);
        for (const k of Object.keys(P)) delete P[k];
        snap(`Sorted! ${S.cmp} comparisons, ${S.sw} swaps/writes.${sorted0 ? ' (It started out sorted — see how little work some algorithms do!)' : ''}`, null, {});
        if (reshuffled && !mine) F[0].msg = '🎲 <i>(The array was already sorted, so it was shuffled first.)</i> ' + F[0].msg;
        else if (reshuffled) F[0].msg = '↺ <i>(Starting again from your numbers in the order you gave them.)</i> ' + F[0].msg;
        keepSorted = false;
        return F;
      },
    };
  },
};
