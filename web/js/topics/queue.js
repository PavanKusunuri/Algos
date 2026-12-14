import { sc, fr, need } from '../kit.js';
const X = (i) => 110 + i * 84, Y = 150, MAX = 9;

function view(items, { cls = {}, out = null, newId = null } = {}) {
  const nodes = [];
  items.forEach((it, i) => nodes.push({ id: 'q' + it.id, shape: 'rect', x: X(i), y: Y, w: 70, h: 62, text: it.v, cls: cls[it.id] || '', fx: it.id === newId ? X(i) + 120 : undefined, fy: Y }));
  nodes.push({ id: 'door-in', shape: 'text', x: X(items.length) + 10, y: 240, text: '← enqueue (back)', cls: 'idx', anchor: 'start' });
  nodes.push({ id: 'door-out', shape: 'text', x: 40, y: 240, text: 'dequeue (front) →', cls: 'idx', anchor: 'start' });
  if (items.length) {
    nodes.push({ id: 'front', shape: 'tag', x: X(0), y: Y - 66, text: 'front', dir: 'down', cls: 'c1' });
    nodes.push({ id: 'rear', shape: 'tag', x: X(items.length - 1), y: Y + 70, text: 'rear', dir: 'up', cls: 'c3' });
  } else nodes.push({ id: 'empty', shape: 'text', x: 430, y: Y, text: '(empty)', cls: 'idx' });
  if (out) nodes.push({ id: 'out', shape: 'text', x: 430, y: 60, text: out, cls: 'big found' });
  return sc(nodes, [], 860, 290);
}

export default {
  id: 'queue', group: 'Data Structures', title: 'Queue', icon: '⇉', color: '#fbbf24',
  tagline: 'First in, first out — a line at the checkout.',
  ops: [
    { id: 'enqueue', label: 'enqueue', args: [{ n: 'value', d: 6 }] },
    { id: 'dequeue', label: 'dequeue', args: [] },
    { id: 'peek', label: 'peek', args: [] },
  ],
  snippets: {
    enqueue: { js: `
enqueue(value) {
  this.items.push(value);       //@add
}`, py: `
def enqueue(self, value):
    self.items.append(value)    #@add` },
    dequeue: { js: `
dequeue() {
  return this.items.shift();    //@remove
  // O(n) on arrays! Use a linked list
  // or two indices for a true O(1).
}`, py: `
from collections import deque

def dequeue(self):              # self.items = deque()
    return self.items.popleft() #@remove
    # O(1) — list.pop(0) would be O(n)` },
    peek: { js: `
peek() {
  return this.items[0];         //@peek
}`, py: `
def peek(self):
    return self.items[0]        #@peek` },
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
    { h: 'The big idea', html: `<p>A queue is a <b>fair line</b>. New items join at the back (<code>enqueue</code>), and the item that has waited longest leaves from the front (<code>dequeue</code>). First in, first out — <b>FIFO</b>.</p><p>Queues keep things in <i>arrival order</i>: print jobs, network packets, tasks for a worker, and level-by-level graph search (BFS) all rely on one.</p>` },
    { h: 'Performance trap', html: `<p>It's tempting to implement a queue with <code>arr.shift()</code> / <code>list.pop(0)</code>. Removing from the <b>front</b> of an array shifts everything — O(n). Use <code>collections.deque</code> in Python, and in JS a head index or linked list when queues get big. Run the playground in Python to see the difference.</p>` },
  ],
  lang: [
    ['JavaScript', `<code>push()</code> + <code>shift()</code> works for small queues. For large ones, track a head index (see the playground) or use a linked list.`],
    ['Python', `Always prefer <code>collections.deque</code>: <code>append()</code> / <code>popleft()</code> are O(1). There's also <code>queue.Queue</code> for thread-safe producer/consumer code.`],
  ],
  complexity: [['enqueue', 'O(1)'], ['dequeue (linked list / deque)', 'O(1)'], ['dequeue (array.shift)', 'O(n)'], ['peek', 'O(1)']],
  quiz: [
    { q: 'Enqueue A, B, C then dequeue once. What comes out?', o: ['A', 'B', 'C', 'Depends on size'], a: 0, why: 'FIFO — A arrived first so it leaves first.' },
    { q: 'In Python, which gives an O(1) dequeue?', o: ['list.pop(0)', 'list.remove(x)', 'deque.popleft()', 'sorted(list)'], a: 2, why: 'deque is built for fast operations at both ends.' },
  ],
  create() {
    let uid = 0, items;
    const setup = () => { uid = 0; items = [3, 7, 1].map((v) => ({ id: uid++, v })); };
    setup();
    return {
      scene: () => view(items),
      reset: setup,
      run(op, a) {
        const F = [], snap = (msg, tag, o) => F.push(fr(view(items, o), msg, tag));
        switch (op) {
          case 'enqueue': {
            need(items.length < MAX, `The queue is full (${MAX} in this demo) — dequeue first.`);
            const it = { id: uid++, v: a.value }; items.push(it);
            snap(`<b>${a.value}</b> joins the <b>back</b> of the line. <code>rear</code> moves to it. <b>O(1)</b>.`, 'add', { newId: it.id, cls: { [it.id]: 'found' } });
            break;
          }
          case 'dequeue': {
            if (!items.length) { snap(`The queue is empty — nobody to serve.`, 'remove'); break; }
            const it = items[0];
            snap(`Serve the <b>front</b> of the line: <b>${it.v}</b> has waited longest.`, 'remove', { cls: { [it.id]: 'swap' } });
            items.shift();
            snap(`<b>${it.v}</b> leaves. Everyone else moves up one place and the next item becomes <code>front</code>.`, 'remove', { out: 'dequeued → ' + it.v });
            break;
          }
          case 'peek': {
            if (!items.length) { snap(`Empty queue.`, 'peek'); break; }
            snap(`Peek: the next to be served is <b>${items[0].v}</b> — it stays in the queue.`, 'peek', { cls: { [items[0].id]: 'active' } });
            break;
          }
        }
        return F;
      },
    };
  },
};
