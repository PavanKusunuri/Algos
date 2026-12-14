import { sc, fr, need } from '../kit.js';
const X = (s) => 80 + s * 78, Y = 140, MAX = 9;

function view(items, { cls = {}, ptrs = [] } = {}) {
  const nodes = []; let max = -1;
  for (const it of items) {
    max = Math.max(max, it.slot);
    nodes.push({ id: 'c' + it.id, shape: 'rect', x: X(it.slot), y: Y, w: 64, h: 64, text: it.v, cls: cls[it.id] || '' });
  }
  for (let s = 0; s <= max; s++) nodes.push({ id: 'i' + s, shape: 'text', x: X(s), y: Y + 52, text: s, cls: 'idx' });
  ptrs.forEach((p) => nodes.push({ id: 'p' + p.name, shape: 'tag', x: X(p.slot), y: Y + 94, text: p.name, dir: 'up', cls: p.cls || 'c1' }));
  return sc(nodes, [], 860, 260);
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
  ],
  snippets: {
    access: { js: `
function get(arr, index) {
  return arr[index];            //@read
}`, py: `
def get(arr, index):
    return arr[index]           #@read` },
    push: { js: `
function push(arr, value) {
  arr[arr.length] = value;      //@place
  // same as arr.push(value)
}`, py: `
def push(arr, value):
    arr.append(value)           #@place` },
    insert: { js: `
function insert(arr, index, value) {
  arr.length++;                          //@grow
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
  ],
  lang: [
    ['JavaScript', `<code>Array</code> is dynamic and can mix types. <code>push/pop</code> are O(1); <code>shift/unshift/splice</code> are O(n). V8 stores number-only arrays in compact typed storage, which is why they're fast.`],
    ['Python', `<code>list</code> is a dynamic array of pointers. <code>append/pop()</code> are O(1); <code>insert(i, x)</code> and <code>pop(i)</code> are O(n). For a fixed-type numeric array use <code>array.array</code> or NumPy.`],
  ],
  complexity: [['Access arr[i]', 'O(1)'], ['Push / append (end)', 'O(1)*'], ['Insert / remove (middle)', 'O(n)'], ['Search (unsorted)', 'O(n)']],
  note: '* amortized — occasionally the array doubles its capacity and copies itself.',
  quiz: [
    { q: 'Why is reading arr[1000000] as fast as arr[0]?', o: ['The array is sorted', 'The address is computed directly: start + i × size', 'Browsers cache it', 'It loops quickly'], a: 1, why: 'Contiguous memory + equal slot size means one arithmetic step finds any slot.' },
    { q: 'Inserting at the front of an array of n items costs…', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'All n items shift one slot to the right.' },
  ],
  create() {
    let uid = 0;
    const items = [7, 3, 9, 1, 5].map((v, i) => ({ id: uid++, v, slot: i }));
    const chk = (i, n, msg) => need(Number.isInteger(i) && i >= 0 && i < n, msg || `Index must be between 0 and ${n - 1}`);
    return {
      scene: () => view(items),
      reset() { items.length = 0; [7, 3, 9, 1, 5].forEach((v, i) => items.push({ id: uid++, v, slot: i })); },
      run(op, a) {
        const F = [], n = items.length;
        const snap = (msg, tag, o) => F.push(fr(view(items, o), msg, tag));
        switch (op) {
          case 'access': {
            chk(a.index, n);
            snap(`We want <code>arr[${a.index}]</code>.`, 'read', { ptrs: [{ name: 'i', slot: a.index }] });
            snap(`Jump straight to slot ${a.index}: <code>start + ${a.index} × size</code>. Value = <b>${items[a.index].v}</b>. One step, no looping → <b>O(1)</b>.`, 'read', { cls: { [items[a.index].id]: 'found' }, ptrs: [{ name: 'i', slot: a.index }] });
            break;
          }
          case 'push': {
            need(n < MAX, `This demo holds up to ${MAX} items — remove one first.`);
            const it = { id: uid++, v: a.value, slot: n }; items.push(it);
            snap(`Write <b>${a.value}</b> into the next free slot (index ${n}). No shifting needed → <b>O(1)</b>.`, 'place', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'insert': {
            need(n < MAX, `This demo holds up to ${MAX} items — remove one first.`);
            chk(a.index, n + 1, `Index must be between 0 and ${n}`);
            snap(`Insert <b>${a.value}</b> at index ${a.index}. First we need an empty slot, so everything from index ${a.index} on has to move right.`, 'grow', { ptrs: [{ name: 'i', slot: a.index }] });
            for (let k = n - 1; k >= a.index; k--) {
              snap(`Shift <code>arr[${k}]</code> (${items[k].v}) one slot to the right.`, 'shift', { cls: { [items[k].id]: 'compare' }, ptrs: [{ name: 'i', slot: k }] });
              items[k].slot = k + 1;
              snap(`Moved ${items[k].v} to index ${k + 1}.`, 'loop', { cls: { [items[k].id]: 'swap' }, ptrs: [{ name: 'i', slot: k }] });
            }
            const it = { id: uid++, v: a.value, slot: a.index }; items.splice(a.index, 0, it);
            snap(`The gap is open — place <b>${a.value}</b> at index ${a.index}. We moved ${n - a.index} items → <b>O(n)</b> in the worst case.`, 'place', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'remove': {
            chk(a.index, n);
            const it = items[a.index];
            snap(`Remove index ${a.index} (value ${it.v}). The hole must be closed by shifting later items left.`, 'loop', { cls: { [it.id]: 'swap' }, ptrs: [{ name: 'i', slot: a.index }] });
            items.splice(a.index, 1);
            snap(`${it.v} is gone — now there's a gap at index ${a.index}.`, 'shift', { ptrs: [{ name: 'i', slot: a.index }] });
            for (let k = a.index; k < items.length; k++) {
              snap(`Shift <code>arr[${k + 1}]</code> (${items[k].v}) one slot left.`, 'shift', { cls: { [items[k].id]: 'compare' } });
              items[k].slot = k;
              snap(`Moved ${items[k].v} to index ${k}.`, 'loop', { cls: { [items[k].id]: 'swap' } });
            }
            snap(`Length shrinks by one. Cost: ${items.length - a.index} shifts → <b>O(n)</b>.`, 'shrink');
            break;
          }
          case 'search': {
            snap(`Look for <b>${a.value}</b>. An unsorted array has no shortcut — check every slot in order.`, 'loop');
            let hit = -1;
            for (let i = 0; i < n; i++) {
              snap(`Is <code>arr[${i}]</code> = ${items[i].v} equal to ${a.value}?`, 'check', { cls: { [items[i].id]: 'compare' }, ptrs: [{ name: 'i', slot: i }] });
              if (items[i].v === a.value) { hit = i; break; }
            }
            if (hit >= 0) snap(`Found <b>${a.value}</b> at index ${hit} after ${hit + 1} check${hit ? 's' : ''}.`, 'hit', { cls: { [items[hit].id]: 'found' }, ptrs: [{ name: 'i', slot: hit }] });
            else snap(`Checked all ${n} items — <b>${a.value}</b> is not here. Return -1. This is why search is <b>O(n)</b>.`, 'miss');
            break;
          }
        }
        return F;
      },
    };
  },
};
