import { sc, fr, need } from '../kit.js';
const CX = 190, BASE = 330, STEP = 50, MAX = 7;
const Y = (i) => BASE - 26 - i * STEP;

function view(items, { cls = {}, hover = null, out = null, str = null, strCls = {}, verdict = null, ptr = true } = {}) {
  const nodes = [
    { id: 'wl', shape: 'rect', x: CX - 96, y: BASE - 9 - (MAX * STEP) / 2 + 12, w: 8, h: MAX * STEP + 30, cls: 'wall' },
    { id: 'wr', shape: 'rect', x: CX + 96, y: BASE - 9 - (MAX * STEP) / 2 + 12, w: 8, h: MAX * STEP + 30, cls: 'wall' },
    { id: 'wb', shape: 'rect', x: CX, y: BASE + 4, w: 200, h: 8, cls: 'wall' },
  ];
  items.forEach((it, i) => nodes.push({ id: 's' + it.id, shape: 'rect', x: CX, y: Y(i), w: 160, h: 42, text: it.v, cls: cls[it.id] || '' }));
  if (hover) nodes.push({ id: 's' + hover.id, shape: 'rect', x: CX, y: Y(MAX) - 4, w: 160, h: 42, text: hover.v, cls: hover.cls || 'new' });
  if (ptr) nodes.push({ id: 'top', shape: 'tag', x: CX + 160, y: items.length ? Y(items.length - 1) : BASE - 26, text: items.length ? 'top' : 'empty', dir: 'left', cls: 'c1' });
  if (out) nodes.push({ id: 'out', shape: 'text', x: 560, y: 190, text: out, cls: 'big found', anchor: 'middle' });
  if (str) {
    nodes.push({ id: 'strlbl', shape: 'text', x: 420, y: 60, text: 'input:', cls: 'idx', anchor: 'start' });
    [...str].forEach((c, i) => nodes.push({ id: 'ch' + i, shape: 'rect', x: 520 + i * 38, y: 60, w: 32, h: 40, text: c, cls: strCls[i] || '', fs: 18 }));
  }
  if (verdict) nodes.push({ id: 'verdict', shape: 'text', x: 600, y: 250, text: verdict.t, cls: 'big ' + verdict.c, anchor: 'middle' });
  return sc(nodes, [], 860, 360);
}

