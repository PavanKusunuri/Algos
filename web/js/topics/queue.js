import { sc, fr, need, rnd, numberList, randomList } from '../kit.js';
const X = (i) => 110 + i * 84, Y = 140, MAX = 8;

// The line view: items in arrival order, front/rear tags, size, and what has been served so far.
function view(items, { cls = {}, out = null, newId = null, served = [], size = true } = {}) {
  const nodes = [];
  items.forEach((it, i) => nodes.push({ id: 'q' + it.id, shape: 'rect', x: X(i), y: Y, w: 70, h: 62, text: it.v, cls: cls[it.id] || '', fx: it.id === newId ? X(i) + 140 : undefined, fy: Y }));
  nodes.push({ id: 'door-in', shape: 'text', x: Math.max(180, Math.min(X(items.length) - 20, 700)), y: Y + 4, text: '← enqueue (back)', cls: 'idx', anchor: 'start' });
  nodes.push({ id: 'door-out', shape: 'text', x: 18, y: Y + 4, text: 'out ←', cls: 'idx', anchor: 'start' });
  if (items.length) {
    nodes.push({ id: 'front', shape: 'tag', x: X(0), y: Y - 64, text: 'front', dir: 'down', cls: 'c1' });
    nodes.push({ id: 'rear', shape: 'tag', x: X(items.length - 1), y: Y + 66, text: 'rear', dir: 'up', cls: 'c3' });
  } else nodes.push({ id: 'empty', shape: 'text', x: 430, y: Y, text: '(empty queue)', cls: 'idx' });
  if (size) nodes.push({ id: 'size', shape: 'text', x: 840, y: 26, text: `size = ${items.length}`, cls: 'idx', anchor: 'end' });
  if (served.length) {
    nodes.push({ id: 'slbl', shape: 'text', x: 18, y: 262, text: 'served in order:', cls: 'idx', anchor: 'start' });
    served.forEach((s, i) => nodes.push({ id: 'q' + s.id, shape: 'rect', x: 170 + i * 52, y: 262, w: 44, h: 36, text: s.v, cls: 'sorted', fs: 15 }));
  }
  if (out) nodes.push({ id: 'out', shape: 'text', x: 430, y: 40, text: out, cls: 'big found' });
  return sc(nodes, [], 860, served.length ? 300 : 270);
}

// The circular-buffer view: a fixed array of slots, head and tail indices that wrap around.
const CAP = 6, RX = (i) => 160 + i * 100;
function ring(slots, head, tail, count, { cls = {}, out = null } = {}) {
  const nodes = [];
  slots.forEach((v, i) => {
    nodes.push({ id: 's' + i, shape: 'rect', x: RX(i), y: 130, w: 80, h: 60, text: v ?? '', cls: (v == null ? 'dim ' : '') + (cls[i] || '') });
    nodes.push({ id: 'si' + i, shape: 'text', x: RX(i), y: 174, text: 'slot ' + i, cls: 'idx', fs: 11 });
  });
  nodes.push({ id: 'head', shape: 'tag', x: RX(head), y: 72, text: 'head', dir: 'down', cls: 'c1' });
  nodes.push({ id: 'tail', shape: 'tag', x: RX(tail), y: 214, text: 'tail (next free)', dir: 'up', cls: 'c3' });
  nodes.push({ id: 'cnt', shape: 'text', x: 840, y: 26, text: `count = ${count} / ${CAP}`, cls: 'idx', anchor: 'end' });
  nodes.push({ id: 'wrap', shape: 'text', x: 430, y: 272, text: 'next index = (i + 1) % ' + CAP + '  → slot 5 wraps to slot 0', cls: 'idx' });
  if (out) nodes.push({ id: 'out', shape: 'text', x: 430, y: 30, text: out, cls: 'big found' });
  return sc(nodes, [], 860, 290);
}

