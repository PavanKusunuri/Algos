import { fr, need, rnd, numberList, randomList } from '../kit.js';
import { cells, tags, note, sc } from '../arrview.js';

export default {
  id: 'slidingwindow', group: 'Patterns', title: 'Sliding Window', icon: '🪟', color: '#22d3ee',
  tagline: 'Slide a window over the data, adding one item and dropping one — never recomputing.',
  ops: [{ id: 'maxsum', label: 'best window of size k', args: [{ n: 'k', d: 3 }] }, { id: 'unique', label: 'longest no-repeat substring', args: [{ n: 'text', t: 'str', d: 'abcabcbb' }] }],
  actions: [],
  snippets: {
    maxsum: { js: `
function maxWindow(a, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];   //@init
  let best = sum;
  for (let i = k; i < a.length; i++) {       //@loop
    sum += a[i] - a[i - k];                  //@slide
    best = Math.max(best, sum);              //@best
  }
  return best;                               //@done
}`, py: `
def max_window(a, k):
    s = sum(a[:k])                           #@init
    best = s
    for i in range(k, len(a)):               #@loop
        s += a[i] - a[i - k]                 #@slide
        best = max(best, s)                  #@best
    return best                              #@done` },
    unique: { js: `
function longestUnique(s) {
  const seen = new Set();
  let l = 0, best = 0;                       //@init
  for (let r = 0; r < s.length; r++) {       //@loop
    while (seen.has(s[r])) seen.delete(s[l++]); //@shrink
    seen.add(s[r]);                          //@grow
    best = Math.max(best, r - l + 1);        //@best
  }
  return best;                               //@done
}`, py: `
def longest_unique(s):
    seen, l, best = set(), 0, 0              #@init
    for r, ch in enumerate(s):               #@loop
        while ch in seen:                    #@shrink
            seen.remove(s[l]); l += 1
        seen.add(ch)                         #@grow
        best = max(best, r - l + 1)          #@best
    return best                              #@done` },
  },
  full: {
    js: `// Fixed window: best sum of k consecutive items — O(n)
function maxWindow(a, k) {
  let sum = a.slice(0, k).reduce((x, y) => x + y, 0), best = sum;
  for (let i = k; i < a.length; i++) { sum += a[i] - a[i - k]; best = Math.max(best, sum); }
  return best;
}
console.log(maxWindow([2, 1, 5, 1, 3, 2], 3));      // 9

// Variable window: longest substring without repeats
function longestUnique(s) {
  const seen = new Set(); let l = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    while (seen.has(s[r])) seen.delete(s[l++]);
    seen.add(s[r]); best = Math.max(best, r - l + 1);
  }
  return best;
}
console.log(longestUnique('abcabcbb'));             // 3

// Variable window: smallest subarray with sum >= target
function minLen(a, target) {
  let l = 0, sum = 0, best = Infinity;
  for (let r = 0; r < a.length; r++) {
    sum += a[r];
    while (sum >= target) { best = Math.min(best, r - l + 1); sum -= a[l++]; }
  }
  return best === Infinity ? 0 : best;
}
console.log(minLen([2, 3, 1, 2, 4, 3], 7));         // 2`,
    py: `# Fixed window: best sum of k consecutive items — O(n)
def max_window(a, k):
    s = sum(a[:k]); best = s
    for i in range(k, len(a)):
        s += a[i] - a[i - k]
        best = max(best, s)
    return best
print(max_window([2, 1, 5, 1, 3, 2], 3))      # 9

# Variable window: longest substring without repeats
def longest_unique(s):
    seen, l, best = set(), 0, 0
    for r, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[l]); l += 1
        seen.add(ch); best = max(best, r - l + 1)
    return best
print(longest_unique('abcabcbb'))             # 3

# Variable window: smallest subarray with sum >= target
def min_len(a, target):
    l = s = 0; best = float('inf')
    for r, x in enumerate(a):
        s += x
        while s >= target:
            best = min(best, r - l + 1); s -= a[l]; l += 1
    return 0 if best == float('inf') else best
print(min_len([2, 3, 1, 2, 4, 3], 7))         # 2`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Need the best <b>contiguous</b> chunk? Don't re-add the whole chunk each time. When the window moves one step, <b>one item enters and one leaves</b> — so update the answer in O(1): <code>sum += new − old</code>. That turns O(n·k) into O(n).</p>` },
    { h: 'Fixed vs variable', html: `<ul><li><b>Fixed size k</b> — slide both ends together.</li><li><b>Variable</b> — expand the right end each step; <i>while the window is invalid</i>, shrink from the left. Every item enters once and leaves once → still O(n).</li></ul><p>Full guide: <a href="/patterns/sliding-window">Sliding Window pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `<code>Set</code>/<code>Map</code> track what is in the window. Use <code>s[l++]</code> to read then advance.`], ['Python', `<code>enumerate(s)</code> gives the right index; <code>collections.Counter</code> or <code>dict</code> for counts.`]],
  complexity: [['Fixed window', 'O(n)'], ['Variable window', 'O(n)'], ['Space', 'O(1)–O(k)']],
  note: 'Works for contiguous subarrays/substrings only. Negative numbers can break the shrink-while-too-big logic.',
  quiz: [
    { q: 'Why is a variable window still O(n) despite the inner while loop?', o: ['The loop never runs', 'Each element enters and leaves the window at most once', 'It is actually O(n²)', 'The window is size 1'], a: 1, why: 'Both pointers only move forward, so total moves ≤ 2n.' },
    { q: 'Window sum is 9; item 5 leaves, item 2 enters. New sum?', o: ['6', '7', '11', '4'], a: 0, why: 'New sum = 9 + 2 − 5 = 6.' },
  ],
  create() {
    let a = [2, 1, 5, 1, 3, 2, 7, 4];
    const row = (o = {}) => sc([...cells(a.map((v) => ({ v })), { cls: o.cls || {} }), ...(o.win ? [{ id: 'win', shape: 'rect', x: 70 + ((o.win[0] + o.win[1]) / 2) * 64, y: 120, w: (o.win[1] - o.win[0]) * 64 + 60, h: 64, cls: 'c1 dim0 frame', text: '' }] : []), ...tags(o.ptrs || [], { y: 192 }), ...(o.note ? [note(o.note, o.nc)] : [])], [], 860, 250);
    return {
      scene: () => row(),
      reset() { a = [2, 1, 5, 1, 3, 2, 7, 4]; },
      data: {
        ops: ['maxsum'],
        label: 'a (for the window sum)', hint: '2 to 11 whole numbers from -99 to 999.',
        get: () => a.join(', '),
        set(str, args) { a = numberList(str, { min: 2, max: 11, lo: -99 }); return args.k > a.length ? { k: a.length } : undefined; },
        random() { a = randomList(rnd(7, 11), 1, 9); return undefined; },
      },
      run(op, x) {
        const V = {};
        const F = [], snap = (m, t, o) => F.push(fr(row(o), m, t, V));
        if (op === 'maxsum') {
          const k = Math.round(x.k); need(k >= 1 && k <= a.length, `k must be between 1 and ${a.length}.`);
          let sum = 0; for (let i = 0; i < k; i++) sum += a[i];
          Object.assign(V, { k, sum });
          const inw = (l, r) => Object.fromEntries(a.map((_, i) => [i, i >= l && i <= r ? 'c1' : 'dim']).filter(([, c]) => c));
          snap(`Add up the first <b>${k}</b> numbers once: sum = <b>${sum}</b>.`, 'init', { cls: inw(0, k - 1), ptrs: [{ name: 'l', slot: 0 }, { name: 'r', slot: k - 1, cls: 'c2' }], note: `sum = ${sum}` });
          let best = sum, bl = 0;
          V.best = best;
          for (let i = k; i < a.length; i++) {
            const l = i - k + 1, out = a[i - k];
            V.i = i;
            snap(`Slide right: <b>${a[i]}</b> enters, <b>${out}</b> leaves. No re-adding: ${sum} + ${a[i]} − ${out} = <b>${sum + a[i] - out}</b>.`, 'slide', { cls: { ...inw(l, i), [i]: 'new', [i - k]: 'swap' }, ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: i, cls: 'c2' }] });
            sum += a[i] - out;
            if (sum > best) { best = sum; bl = l; }
            Object.assign(V, { sum, best });
            snap(`Window sum ${sum}. Best so far: <b>${best}</b>.`, 'best', { cls: inw(l, i), ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: i, cls: 'c2' }], note: `sum ${sum} · best ${best}` });
          }
          snap(`Best window of size ${k} has sum <b>${best}</b> (indices ${bl}–${bl + k - 1}). One pass, O(n).`, 'done', { cls: Object.fromEntries(Array.from({ length: k }, (_, i) => [bl + i, 'found'])), note: `best = ${best}` });
        } else {
          const s = String(x.text || '').slice(0, 11); need(s.length > 0, 'Enter a short string.');
          const X0 = 430 - ((s.length - 1) * 60) / 2;
          const sv = (o = {}) => sc([...cells([...s].map((v) => ({ v })), { cls: o.cls || {}, size: 48, cw: 60, x0: X0 }), ...tags(o.ptrs || [], { y: 190, cw: 60, x0: X0 }), { id: 'set', shape: 'text', x: 430, y: 40, text: `window set: { ${[...(o.set || [])].join(', ')} }`, cls: 'idx', fs: 15 }, ...(o.note ? [note(o.note, o.nc, 250)] : [])], [], 860, 280);
          const sn = (m, t, o) => F.push(fr(sv(o), m, t, V)); const seen = new Set(); let l = 0, best = 0, bs = 0;
          Object.assign(V, { l, best, seen });
          const win = (l, r) => Object.fromEntries(Array.from({ length: r - l + 1 }, (_, i) => [l + i, 'c1']));
          sn(`Grow a window on the right; if a letter repeats, shrink from the left.`, 'init', { set: seen });
          for (let r = 0; r < s.length; r++) {
            V.r = r;
            while (seen.has(s[r])) { sn(`<b>${s[r]}</b> is already in the window → drop <b>${s[l]}</b> from the left.`, 'shrink', { cls: { ...win(l, r - 1), [l]: 'swap', [r]: 'compare' }, ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }], set: seen }); seen.delete(s[l++]); V.l = l; }
            seen.add(s[r]);
            sn(`Add <b>${s[r]}</b>. Window “${s.slice(l, r + 1)}” has length ${r - l + 1}.`, 'grow', { cls: { ...win(l, r), [r]: 'new' }, ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }], set: seen });
            if (r - l + 1 > best) { best = r - l + 1; bs = l; }
            V.best = best;
            sn(`Best length so far: <b>${best}</b>.`, 'best', { cls: win(l, r), ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }], set: seen, note: `best = ${best}` });
          }
          sn(`Longest substring without repeats: “<b>${s.slice(bs, bs + best)}</b>” (length ${best}).`, 'done', { cls: win(bs, bs + best - 1), set: seen, note: `answer = ${best}`, nc: 'big found' });
        }
        return F;
      },
    };
  },
};
