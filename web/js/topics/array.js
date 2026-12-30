import { sc, fr, need, rnd, numberList, randomList } from '../kit.js';
const X = (s) => 70 + s * 76, Y = 120, Y2 = 250, MAX = 10, BASE = 1000;

// items: {id, v, slot, row}. cap: capacity of the current block (row 0). cap2: capacity of a new block (row 1) during a resize.
function view(items, { cls = {}, ptrs = [], cap = 0, cap2 = 0, addr = false, out = null, oldGone = false } = {}) {
  const nodes = [];
  const rowY = (r) => (r ? Y2 : Y);
  for (const it of items) nodes.push({ id: 'c' + it.id, shape: 'rect', x: X(it.slot), y: rowY(it.row || 0), w: 62, h: 62, text: it.v, cls: cls[it.id] || '' });
  const used0 = new Set(items.filter((it) => !it.row).map((it) => it.slot)), used1 = new Set(items.filter((it) => it.row).map((it) => it.slot));
  if (!oldGone) for (let s = 0; s < cap; s++) {
    if (!used0.has(s)) nodes.push({ id: 'e' + s, shape: 'rect', x: X(s), y: Y, w: 62, h: 62, text: '', cls: 'nil' });
    nodes.push({ id: 'i' + s, shape: 'text', x: X(s), y: Y + 46, text: addr ? `${s} · @${BASE + 4 * s}` : s, cls: 'idx', fs: addr ? 10 : 12 });
  }
  for (let s = 0; s < cap2; s++) {
    if (!used1.has(s)) nodes.push({ id: 'f' + s, shape: 'rect', x: X(s), y: Y2, w: 62, h: 62, text: '', cls: 'nil' });
    nodes.push({ id: 'j' + s, shape: 'text', x: X(s), y: Y2 + 46, text: s, cls: 'idx' });
  }
  if (cap && !oldGone) nodes.push({ id: 'caplbl', shape: 'text', x: 840, y: 26, text: cap2 ? `old block, capacity ${cap}` : `length ${items.length} · capacity ${cap}`, cls: 'idx', anchor: 'end' });
  if (cap2) nodes.push({ id: 'cap2lbl', shape: 'text', x: 20, y: Y2 - 50, text: `new block, capacity ${cap2}`, cls: 'idx', anchor: 'start' });
  ptrs.forEach((p) => nodes.push({ id: 'p' + p.name, shape: 'tag', x: X(p.slot), y: (p.row ? Y2 : Y) + 76, text: p.name, dir: 'up', cls: p.cls || 'c1' }));
  if (out) nodes.push({ id: 'out', shape: 'text', x: 430, y: 30, text: out, cls: 'big found' });
  return sc(nodes, [], 860, cap2 ? 320 : 230);
}

