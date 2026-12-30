import { sc, fr, need, rnd, numberList, randomList } from '../kit.js';
const X = (s) => 80 + s * 108, Y = 170, MAX = 7;

// items: [{id,v,slot,dy,next}] next = id | 'nil' | null.  ptrs: [{name, id, up, cls}]
function view(items, headId, { cls = {}, ptrs = [] } = {}) {
  const nodes = [], edges = [], by = new Map(items.map((i) => [i.id, i]));
  const n = items.filter((i) => !i.dy).length;
  for (const it of items) nodes.push({ id: 'n' + it.id, shape: 'rect', x: X(it.slot), y: Y + (it.dy || 0), w: 66, h: 50, text: it.v, cls: cls[it.id] || (it.cls || '') });
  nodes.push({ id: 'nil', shape: 'rect', x: X(n) , y: Y, w: 56, h: 34, text: 'null', cls: 'nil', fs: 13 });
  for (const it of items) {
    if (it.next == null) continue;
    const to = it.next === 'nil' ? 'nil' : 'n' + it.next;
    const tgt = it.next === 'nil' ? { slot: n } : by.get(it.next);
    edges.push({ id: 'e' + it.id, a: 'n' + it.id, b: to, bend: tgt && tgt.slot < it.slot ? -48 : 0, cls: it.ecls || '' });
  }
  const lane = new Map();
  for (const p of [{ name: 'head', id: headId, cls: 'c1', up: true }, ...ptrs]) {
    if (p.id == null) continue;
    const t = by.get(p.id); if (!t) continue;
    const up = p.up !== false; const k = (lane.get(p.id + up) || 0); lane.set(p.id + up, k + 1);
    nodes.push({ id: 'p' + p.name, shape: 'tag', x: X(t.slot), y: Y + (t.dy || 0) + (up ? -52 - k * 30 : 52 + k * 30), text: p.name, dir: up ? 'down' : 'up', cls: p.cls || 'c2' });
  }
  return sc(nodes, edges, 900, 300);
}

