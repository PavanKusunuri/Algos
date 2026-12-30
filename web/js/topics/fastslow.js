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
function detectCycle(head) {
  let slow = head, fast = head;           //@init
  while (fast && fast.next) {             //@loop
    slow = slow.next;                     //@slow
    fast = fast.next.next;                //@fast
    if (slow === fast) {                  //@meet
      let p = head;                       //@phase2
      while (p !== slow) {                //@walk
        p = p.next; slow = slow.next;
      }
      return p;  // where the loop starts //@start
    }
  }
  return null;   // no loop               //@none
}`, py: `
def detect_cycle(head):
    slow = fast = head                    #@init
    while fast and fast.next:             #@loop
        slow = slow.next                  #@slow
        fast = fast.next.next             #@fast
        if slow is fast:                  #@meet
            p = head                      #@phase2
            while p is not slow:          #@walk
                p, slow = p.next, slow.next
            return p  # where the loop starts  #@start
    return None   # no loop               #@none` },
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
    { h: 'Free bonus: the middle', html: `<p>When fast reaches the end, slow has covered half the distance → <b>slow is the middle</b>. This is the first step of “palindrome linked list” and “reorder list”. Guide: <a href="/patterns/fast-slow">Fast &amp; Slow pattern page</a>.</p>` },
    { h: 'What to learn here', html: `<ul><li>Two pointers at different speeds find a <b>cycle</b> without a hash set: O(1) memory instead of O(n).</li><li>Once they meet, a second pointer from the head finds the <b>start of the loop</b> (run <b>detect cycle</b> to the end).</li><li>When fast reaches the end, slow is at the <b>middle</b>: the first step of "palindrome linked list", "reorder list" and merge sort on a list.</li><li>It also works on number sequences: "Happy Number" and "Find the Duplicate Number" are linked-list cycles in disguise.</li><li>Brute force to mention first: store visited nodes in a Set (O(n) space). Then improve to O(1) with fast and slow.</li></ul>` },
  ],
  lang: [['JavaScript', `Compare nodes with <code>===</code> (identity), not values — two nodes can hold the same number.`], ['Python', `Use <code>is</code> for node identity; <code>==</code> may compare values if you define <code>__eq__</code>.`]],
  complexity: [['Cycle detect', 'O(n)'], ['Find middle', 'O(n)'], ['Space', 'O(1)']],
  note: 'Always test <code>fast &amp;&amp; fast.next</code> before <code>fast.next.next</code> to avoid null errors.',
  quiz: [
    { q: 'Why will fast and slow meet inside a loop?', o: ['Luck', 'Fast gains 1 node per step on slow, so it must catch up', 'Slow speeds up', 'They start together'], a: 1, why: 'The gap shrinks by exactly one each step, so it hits zero.' },
    { q: 'List of 7 nodes. When fast finishes, where is slow?', o: ['Node 3', 'Node 4', 'Node 5', 'Node 7'], a: 1, why: 'Slow moved ~half as far: the 4th node (the middle).' },
    { q: 'After slow and fast meet, how do you find where the loop starts?', o: ['Return the meeting node', 'Move a pointer from the head and slow, both 1 step, until they meet', 'Count the loop and divide by 2', 'Reverse the list'], a: 1, why: 'The head-to-start distance equals the meeting-point-to-start distance around the loop, so they arrive together.' },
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
      if (o.p != null) pts.push({ id: 'pp', shape: 'tag', x: g.X(o.p), y: y - 58, text: 'p', dir: 'down', cls: 'c3' });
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
          const at = (i) => (i == null ? null : vals[i]);
          const sn = (m, t, o) => F.push(fr(draw(vals, cyc, s, f, o), m, t, { 'slow.val': at(s), 'fast.val': at(f), 'p.val': o?.p != null ? at(o.p) : undefined, steps }));
          sn(cyc >= 0 ? `The last node links back to node <b>${vals[cyc]}</b> — a loop. Both pointers start at the head.` : `A plain list (no loop). Both pointers start at the head.`, 'init');
          sn(`Loop rule: keep going while <code>fast</code> and <code>fast.next</code> exist. If fast ever reaches null, there is no loop.`, 'loop');
          const where = (i) => (i == null ? 'null' : `node ${vals[i]}`);
          while (f != null && nxt(f) != null && steps++ < 40) {
            s = nxt(s);
            sn(`Step ${steps}: slow moves <b>1</b> node, to ${where(s)}.`, 'slow');
            f = nxt(nxt(f));
            if (f == null) { sn(`Step ${steps}: fast tries to move <b>2</b> nodes but runs off the end.`, 'fast'); break; }
            const L = N - cyc, inLoop = cyc >= 0 && s >= cyc && f >= cyc;
            const gap = inLoop ? (((s - f) % L) + L) % L : null;
            sn(`Step ${steps}: fast moves <b>2</b> nodes, to ${where(f)}.${inLoop && s !== f ? ` Both are inside the loop; fast is ${gap} node${gap === 1 ? '' : 's'} behind slow and gains 1 every step.` : ''}`, 'fast');
            if (s === f) {
              sn(`slow and fast are on the same node (${where(s)}) → <b>cycle detected</b> after ${steps} steps.`, 'meet', { cls: { [s]: 'found' }, note: '🔁 cycle', nc: 'big found' });
              // Phase 2: one pointer from the head and slow, both at speed 1, meet where the loop starts.
              let p = 0, k = 0; f = null;
              sn(`Follow-up (Linked List Cycle II): where does the loop <i>start</i>? Put <code>p</code> at the head, then move <code>p</code> and <code>slow</code> one node at a time.`, 'phase2', { p, cls: { [s]: 'active' } });
              while (p !== s && k++ < 20) {
                p = nxt(p); s = nxt(s);
                sn(`Phase 2, step ${k}: p → ${where(p)}, slow → ${where(s)}.${p === s ? ' Same node!' : ''}`, 'walk', { p, cls: p === s ? { [p]: 'found' } : {} });
              }
              sn(`They meet at <b>node ${vals[p]}</b>, the start of the loop. Why: the distance from the head to the loop start equals the distance from the meeting point to the loop start, going round. Time O(n), space O(1).`, 'start', { p, cls: { [p]: 'found' }, note: `loop starts at ${vals[p]}`, nc: 'big found' });
              return F;
            }
          }
          sn(`Fast ran off the end (null) → <b>no cycle</b>.`, 'none', { note: 'no cycle', nc: 'big swap' });
        } else {
          const n = Math.round(x.length); need(n >= 1 && n <= 11, 'Length 1–11.'); vals = Array.from({ length: n }, (_, i) => i + 1); cyc = -1;
          let s = 0, f = 0; const sn = (m, t, o) => F.push(fr(draw(vals, -1, s, f, o), m, t, { 'slow.val': vals[s], 'fast.val': f < n ? vals[f] : null }));
          sn('Both start at the head. Slow moves 1, fast moves 2.', 'init');
          while (f < n - 1 && f + 1 < n) { s++; f += 2; sn(`slow → ${vals[s]}, fast → ${f < n ? vals[f] : 'end'}.`, 'fast', f >= n ? {} : {}); if (f >= n) { f = n - 1; } }
          sn(`Fast reached the end, so slow is at the middle: <b>${vals[s]}</b>.`, 'done', { cls: { [s]: 'found' }, note: `middle = ${vals[s]}` });
        }
        return F;
      },
    };
  },
};
