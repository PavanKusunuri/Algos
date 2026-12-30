import { sc, fr, need, rnd, numberList, randomList } from '../kit.js';
const CX = 190, BASE = 330, STEP = 44, MAX = 7;
const Y = (i) => BASE - 26 - i * STEP;

function view(items, { cls = {}, hover = null, out = null, str = null, strCls = {}, verdict = null, ptr = true, aux = null, auxCls = {}, outStr = null, size = true } = {}) {
  const nodes = [
    { id: 'wl', shape: 'rect', x: CX - 96, y: BASE - 9 - (MAX * STEP) / 2 + 12, w: 8, h: MAX * STEP + 30, cls: 'wall' },
    { id: 'wr', shape: 'rect', x: CX + 96, y: BASE - 9 - (MAX * STEP) / 2 + 12, w: 8, h: MAX * STEP + 30, cls: 'wall' },
    { id: 'wb', shape: 'rect', x: CX, y: BASE + 4, w: 200, h: 8, cls: 'wall' },
  ];
  items.forEach((it, i) => nodes.push({ id: 's' + it.id, shape: 'rect', x: CX, y: Y(i), w: 160, h: 42, text: it.v, cls: cls[it.id] || '' }));
  if (hover) nodes.push({ id: 's' + hover.id, shape: 'rect', x: CX, y: Math.max(22, Y(items.length) - 50), w: 160, h: 42, text: hover.v, cls: hover.cls || 'new' });
  if (ptr) nodes.push({ id: 'top', shape: 'tag', x: CX + 160, y: items.length ? Y(items.length - 1) : BASE - 26, text: items.length ? 'top' : 'empty', dir: 'left', cls: 'c1' });
  if (out) nodes.push({ id: 'out', shape: 'text', x: 560, y: 190, text: out, cls: 'big found', anchor: 'middle' });
  const x0 = Math.min(520, 830 - Math.max(0, (str || '').length - 1) * 38);
  if (str) {
    nodes.push({ id: 'strlbl', shape: 'text', x: x0 - 18, y: 24, text: 'input:', cls: 'idx', anchor: 'start' });
    [...str].forEach((c, i) => nodes.push({ id: 'ch' + i, shape: 'rect', x: x0 + i * 38, y: 60, w: 32, h: 40, text: c, cls: strCls[i] || '', fs: 18 }));
  }
  if (outStr) {
    nodes.push({ id: 'olbl', shape: 'text', x: x0 - 18, y: 108, text: 'output:', cls: 'idx', anchor: 'start' });
    outStr.forEach((o, i) => nodes.push({ id: o.id, shape: 'rect', x: x0 + i * 38, y: 140, w: 32, h: 40, text: o.v, cls: 'sorted', fs: 18 }));
  }
  if (aux) {
    const AX = 560;
    nodes.push({ id: 'awl', shape: 'rect', x: AX - 76, y: BASE - 9 - (MAX * STEP) / 2 + 12, w: 6, h: MAX * STEP + 30, cls: 'wall' });
    nodes.push({ id: 'awr', shape: 'rect', x: AX + 76, y: BASE - 9 - (MAX * STEP) / 2 + 12, w: 6, h: MAX * STEP + 30, cls: 'wall' });
    nodes.push({ id: 'awb', shape: 'rect', x: AX, y: BASE + 4, w: 158, h: 6, cls: 'wall' });
    nodes.push({ id: 'albl', shape: 'text', x: AX, y: 16, text: 'min so far', cls: 'idx' });
    nodes.push({ id: 'mlbl', shape: 'text', x: CX, y: 16, text: 'values', cls: 'idx' });
    aux.forEach((it, i) => nodes.push({ id: 'm' + it.id, shape: 'rect', x: AX, y: Y(i), w: 124, h: 42, text: it.v, cls: auxCls[it.id] || 'pivot' }));
    if (aux.length) nodes.push({ id: 'mtop', shape: 'tag', x: AX + 140, y: Y(aux.length - 1), text: 'getMin()', dir: 'left', cls: 'c2' });
  }
  if (size && !str && !aux) nodes.push({ id: 'size', shape: 'text', x: 840, y: 26, text: `size = ${items.length} / ${MAX}`, cls: 'idx', anchor: 'end' });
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
    { id: 'reverse', label: 'reverse a word', args: [{ n: 'word', t: 'str', d: 'STACK' }] },
    { id: 'minstack', label: 'min stack', args: [] },
  ],
  intro: `A stack only lets you touch the <b>top</b>. Push and pop a few values, then try <b>check brackets</b>, <b>reverse a word</b> and <b>min stack</b>: three classic interview uses of LIFO.`,
  snippets: {
    push: { js: `
push(value) {
  if (this.items.length === this.max) //@full
    throw new Error('overflow');
  this.items.push(value);       //@push
  // top is now items[length - 1] //@top
}`, py: `
def push(self, value):
    if len(self.items) == self.max:  #@full
        raise OverflowError("stack is full")
    self.items.append(value)    #@push
    # top is now items[-1]      #@top` },
    pop: { js: `
pop() {
  if (this.items.length === 0) return undefined; //@empty
  const top = this.items[this.items.length - 1]; //@read
  this.items.pop();             //@pop
  return top;                   //@done
}`, py: `
def pop(self):
    if not self.items:          #@empty
        return None
    top = self.items[-1]        #@read
    self.items.pop()            #@pop
    return top                  #@done` },
    peek: { js: `
peek() {
  if (this.items.length === 0) return undefined; //@empty
  return this.items[this.items.length - 1]; //@peek
}`, py: `
def peek(self):
    if not self.items:          #@empty
        return None
    return self.items[-1]       #@peek` },
    reverse: { js: `
function reverse(word) {
  const stack = [];
  for (const ch of word) stack.push(ch); //@push
  let out = '';
  while (stack.length) {                 //@loop
    out += stack.pop();                  //@pop
  }
  return out;                            //@done
}`, py: `
def reverse(word):
    stack = []
    for ch in word:
        stack.append(ch)                 #@push
    out = []
    while stack:                         #@loop
        out.append(stack.pop())          #@pop
    return "".join(out)                  #@done` },
    minstack: { js: `
class MinStack {
  constructor() { this.s = []; this.mins = []; }
  push(x) {
    this.s.push(x);                                  //@push
    const m = this.mins.length ? this.mins.at(-1) : x;
    this.mins.push(Math.min(m, x));                  //@min
  }
  pop() {
    this.mins.pop();                                 //@pop
    return this.s.pop();
  }
  getMin() { return this.mins.at(-1); }             //@get
}`, py: `
class MinStack:
    def __init__(self):
        self.s, self.mins = [], []

    def push(self, x):
        self.s.append(x)                             #@push
        m = self.mins[-1] if self.mins else x
        self.mins.append(min(m, x))                  #@min

    def pop(self):
        self.mins.pop()                              #@pop
        return self.s.pop()

    def get_min(self):
        return self.mins[-1]                         #@get` },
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
    { h: 'What to learn here', html: `<ul><li><code>push</code>, <code>pop</code>, <code>peek</code> and <code>isEmpty</code> are all <b>O(1)</b>: they only touch the top.</li><li>Always check for an <b>empty</b> stack before <code>pop</code> or <code>peek</code>. Forgetting this is the most common interview bug.</li><li>Spot stack problems by their shape: <b>matching pairs</b> (brackets, tags), <b>reversing</b>, <b>undo</b>, <b>"the most recent unfinished thing"</b>, expression evaluation, and the <b>monotonic stack</b> for "next greater element".</li><li>Recursion uses the call stack. Any recursive DFS can be rewritten with your own stack.</li><li>Design twist: <b>min stack</b>. Keep a second stack of "minimum so far" so <code>getMin()</code> is O(1).</li></ul>` },
    { h: 'Try the bracket checker', html: `<p>Pick <b>check brackets</b> and run it. Every opening bracket is pushed; every closing bracket must match the <i>most recent</i> opener — i.e. the top of the stack. Try <code>([)]</code> to see it fail, or <code>((</code> to see leftovers.</p>` },
  ],
  lang: [
    ['JavaScript', `Use an <code>Array</code>: <code>push()</code> and <code>pop()</code> are both O(1) and already behave like a stack.`],
    ['Python', `Use a <code>list</code>: <code>append()</code> and <code>pop()</code>. (<code>collections.deque</code> also works and is great when you need both ends.)`],
  ],
  complexity: [['push', 'O(1)'], ['pop', 'O(1)'], ['peek', 'O(1)'], ['getMin (min stack)', 'O(1)'], ['search', 'O(n)'], ['space', 'O(n)']],
  quiz: [
    { q: 'You push 1, 2, 3 then pop twice. What is left?', o: ['3', '2', '1', 'Nothing'], a: 2, why: 'LIFO: 3 pops first, then 2. Only 1 remains.' },
    { q: 'Which task is a natural fit for a stack?', o: ['Serving customers in arrival order', 'Undo / redo', 'Finding the shortest path', 'Looking up by key'], a: 1, why: 'Undo reverses the most recent action first — last in, first out.' },
    { q: 'Push the letters C, A, T, then pop all three. What do you get?', o: ['CAT', 'TAC', 'ACT', 'ATC'], a: 1, why: 'The last letter pushed (T) comes out first, so the word comes out reversed.' },
    { q: 'How does a min stack answer getMin() in O(1)?', o: ['It sorts on every push', 'It scans the stack', 'It keeps a second stack of the minimum so far', 'It uses binary search'], a: 2, why: 'Each push also records min(previous min, new value), so the current minimum is always on top of the second stack.' },
  ],
  create() {
    let uid = 0, items;
    const fill = (values) => { uid = 0; items = values.map((v) => ({ id: uid++, v })); };
    const setup = () => fill([4, 8, 2]);
    setup();
    return {
      scene: () => view(items),
      reset: setup,
      data: {
        ops: ['push', 'pop', 'peek'], label: 'stack (bottom to top)', hint: 'Up to 6 whole numbers. Leave it empty to start with an empty stack.',
        get: () => items.map((x) => x.v).join(', '),
        set(str) { fill(numberList(str, { min: 0, max: MAX - 1 })); },
        random() { fill(randomList(rnd(2, 5))); },
      },
      run(op, a) {
        const V = {};
        const F = [], snap = (msg, tag, o) => F.push(fr(view(items, o), msg, tag, V));
        switch (op) {
          case 'push': {
            const it = { id: uid++, v: a.value };
            Object.assign(V, { value: a.value, size: items.length });
            if (items.length >= MAX) { snap(`The stack already holds ${MAX} items (this demo's limit). Pushing now would <b>overflow</b>: pop something first.`, 'full', { cls: { [items[items.length - 1].id]: 'swap' } }); break; }
            snap(`Is there room? ${items.length} of ${MAX} slots are used, so yes.`, 'full');
            snap(`Push <b>${a.value}</b>: a new plate is lowered onto the stack.`, 'push', { hover: it });
            items.push(it);
            V.size = items.length;
            snap(`<b>${a.value}</b> sits on top and <code>top</code> points to it. Nothing underneath moved, so push is <b>O(1)</b>.`, 'top', { cls: { [it.id]: 'found' } });
            break;
          }
          case 'pop': {
            if (!items.length) { snap(`The stack is empty: nothing to pop (JS returns <code>undefined</code>, Python's <code>list.pop()</code> would raise). Always check first.`, 'empty'); break; }
            const it = items[items.length - 1];
            V.size = items.length;
            snap(`Check the stack isn't empty: it has ${items.length} item${items.length > 1 ? 's' : ''}.`, 'empty');
            V.top = it.v;
            snap(`Read the <b>top</b> item: <b>${it.v}</b>. Only the top can be removed.`, 'read', { cls: { [it.id]: 'active' } });
            snap(`Remove it from the top.`, 'pop', { cls: { [it.id]: 'swap' } });
            items.pop();
            V.size = items.length;
            snap(`Return <b>${it.v}</b>. ${items.length ? `<b>${items[items.length - 1].v}</b> is the new top.` : 'The stack is now empty.'} <b>O(1)</b>.`, 'done', { out: 'popped → ' + it.v, cls: items.length ? { [items[items.length - 1].id]: 'found' } : {} });
            break;
          }
          case 'peek': {
            if (!items.length) { snap(`Empty stack: nothing to peek at.`, 'empty'); break; }
            const it = items[items.length - 1];
            snap(`The stack isn't empty, so there is a top item.`, 'empty');
            V.top = it.v;
            snap(`Peek: look at the top (<b>${it.v}</b>) without removing it. The stack is unchanged.`, 'peek', { cls: { [it.id]: 'active' }, out: 'top = ' + it.v });
            break;
          }
          case 'reverse': {
            const word = String(a.word || '');
            need(word.length > 0 && word.length <= MAX, `Type a word of 1 to ${MAX} letters to reverse, e.g. STACK`);
            const saved = items; items = []; const st = items; const sc2 = {}; const out = [];
            const o = () => { Object.assign(V, { stack: st.map((x) => x.v), out: out.map((x) => x.v).join('') }); return { str: word, strCls: { ...sc2 }, outStr: out.slice() }; };
            snap(`Reverse <b>${word}</b> with a stack: push every letter, then pop them all.`, 'push', o());
            [...word].forEach((ch, i) => {
              sc2[i] = 'dim';
              V.ch = ch;
              snap(`Push <b>${ch}</b>.`, 'push', { ...o(), hover: { id: 'c' + i, v: ch } });
              st.push({ id: 'c' + i, v: ch });
            });
            snap(`All ${word.length} letters are in. The <b>last</b> one, <b>${word[word.length - 1]}</b>, is on top.`, 'loop', { ...o(), cls: { ['c' + (word.length - 1)]: 'active' } });
            while (st.length) {
              const it = st.pop(); out.push({ id: 's' + it.id, v: it.v });
              V.ch = it.v;
              snap(`Pop <b>${it.v}</b> and append it to the output (${out.map((x) => x.v).join('')}).`, 'pop', o());
            }
            snap(`Output: <b>${out.map((x) => x.v).join('')}</b>. LIFO turned the order around. Time O(n), space O(n).`, 'done', { ...o(), verdict: { t: out.map((x) => x.v).join(''), c: 'found' } });
            items = saved;
            break;
          }
          case 'minstack': {
            const saved = items; items = []; const st = items, mins = [];
            const o = (x = {}) => { Object.assign(V, { values: st.map((y) => y.v), mins: mins.map((y) => y.v) }); return { aux: mins.slice(), ptr: true, ...x }; };
            snap(`A <b>min stack</b> answers <code>getMin()</code> in O(1). Next to the values, keep a second stack: the minimum <i>so far</i> at each level.`, 'push', o());
            const push = (v) => {
              const it = { id: uid++, v }; st.push(it);
              snap(`Push <b>${v}</b> onto the values stack.`, 'push', o({ cls: { [it.id]: 'new' } }));
              const m = mins.length ? Math.min(mins[mins.length - 1].v, v) : v;
              mins.push({ id: it.id, v: m });
              snap(`Min so far = min(${mins.length > 1 ? mins[mins.length - 2].v : v}, ${v}) = <b>${m}</b>. Push it onto the second stack.`, 'min', o({ auxCls: { [it.id]: 'found' } }));
            };
            const pop = () => {
              const it = st[st.length - 1];
              snap(`Pop <b>${it.v}</b>: pop <i>both</i> stacks so they stay the same height.`, 'pop', o({ cls: { [it.id]: 'swap' }, auxCls: { [it.id]: 'swap' } }));
              st.pop(); mins.pop();
            };
            const get = () => snap(`<code>getMin()</code> just reads the top of the second stack: <b>${mins[mins.length - 1].v}</b>. No scanning: O(1).`, 'get', o({ out: 'min = ' + mins[mins.length - 1].v, auxCls: { [mins[mins.length - 1].id]: 'active' } }));
            [5, 3, 7, 2].forEach(push);
            get(); pop();
            snap(`2 is gone, and the second stack already knows the minimum below it was <b>3</b>.`, 'get', o({ auxCls: { [mins[mins.length - 1].id]: 'active' } }));
            pop(); get();
            items = saved;
            break;
          }
          case 'balanced': {
            const str = String(a.text || '').slice(0, 12);
            need(str.length > 0, 'Type some brackets, e.g. {[()]}');
            let open = 0;
            for (const ch of str) {
              if ('([{'.includes(ch)) need(++open <= MAX, `This drawing holds ${MAX} open brackets at once. Close one sooner.`);
              else if (')]}'.includes(ch) && open) open--;
            }
            const saved = items; items = []; const st = items; const pairs = { ')': '(', ']': '[', '}': '{' };
            const sc2 = {};
            snap(`Walk through <code>${str}</code> one character at a time.`, 'loop', { str });
            let ok = true;
            for (let i = 0; i < str.length && ok; i++) {
              const ch = str[i];
              Object.assign(V, { i, ch, stack: st.map((x) => x.v) });
              if ('([{'.includes(ch)) {
                sc2[i] = 'active';
                snap(`<b>${ch}</b> is an opening bracket → push it.`, 'open', { str, strCls: { ...sc2 }, hover: { id: 'h' + i, v: ch } });
                st.push({ id: 'b' + i, v: ch }); sc2[i] = 'found';
                V.stack = st.map((x) => x.v);
                snap(`Pushed <b>${ch}</b>.`, 'push', { str, strCls: { ...sc2 } });
              } else if (ch in pairs) {
                sc2[i] = 'active';
                const top = st[st.length - 1];
                snap(`<b>${ch}</b> is a closing bracket — it must match the top of the stack (<b>${top ? top.v : 'empty!'}</b>).`, 'close', { str, strCls: { ...sc2 }, cls: top ? { [top.id]: 'compare' } : {} });
                if (top && top.v === pairs[ch]) {
                  st.pop(); sc2[i] = 'found';
                  V.stack = st.map((x) => x.v);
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
