import { sc, fr, need, numberList, distinctList } from '../kit.js';
const MAX = 15;
const tx = (i) => { const l = Math.floor(Math.log2(i + 1)), p = i + 1 - 2 ** l; return ((p + .5) / 2 ** l) * 800 + 30; };
const ty = (i) => 44 + Math.floor(Math.log2(i + 1)) * 62;

function view(a, { cls = {}, out = null, note = null } = {}) {
  const nodes = [], edges = [];
  const levels = Math.max(1, Math.floor(Math.log2(Math.max(1, a.length))) + 1);
  const ay = 44 + 4 * 62 + 24;
  a.forEach((it, i) => {
    nodes.push({ id: 'h' + it.id, shape: 'circle', x: tx(i), y: ty(i), w: 42, h: 42, text: it.v, cls: cls[it.id] || '' });
    if (i > 0) edges.push({ id: 'e' + it.id, a: 'h' + a[(i - 1) >> 1].id, b: 'h' + it.id, arrow: false });
  });
  // array strip
  const cw = Math.min(54, 800 / Math.max(a.length, 1));
  nodes.push({ id: 'albl', shape: 'text', x: 24, y: ay - 30, text: 'as an array:', cls: 'idx', anchor: 'start' });
  a.forEach((it, i) => {
    nodes.push({ id: 'a' + it.id, shape: 'rect', x: 50 + i * 56, y: ay + 6, w: 48, h: 40, text: it.v, cls: cls[it.id] || '', fs: 15 });
    nodes.push({ id: 'ai' + i, shape: 'text', x: 50 + i * 56, y: ay + 36, text: i, cls: 'idx', fs: 11 });
  });
  if (out != null) nodes.push({ id: 'out', shape: 'text', x: 780, y: 36, text: out, cls: 'big found', anchor: 'end' });
  return sc(nodes, edges, 860, ay + 56);
}

