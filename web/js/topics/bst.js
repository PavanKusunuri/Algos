import { sc, fr, need, rnd, numberList, distinctList } from '../kit.js';

function layout(root) {
  const pos = new Map(); let i = 0, maxD = 0, count = 0;
  (function walk(n, d) { if (!n) return; walk(n.l, d + 1); pos.set(n.id, { i: i++, d }); maxD = Math.max(maxD, d); count++; walk(n.r, d + 1); })(root, 0);
  const sp = count > 1 ? Math.min(62, 740 / (count - 1)) : 0, x0 = count > 1 ? 430 - (sp * (count - 1)) / 2 : 430;
  return { pos, X: (k) => x0 + k * sp, Y: (d) => 52 + d * 66, h: 52 + (maxD + 1) * 66 + 20 };
}

function view(root, { cls = {}, ecls = {}, out = [], note = '', ptrs = [] } = {}) {
  const L = layout(root), nodes = [], edges = [];
  (function walk(n) {
    if (!n) return; const p = L.pos.get(n.id);
    nodes.push({ id: 'n' + n.id, shape: 'circle', x: L.X(p.i), y: L.Y(p.d), w: 42, h: 42, text: n.v, cls: cls[n.id] || '' });
    for (const c of [n.l, n.r]) if (c) edges.push({ id: 'e' + c.id, a: 'n' + n.id, b: 'n' + c.id, cls: ecls[c.id] || '', arrow: false });
    walk(n.l); walk(n.r);
  })(root);
  const h = Math.max(300, L.h + (out.length ? 50 : 0));
  out.forEach((v, k) => nodes.push({ id: 'o' + k, shape: 'rect', x: 60 + k * 50, y: h - 30, w: 40, h: 34, text: v, cls: 'found', fs: 15, fx: 60 + k * 50, fy: h - 30 }));
  if (out.length) nodes.push({ id: 'olbl', shape: 'text', x: 24, y: h - 62, text: 'visit order:', cls: 'idx', anchor: 'start' });
  ptrs.forEach((p) => { const q = L.pos.get(p.id); if (q) nodes.push({ id: 'p' + p.name, shape: 'tag', x: L.X(q.i) + 46, y: L.Y(q.d), text: p.name, dir: 'left', cls: p.cls || 'c1' }); });
  if (!root) nodes.push({ id: 'emp', shape: 'text', x: 430, y: 120, text: 'empty tree — insert a value', cls: 'idx' });
  return sc(nodes, edges, 860, h);
}

