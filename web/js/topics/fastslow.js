import { fr, need, rnd } from '../kit.js';
import { sc } from '../kit.js';
import { note } from '../arrview.js';

// nodes in a row, optional back-edge from last node to index `cyc`
const build = (vals, cyc) => {
  const n = vals.length, cw = Math.min(90, 760 / n), x0 = 430 - ((n - 1) * cw) / 2;
  return { n, cw, x0, X: (i) => x0 + i * cw, vals, cyc };
};
export default {
  id: 'fastslow', group: 'Patterns', title: 'Fast & Slow Pointers', icon: '🐢', color: '#a3e635',
  tagline: 'A tortoise and a hare: they meet if (and only if) there is a loop.',
  ops: [{ id: 'cycle', label: 'detect cycle', args: [{ n: 'loopTo', d: 2 }] }, { id: 'middle', label: 'find middle', args: [{ n: 'length', d: 7 }] }],
  actions: [],
  snippets: {
    cycle: { js: `
function hasCycle(head) {
  let slow = head, fast = head;           //@init
  while (fast && fast.next) {             //@loop
    slow = slow.next;                     //@slow
    fast = fast.next.next;                //@fast
    if (slow === fast) return true;       //@meet
  }
  return false;                           //@none
}`, py: `
def has_cycle(head):
    slow = fast = head                    #@init
    while fast and fast.next:             #@loop
        slow = slow.next                  #@slow
        fast = fast.next.next             #@fast
        if slow is fast:                  #@meet
            return True
    return False                          #@none` },
    middle: { js: `
function middle(head) {
  let slow = head, fast = head;           //@init
  while (fast && fast.next) {             //@loop
    slow = slow.next;                     //@slow
    fast = fast.next.next;                //@fast
  }
  return slow;                            //@done
}`, py: `
def middle(head):
    slow = fast = head                    #@init
    while fast and fast.next:             #@loop
        slow = slow.next                  #@slow
        fast = fast.next.next             #@fast
    return slow                           #@done` },
  },
  full: {
    js: `class Node { constructor(v) { this.val = v; this.next = null; } }
const make = (vals, loopTo = -1) => {
  const nodes = vals.map((v) => new Node(v));
  nodes.forEach((n, i) => { if (nodes[i + 1]) n.next = nodes[i + 1]; });
  if (loopTo >= 0) nodes[nodes.length - 1].next = nodes[loopTo];
  return nodes[0];
};
function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; if (slow === fast) return true; }
  return false;
}
console.log(hasCycle(make([1, 2, 3, 4, 5], 1)));   // true
console.log(hasCycle(make([1, 2, 3, 4, 5])));      // false

// Where does the loop start? Reset one pointer to head, move both 1 step.
function cycleStart(head) {
  let s = head, f = head;
  while (f && f.next) {
    s = s.next; f = f.next.next;
    if (s === f) { s = head; while (s !== f) { s = s.next; f = f.next; } return s.val; }
  }
  return null;
}
console.log(cycleStart(make([1, 2, 3, 4, 5], 2))); // 3

// Middle node of a list
function middle(head) { let s = head, f = head; while (f && f.next) { s = s.next; f = f.next.next; } return s.val; }
console.log(middle(make([1, 2, 3, 4, 5, 6, 7]))); // 4`,
    py: `class Node:
    def __init__(self, v): self.val = v; self.next = None

def make(vals, loop_to=-1):
    nodes = [Node(v) for v in vals]
    for i in range(len(nodes) - 1): nodes[i].next = nodes[i + 1]
    if loop_to >= 0: nodes[-1].next = nodes[loop_to]
    return nodes[0]

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next; fast = fast.next.next
        if slow is fast: return True
    return False
print(has_cycle(make([1, 2, 3, 4, 5], 1)))   # True
print(has_cycle(make([1, 2, 3, 4, 5])))      # False

# Where does the loop start? Reset one pointer to head, move both 1 step.
def cycle_start(head):
    s = f = head
    while f and f.next:
        s = s.next; f = f.next.next
        if s is f:
            s = head
            while s is not f: s = s.next; f = f.next
            return s.val
    return None
print(cycle_start(make([1, 2, 3, 4, 5], 2))) # 3

# Middle node of a list
def middle(head):
    s = f = head
    while f and f.next: s = s.next; f = f.next.next
    return s.val
print(middle(make([1, 2, 3, 4, 5, 6, 7])))   # 4`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Run two pointers at different speeds: <b>slow</b> moves 1 step, <b>fast</b> moves 2. On a straight list, fast simply falls off the end. On a list with a loop, fast eventually <i>laps</i> slow — like runners on a track — and they land on the same node. No hash set needed: <b>O(1) memory</b>.</p>` },
    { h: 'Free bonus: the middle', html: `<p>When fast reaches the end, slow has covered half the distance → <b>slow is the middle</b>. This is the first step of “palindrome linked list” and “reorder list”. Guide: <a href="#/pattern/fast-slow">Fast &amp; Slow pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Compare nodes with <code>===</code> (identity), not values — two nodes can hold the same number.`], ['Python', `Use <code>is</code> for node identity; <code>==</code> may compare values if you define <code>__eq__</code>.`]],
  complexity: [['Cycle detect', 'O(n)'], ['Find middle', 'O(n)'], ['Space', 'O(1)']],
  note: 'Always test <code>fast &amp;&amp; fast.next</code> before <code>fast.next.next</code> to avoid null errors.',
  quiz: [
    { q: 'Why will fast and slow meet inside a loop?', o: ['Luck', 'Fast gains 1 node per step on slow, so it must catch up', 'Slow speeds up', 'They start together'], a: 1, why: 'The gap shrinks by exactly one each step, so it hits zero.' },
    { q: 'List of 7 nodes. When fast finishes, where is slow?', o: ['Node 3', 'Node 4', 'Node 5', 'Node 7'], a: 1, why: 'Slow moved ~half as far: the 4th node (the middle).' },
  ],
  create() {
    const draw = (vals, cyc, s, f, o = {}) => {
      const g = build(vals, cyc), nodes = [], edges = [], y = 150;
      vals.forEach((v, i) => nodes.push({ id: 'n' + i, shape: 'circle', x: g.X(i), y, w: 46, h: 46, text: v, cls: (o.cls || {})[i] || '' }));
      for (let i = 0; i < g.n - 1; i++) edges.push({ id: 'e' + i, a: 'n' + i, b: 'n' + (i + 1), });
      if (cyc >= 0) edges.push({ id: 'back', a: 'n' + (g.n - 1), b: 'n' + cyc, bend: 70 });
      const pts = [];
      if (s != null) pts.push({ id: 'pslow', shape: 'tag', x: g.X(s), y: y + 58, text: 'slow', dir: 'up', cls: 'c1' });
      if (f != null) pts.push({ id: 'pfast', shape: 'tag', x: g.X(f), y: y + (s === f ? 88 : 58), text: 'fast', dir: 'up', cls: 'c2' });
      return sc([...nodes, ...pts, ...(o.note ? [note(o.note, o.nc)] : [])], edges, 860, 280);
    };
    let vals = [1, 2, 3, 4, 5, 6, 7], cyc = -1;
    return {
      defaults: {},
      scene: () => draw(vals, cyc, null, null),
      reset() { vals = [1, 2, 3, 4, 5, 6, 7]; cyc = -1; },
      run(op, x) {
        const F = [];
        if (op === 'cycle') {
          vals = [1, 2, 3, 4, 5, 6, 7]; cyc = Math.round(x.loopTo); need(cyc >= -1 && cyc < 7, 'loopTo: −1 for no loop, or 0–6.');
          const N = 7, nxt = (i) => (i === N - 1 ? (cyc >= 0 ? cyc : null) : i + 1);
          let s = 0, f = 0, steps = 0;
          const sn = (m, t, o) => F.push(fr(draw(vals, cyc, s, f, o), m, t));
          sn(cyc >= 0 ? `The last node links back to node <b>${vals[cyc]}</b> — a loop. Both pointers start at the head.` : `A plain list (no loop). Both pointers start at the head.`, 'init');
          while (f != null && nxt(f) != null && steps++ < 40) {
            s = nxt(s); f = nxt(nxt(f));
            sn(`slow +1, fast +2.`, 'fast');
            if (f == null) break;
            if (s === f) { sn(`They are on the same node → <b>cycle detected!</b>`, 'meet', { cls: { [s]: 'found' }, note: '🔁 cycle', nc: 'big found' }); return F; }
          }
          sn(`Fast ran off the end (null) → <b>no cycle</b>.`, 'none', { note: 'no cycle', nc: 'big swap' });
        } else {
          const n = Math.round(x.length); need(n >= 1 && n <= 11, 'Length 1–11.'); vals = Array.from({ length: n }, (_, i) => i + 1); cyc = -1;
          let s = 0, f = 0; const sn = (m, t, o) => F.push(fr(draw(vals, -1, s, f, o), m, t));
          sn('Both start at the head. Slow moves 1, fast moves 2.', 'init');
          while (f < n - 1 && f + 1 < n) { s++; f += 2; sn(`slow → ${vals[s]}, fast → ${f < n ? vals[f] : 'end'}.`, 'fast', f >= n ? {} : {}); if (f >= n) { f = n - 1; } }
          sn(`Fast reached the end, so slow is at the middle: <b>${vals[s]}</b>.`, 'done', { cls: { [s]: 'found' }, note: `middle = ${vals[s]}` });
        }
        return F;
      },
    };
  },
};