export default {
  id: 'stack', group: 'Data Structures', title: 'Stack', icon: '▤', color: '#34d399',
  tagline: 'Last in, first out — like a stack of plates.',
  ops: [
    { id: 'push', label: 'push', args: [{ n: 'value', d: 5 }] },
    { id: 'pop', label: 'pop', args: [] },
    { id: 'peek', label: 'peek', args: [] },
    { id: 'balanced', label: 'check brackets', args: [{ n: 'text', t: 'str', d: '{[()]}' }] },
  ],
  snippets: {
    push: { js: `
push(value) {
  this.items.push(value);       //@push
}`, py: `
def push(self, value):
    self.items.append(value)    #@push` },
    pop: { js: `
pop() {
  if (this.items.length === 0) return undefined; //@empty
  return this.items.pop();      //@pop
}`, py: `
def pop(self):
    if not self.items:          #@empty
        return None
    return self.items.pop()     #@pop` },
    peek: { js: `
peek() {
  return this.items[this.items.length - 1]; //@peek
}`, py: `
def peek(self):
    return self.items[-1]       #@peek` },
    balanced: { js: `
function isBalanced(str) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of str) {                  //@loop
    if ('([{'.includes(ch)) {              //@open
      stack.push(ch);                      //@push
    } else if (ch in pairs) {              //@close
      if (stack.pop() !== pairs[ch]) {     //@match
        return false;                      //@fail
      }
    }
  }
  return stack.length === 0;               //@end
}`, py: `
def is_balanced(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:                           #@loop
        if ch in '([{':                    #@open
            stack.append(ch)               #@push
        elif ch in pairs:                  #@close
            if not stack or stack.pop() != pairs[ch]:  #@match
                return False               #@fail
    return not stack                       #@end` },
  },
  full: {
    js: `class Stack {
  constructor() { this.items = []; }
  push(x) { this.items.push(x); }
  pop()   { return this.items.pop(); }
  peek()  { return this.items[this.items.length - 1]; }
  get size() { return this.items.length; }
}

const s = new Stack();
s.push(1); s.push(2); s.push(3);
console.log(s.pop(), s.pop(), s.peek());   // 3 2 1

function isBalanced(str) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of str) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (ch in pairs && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}
for (const t of ['{[()]}', '([)]', '((', '']) console.log(JSON.stringify(t), isBalanced(t));

// Real-world stack: undo history, call stack, browser back button, DFS...`,
    py: `class Stack:
    def __init__(self):
        self.items = []
    def push(self, x): self.items.append(x)
    def pop(self):     return self.items.pop()
    def peek(self):    return self.items[-1]
    def __len__(self): return len(self.items)


s = Stack()
for x in (1, 2, 3):
    s.push(x)
print(s.pop(), s.pop(), s.peek())   # 3 2 1


def is_balanced(text):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in text:
        if ch in '([{':
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack


for t in ['{[()]}', '([)]', '((', '']:
    print(repr(t), is_balanced(t))`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A stack only lets you touch <b>one end</b> — the top. <code>push</code> puts a plate on top, <code>pop</code> takes the top plate off. The last item in is always the first one out (<b>LIFO</b>).</p><p>That tiny restriction is powerful: the stack remembers "where I was" in the reverse order I left. That's exactly how your program's <b>call stack</b>, an editor's <b>undo</b>, and the browser <b>back</b> button work.</p>` },
    { h: 'Try the bracket checker', html: `<p>Pick <b>check brackets</b> and run it. Every opening bracket is pushed; every closing bracket must match the <i>most recent</i> opener — i.e. the top of the stack. Try <code>([)]</code> to see it fail, or <code>((</code> to see leftovers.</p>` },
  ],
  lang: [
    ['JavaScript', `Use an <code>Array</code>: <code>push()</code> and <code>pop()</code> are both O(1) and already behave like a stack.`],
    ['Python', `Use a <code>list</code>: <code>append()</code> and <code>pop()</code>. (<code>collections.deque</code> also works and is great when you need both ends.)`],
  ],
  complexity: [['push', 'O(1)'], ['pop', 'O(1)'], ['peek', 'O(1)'], ['search', 'O(n)']],
  quiz: [
    { q: 'You push 1, 2, 3 then pop twice. What is left?', o: ['3', '2', '1', 'Nothing'], a: 2, why: 'LIFO: 3 pops first, then 2. Only 1 remains.' },
    { q: 'Which task is a natural fit for a stack?', o: ['Serving customers in arrival order', 'Undo / redo', 'Finding the shortest path', 'Looking up by key'], a: 1, why: 'Undo reverses the most recent action first — last in, first out.' },
  ],
  create() {
    let uid = 0, items;
    const setup = () => { uid = 0; items = [4, 8, 2].map((v) => ({ id: uid++, v })); };
    setup();
    return {
      scene: () => view(items),
      reset: setup,
      run(op, a) {
        const F = [], snap = (msg, tag, o) => F.push(fr(view(items, o), msg, tag));
        switch (op) {
          case 'push': {
            need(items.length < MAX, `The stack is full (${MAX} in this demo) — pop something first.`);
            const it = { id: uid++, v: a.value };
            snap(`Push <b>${a.value}</b>: a new plate is lowered onto the stack.`, 'push', { hover: it });
            items.push(it);
            snap(`<b>${a.value}</b> sits on top and <code>top</code> points to it. <b>O(1)</b>.`, 'push', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'pop': {
            if (!items.length) { snap(`The stack is empty — nothing to pop (JS returns <code>undefined</code>, Python's <code>list.pop()</code> would raise).`, 'empty'); break; }
            const it = items[items.length - 1];
            snap(`Pop: remove the <b>top</b> item, ${it.v}.`, 'pop', { cls: { [it.id]: 'swap' } });
            items.pop();
            snap(`Returned <b>${it.v}</b>. The item underneath is the new top. <b>O(1)</b>.`, 'pop', { out: 'popped → ' + it.v });
            break;
          }
          case 'peek': {
            if (!items.length) { snap(`Empty stack — nothing to peek at.`, 'peek'); break; }
            const it = items[items.length - 1];
            snap(`Peek: look at the top (<b>${it.v}</b>) without removing it.`, 'peek', { cls: { [it.id]: 'active' } });
            break;
          }
          case 'balanced': {
            const str = String(a.text || '').slice(0, 12);
            need(str.length > 0, 'Type some brackets, e.g. {[()]}');
            const saved = items; items = []; const st = items; const pairs = { ')': '(', ']': '[', '}': '{' };
            const sc2 = {};
            snap(`Walk through <code>${str}</code> one character at a time.`, 'loop', { str });
            let ok = true;
            for (let i = 0; i < str.length && ok; i++) {
              const ch = str[i];
              if ('([{'.includes(ch)) {
                sc2[i] = 'active';
                snap(`<b>${ch}</b> is an opening bracket → push it.`, 'open', { str, strCls: { ...sc2 }, hover: { id: 'h' + i, v: ch } });
                st.push({ id: 'b' + i, v: ch }); sc2[i] = 'found';
                snap(`Pushed <b>${ch}</b>.`, 'push', { str, strCls: { ...sc2 } });
              } else if (ch in pairs) {
                sc2[i] = 'active';
                const top = st[st.length - 1];
                snap(`<b>${ch}</b> is a closing bracket — it must match the top of the stack (<b>${top ? top.v : 'empty!'}</b>).`, 'close', { str, strCls: { ...sc2 }, cls: top ? { [top.id]: 'compare' } : {} });
                if (top && top.v === pairs[ch]) {
                  st.pop(); sc2[i] = 'found';
                  snap(`Match! Pop <b>${top.v}</b>.`, 'match', { str, strCls: { ...sc2 } });
                } else {
                  ok = false; sc2[i] = 'swap';
                  snap(`${top ? `<b>${top.v}</b> doesn't pair with <b>${ch}</b>` : 'Nothing to match'} → <b>not balanced</b>.`, 'fail', { str, strCls: { ...sc2 }, verdict: { t: '✗ unbalanced', c: 'swap' } });
                }
              } else { sc2[i] = 'dim'; snap(`<b>${ch}</b> isn't a bracket — skip.`, 'loop', { str, strCls: { ...sc2 } }); }
            }
            if (ok) {
              if (!st.length) snap(`End of input and the stack is empty → <b>balanced</b> ✓`, 'end', { str, strCls: sc2, verdict: { t: '✓ balanced', c: 'found' } });
              else snap(`End of input, but <b>${st.length}</b> opener(s) were never closed → <b>unbalanced</b>.`, 'end', { str, strCls: sc2, verdict: { t: '✗ unbalanced', c: 'swap' } });
            }
            items = saved;
            break;
          }
        }
        return F;
      },
    };
  },
};