export default {
  id: 'array', group: 'Data Structures', title: 'Array', icon: '▦', color: '#38bdf8',
  tagline: 'Contiguous slots in memory — instant access by index, costly to reshuffle.',
  ops: [
    { id: 'access', label: 'arr[i]', args: [{ n: 'index', d: 2 }] },
    { id: 'push', label: 'push / append', args: [{ n: 'value', d: 42 }] },
    { id: 'insert', label: 'insert', args: [{ n: 'index', d: 1 }, { n: 'value', d: 42 }] },
    { id: 'remove', label: 'remove', args: [{ n: 'index', d: 1 }] },
    { id: 'search', label: 'linear search', args: [{ n: 'value', d: 9 }] },
    { id: 'reverse', label: 'reverse in place', args: [] },
  ],
  intro: `An array is one block of memory. Try <b>arr[i]</b> to see why access is instant, <b>push</b> on a full array to watch it grow, and <b>insert</b> / <b>remove</b> to see the cost of shifting.`,
  snippets: {
    access: { js: `
function get(arr, index) {
  // address = start + index × size   //@addr
  return arr[index];                  //@read
}`, py: `
def get(arr, index):
    # address = start + index * size  #@addr
    return arr[index]                 #@read` },
    push: { js: `
function push(arr, value) {
  if (arr.length === arr.capacity) {   //@full
    const bigger = new Array(arr.capacity * 2); //@alloc
    for (let i = 0; i < arr.length; i++)
      bigger[i] = arr[i];              //@copy
    arr.block = bigger;                //@swapblock
  }
  arr[arr.length] = value;             //@place
}
// JS and Python do this for you inside
// arr.push() / list.append().`, py: `
def push(arr, value):
    if len(arr) == arr.capacity:       #@full
        bigger = [None] * (arr.capacity * 2)  #@alloc
        for i in range(len(arr)):
            bigger[i] = arr[i]         #@copy
        arr.block = bigger             #@swapblock
    arr[len(arr)] = value              #@place
# list.append() does this for you.` },
    insert: { js: `
function insert(arr, index, value) {
  arr.length++;  // may resize, like push  //@grow
  for (let i = arr.length - 1; i > index; i--) {  //@loop
    arr[i] = arr[i - 1];                 //@shift
  }
  arr[index] = value;                    //@place
}`, py: `
def insert(arr, index, value):
    arr.append(None)                     #@grow
    for i in range(len(arr) - 1, index, -1):  #@loop
        arr[i] = arr[i - 1]              #@shift
    arr[index] = value                   #@place` },
    reverse: { js: `
function reverse(arr) {
  let l = 0, r = arr.length - 1;     //@init
  while (l < r) {                    //@loop
    [arr[l], arr[r]] = [arr[r], arr[l]]; //@swap
    l++; r--;                        //@move
  }
  return arr;                        //@done
}`, py: `
def reverse(arr):
    l, r = 0, len(arr) - 1           #@init
    while l < r:                     #@loop
        arr[l], arr[r] = arr[r], arr[l]  #@swap
        l += 1; r -= 1               #@move
    return arr                       #@done` },
    remove: { js: `
function remove(arr, index) {
  for (let i = index; i < arr.length - 1; i++) {  //@loop
    arr[i] = arr[i + 1];                 //@shift
  }
  arr.length--;                          //@shrink
}`, py: `
def remove(arr, index):
    for i in range(index, len(arr) - 1): #@loop
        arr[i] = arr[i + 1]              #@shift
    arr.pop()                            #@shrink` },
    search: { js: `
function indexOf(arr, target) {
  for (let i = 0; i < arr.length; i++) { //@loop
    if (arr[i] === target)               //@check
      return i;                          //@hit
  }
  return -1;                             //@miss
}`, py: `
def index_of(arr, target):
    for i in range(len(arr)):            #@loop
        if arr[i] == target:             #@check
            return i                     #@hit
    return -1                            #@miss` },
  },
  full: {
    js: `// Arrays in JS: dynamic, built-in. Let's see the costs of each operation.
const arr = [7, 3, 9, 1, 5];

console.log(arr[2]);          // O(1) access      -> 9
arr.push(42);                 // O(1) amortized   -> append at the end
arr.splice(1, 0, 99);         // O(n) insert      -> shifts everything after index 1
arr.splice(3, 1);             // O(n) remove      -> shifts everything after index 3
console.log(arr.indexOf(3));  // O(n) search -> 2
console.log(arr);

// shift()/unshift() work on the FRONT, so they are O(n) too.
// Time 100k push() vs 100k unshift():
let t = performance.now();
const a = []; for (let i = 0; i < 100000; i++) a.push(i);
console.log('push   ', (performance.now() - t).toFixed(1), 'ms');
t = performance.now();
const b = []; for (let i = 0; i < 100000; i++) b.unshift(i);
console.log('unshift', (performance.now() - t).toFixed(1), 'ms');`,
    py: `# Python lists are dynamic arrays under the hood.
arr = [7, 3, 9, 1, 5]

print(arr[2])            # O(1) access      -> 9
arr.append(42)           # O(1) amortized
arr.insert(1, 99)        # O(n) shifts everything after index 1
arr.pop(3)               # O(n) removal from the middle
print(arr.index(3))      # O(n) search -> 2
print(arr)

# insert(0, x) works on the FRONT -> O(n). Compare with append:
import time
t = time.perf_counter()
a = []
for i in range(50000): a.append(i)
print("append ", round((time.perf_counter() - t) * 1000, 1), "ms")
t = time.perf_counter()
b = []
for i in range(50000): b.insert(0, i)
print("insert0", round((time.perf_counter() - t) * 1000, 1), "ms")`,
  },
  learn: [
    { h: 'The big idea', html: `<p>An array stores items <b>side by side in memory</b>. Because every slot is the same size, the computer finds slot <code>i</code> with one multiplication: <code>address = start + i × size</code>. That is why <code>arr[i]</code> is instant no matter how big the array is.</p><p>The price: if you want to put something in the <i>middle</i>, every item after it has to <b>shift over</b> to make room — watch the amber blocks slide in the animation.</p>` },
    { h: 'When to reach for it', html: `<ul><li>You mostly <b>read by position</b> or loop over everything.</li><li>You add/remove at the <b>end</b> (cheap).</li><li>Avoid it when you constantly insert/remove at the front or middle — look at linked lists, queues, or heaps.</li></ul>` },
    { h: 'What to learn here', html: `<ul><li><b>O(1) access</b> comes from contiguous memory: <code>address = start + i × size</code>.</li><li><b>Dynamic arrays</b> (JS arrays, Python lists) keep spare capacity. When it runs out they allocate a block twice the size and copy everything. Copies are rare, so <code>push</code> is <b>amortized O(1)</b>. Run <b>push</b> on the full starting array to watch it.</li><li>Insert or remove in the middle shifts items: <b>O(n)</b>. At the end it is O(1).</li><li>The array techniques interviews use most: <b>two pointers</b> (reverse, pair sum), <b>sliding window</b>, <b>prefix sums</b>, <b>hash map + one pass</b>, and <b>sort first</b>.</li><li>In-place means O(1) extra space: try <b>reverse in place</b>.</li></ul>` },
  ],
  lang: [
    ['JavaScript', `<code>Array</code> is dynamic and can mix types. <code>push/pop</code> are O(1); <code>shift/unshift/splice</code> are O(n). V8 stores number-only arrays in compact typed storage, which is why they're fast.`],
    ['Python', `<code>list</code> is a dynamic array of pointers. <code>append/pop()</code> are O(1); <code>insert(i, x)</code> and <code>pop(i)</code> are O(n). For a fixed-type numeric array use <code>array.array</code> or NumPy.`],
  ],
  complexity: [['Access arr[i]', 'O(1)'], ['Push / append (end)', 'O(1)*'], ['Insert / remove (middle)', 'O(n)'], ['Search (unsorted)', 'O(n)'], ['Search (sorted, binary search)', 'O(log n)'], ['Resize (copy into a bigger block)', 'O(n), rare']],
  note: '* amortized — occasionally the array doubles its capacity and copies itself.',
  quiz: [
    { q: 'Why is reading arr[1000000] as fast as arr[0]?', o: ['The array is sorted', 'The address is computed directly: start + i × size', 'Browsers cache it', 'It loops quickly'], a: 1, why: 'Contiguous memory + equal slot size means one arithmetic step finds any slot.' },
    { q: 'Inserting at the front of an array of n items costs…', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'All n items shift one slot to the right.' },
    { q: 'A dynamic array doubles its capacity when full. What is the average (amortized) cost of push?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 0, why: 'Each copy of n items buys n more cheap pushes, so the total cost over n pushes is about 2n: O(1) each on average.' },
    { q: 'Reversing an array with two pointers uses how much extra space?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, why: 'Only the two indices l and r: the swaps happen inside the original array.' },
  ],
  create() {
    let uid = 0, cap = 5;
    const items = [];
    // A block of 5 slots, or 10 when the learner's data is longer than that.
    const fill = (values) => { items.length = 0; cap = values.length <= 5 ? 5 : MAX; values.forEach((v, i) => items.push({ id: uid++, v, slot: i, row: 0 })); };
    const setup = () => fill([7, 3, 9, 1, 5]);
    setup();
    const chk = (i, n, msg) => need(Number.isInteger(i) && i >= 0 && i < n, msg || `Index must be between 0 and ${n - 1}`);
    return {
      scene: () => view(items, { cap }),
      reset: setup,
      data: {
        label: 'arr', hint: '1 to 8 whole numbers from -99 to 999.',
        get: () => items.map((x) => x.v).join(', '),
        set(str) { fill(numberList(str, { max: 8, lo: -99 })); },
        random(op) {
          fill(randomList(rnd(4, 7)));
          return op === 'search' ? { value: items[rnd(0, items.length - 1)].v } : undefined;
        },
      },
      run(op, a) {
        const F = [], n = items.length;
        const V = {}; // the variables of the code on the right
        const snap = (msg, tag, o = {}) => F.push(fr(view(items, { cap, ...o }), msg, tag, V));
        // Dynamic-array growth: allocate a block twice the size, copy every item, free the old block.
        const grow = (all = null) => {
          const T = (t) => all || t;
          snap(`The array is <b>full</b>: length ${items.length} = capacity ${cap}. There is no free slot after the last item, because the memory right after the block may belong to something else.`, T('full'), { cls: Object.fromEntries(items.map((x) => [x.id, 'compare'])) });
          const cap2 = cap * 2;
          snap(`Allocate a new block with <b>twice</b> the capacity (${cap2}).`, T('alloc'), { cap2 });
          for (const it of items) {
            it.row = 1;
            Object.assign(V, { i: it.slot });
            snap(`Copy <code>arr[${it.slot}]</code> = ${it.v} into the new block.`, T('copy'), { cap2, cls: { [it.id]: 'active' }, ptrs: [{ name: 'i', slot: it.slot, row: 1 }] });
          }
          snap(`Copied ${items.length} items: this push costs <b>O(n)</b>. Free the old block and use the new one.`, T('swapblock'), { cap2, oldGone: true });
          cap = cap2; items.forEach((it) => (it.row = 0));
          snap(`Capacity is now ${cap}. The next ${cap - items.length} pushes are O(1) again. Doubling means copies are rare, so push is <b>amortized O(1)</b>.`, T('swapblock'));
        };
        switch (op) {
          case 'access': {
            chk(a.index, n);
            Object.assign(V, { index: a.index });
            snap(`We want <code>arr[${a.index}]</code>. The array starts at address <b>${BASE}</b> and every number takes 4 bytes.`, 'addr', { addr: true, ptrs: [{ name: 'i', slot: a.index }] });
            snap(`Address = ${BASE} + ${a.index} × 4 = <b>${BASE + 4 * a.index}</b>. One multiplication and one addition, whatever the length.`, 'addr', { addr: true, ptrs: [{ name: 'i', slot: a.index }], cls: { [items[a.index].id]: 'active' } });
            V['arr[index]'] = items[a.index].v;
            snap(`Jump straight there and read <b>${items[a.index].v}</b>. No loop, so access is <b>O(1)</b>. This is the array's superpower, and why it needs <i>contiguous</i> memory.`, 'read', { addr: true, cls: { [items[a.index].id]: 'found' }, ptrs: [{ name: 'i', slot: a.index }], out: `arr[${a.index}] = ${items[a.index].v}` });
            break;
          }
          case 'push': {
            need(n < MAX, `This demo holds up to ${MAX} items. Remove one first.`);
            Object.assign(V, { value: a.value, length: n, capacity: cap });
            if (n === cap) { grow(); delete V.i; V.capacity = cap; }
            else snap(`Is there a free slot? Length ${n} < capacity ${cap}, so yes.`, 'full');
            const it = { id: uid++, v: a.value, slot: items.length, row: 0 }; items.push(it);
            V.length = items.length;
            snap(`Write <b>${a.value}</b> into index ${it.slot}. No shifting needed, so this step is <b>O(1)</b>.`, 'place', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'insert': {
            need(n < MAX, `This demo holds up to ${MAX} items. Remove one first.`);
            chk(a.index, n + 1, `Index must be between 0 and ${n}`);
            Object.assign(V, { index: a.index, value: a.value, length: n });
            if (n === cap) grow('grow');
            delete V.i; V.length = n + 1;
            snap(`Insert <b>${a.value}</b> at index ${a.index}. First we need an empty slot there, so everything from index ${a.index} on has to move right, starting from the end.`, 'grow', { ptrs: [{ name: 'i', slot: a.index }] });
            for (let k = n - 1; k >= a.index; k--) {
              V.i = k + 1;
              snap(`Shift <code>arr[${k}]</code> (${items[k].v}) one slot to the right.`, 'shift', { cls: { [items[k].id]: 'compare' }, ptrs: [{ name: 'i', slot: k }] });
              items[k].slot = k + 1;
              snap(`Moved ${items[k].v} to index ${k + 1}${k > a.index ? '. Next one to the left' : ''}.`, 'loop', { cls: { [items[k].id]: 'swap' }, ptrs: [{ name: 'i', slot: k }] });
            }
            const it = { id: uid++, v: a.value, slot: a.index, row: 0 }; items.splice(a.index, 0, it);
            snap(`The gap is open: place <b>${a.value}</b> at index ${a.index}. We moved ${n - a.index} item${n - a.index === 1 ? '' : 's'}, so insert is <b>O(n)</b> in the worst case (inserting at the front).`, 'place', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'remove': {
            chk(a.index, n);
            const it = items[a.index];
            Object.assign(V, { index: a.index, length: n });
            snap(`Remove index ${a.index} (value ${it.v}). Arrays can't have holes, so later items must shift left to close the gap.`, 'loop', { cls: { [it.id]: 'swap' }, ptrs: [{ name: 'i', slot: a.index }] });
            items.splice(a.index, 1);
            snap(`${it.v} is gone. Index ${a.index} is now an empty gap.`, 'shift', { ptrs: [{ name: 'i', slot: a.index }] });
            for (let k = a.index; k < items.length; k++) {
              V.i = k;
              snap(`Shift <code>arr[${k + 1}]</code> (${items[k].v}) one slot left.`, 'shift', { cls: { [items[k].id]: 'compare' }, ptrs: [{ name: 'i', slot: k + 1 }] });
              items[k].slot = k;
              snap(`${items[k].v} now sits at index ${k}.`, 'loop', { cls: { [items[k].id]: 'swap' } });
            }
            V.length = items.length;
            snap(`Length shrinks to ${items.length} (capacity stays ${cap}). Cost: ${items.length - a.index} shift${items.length - a.index === 1 ? '' : 's'}, so remove is <b>O(n)</b>. Removing the <i>last</i> item (pop) needs no shifts: O(1).`, 'shrink');
            break;
          }
          case 'search': {
            Object.assign(V, { target: a.value });
            snap(`Look for <b>${a.value}</b>. An unsorted array has no shortcut: check every slot in order.`, 'loop');
            let hit = -1;
            for (let i = 0; i < n; i++) {
              Object.assign(V, { i, 'arr[i]': items[i].v });
              snap(`Check ${i + 1} of ${n}: is <code>arr[${i}]</code> = ${items[i].v} equal to ${a.value}? ${items[i].v === a.value ? 'Yes!' : 'No.'}`, 'check', { cls: { [items[i].id]: items[i].v === a.value ? 'found' : 'compare' }, ptrs: [{ name: 'i', slot: i }] });
              if (items[i].v === a.value) { hit = i; break; }
            }
            if (hit >= 0) snap(`Found <b>${a.value}</b> at index ${hit} after ${hit + 1} check${hit ? 's' : ''}. In the worst case we check all n items: <b>O(n)</b>. A sorted array would allow binary search: O(log n).`, 'hit', { cls: { [items[hit].id]: 'found' }, ptrs: [{ name: 'i', slot: hit }], out: `index ${hit}` });
            else snap(`Checked all ${n} items: <b>${a.value}</b> is not here. Return -1. This is why search is <b>O(n)</b>.`, 'miss', { out: '-1' });
            break;
          }
          case 'reverse': {
            need(n > 0, 'The array is empty. Push a few values first.');
            let l = 0, r = n - 1;
            Object.assign(V, { l, r });
            const P = () => [{ name: 'l', slot: l, cls: 'c1' }, { name: 'r', slot: r, cls: 'c3' }];
            snap(`Reverse in place with <b>two pointers</b>: <code>l</code> at the start, <code>r</code> at the end. No second array, so O(1) extra space.`, 'init', { ptrs: P() });
            while (l < r) {
              const A = items[l], B = items[r];
              Object.assign(V, { l, r });
              snap(`<code>l &lt; r</code> (${l} &lt; ${r}): swap ${A.v} and ${B.v}.`, 'swap', { ptrs: P(), cls: { [A.id]: 'compare', [B.id]: 'compare' } });
              A.slot = r; B.slot = l; items[l] = B; items[r] = A;
              snap(`Swapped. Move both pointers inward.`, 'move', { ptrs: P(), cls: { [A.id]: 'sorted', [B.id]: 'sorted' } });
              l++; r--;
              Object.assign(V, { l, r });
            }
            snap(`The pointers met${l === r ? ` at index ${l} (the middle item stays put)` : ''}. Reversed with ${Math.floor(n / 2)} swap${Math.floor(n / 2) === 1 ? '' : 's'}: time <b>O(n)</b>, space <b>O(1)</b>.`, 'done', { out: 'reversed ✓', cls: Object.fromEntries(items.map((x) => [x.id, 'found'])) });
            break;
          }
        }
        return F;
      },
    };
  },
};