export default {
  id: 'heap', group: 'Data Structures', title: 'Min-Heap', icon: '△', color: '#f97316',
  tagline: 'A tree stored in an array that always keeps the smallest item on top.',
  ops: [
    { id: 'insert', label: 'insert', args: [{ n: 'value', d: 2 }] },
    { id: 'extract', label: 'extract min', args: [] },
  ],
  actions: [],
  snippets: {
    insert: { js: `
insert(value) {
  this.a.push(value);                      //@add
  let i = this.a.length - 1;
  while (i > 0) {                          //@loop
    const parent = (i - 1) >> 1;           //@parent
    if (this.a[parent] <= this.a[i]) break;//@ok
    [this.a[parent], this.a[i]] =
      [this.a[i], this.a[parent]];         //@swap
    i = parent;
  }
}`, py: `
def insert(self, value):
    self.a.append(value)                   #@add
    i = len(self.a) - 1
    while i > 0:                           #@loop
        parent = (i - 1) // 2              #@parent
        if self.a[parent] <= self.a[i]:    #@ok
            break
        self.a[parent], self.a[i] = self.a[i], self.a[parent]  #@swap
        i = parent` },
    extract: { js: `
extractMin() {
  const min = this.a[0];                   //@min
  const last = this.a.pop();               //@last
  if (this.a.length) {
    this.a[0] = last;                      //@root
    let i = 0;
    while (true) {                         //@loop
      let s = i;                           //@kids
      const l = 2 * i + 1, r = l + 1;
      if (l < this.a.length && this.a[l] < this.a[s]) s = l;
      if (r < this.a.length && this.a[r] < this.a[s]) s = r;
      if (s === i) break;                  //@ok
      [this.a[s], this.a[i]] = [this.a[i], this.a[s]]; //@swap
      i = s;
    }
  }
  return min;
}`, py: `
def extract_min(self):
    a = self.a
    smallest = a[0]                        #@min
    last = a.pop()                         #@last
    if a:
        a[0] = last                        #@root
        i = 0
        while True:                        #@loop
            s, l, r = i, 2*i + 1, 2*i + 2  #@kids
            if l < len(a) and a[l] < a[s]: s = l
            if r < len(a) and a[r] < a[s]: s = r
            if s == i:                     #@ok
                break
            a[s], a[i] = a[i], a[s]        #@swap
            i = s
    return smallest` },
  },
  full: {
    js: `class MinHeap {
  constructor() { this.a = []; }
  insert(v) {
    this.a.push(v);
    let i = this.a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.a[p] <= this.a[i]) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
      i = p;
    }
  }
  extractMin() {
    const min = this.a[0], last = this.a.pop();
    if (this.a.length) {
      this.a[0] = last;
      let i = 0;
      for (;;) {
        let s = i; const l = 2 * i + 1, r = l + 1;
        if (l < this.a.length && this.a[l] < this.a[s]) s = l;
        if (r < this.a.length && this.a[r] < this.a[s]) s = r;
        if (s === i) break;
        [this.a[s], this.a[i]] = [this.a[i], this.a[s]];
        i = s;
      }
    }
    return min;
  }
}

const h = new MinHeap();
[9, 4, 7, 1, 8, 2].forEach((v) => h.insert(v));
console.log('array form:', h.a);
const sorted = [];
while (h.a.length) sorted.push(h.extractMin());
console.log('heap sort :', sorted);    // [1,2,4,7,8,9]`,
    py: `import heapq   # Python's built-in min-heap on a plain list

h = []
for v in [9, 4, 7, 1, 8, 2]:
    heapq.heappush(h, v)             # O(log n)
print("array form:", h)
print("smallest  :", h[0])           # peek is O(1)
print("heap sort :", [heapq.heappop(h) for _ in range(len(h))])

# Top-3 largest of a big stream, in O(n log k):
nums = [5, 1, 9, 3, 7, 8, 2, 10]
print(heapq.nlargest(3, nums))

# Max-heap trick: store negatives
mh = []
for v in nums: heapq.heappush(mh, -v)
print(-heapq.heappop(mh))            # 10`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A <b>min-heap</b> is a binary tree with one rule: <b>every parent ≤ its children</b>. So the smallest item is always at the root — reading it is O(1). It isn't fully sorted, just "organised enough".</p><p>The trick: the tree is <b>stored in a plain array</b>. For index <code>i</code>: parent = <code>(i-1)/2</code>, children = <code>2i+1</code> and <code>2i+2</code>. Look at the strip under the tree — same data, two views.</p>` },
    { h: 'Bubble up, sift down', html: `<ul><li><b>Insert</b>: add at the end, then <b>bubble up</b> while smaller than the parent. At most one swap per level → O(log n).</li><li><b>Extract min</b>: take the root, move the last item to the root, then <b>sift down</b>, always swapping with the <i>smaller</i> child.</li></ul><p>This is how <b>priority queues</b>, Dijkstra's algorithm, and heap sort work.</p>` },
  ],
  lang: [
    ['JavaScript', `No built-in heap. Write one on an array (see playground) or use a library. Priority queues are often built this way for schedulers.`],
    ['Python', `<code>heapq</code> turns a list into a min-heap: <code>heappush</code>, <code>heappop</code>, <code>heapify</code>. For a max-heap push negated values.`],
  ],
  complexity: [['Peek min', 'O(1)'], ['Insert', 'O(log n)'], ['Extract min', 'O(log n)'], ['Build from n items (heapify)', 'O(n)']],
  quiz: [
    { q: 'In an array-based heap, where are the children of index 2?', o: ['3 and 4', '4 and 5', '5 and 6', '1 and 2'], a: 2, why: 'Children of i are 2i+1 and 2i+2 → 5 and 6 for i = 2.' },
    { q: 'After extracting the min, the new root is chosen by…', o: ['Taking the smaller child', 'Taking the last array item and sifting it down', 'Sorting the array', 'Choosing a random leaf'], a: 1, why: 'The last item fills the gap and then sinks until the heap rule holds.' },
  ],
  create() {
    let uid = 0, a;
    const build = (vals) => { uid = 0; a = []; vals.forEach((v) => { a.push({ id: uid++, v }); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].v <= a[i].v) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }); };
    const setup = () => build([3, 9, 5, 12, 11, 8]);
    setup();
    return {
      scene: () => view(a),
      reset: setup,
      data: {
        label: 'values (inserted in order)', hint: '1 to 12 whole numbers. They are inserted one by one, so the array may be reordered.',
        get: () => a.map((x) => x.v).join(', '),
        set(str) { build(numberList(str, { max: 12 })); },
        random() { build(distinctList(9, 1, 40)); },
      },
      run(op, x) {
        const V = {}; // indices only: the array and the values at those indices are read at each step
        const F = [], snap = (msg, tag, o) => F.push(fr(view(a, o), msg, tag, { ...V, heap: a.map((x) => x.v) }));
        if (op === 'insert') {
          need(a.length < MAX, `Demo heap holds up to ${MAX} items.`);
          const it = { id: uid++, v: x.value }; a.push(it); let i = a.length - 1;
          Object.assign(V, { value: x.value, i });
          snap(`Add <b>${x.value}</b> at the end of the array (the next free spot in the tree).`, 'add', { cls: { [it.id]: 'found' } });
          while (i > 0) {
            const p = (i - 1) >> 1;
            Object.assign(V, { i, parent: p });
            snap(`Compare with parent (index ${p}): ${a[p].v} vs ${a[i].v}.`, 'parent', { cls: { [a[p].id]: 'compare', [a[i].id]: 'active' } });
            if (a[p].v <= a[i].v) { snap(`${a[p].v} ≤ ${a[i].v} → heap rule holds. Stop.`, 'ok', { cls: { [a[i].id]: 'found' } }); break; }
            snap(`${a[i].v} is smaller than its parent → <b>swap</b> them (bubble up).`, 'swap', { cls: { [a[p].id]: 'swap', [a[i].id]: 'swap' } });
            [a[p], a[i]] = [a[i], a[p]]; i = p;
            V.i = i; delete V.parent;
            snap(`Swapped. ${a[i].v} moved up to index ${i}.`, 'swap', { cls: { [a[i].id]: 'active' } });
          }
          if (i === 0) snap(`<b>${a[0].v}</b> reached the root — it's the new minimum.`, 'loop', { cls: { [a[0].id]: 'found' } });
        } else {
          need(a.length > 0, 'Heap is empty.');
          const min = a[0];
          V.min = min.v;
          snap(`The minimum is always at the root: <b>${min.v}</b>.`, 'min', { cls: { [min.id]: 'found' } });
          if (a.length === 1) { a.pop(); snap(`That was the only item.`, 'last', { out: 'min = ' + min.v }); return F; }
          const last = a[a.length - 1];
          V.last = last.v;
          snap(`To keep the tree full, take the <b>last</b> item (${last.v}) and move it to the root.`, 'last', { cls: { [min.id]: 'swap', [last.id]: 'compare' } });
          a[0] = last; a.pop();
          snap(`Root removed → <b>${min.v}</b> is returned. Now ${last.v} sits at the root and may be too big.`, 'root', { cls: { [last.id]: 'active' }, out: 'min = ' + min.v });
          let i = 0;
          for (;;) {
            let s = i; const l = 2 * i + 1, r = l + 1;
            V.i = i; delete V.s;
            if (l >= a.length) { snap(`No children — ${a[i].v} is a leaf. Done.`, 'ok', { cls: { [a[i].id]: 'found' }, out: 'min = ' + min.v }); break; }
            const cls = { [a[i].id]: 'active', [a[l].id]: 'compare' }; if (r < a.length) cls[a[r].id] = 'compare';
            snap(`Compare ${a[i].v} with its children: ${a[l].v}${r < a.length ? ' and ' + a[r].v : ''}.`, 'kids', { cls, out: 'min = ' + min.v });
            if (a[l].v < a[s].v) s = l;
            if (r < a.length && a[r].v < a[s].v) s = r;
            V.s = s;
            if (s === i) { snap(`${a[i].v} is ≤ both children → heap rule holds. Done.`, 'ok', { cls: { [a[i].id]: 'found' }, out: 'min = ' + min.v }); break; }
            snap(`Swap with the <b>smaller</b> child (${a[s].v}) — sift down.`, 'swap', { cls: { [a[i].id]: 'swap', [a[s].id]: 'swap' }, out: 'min = ' + min.v });
            [a[s], a[i]] = [a[i], a[s]]; i = s;
            V.i = i;
            snap(`${a[i].v} moved down to index ${i}.`, 'swap', { cls: { [a[i].id]: 'active' }, out: 'min = ' + min.v });
          }
        }
        return F;
      },
    };
  },
};