export default {
  id: 'queue', group: 'Data Structures', title: 'Queue', icon: '⇉', color: '#fbbf24',
  tagline: 'First in, first out — a line at the checkout.',
  ops: [
    { id: 'enqueue', label: 'enqueue', args: [{ n: 'value', d: 6 }] },
    { id: 'dequeue', label: 'dequeue', args: [] },
    { id: 'peek', label: 'peek', args: [] },
    { id: 'drain', label: 'serve everyone', args: [] },
    { id: 'circular', label: 'circular buffer', args: [] },
  ],
  intro: `A queue is a line: join at the <b>back</b>, leave from the <b>front</b>. Pick an operation and press <b>Run</b>. Try <b>serve everyone</b> to see FIFO order, and <b>circular buffer</b> to see how a fixed array gives O(1) at both ends.`,
  snippets: {
    enqueue: { js: `
enqueue(value) {
  this.items[this.tail] = value; //@add
  this.tail++;                   //@rear
}`, py: `
def enqueue(self, value):
    self.items.append(value)     #@add
    # deque.append is O(1)       #@rear` },
    dequeue: { js: `
dequeue() {
  if (this.isEmpty()) return;    //@empty
  const value = this.items[this.head]; //@read
  delete this.items[this.head];
  this.head++;                   //@remove
  return value;                  //@done
}
// items.shift() also works, but it
// moves every item left: O(n).  //@shift`, py: `
def dequeue(self):
    if not self.items:           #@empty
        return None
    value = self.items[0]        #@read
    self.items.popleft()         #@remove
    return value                 #@done
# list.pop(0) moves every item: O(n)  #@shift` },
    peek: { js: `
peek() {
  if (this.isEmpty()) return;    //@empty
  return this.items[this.head];  //@peek
}`, py: `
def peek(self):
    if not self.items:           #@empty
        return None
    return self.items[0]         #@peek` },
    drain: { js: `
const served = [];
while (!q.isEmpty()) {           //@loop
  served.push(q.dequeue());      //@remove
}
// served is in arrival order    //@done`, py: `
served = []
while q:                         #@loop
    served.append(q.popleft())   #@remove
# served is in arrival order     #@done` },
    circular: { js: `
class RingQueue {
  constructor(cap) {
    this.a = new Array(cap);
    this.head = 0; this.tail = 0; this.count = 0;
  }
  enqueue(x) {
    if (this.count === this.a.length) throw 'full'; //@full
    this.a[this.tail] = x;                         //@add
    this.tail = (this.tail + 1) % this.a.length;   //@wrap
    this.count++;
  }
  dequeue() {
    const x = this.a[this.head];                   //@read
    this.a[this.head] = undefined;
    this.head = (this.head + 1) % this.a.length;   //@remove
    this.count--;
    return x;
  }
}`, py: `
class RingQueue:
    def __init__(self, cap):
        self.a = [None] * cap
        self.head = self.tail = self.count = 0

    def enqueue(self, x):
        if self.count == len(self.a):              #@full
            raise OverflowError("full")
        self.a[self.tail] = x                      #@add
        self.tail = (self.tail + 1) % len(self.a)  #@wrap
        self.count += 1

    def dequeue(self):
        x = self.a[self.head]                      #@read
        self.a[self.head] = None
        self.head = (self.head + 1) % len(self.a)  #@remove
        self.count -= 1
        return x` },
  },
  full: {
    js: `// A queue with O(1) dequeue: keep a head index instead of shifting.
class Queue {
  constructor() { this.items = {}; this.head = 0; this.tail = 0; }
  enqueue(x) { this.items[this.tail++] = x; }
  dequeue() {
    if (this.head === this.tail) return undefined;
    const x = this.items[this.head];
    delete this.items[this.head++];
    return x;
  }
  peek() { return this.items[this.head]; }
  get size() { return this.tail - this.head; }
}

const q = new Queue();
['a', 'b', 'c'].forEach((x) => q.enqueue(x));
console.log(q.dequeue(), q.dequeue(), q.size);   // a b 1

// Real-world: print jobs, BFS, task schedulers, message brokers.
// Simulate a printer:
const jobs = new Queue();
['report.pdf', 'photo.png', 'notes.txt'].forEach((j) => jobs.enqueue(j));
while (jobs.size) console.log('printing', jobs.dequeue());`,
    py: `from collections import deque

q = deque()
q.append("a"); q.append("b"); q.append("c")      # enqueue
print(q.popleft(), q.popleft(), len(q))          # a b 1  (dequeue is O(1))

# Real-world: print jobs, BFS, task schedulers, message brokers.
jobs = deque(["report.pdf", "photo.png", "notes.txt"])
while jobs:
    print("printing", jobs.popleft())

# Careful: a plain list works but list.pop(0) is O(n).
import time
big = list(range(30000))
t = time.perf_counter()
while big: big.pop(0)
print("list.pop(0):", round((time.perf_counter() - t) * 1000), "ms")
big = deque(range(30000))
t = time.perf_counter()
while big: big.popleft()
print("deque.popleft():", round((time.perf_counter() - t) * 1000), "ms")`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A queue is a <b>fair line</b>. New items join at the back (<code>enqueue</code>), and the item that has waited longest leaves from the front (<code>dequeue</code>). First in, first out: <b>FIFO</b>.</p><p>Queues keep things in <i>arrival order</i>: print jobs, network packets, tasks for a worker, and level-by-level graph search (BFS) all rely on one.</p>` },
    { h: 'What to learn here', html: `<ul><li>The four operations, <code>enqueue</code>, <code>dequeue</code>, <code>peek</code> and <code>isEmpty</code>, are all <b>O(1)</b> when the queue is built right.</li><li>Why <code>array.shift()</code> / <code>list.pop(0)</code> is a trap: it moves every other item, so it costs O(n).</li><li>Two O(1) designs: a <b>head index</b> (or linked list), and a <b>circular buffer</b> where indices wrap with <code>% capacity</code>.</li><li>Where queues show up in interviews: <b>BFS</b> (level order, shortest path in an unweighted grid), sliding-window maximum (a deque), and "implement a queue with two stacks".</li></ul>` },
    { h: 'Performance trap', html: `<p>Removing from the <b>front</b> of an array shifts everything, which is O(n). Run <b>dequeue</b> above to see the items that would have to move. Use <code>collections.deque</code> in Python, and in JS a head index, a linked list or a ring buffer when queues get big. Run the playground in Python to time the difference.</p>` },
    { h: 'Circular buffer', html: `<p>A ring buffer stores the queue in a fixed array of size <code>cap</code>. <code>head</code> points at the front item and <code>tail</code> at the next free slot. Both only move forward, and when they pass the end they wrap to slot 0 with <code>(i + 1) % cap</code>. Nothing is ever shifted, so every operation is O(1) and no memory is allocated. Keyboard buffers, audio streams and network cards all use one.</p>` },
  ],
  lang: [
    ['JavaScript', `<code>push()</code> + <code>shift()</code> works for small queues, but <code>shift()</code> is O(n). For large ones, track a head index (see the playground), use a linked list, or a ring buffer.`],
    ['Python', `Always prefer <code>collections.deque</code>: <code>append()</code> / <code>popleft()</code> are O(1). There's also <code>queue.Queue</code> for thread-safe producer/consumer code.`],
  ],
  complexity: [['enqueue', 'O(1)'], ['dequeue (head index / deque / ring)', 'O(1)'], ['dequeue (array.shift)', 'O(n)'], ['peek', 'O(1)'], ['search for a value', 'O(n)'], ['space', 'O(n)']],
  quiz: [
    { q: 'Enqueue A, B, C then dequeue once. What comes out?', o: ['A', 'B', 'C', 'Depends on size'], a: 0, why: 'FIFO: A arrived first so it leaves first.' },
    { q: 'In Python, which gives an O(1) dequeue?', o: ['list.pop(0)', 'list.remove(x)', 'deque.popleft()', 'sorted(list)'], a: 2, why: 'deque is built for fast operations at both ends. list.pop(0) moves every other element.' },
    { q: 'A ring buffer has capacity 6 and tail = 5. After one enqueue, where does tail point?', o: ['6', '0', '5', 'It throws'], a: 1, why: '(5 + 1) % 6 = 0: the index wraps around to the start of the array.' },
    { q: 'Which interview technique is built on a queue?', o: ['Binary search', 'Breadth-first search', 'Two pointers', 'Quick sort'], a: 1, why: 'BFS visits nodes in the order they were discovered, which is exactly FIFO.' },
  ],
  create() {
    let uid = 0, items;
    const fill = (values) => { uid = 0; items = values.map((v) => ({ id: uid++, v })); };
    const setup = () => fill([3, 7, 1, 9]);
    setup();
    return {
      scene: () => view(items),
      reset: setup,
      data: {
        ops: ['enqueue', 'dequeue', 'peek', 'drain'], label: 'queue (front to back)', hint: 'Up to 7 whole numbers. Leave it empty to start with an empty queue.',
        get: () => items.map((x) => x.v).join(', '),
        set(str) { fill(numberList(str, { min: 0, max: MAX - 1 })); },
        random() { fill(randomList(rnd(2, 6))); },
      },
      run(op, a) {
        const V = {};
        const F = [], snap = (msg, tag, o) => F.push(fr(view(items, o), msg, tag, V));
        switch (op) {
          case 'enqueue': {
            need(items.length < MAX, `The queue is full (${MAX} in this demo). Dequeue first.`);
            const it = { id: uid++, v: a.value };
            items.push(it);
            Object.assign(V, { value: a.value, size: items.length });
            snap(`<b>${a.value}</b> arrives and goes to the <b>back</b> of the line, behind ${items.length > 1 ? `<b>${items[items.length - 2].v}</b>` : 'nobody'}. Nobody else moves.`, 'add', { newId: it.id, cls: { [it.id]: 'new' } });
            snap(`<code>rear</code> now points at <b>${a.value}</b> and the size is ${items.length}. One write, so enqueue is <b>O(1)</b>.`, 'rear', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'dequeue': {
            if (!items.length) { snap(`The queue is empty: nobody to serve. Always check <code>isEmpty()</code> first.`, 'empty'); break; }
            const it = items[0];
            V.size = items.length;
            snap(`Check the queue isn't empty: it has ${items.length} item${items.length > 1 ? 's' : ''}.`, 'empty');
            V.front = it.v;
            snap(`Read the <b>front</b>: <b>${it.v}</b> has waited longest, so it is served first.`, 'read', { cls: { [it.id]: 'active' } });
            if (items.length > 1) snap(`Warning: with <code>items.shift()</code> the other ${items.length - 1} item${items.length > 2 ? 's' : ''} would each move one slot left. That is <b>O(n)</b>.`, 'shift', { cls: { [it.id]: 'active', ...Object.fromEntries(items.slice(1).map((x) => [x.id, 'compare'])) } });
            items.shift();
            Object.assign(V, { item: it.v, front: items[0]?.v, size: items.length });
            snap(`Instead, move the <code>head</code> index forward by one. <b>${it.v}</b> is gone and ${items.length ? `<b>${items[0].v}</b> is the new front` : 'the queue is now empty'}. <b>O(1)</b>.`, 'remove', { out: 'dequeued → ' + it.v, cls: items.length ? { [items[0].id]: 'found' } : {} });
            snap(`Return <b>${it.v}</b>.`, 'done', { out: 'dequeued → ' + it.v });
            break;
          }
          case 'peek': {
            if (!items.length) { snap(`Empty queue: there is nothing to peek at.`, 'empty'); break; }
            Object.assign(V, { front: items[0].v, size: items.length });
            snap(`The queue isn't empty, so there is a front item.`, 'empty');
            snap(`Peek returns <b>${items[0].v}</b>, the next to be served. Unlike dequeue, it stays in the queue.`, 'peek', { cls: { [items[0].id]: 'active' } });
            break;
          }
          case 'drain': {
            if (!items.length) { snap(`The queue is empty: nothing to serve. Enqueue a few values first.`, 'loop'); break; }
            const served = [];
            const order = items.map((x) => x.v).join(', ');
            snap(`Serve everyone. The arrival order was ${order}.`, 'loop', { served });
            while (items.length) {
              const it = items[0];
              Object.assign(V, { item: it.v, size: items.length, served: served.map((x) => x.v) });
              snap(`${items.length} left. Front is <b>${it.v}</b>.`, 'loop', { served, cls: { [it.id]: 'active' } });
              items.shift(); served.push(it);
              Object.assign(V, { size: items.length, served: served.map((x) => x.v) });
              snap(`Dequeue <b>${it.v}</b> and add it to the served list (${served.length} served).`, 'remove', { served });
            }
            snap(`Done. Served order ${served.map((x) => x.v).join(', ')} matches the arrival order: <b>first in, first out</b>. This is exactly how BFS visits nodes.`, 'done', { served, out: 'FIFO ✓' });
            break;
          }
          case 'circular': {
            const slots = new Array(CAP).fill(null);
            let head = 0, tail = 0, count = 0;
            const R = (msg, tag, o) => F.push(fr(ring(slots, head, tail, count, o), msg, tag, { head, tail, count }));
            R(`A ring buffer of capacity ${CAP}. <code>head</code> is the front, <code>tail</code> the next free slot. Both start at 0.`, 'add');
            const enq = (v) => {
              slots[tail] = v;
              R(`Enqueue <b>${v}</b>: write it into slot ${tail}.`, 'add', { cls: { [tail]: 'new' } });
              const old = tail; tail = (tail + 1) % CAP; count++;
              R(`<code>tail = (${old} + 1) % ${CAP} = ${tail}</code>${old === CAP - 1 ? ': it <b>wrapped</b> back to slot 0!' : '.'}`, 'wrap', { cls: { [old]: 'found' } });
            };
            const deq = () => {
              const v = slots[head];
              R(`Dequeue: read slot ${head}, which holds <b>${v}</b>.`, 'read', { cls: { [head]: 'active' } });
              slots[head] = null; const old = head; head = (head + 1) % CAP; count--;
              R(`Clear slot ${old} and move <code>head</code> to ${head}${old === CAP - 1 ? ' (wrapped)' : ''}. Nothing shifted: O(1).`, 'remove', { out: 'dequeued → ' + v });
            };
            [10, 20, 30, 40, 50].forEach(enq);
            deq(); deq();
            R(`Slots 0 and 1 are free again, but <code>tail</code> is at 5. A plain array would be stuck here.`, 'wrap', { cls: { 0: 'compare', 1: 'compare' } });
            [60, 70].forEach(enq);
            R(`The queue reads ${[...Array(count)].map((_, k) => slots[(head + k) % CAP]).join(', ')} from <code>head</code> around to <code>tail</code>. The free slots were reused without moving anything.`, 'wrap', { out: 'reused ✓' });
            [80].forEach(enq);
            R(`Now count = ${CAP}: the buffer is full. The next enqueue must throw (or grow the array).`, 'full', { out: 'full' });
            break;
          }
        }
        return F;
      },
    };
  },
};