export default {
  id: 'linkedlist', group: 'Data Structures', title: 'Linked List', icon: '⛓', color: '#a78bfa',
  tagline: 'Nodes chained by pointers — cheap to splice, no random access.',
  ops: [
    { id: 'append', label: 'append', args: [{ n: 'value', d: 8 }] },
    { id: 'prepend', label: 'prepend', args: [{ n: 'value', d: 8 }] },
    { id: 'insertAt', label: 'insert at', args: [{ n: 'index', d: 2 }, { n: 'value', d: 8 }] },
    { id: 'removeAt', label: 'remove at', args: [{ n: 'index', d: 1 }] },
    { id: 'find', label: 'find', args: [{ n: 'value', d: 9 }] },
    { id: 'reverse', label: 'reverse', args: [] },
  ],
  snippets: {
    append: { js: `
append(value) {
  const node = new Node(value);          //@create
  if (!this.head) { this.head = node; return; }
  let curr = this.head;                  //@start
  while (curr.next) {                    //@walk
    curr = curr.next;                    //@step
  }
  curr.next = node;                      //@link
}`, py: `
def append(self, value):
    node = Node(value)                   #@create
    if not self.head:
        self.head = node
        return
    curr = self.head                     #@start
    while curr.next:                     #@walk
        curr = curr.next                 #@step
    curr.next = node                     #@link` },
    prepend: { js: `
prepend(value) {
  const node = new Node(value);          //@create
  node.next = this.head;                 //@link
  this.head = node;                      //@head
}`, py: `
def prepend(self, value):
    node = Node(value)                   #@create
    node.next = self.head                #@link
    self.head = node                     #@head` },
    insertAt: { js: `
insertAt(index, value) {
  if (index === 0) return this.prepend(value);
  let prev = this.head;                  //@start
  for (let i = 0; i < index - 1; i++) {  //@walk
    prev = prev.next;                    //@step
  }
  const node = new Node(value);          //@create
  node.next = prev.next;                 //@link
  prev.next = node;                      //@link2
}`, py: `
def insert_at(self, index, value):
    if index == 0:
        return self.prepend(value)
    prev = self.head                     #@start
    for _ in range(index - 1):           #@walk
        prev = prev.next                 #@step
    node = Node(value)                   #@create
    node.next = prev.next                #@link
    prev.next = node                     #@link2` },
    removeAt: { js: `
removeAt(index) {
  if (index === 0) { this.head = this.head.next; return; } //@head
  let prev = this.head;                  //@start
  for (let i = 0; i < index - 1; i++) {  //@walk
    prev = prev.next;                    //@step
  }
  prev.next = prev.next.next;            //@skip
}`, py: `
def remove_at(self, index):
    if index == 0:
        self.head = self.head.next       #@head
        return
    prev = self.head                     #@start
    for _ in range(index - 1):           #@walk
        prev = prev.next                 #@step
    prev.next = prev.next.next           #@skip` },
    find: { js: `
find(value) {
  let curr = this.head;                  //@start
  while (curr) {                         //@walk
    if (curr.value === value) return curr; //@check
    curr = curr.next;                    //@step
  }
  return null;                           //@miss
}`, py: `
def find(self, value):
    curr = self.head                     #@start
    while curr:                          #@walk
        if curr.value == value:          #@check
            return curr
        curr = curr.next                 #@step
    return None                          #@miss` },
    reverse: { js: `
reverse() {
  let prev = null, curr = this.head;     //@start
  while (curr) {                         //@walk
    const next = curr.next;              //@save
    curr.next = prev;                    //@flip
    prev = curr;                         //@advance
    curr = next;                         //@advance
  }
  this.head = prev;                      //@head
}`, py: `
def reverse(self):
    prev, curr = None, self.head         #@start
    while curr:                          #@walk
        nxt = curr.next                  #@save
        curr.next = prev                 #@flip
        prev, curr = curr, nxt           #@advance
    self.head = prev                     #@head` },
  },
  full: {
    js: `class Node {
  constructor(value) { this.value = value; this.next = null; }
}

class LinkedList {
  constructor() { this.head = null; this.size = 0; }

  prepend(value) {
    const node = new Node(value);
    node.next = this.head;
    this.head = node;
    this.size++;
  }

  append(value) {
    const node = new Node(value);
    this.size++;
    if (!this.head) { this.head = node; return; }
    let curr = this.head;
    while (curr.next) curr = curr.next;
    curr.next = node;
  }

  reverse() {
    let prev = null, curr = this.head;
    while (curr) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }
    this.head = prev;
  }

  toArray() {
    const out = [];
    for (let c = this.head; c; c = c.next) out.push(c.value);
    return out;
  }
}

const list = new LinkedList();
[3, 7, 9].forEach((v) => list.append(v));
list.prepend(1);
console.log(list.toArray());   // [1, 3, 7, 9]
list.reverse();
console.log(list.toArray());   // [9, 7, 3, 1]`,
    py: `class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


class LinkedList:
    def __init__(self):
        self.head = None
        self.size = 0

    def prepend(self, value):
        node = Node(value)
        node.next = self.head
        self.head = node
        self.size += 1

    def append(self, value):
        node = Node(value)
        self.size += 1
        if not self.head:
            self.head = node
            return
        curr = self.head
        while curr.next:
            curr = curr.next
        curr.next = node

    def reverse(self):
        prev, curr = None, self.head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev, curr = curr, nxt
        self.head = prev

    def __iter__(self):
        curr = self.head
        while curr:
            yield curr.value
            curr = curr.next


lst = LinkedList()
for v in (3, 7, 9):
    lst.append(v)
lst.prepend(1)
print(list(lst))     # [1, 3, 7, 9]
lst.reverse()
print(list(lst))     # [9, 7, 3, 1]`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A linked list is a chain of small <b>node</b> objects. Each node stores a value and a <b>pointer</b> (reference) to the next node. The list itself only remembers the <code>head</code> — the first node.</p><p>Nodes can live anywhere in memory, so adding or removing one only means <b>re-wiring a couple of pointers</b> — no shifting. The trade-off: to reach item #5 you must <b>walk</b> through items #0–#4.</p>` },
    { h: 'Pointer surgery', html: `<p>Almost every linked-list bug is about the <b>order</b> of pointer updates. To insert after <code>prev</code>: first point the <i>new</i> node at <code>prev.next</code>, <i>then</i> point <code>prev</code> at the new node. Reverse the order and you lose the rest of the list! Run <b>insert at</b> and watch the order.</p>` },
    { h: 'What to learn here', html: `<ul><li>Access by position is <b>O(n)</b> (walk from the head), but inserting or removing at a node you already hold is <b>O(1)</b>: just re-point arrows.</li><li>Save <code>next</code> before you change <code>curr.next</code>, or you lose the rest of the list. Run <b>reverse</b> to see why.</li><li>A <b>dummy head</b> node removes special cases for an empty list or changing the head (merge two lists, remove nth from end).</li><li>The interview toolkit: reverse (iterative and recursive), <b>fast &amp; slow pointers</b> (cycle, middle), <b>two pointers n apart</b> (nth from end), merging sorted lists, and a hash map + doubly linked list for an <b>LRU cache</b>.</li><li>Always test: empty list, one node, two nodes, and the last node.</li></ul>` },
  ],
  lang: [
    ['JavaScript', `Nodes are plain objects: <code>{ value, next }</code>. Setting <code>curr.next = null</code> ends the chain; the garbage collector frees unreachable nodes.`],
    ['Python', `Same idea with a small class. Use <code>None</code> for "no next". Python has no built-in linked list — <code>collections.deque</code> (a block-linked list) is the closest, and great as a queue.`],
  ],
  complexity: [['Access by index', 'O(n)'], ['Prepend (at head)', 'O(1)'], ['Append (no tail pointer)', 'O(n)'], ['Insert after a known node', 'O(1)'], ['Search', 'O(n)'], ['Reverse', 'O(n)']],
  note: 'Keep a <code>tail</code> pointer and append becomes O(1).',
  quiz: [
    { q: 'Which operation is cheaper on a linked list than on an array?', o: ['Read the 500th item', 'Insert at the head', 'Binary search', 'Sort in place'], a: 1, why: 'Prepending only re-points head; an array would shift every item.' },
    { q: 'When inserting after `prev`, what goes first?', o: ['prev.next = node', 'node.next = prev.next', 'Either order is fine', 'head = node'], a: 1, why: 'Save the rest of the list in node.next BEFORE overwriting prev.next, or the tail is lost.' },
  ],
  create() {
    let uid = 0, headId = null, items = [];
    const fill = (values) => { uid = 0; items = values.map((v, i) => ({ id: uid++, v, slot: i, next: null })); items.forEach((it, i) => (it.next = i < items.length - 1 ? items[i + 1].id : 'nil')); headId = items[0]?.id ?? null; };
    const setup = () => fill([3, 7, 9]);
    setup();
    const order = () => { const o = [], by = new Map(items.map((i) => [i.id, i])); for (let c = by.get(headId); c; c = by.get(c.next)) o.push(c); return o; };
    const relayout = () => order().forEach((it, i) => { it.slot = i; it.dy = 0; });
    const clean = (o) => o.forEach((i) => { i.ecls = ''; });
    // The variables are the values held by the nodes the code's pointers are on.
    const V = {};
    const snap = (F, msg, tag, o) => F.push(fr(view(items, headId, o), msg, tag, { ...V, head: order()[0]?.v ?? null }));
    const walk = (F, upto, startMsg) => {
      const o = order(); let curr = o[0];
      V['curr.value'] = curr.v; V.position = 0;
      snap(F, startMsg || '<code>curr</code> starts at the head.', 'start', { ptrs: [{ name: 'curr', id: curr.id, up: false }], cls: { [curr.id]: 'active' } });
      for (let i = 0; i < upto; i++) {
        snap(F, `Not there yet — follow <code>next</code>.`, 'walk', { ptrs: [{ name: 'curr', id: o[i].id, up: false }], cls: { [o[i].id]: 'active' } });
        curr = o[i + 1];
        V['curr.value'] = curr.v; V.position = i + 1;
        snap(F, `<code>curr</code> moves to node ${curr.v} (position ${i + 1}).`, 'step', { ptrs: [{ name: 'curr', id: curr.id, up: false }], cls: { [curr.id]: 'active' } });
      }
      return curr;
    };
    return {
      scene: () => view(items, headId),
      reset: setup,
      data: {
        label: 'list (head first)', hint: 'Up to 6 whole numbers. Leave it empty to start with an empty list.',
        get: () => order().map((x) => x.v).join(', '),
        set(str) { fill(numberList(str, { min: 0, max: MAX - 1 })); },
        random(op) {
          fill(randomList(rnd(3, 6)));
          return op === 'find' ? { value: items[rnd(0, items.length - 1)].v } : undefined;
        },
      },
      run(op, a) {
        const F = [], o = order(), n = o.length;
        for (const k of Object.keys(V)) delete V[k];
        Object.assign(V, { value: a.value, index: a.index });
        const mk = (v) => ({ id: uid++, v, slot: n, dy: -95, next: null, cls: 'new' });
        switch (op) {
          case 'append': {
            need(n < MAX, `Demo holds up to ${MAX} nodes.`);
            const node = mk(a.value); node.slot = n; items.push(node);
            snap(F, `Create a new node holding <b>${a.value}</b>. Its <code>next</code> is empty.`, 'create');
            node.next = 'nil';
            if (n === 0) { headId = node.id; node.dy = 0; node.cls = ''; snap(F, `The list was empty, so the new node becomes the head.`, 'create', { cls: { [node.id]: 'found' } }); break; }
            const tail = walk(F, n - 1, 'To append we must find the last node — start at the head.');
            tail.next = node.id; tail.ecls = 'active';
            snap(F, `<code>curr.next</code> is empty → this is the tail. Point it at the new node.`, 'link', { cls: { [tail.id]: 'active' } });
            node.dy = 0; node.cls = ''; clean(items);
            snap(F, `Appended <b>${a.value}</b>. We walked ${n - 1} links → <b>O(n)</b> (unless you keep a tail pointer).`, 'link', { cls: { [node.id]: 'found' } });
            break;
          }
          case 'prepend': {
            need(n < MAX, `Demo holds up to ${MAX} nodes.`);
            const node = mk(a.value); node.slot = 0; items.push(node);
            snap(F, `Create a node holding <b>${a.value}</b>.`, 'create');
            node.next = headId ?? 'nil'; node.ecls = 'active';
            snap(F, `Point the new node's <code>next</code> at the current head.`, 'link');
            headId = node.id;
            snap(F, `Move <code>head</code> to the new node. Nothing had to shift → <b>O(1)</b>.`, 'head', { cls: { [node.id]: 'found' } });
            node.cls = ''; node.ecls = ''; relayout();
            snap(F, `The list simply grew on the left: ${a.value} is the new head.`, 'head', { cls: { [node.id]: 'found' } });
            break;
          }
          case 'insertAt': {
            need(n < MAX, `Demo holds up to ${MAX} nodes.`);
            need(Number.isInteger(a.index) && a.index >= 0 && a.index <= n, `Index must be between 0 and ${n}`);
            if (a.index === 0) return this.run('prepend', a);
            if (a.index === n) return this.run('append', a);
            const node = mk(a.value); node.slot = a.index; items.push(node);
            const prev = walk(F, a.index - 1, `To insert at index ${a.index}, we need the node just before it — start at head.`);
            snap(F, `Create node <b>${a.value}</b>, hovering above the gap.`, 'create', { ptrs: [{ name: 'prev', id: prev.id, up: false }], cls: { [prev.id]: 'active' } });
            node.next = prev.next; node.ecls = 'active';
            snap(F, `<b>First</b>: <code>node.next = prev.next</code> — the new node grabs the rest of the list.`, 'link', { ptrs: [{ name: 'prev', id: prev.id, up: false }] });
            prev.next = node.id; prev.ecls = 'active';
            snap(F, `<b>Then</b>: <code>prev.next = node</code> — the chain now flows through the new node.`, 'link2', { ptrs: [{ name: 'prev', id: prev.id, up: false }] });
            node.dy = 0; node.cls = ''; clean(items); relayout();
            snap(F, `Inserted. Only two pointers changed; the walk cost O(n), the splice itself O(1).`, 'link2', { cls: { [node.id]: 'found' } });
            break;
          }
          case 'removeAt': {
            need(Number.isInteger(a.index) && a.index >= 0 && a.index < n, `Index must be between 0 and ${n - 1}`);
            need(n > 0, 'List is empty');
            if (a.index === 0) {
              const gone = o[0];
              snap(F, `Removing the head: just move <code>head</code> to the second node.`, 'head', { cls: { [gone.id]: 'swap' } });
              headId = gone.next === 'nil' ? null : gone.next; items.splice(items.indexOf(gone), 1); relayout();
              snap(F, `Done in O(1). The old head is unreachable, so it gets garbage-collected.`, 'head');
            } else {
              const prev = walk(F, a.index - 1, `Find the node before index ${a.index}.`);
              const gone = o[a.index];
              snap(F, `Node ${gone.v} is the one to remove.`, 'skip', { ptrs: [{ name: 'prev', id: prev.id, up: false }], cls: { [prev.id]: 'active', [gone.id]: 'swap' } });
              prev.next = gone.next; prev.ecls = 'active';
              snap(F, `<code>prev.next = prev.next.next</code> — skip over ${gone.v}. Nothing points at it any more.`, 'skip', { cls: { [gone.id]: 'swap' } });
              items.splice(items.indexOf(gone), 1); clean(items); relayout();
              snap(F, `Removed. Pointer rewire is O(1); finding the spot was O(n).`, 'skip');
            }
            break;
          }
          case 'find': {
            snap(F, `Look for <b>${a.value}</b>, one node at a time.`, 'start');
            let hit = null;
            for (let i = 0; i < n; i++) {
              V['curr.value'] = o[i].v;
              snap(F, `Is node ${o[i].v} equal to ${a.value}?`, 'check', { cls: { [o[i].id]: 'compare' }, ptrs: [{ name: 'curr', id: o[i].id, up: false }] });
              if (o[i].v === a.value) { hit = o[i]; break; }
            }
            if (hit) snap(F, `Found <b>${a.value}</b> after ${o.indexOf(hit) + 1} step(s).`, 'check', { cls: { [hit.id]: 'found' } });
            else snap(F, `Reached <code>null</code> — not in the list.`, 'miss');
            break;
          }
          case 'reverse': {
            need(n > 1, 'Add a few nodes first.');
            let prev = null, curr = o[0];
            const vars = (next) => Object.assign(V, { prev: prev?.v ?? null, curr: curr?.v ?? null, next });
            vars();
            const P = (extra = []) => [...(prev ? [{ name: 'prev', id: prev.id, up: false, cls: 'c3' }] : []), ...(curr ? [{ name: 'curr', id: curr.id, up: false }] : []), ...extra];
            snap(F, `Reverse by walking once and flipping each <code>next</code> arrow. Start with <code>prev = null</code>, <code>curr = head</code>.`, 'start', { ptrs: P(), cls: { [curr.id]: 'active' } });
            const origSlot = new Map(o.map((x) => [x.id, x.slot]));
            let done = 0;
            while (curr) {
              const nxt = curr.next === 'nil' ? null : items.find((i) => i.id === curr.next);
              vars(nxt?.v ?? null);
              snap(F, `Node <b>${curr.v}</b>: save <code>next = curr.next</code> (${nxt ? `node ${nxt.v}` : 'null'}) first.${done ? '' : ' Once we flip the arrow, this is our only way to reach the rest of the list.'}`, 'save', { ptrs: P(nxt ? [{ name: 'next', id: nxt.id, cls: 'c4' }] : []), cls: { [curr.id]: 'active' } });
              curr.next = prev ? prev.id : 'nil'; curr.ecls = 'swap';
              snap(F, `Flip: <code>curr.next = prev</code>, so node <b>${curr.v}</b> now points ${prev ? `back to node ${prev.v}` : 'to null (it will be the new tail)'}.`, 'flip', { ptrs: P(nxt ? [{ name: 'next', id: nxt.id, cls: 'c4' }] : []), cls: { [curr.id]: 'swap' } });
              curr.ecls = '';
              prev = curr; curr = nxt;
              vars(V.next);
              snap(F, `Advance: <code>prev</code> moves to node ${prev.v}, <code>curr</code> moves to ${curr ? `node ${curr.v}` : 'null'}. ${++done} of ${n} arrows flipped.`, 'advance', { ptrs: P(), cls: prev ? { [prev.id]: 'found' } : {} });
            }
            headId = prev.id;
            snap(F, `<code>curr</code> is null, so the loop ends. <code>prev</code> (node ${prev.v}) is the new head.`, 'head', { cls: { [prev.id]: 'found' } });
            // final layout in new order
            const rev = o.slice().reverse();
            rev.forEach((it, i) => { it.slot = i; });
            // the node that used to be last now needs "nil" slot logic: handled by n
            for (const it of o) if (it.next === 'nil') it.next = 'nil';
            snap(F, `Reversed in one pass: <b>O(n)</b> time, <b>O(1)</b> extra space. Brute force would copy the values into an array and rebuild the list: O(n) extra space.`, 'head');
            break;
          }
        }
        return F;
      },
    };
  },
};
