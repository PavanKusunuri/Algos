import { fr, need } from '../kit.js';
import { note, sc } from '../arrview.js';

const SETS = { a: [[1, 3], [8, 10], [2, 6], [15, 18], [17, 20]], b: [[1, 4], [4, 5], [7, 9]] };
export default {
  id: 'mergeintervals', group: 'Patterns', title: 'Merge Intervals', icon: '📏', color: '#facc15',
  tagline: 'Sort by start, then sweep: overlap → extend, gap → start a new interval.',
  ops: [{ id: 'merge', label: 'merge overlapping', args: [{ n: 'set', d: 1 }] }],
  actions: [],
  snippets: {
    merge: { js: `
function merge(iv) {
  iv.sort((a, b) => a[0] - b[0]);          //@sort
  const out = [iv[0]];                     //@init
  for (const [s, e] of iv.slice(1)) {      //@loop
    const last = out.at(-1);
    if (s <= last[1])                      //@cmp
      last[1] = Math.max(last[1], e);      //@merge
    else out.push([s, e]);                 //@new
  }
  return out;                              //@done
}`, py: `
def merge(iv):
    iv.sort(key=lambda x: x[0])            #@sort
    out = [iv[0]]                          #@init
    for s, e in iv[1:]:                    #@loop
        last = out[-1]
        if s <= last[1]:                   #@cmp
            last[1] = max(last[1], e)      #@merge
        else:
            out.append([s, e])             #@new
    return out                             #@done` },
  },
  full: {
    js: `function merge(iv) {
  iv.sort((a, b) => a[0] - b[0]);
  const out = [iv[0]];
  for (const [s, e] of iv.slice(1)) {
    const last = out.at(-1);
    if (s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}
console.log(merge([[1, 3], [8, 10], [2, 6], [15, 18], [17, 20]])); // [[1,6],[8,10],[15,20]]

// Insert one interval into a sorted, non-overlapping list
function insert(iv, ni) {
  const out = []; let i = 0;
  while (i < iv.length && iv[i][1] < ni[0]) out.push(iv[i++]);          // before
  while (i < iv.length && iv[i][0] <= ni[1]) { ni = [Math.min(ni[0], iv[i][0]), Math.max(ni[1], iv[i][1])]; i++; } // overlap
  out.push(ni);
  while (i < iv.length) out.push(iv[i++]);                              // after
  return out;
}
console.log(insert([[1, 3], [6, 9]], [2, 5]));       // [[1,5],[6,9]]

// Meeting rooms: can one person attend all?
const canAttend = (iv) => iv.sort((a, b) => a[0] - b[0]).every((x, i, a) => !i || a[i - 1][1] <= x[0]);
console.log(canAttend([[0, 30], [5, 10]]), canAttend([[7, 10], [2, 4]])); // false true`,
    py: `def merge(iv):
    iv.sort(key=lambda x: x[0])
    out = [iv[0]]
    for s, e in iv[1:]:
        if s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)
        else: out.append([s, e])
    return out
print(merge([[1, 3], [8, 10], [2, 6], [15, 18], [17, 20]]))  # [[1,6],[8,10],[15,20]]

# Insert one interval into a sorted, non-overlapping list
def insert(iv, ni):
    out, i = [], 0
    while i < len(iv) and iv[i][1] < ni[0]: out.append(iv[i]); i += 1      # before
    while i < len(iv) and iv[i][0] <= ni[1]:                               # overlap
        ni = [min(ni[0], iv[i][0]), max(ni[1], iv[i][1])]; i += 1
    out.append(ni)
    out += iv[i:]                                                          # after
    return out
print(insert([[1, 3], [6, 9]], [2, 5]))        # [[1, 5], [6, 9]]

# Meeting rooms: can one person attend all?
def can_attend(iv):
    iv.sort()
    return all(iv[i - 1][1] <= iv[i][0] for i in range(1, len(iv)))
print(can_attend([[0, 30], [5, 10]]), can_attend([[7, 10], [2, 4]]))  # False True`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Intervals in random order are chaos: any one might overlap any other. <b>Sort by start</b> and the chaos disappears — an interval can only overlap the <i>one just before it</i>. Then sweep once: if the next start ≤ current end, extend the end; otherwise close the current interval and start a new one.</p>` },
    { h: 'Recognise it', html: `<ul><li>“Merge / insert intervals”, “meeting rooms”, “non-overlapping intervals”.</li><li>Overlap test: <code>a.start ≤ b.end &amp;&amp; b.start ≤ a.end</code>.</li></ul><p>Guide: <a href="#/pattern/merge-intervals">Merge Intervals pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `<code>arr.sort()</code> without a comparator sorts as <i>strings</i> — always pass <code>(a,b) => a[0]-b[0]</code>.`], ['Python', `<code>iv.sort()</code> on lists of lists sorts by first item, then second — handy.`]],
  complexity: [['Sort', 'O(n log n)'], ['Sweep', 'O(n)'], ['Space', 'O(n)']],
  note: 'Touching intervals like [1,4] and [4,5] usually count as overlapping (<code>s ≤ end</code>) — check the problem statement.',
  quiz: [
    { q: 'Why sort by start time first?', o: ['It looks nicer', 'Overlaps then only happen with the previous interval', 'To find the biggest', 'Sorting is free'], a: 1, why: 'After sorting, a later interval can never start before an earlier one.' },
    { q: 'Merge [1,3] and [2,6] → ?', o: ['[1,3]', '[2,3]', '[1,6]', '[3,6]'], a: 2, why: 'Start = min start (1), end = max end (6).' },
  ],
  create() {
    let cur = SETS.a.map((x) => [...x]);
    const SC = 22, X0 = 50;
    const bar = (id, iv, y, cls) => ({ id, shape: 'rect', x: X0 + ((iv[0] + iv[1]) / 2) * SC, y, w: (iv[1] - iv[0]) * SC, h: 24, text: `${iv[0]}–${iv[1]}`, cls, fs: 12 });
    const view = (inp, out, o = {}) => {
      const mx = Math.max(22, ...inp.map((i) => i[1]), ...out.map((i) => i[1]));
      const ticks = Array.from({ length: Math.floor(mx / 2) + 1 }, (_, i) => ({ id: 'tk' + i, shape: 'text', x: X0 + i * 2 * SC, y: 22, text: i * 2, cls: 'idx', fs: 10 }));
      return sc([...ticks, { id: 'lin', shape: 'text', x: 8, y: 52, text: 'in', cls: 'idx', anchor: 'start' }, ...inp.map((iv, i) => bar('i' + (iv.id ?? iv[0] + '_' + iv[1] + '_' + i), iv, 62 + i * 30, (o.icls || {})[i] || '')), { id: 'lout', shape: 'text', x: 8, y: 62 + inp.length * 30 + 14, text: 'merged', cls: 'idx', anchor: 'start' }, ...out.map((iv, i) => bar('o' + i, iv, 62 + inp.length * 30 + 44 + i * 30, (o.ocls || {})[i] || 'c1')), ...(o.note ? [note(o.note, o.nc, 40 + 62 + (inp.length + out.length) * 30 + 40)] : [])], [], 860, 120 + (inp.length + out.length + 1) * 30 + 50);
    };
    return {
      scene: () => view(cur, []),
      reset() { cur = SETS.a.map((x) => [...x]); },
      run(op, x) {
        const F = [], k = Math.round(x.set); need(k === 1 || k === 2, 'Choose set 1 or 2.');
        let inp = (k === 1 ? SETS.a : SETS.b).map((x) => [...x]); cur = inp.map((x) => [...x]);
        const sn = (m, t, i, o, ocls) => F.push(fr(view(i, o, ocls), m, t));
        sn(`Unsorted intervals. Overlaps could be anywhere.`, 'sort', inp, []);
        inp = inp.slice().sort((a, b) => a[0] - b[0]).map((x) => [...x]);
        sn(`<b>Sort by start.</b> Now an interval can only overlap the one before it.`, 'sort', inp, []);
        const out = [inp[0].slice()];
        sn(`Start with the first interval ${inp[0][0]}–${inp[0][1]}.`, 'init', inp, out.map((x) => [...x]), { icls: { 0: 'found' } });
        for (let i = 1; i < inp.length; i++) {
          const [s, e] = inp[i], last = out[out.length - 1];
          sn(`Next: ${s}–${e}. Does ${s} ≤ ${last[1]}?`, 'cmp', inp, out.map((x) => [...x]), { icls: { [i]: 'compare' }, ocls: { [out.length - 1]: 'compare' } });
          if (s <= last[1]) { last[1] = Math.max(last[1], e); sn(`Yes — overlap. Extend the end to max(${last[1]}, ${e}) → <b>${last[0]}–${last[1]}</b>.`, 'merge', inp, out.map((x) => [...x]), { icls: { [i]: 'found' }, ocls: { [out.length - 1]: 'found' } }); }
          else { out.push([s, e]); sn(`No — a gap. Start a new interval <b>${s}–${e}</b>.`, 'new', inp, out.map((x) => [...x]), { icls: { [i]: 'new' }, ocls: { [out.length - 1]: 'new' } }); }
        }
        sn(`Result: ${out.map((x) => `[${x[0]},${x[1]}]`).join(' ')} — ${inp.length} intervals became ${out.length}.`, 'done', inp, out.map((x) => [...x]), { ocls: Object.fromEntries(out.map((_, i) => [i, 'found'])), note: `${out.length} merged intervals` });
        return F;
      },
    };
  },
};
