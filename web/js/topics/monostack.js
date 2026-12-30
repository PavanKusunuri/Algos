import { fr, need, rnd, numberList, randomList } from '../kit.js';
import { cells, tags, note, sc } from '../arrview.js';

export default {
  id: 'monostack', group: 'Patterns', title: 'Monotonic Stack', icon: '📶', color: '#fb923c',
  tagline: 'Keep a stack in sorted order — each pop answers “who is my next greater item?”.',
  ops: [{ id: 'nge', label: 'next greater element', args: [] }, { id: 'temps', label: 'days until warmer', args: [] }],
  actions: [],
  snippets: {
    nge: { js: `
function nextGreater(a) {
  const res = Array(a.length).fill(-1);
  const st = [];                           //@init
  for (let i = 0; i < a.length; i++) {     //@loop
    while (st.length && a[st.at(-1)] < a[i]) { //@cmp
      res[st.pop()] = a[i];                //@pop
    }
    st.push(i);                            //@push
  }
  return res;                              //@done
}`, py: `
def next_greater(a):
    res = [-1] * len(a)
    st = []                                #@init
    for i, x in enumerate(a):              #@loop
        while st and a[st[-1]] < x:        #@cmp
            res[st.pop()] = x              #@pop
        st.append(i)                       #@push
    return res                             #@done` },
    temps: { js: `
function dailyTemps(t) {
  const res = Array(t.length).fill(0);
  const st = [];                           //@init
  for (let i = 0; i < t.length; i++) {     //@loop
    while (st.length && t[st.at(-1)] < t[i]) { //@cmp
      const j = st.pop();                  //@pop
      res[j] = i - j;                      //@set
    }
    st.push(i);                            //@push
  }
  return res;                              //@done
}`, py: `
def daily_temps(t):
    res = [0] * len(t)
    st = []                                #@init
    for i, x in enumerate(t):              #@loop
        while st and t[st[-1]] < x:        #@cmp
            j = st.pop()                   #@pop
            res[j] = i - j                 #@set
        st.append(i)                       #@push
    return res                             #@done` },
  },
  full: {
    js: `// Next greater element — O(n): every index is pushed and popped once
function nextGreater(a) {
  const res = Array(a.length).fill(-1), st = [];
  for (let i = 0; i < a.length; i++) {
    while (st.length && a[st.at(-1)] < a[i]) res[st.pop()] = a[i];
    st.push(i);
  }
  return res;
}
console.log(nextGreater([2, 1, 5, 3, 4, 6]));     // [5,5,6,4,6,-1]

// Daily temperatures: days until a warmer day
function dailyTemps(t) {
  const res = Array(t.length).fill(0), st = [];
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[st.at(-1)] < t[i]) { const j = st.pop(); res[j] = i - j; }
    st.push(i);
  }
  return res;
}
console.log(dailyTemps([73, 74, 75, 71, 69, 72, 76, 73])); // [1,1,4,2,1,1,0,0]

// Largest rectangle in a histogram (stack of increasing heights)
function largestRect(h) {
  const st = [], H = [...h, 0]; let best = 0;
  for (let i = 0; i < H.length; i++) {
    while (st.length && H[st.at(-1)] > H[i]) {
      const height = H[st.pop()], left = st.length ? st.at(-1) + 1 : 0;
      best = Math.max(best, height * (i - left));
    }
    st.push(i);
  }
  return best;
}
console.log(largestRect([2, 1, 5, 6, 2, 3]));     // 10`,
    py: `# Next greater element — O(n): every index is pushed and popped once
def next_greater(a):
    res, st = [-1] * len(a), []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res
print(next_greater([2, 1, 5, 3, 4, 6]))        # [5, 5, 6, 4, 6, -1]

# Daily temperatures: days until a warmer day
def daily_temps(t):
    res, st = [0] * len(t), []
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop(); res[j] = i - j
        st.append(i)
    return res
print(daily_temps([73, 74, 75, 71, 69, 72, 76, 73]))  # [1,1,4,2,1,1,0,0]

# Largest rectangle in a histogram (stack of increasing heights)
def largest_rect(h):
    st, H, best = [], h + [0], 0
    for i, x in enumerate(H):
        while st and H[st[-1]] > x:
            height = H[st.pop()]
            left = st[-1] + 1 if st else 0
            best = max(best, height * (i - left))
        st.append(i)
    return best
print(largest_rect([2, 1, 5, 6, 2, 3]))        # 10`,
  },
  learn: [
    { h: 'The big idea', html: `<p>“Next greater to the right” sounds like a nested loop. Instead keep a stack of indices still <i>waiting</i> for an answer. When a bigger number arrives, it is the answer for every smaller number on top of the stack — pop them all. The stack stays sorted (monotonic), and each index is pushed and popped once → <b>O(n)</b>.</p>` },
    { h: 'Recognise it', html: `<ul><li>“Next / previous greater (or smaller)”.</li><li>“How many days until…”, stock span, histogram rectangles, trapping rain water.</li></ul><p>Guide: <a href="/patterns/monotonic-stack">Monotonic Stack pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `<code>st.at(-1)</code> peeks the top; <code>st.pop()</code> removes it.`], ['Python', `<code>st[-1]</code> peeks; a plain list is a fine stack.`]],
  complexity: [['Time', 'O(n)'], ['Space', 'O(n)']],
  note: 'Store <b>indices</b> (not values) when you need distances; compare by looking up a[index].',
  quiz: [
    { q: 'Why is the nested while loop still O(n) overall?', o: ['It never runs twice', 'Each index is pushed once and popped at most once', 'The stack is tiny', 'It is O(n²)'], a: 1, why: 'Total pops ≤ total pushes = n.' },
    { q: 'a = [4, 2, 7]. When 7 arrives, what gets popped?', o: ['Nothing', 'only 2', '2 then 4', 'only 4'], a: 2, why: '7 is greater than both waiting values, so it answers both.' },
  ],
  create() {
    let a = [2, 1, 5, 3, 4, 6], mine = false; // mine: the numbers were typed or generated by the learner
    const view = (o = {}) => {
      const st = o.st || [], res = o.res || [];
      const gap = Math.min(40, Math.floor(240 / a.length)); // the stack can hold every index
      const stackNodes = st.map((idx, k) => ({ id: 's' + idx, shape: 'rect', x: 790, y: 245 - k * gap, w: 70, h: gap - 6, text: `${a[idx]} (i${idx})`, cls: k === st.length - 1 ? 'c2' : 'c1', fx: 790, fy: 20 }));
      return sc([...cells(a.map((v) => ({ v })), { y: 70, cls: o.cls || {}, cw: 70, x0: 60 }), ...cells(a.map((_, i) => ({ v: res[i] ?? '?' })), { y: 180, cls: o.rcls || {}, pre: 'r', idx: false, cw: 70, x0: 60 }), { id: 'lr', shape: 'text', x: 20, y: 130, text: '', cls: 'idx' }, { id: 'lres', shape: 'text', x: 60, y: 224, text: 'answer', cls: 'idx', anchor: 'start' }, { id: 'lst', shape: 'text', x: 790, y: 275, text: 'stack', cls: 'idx' }, ...stackNodes, ...(o.note ? [note(o.note, o.nc)] : [])], [], 860, 300);
    };
    return {
      scene: () => view(),
      reset() { a = [2, 1, 5, 3, 4, 6]; mine = false; },
      data: {
        label: 'values', hint: '2 to 9 whole numbers from -99 to 999. Daily temperatures uses them as temperatures.',
        get: () => a.join(', '),
        set(str) { a = numberList(str, { min: 2, max: 9, lo: -99 }); mine = true; },
        random() { a = randomList(rnd(6, 9), 1, 30); mine = true; return undefined; },
      },
      run(op, x) {
        const V = {};
        const F = [], sn = (m, t, o) => F.push(fr(view(o), m, t, V));
        if (op === 'temps' && !mine) a = [73, 74, 75, 71, 69, 72, 76, 73];
        const dist = op === 'temps', res = Array(a.length).fill(dist ? 0 : -1), st = [], shown = {};
        sn(dist ? 'For each day, find how many days until a warmer one. The stack holds days still waiting.' : 'For each number find the next greater one on its right. The stack holds indices still waiting.', 'init', { st: [], res: [] });
        const R = () => a.map((_, i) => (shown[i] ? res[i] : undefined));
        Object.assign(V, { st, res });
        for (let i = 0; i < a.length; i++) {
          V.i = i; delete V.j;
          sn(`Look at <b>${a[i]}</b> (index ${i}).`, 'loop', { st: [...st], res: R(), cls: { [i]: 'compare' }, rcls: {} });
          while (st.length && a[st[st.length - 1]] < a[i]) {
            const j = st.pop(); res[j] = dist ? i - j : a[i]; shown[j] = 1;
            V.j = j;
            sn(`${a[i]} > ${a[j]} → pop index ${j}: ${dist ? `${i - j} day${i - j > 1 ? 's' : ''} to wait` : `its next greater is <b>${a[i]}</b>`}.`, dist ? 'pop' : 'pop', { st: [...st], res: R(), cls: { [i]: 'compare', [j]: 'found' }, rcls: { [j]: 'found' } });
          }
          st.push(i);
          sn(`Push index ${i} — it now waits for something bigger.`, 'push', { st: [...st], res: R(), cls: { [i]: 'new' } });
        }
        a.forEach((_, i) => (shown[i] = 1));
        sn(`Done. ${st.length ? 'Indices still on the stack never found a bigger value' + (dist ? ' (0 days)' : ' (−1)') + '.' : 'Every index found an answer.'}`, 'done', { st: [...st], res: R(), note: dist ? 'days until warmer' : 'next greater →' });
        return F;
      },
    };
  },
};