export default {
  id: 'bst', group: 'Data Structures', title: 'Binary Search Tree', icon: '🌳', color: '#22c55e',
  tagline: 'Smaller left, bigger right — halve the search space at every step.',
  ops: [
    { id: 'insert', label: 'insert', args: [{ n: 'value', d: 7 }] },
    { id: 'search', label: 'search', args: [{ n: 'value', d: 6 }] },
    { id: 'delete', label: 'delete', args: [{ n: 'value', d: 4 }] },
    { id: 'inorder', label: 'in-order', args: [] },
    { id: 'preorder', label: 'pre-order', args: [] },
    { id: 'postorder', label: 'post-order', args: [] },
    { id: 'levelorder', label: 'level-order', args: [] },
  ],
  actions: [],
  snippets: {
    insert: { js: `
insert(node, value) {
  if (!node) return new Node(value);       //@empty
  if (value < node.value) {                //@cmp
    node.left = this.insert(node.left, value);   //@left
  } else if (value > node.value) {
    node.right = this.insert(node.right, value); //@right
  }
  return node;
}`, py: `
def insert(node, value):
    if node is None:                       #@empty
        return Node(value)
    if value < node.value:                 #@cmp
        node.left = insert(node.left, value)    #@left
    elif value > node.value:
        node.right = insert(node.right, value)  #@right
    return node` },
    search: { js: `
search(node, value) {
  while (node) {                           //@loop
    if (value === node.value) return node; //@found
    node = value < node.value
      ? node.left                          //@left
      : node.right;                        //@right
  }
  return null;                             //@miss
}`, py: `
def search(node, value):
    while node:                            #@loop
        if value == node.value:            #@found
            return node
        node = node.left if value < node.value else node.right  #@left,right
    return None                            #@miss` },
    delete: { js: `
remove(node, value) {
  if (!node) return null;
  if (value < node.value) node.left = this.remove(node.left, value);   //@left
  else if (value > node.value) node.right = this.remove(node.right, value); //@right
  else {                                   //@found
    if (!node.left) return node.right;     //@one
    if (!node.right) return node.left;     //@one
    let s = node.right;                    //@two
    while (s.left) s = s.left;             //@two
    node.value = s.value;                  //@copy
    node.right = this.remove(node.right, s.value); //@copy
  }
  return node;
}`, py: `
def remove(node, value):
    if node is None:
        return None
    if value < node.value:
        node.left = remove(node.left, value)    #@left
    elif value > node.value:
        node.right = remove(node.right, value)  #@right
    else:                                  #@found
        if node.left is None:  return node.right   #@one
        if node.right is None: return node.left    #@one
        s = node.right                     #@two
        while s.left: s = s.left           #@two
        node.value = s.value               #@copy
        node.right = remove(node.right, s.value)   #@copy
    return node` },
    inorder: { js: `
function inorder(node, visit) {
  if (!node) return;
  inorder(node.left, visit);               //@left
  visit(node.value);                       //@visit
  inorder(node.right, visit);              //@right
}`, py: `
def inorder(node, visit):
    if node is None:
        return
    inorder(node.left, visit)              #@left
    visit(node.value)                      #@visit
    inorder(node.right, visit)             #@right` },
    preorder: { js: `
function preorder(node, visit) {
  if (!node) return;
  visit(node.value);                       //@visit
  preorder(node.left, visit);              //@left
  preorder(node.right, visit);             //@right
}`, py: `
def preorder(node, visit):
    if node is None:
        return
    visit(node.value)                      #@visit
    preorder(node.left, visit)             #@left
    preorder(node.right, visit)            #@right` },
    postorder: { js: `
function postorder(node, visit) {
  if (!node) return;
  postorder(node.left, visit);             //@left
  postorder(node.right, visit);            //@right
  visit(node.value);                       //@visit
}`, py: `
def postorder(node, visit):
    if node is None:
        return
    postorder(node.left, visit)            #@left
    postorder(node.right, visit)           #@right
    visit(node.value)                      #@visit` },
    levelorder: { js: `
function levelOrder(root, visit) {
  const queue = [root];                    //@start
  while (queue.length) {                   //@loop
    const node = queue.shift();            //@dequeue
    visit(node.value);                     //@visit
    if (node.left) queue.push(node.left);  //@left
    if (node.right) queue.push(node.right);//@right
  }
}`, py: `
from collections import deque

def level_order(root, visit):
    queue = deque([root])                  #@start
    while queue:                           #@loop
        node = queue.popleft()             #@dequeue
        visit(node.value)                  #@visit
        if node.left:  queue.append(node.left)   #@left
        if node.right: queue.append(node.right)  #@right` },
  },
  full: {
    js: `class Node {
  constructor(value) { this.value = value; this.left = null; this.right = null; }
}

class BST {
  constructor() { this.root = null; }
  insert(value, node = this.root) {
    if (!this.root) { this.root = new Node(value); return; }
    if (value < node.value) node.left ? this.insert(value, node.left) : (node.left = new Node(value));
    else if (value > node.value) node.right ? this.insert(value, node.right) : (node.right = new Node(value));
  }
  has(value) {
    let n = this.root;
    while (n) { if (value === n.value) return true; n = value < n.value ? n.left : n.right; }
    return false;
  }
  inorder(n = this.root, out = []) {
    if (n) { this.inorder(n.left, out); out.push(n.value); this.inorder(n.right, out); }
    return out;
  }
  height(n = this.root) { return n ? 1 + Math.max(this.height(n.left), this.height(n.right)) : 0; }
}

const t = new BST();
[8, 4, 12, 2, 6, 10, 14].forEach((v) => t.insert(v));
console.log(t.inorder());            // sorted! [2,4,6,8,10,12,14]
console.log(t.has(6), t.has(7), 'height', t.height());

// Insert already-sorted data and the tree degenerates into a linked list:
const bad = new BST();
for (let i = 1; i <= 7; i++) bad.insert(i);
console.log('sorted input height:', bad.height(), '(vs 3 when balanced)');`,
    py: `class Node:
    def __init__(self, value):
        self.value, self.left, self.right = value, None, None


class BST:
    def __init__(self):
        self.root = None

    def insert(self, value):
        self.root = self._insert(self.root, value)

    def _insert(self, node, value):
        if node is None:
            return Node(value)
        if value < node.value:
            node.left = self._insert(node.left, value)
        elif value > node.value:
            node.right = self._insert(node.right, value)
        return node

    def has(self, value):
        n = self.root
        while n:
            if value == n.value:
                return True
            n = n.left if value < n.value else n.right
        return False

    def inorder(self, n="root"):
        n = self.root if n == "root" else n
        return self.inorder(n.left) + [n.value] + self.inorder(n.right) if n else []

    def height(self, n="root"):
        n = self.root if n == "root" else n
        return 1 + max(self.height(n.left), self.height(n.right)) if n else 0


t = BST()
for v in [8, 4, 12, 2, 6, 10, 14]:
    t.insert(v)
print(t.inorder())             # sorted! [2, 4, 6, 8, 10, 12, 14]
print(t.has(6), t.has(7), "height", t.height())

bad = BST()
for i in range(1, 8):
    bad.insert(i)
print("sorted input height:", bad.height(), "(vs 3 when balanced)")`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Every node holds a value, and obeys one rule: <b>everything in the left subtree is smaller, everything in the right subtree is bigger</b>. So at each node you can throw away half the remaining tree — like binary search, but on a structure you can also cheaply insert into.</p><p>A balanced tree with <code>n</code> nodes is only <code>log₂ n</code> levels tall, so insert/search/delete are <b>O(log n)</b>. Insert already-sorted numbers and it becomes a lopsided chain — O(n). (Self-balancing trees like AVL/red-black fix this.)</p>` },
    { h: 'Four ways to walk a tree', html: `<ul><li><b>In-order</b> (left, node, right) — visits values in <b>sorted order</b>. Try it!</li><li><b>Pre-order</b> (node, left, right) — good for copying a tree.</li><li><b>Post-order</b> (left, right, node) — children before parents; good for deleting.</li><li><b>Level-order</b> — row by row, using a <b>queue</b> (breadth-first).</li></ul>` },
    { h: 'Deleting', html: `<p>Deleting is the tricky one: a leaf just disappears; a node with one child is replaced by that child; a node with <b>two children</b> takes the value of its <b>in-order successor</b> (smallest on the right), and that successor is removed instead. Run <b>delete 8</b> to see it.</p>` },
  ],
  lang: [
    ['JavaScript', `Recursion is natural for trees, but very deep (unbalanced) trees can overflow the call stack — use loops for search. Sets/Maps in JS are not trees; there's no built-in BST.`],
    ['Python', `Python's default recursion limit is ~1000 frames — fine for balanced trees. For sorted containers use the <code>sortedcontainers</code> package or <code>bisect</code> on a list.`],
  ],
  complexity: [['Search / insert / delete (balanced)', 'O(log n)'], ['Search / insert / delete (degenerate)', 'O(n)'], ['Any traversal', 'O(n)']],
  quiz: [
    { q: 'An in-order traversal of a BST yields…', o: ['Insertion order', 'Sorted order', 'Level by level', 'Random order'], a: 1, why: 'Left < node < right at every level means in-order visits values ascending.' },
    { q: 'You insert 1,2,3,4,5,6,7 in that order. The tree becomes…', o: ['Perfectly balanced', 'A right-leaning chain', 'A left-leaning chain', 'Empty'], a: 1, why: 'Each value is bigger than all before it, so it always goes right → O(n) height.' },
  ],
  create() {
    let uid = 0, root = null;
    const ins = (n, v) => { if (!n) return { id: uid++, v, l: null, r: null }; if (v < n.v) n.l = ins(n.l, v); else if (v > n.v) n.r = ins(n.r, v); return n; };
    const count = (n) => (n ? 1 + count(n.l) + count(n.r) : 0);
    const depth = (n) => (n ? 1 + Math.max(depth(n.l), depth(n.r)) : 0);
    const fill = (values) => { uid = 0; root = null; values.forEach((v) => (root = ins(root, v))); };
    const setup = () => fill([8, 4, 12, 2, 6, 10, 14]);
    // Level by level: inserting the values in this order rebuilds the same tree.
    const levels = () => { const out = [], q = root ? [root] : []; while (q.length) { const n = q.shift(); out.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } return out; };
    setup();
    return {
      scene: () => view(root),
      reset: setup,
      data: {
        label: 'values (inserted in order)', hint: '1 to 12 different whole numbers. The order you type them decides the shape of the tree.',
        get: () => levels().join(', '),
        set(str) {
          const list = numberList(str, { max: 12, lo: -99 });
          need(new Set(list).size === list.length, 'A binary search tree stores each value once, so make them different.');
          fill(list);
        },
        random(op) {
          fill(distinctList(9, 1, 30));
          const all = levels();
          return op === 'search' || op === 'delete' ? { value: all[rnd(0, all.length - 1)] } : undefined;
        },
      },
      run(op, a) {
        const V = {};
        const F = [], snap = (msg, tag, o) => F.push(fr(view(root, o), msg, tag, V));
        if (op === 'insert' || op === 'search' || op === 'delete') {
          const v = a.value;
          if (op === 'insert') { need(count(root) < 15, 'Demo tree holds up to 15 nodes.'); need(depth(root) < 5 || true, ''); }
          const path = {}; const ecls = {};
          let n = root, par = null;
          Object.assign(V, { value: v, 'node.val': n?.v });
          snap(op === 'insert' ? `Insert <b>${v}</b>: start at the root and decide left or right.` : op === 'search' ? `Search for <b>${v}</b>: start at the root.` : `Delete <b>${v}</b>: first find it, starting at the root.`, op === 'insert' ? 'cmp' : op === 'search' ? 'loop' : null, n ? { cls: { [n.id]: 'active' } } : {});
          while (n) {
            V['node.val'] = n.v;
            path[n.id] = 'active';
            if (v === n.v) break;
            const left = v < n.v;
            snap(`${v} ${left ? '<' : '>'} ${n.v} → go <b>${left ? 'left' : 'right'}</b>.`, left ? 'left' : 'right', { cls: { ...path, [n.id]: 'compare' }, ecls });
            par = n; n = left ? n.l : n.r;
            if (n) ecls[n.id] = 'active';
            path[par.id] = 'visited';
          }
          if (op === 'insert') {
            if (n) { snap(`<b>${v}</b> is already in the tree (a BST usually stores no duplicates).`, 'cmp', { cls: { [n.id]: 'found' } }); return F; }
            snap(`Found an empty spot → place the new node here.`, 'empty', { cls: path });
            root = ins(root, v);
            const f = (function find(m) { return m.v === v ? m : find(v < m.v ? m.l : m.r); })(root);
            snap(`Inserted <b>${v}</b> as a leaf. Cost = tree height → <b>O(log n)</b> if balanced.`, 'empty', { cls: { [f.id]: 'found' } });
          } else if (op === 'search') {
            if (n) snap(`Found <b>${v}</b>!`, 'found', { cls: { ...path, [n.id]: 'found' } });
            else snap(`Fell off the tree: <b>${v}</b> isn't here.`, 'miss', { cls: path });
          } else {
            if (!n) { snap(`<b>${v}</b> isn't in the tree — nothing to delete.`, 'left', { cls: path }); return F; }
            snap(`Found <b>${v}</b>.`, 'found', { cls: { ...path, [n.id]: 'swap' } });
            const del = (m, x) => {
              if (x < m.v) m.l = del(m.l, x); else if (x > m.v) m.r = del(m.r, x);
              else {
                if (!m.l || !m.r) return m.l || m.r;
                let s = m.r; while (s.l) s = s.l;
                m.v = s.v; m.r = del(m.r, s.v);
              }
              return m;
            };
            if (!n.l || !n.r) {
              snap(n.l || n.r ? `Only <b>one child</b>: replace the node with it.` : `It's a <b>leaf</b>: just remove it.`, 'one', { cls: { [n.id]: 'swap' } });
              root = del(root, v);
              snap(`Deleted <b>${v}</b>.`, 'one');
            } else {
              let s = n.r; const sp = [s.id]; while (s.l) { s = s.l; sp.push(s.id); }
              snap(`<b>Two children</b>. Find the in-order successor: smallest value in the right subtree → <b>${s.v}</b>.`, 'two', { cls: { [n.id]: 'swap', [s.id]: 'compare' } });
              const sv = s.v; n.v = sv;
              Object.assign(V, { successor: sv, 'node.val': sv });
              snap(`Copy <b>${sv}</b> into the node…`, 'copy', { cls: { [n.id]: 'found', [s.id]: 'compare' } });
              n.r = del(n.r, sv) ;
              snap(`…then remove the original ${sv} node from the right subtree.`, 'copy', { cls: { [n.id]: 'found' } });
            }
          }
          return F;
        }
        // traversals
        need(root, 'Tree is empty.');
        const out = []; const done = {};
        const visit = (m, msg) => { out.push(m.v); done[m.id] = 'found'; Object.assign(V, { 'node.val': m.v, out }); snap(msg || `Visit <b>${m.v}</b> → output.`, 'visit', { cls: { ...done, [m.id]: 'active' }, out: out.slice() }); };
        const show = (m, msg, tag) => { Object.assign(V, { 'node.val': m.v, out }); snap(msg, tag, { cls: { ...done, [m.id]: 'compare' }, out: out.slice() }); };
        if (op === 'levelorder') {
          const q = [root];
          snap(`Level-order: put the root in a queue.`, 'start', { cls: { [root.id]: 'compare' } });
          while (q.length) {
            const m = q.shift(); show(m, `Dequeue <b>${m.v}</b>.`, 'dequeue'); visit(m);
            if (m.l) { q.push(m.l); snap(`Enqueue left child ${m.l.v}. Queue: [${q.map((x) => x.v)}]`, 'left', { cls: { ...done, [m.l.id]: 'compare' }, out: out.slice() }); }
            if (m.r) { q.push(m.r); snap(`Enqueue right child ${m.r.v}. Queue: [${q.map((x) => x.v)}]`, 'right', { cls: { ...done, [m.r.id]: 'compare' }, out: out.slice() }); }
          }
        } else {
          const rec = (m) => {
            if (!m) return;
            if (op === 'preorder') visit(m);
            if (m.l) { show(m, `At ${m.v}: go <b>left</b> first.`, 'left'); rec(m.l); show(m, `Back at ${m.v} (left side finished).`, 'left'); }
            if (op === 'inorder') visit(m, `Left side done → visit <b>${m.v}</b>.`);
            if (m.r) { show(m, `At ${m.v}: go <b>right</b>.`, 'right'); rec(m.r); show(m, `Back at ${m.v} (right side finished).`, 'right'); }
            if (op === 'postorder') visit(m, `Both children done → visit <b>${m.v}</b>.`);
          };
          rec(root);
        }
        snap(`Traversal complete: <b>${out.join(', ')}</b>.${op === 'inorder' ? ' Sorted — that\'s the BST property at work!' : ''}`, 'visit', { cls: done, out });
        return F;
      },
    };
  },
};
