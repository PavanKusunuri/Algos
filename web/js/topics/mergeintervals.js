import { fr, need, rnd, intervalList } from '../kit.js';
import { note, sc } from '../arrview.js';

const SETS = { a: [[1, 3], [8, 10], [2, 6], [15, 18], [17, 20]], b: [[1, 4], [4, 5], [7, 9]] };
export default {
  id: 'mergeintervals', group: 'Patterns', title: 'Merge Intervals', icon: '📏', color: '#facc15',
  tagline: 'Sort by start, then sweep: overlap → extend, gap → start a new interval.',
  ops: [
    { id: 'merge', label: 'merge overlapping', args: [{ n: 'set', d: 1 }] },
    { id: 'insert', label: 'insert interval', args: [{ n: 'start', d: 4 }, { n: 'end', d: 13 }] },
    { id: 'rooms', label: 'meeting rooms', args: [] },
  ],
  intro: `Every interval problem starts the same way: <b>sort by start</b>, then sweep left to right. Run <b>merge overlapping</b> (set 1 or 2), then <b>insert interval</b> and <b>meeting rooms</b>, the two most-asked follow-ups.`,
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
    insert: { js: `
// iv is sorted and has no overlaps
function insert(iv, ni) {
  const out = []; let i = 0;
  while (i < iv.length && iv[i][1] < ni[0])
    out.push(iv[i++]);                     //@before
  while (i < iv.length && iv[i][0] <= ni[1]) { //@cmp
    ni = [Math.min(ni[0], iv[i][0]),
          Math.max(ni[1], iv[i][1])];      //@merge
    i++;
  }
  out.push(ni);                            //@place
  while (i < iv.length) out.push(iv[i++]); //@after
  return out;                              //@done
}`, py: `
# iv is sorted and has no overlaps
def insert(iv, ni):
    out, i = [], 0
    while i < len(iv) and iv[i][1] < ni[0]:
        out.append(iv[i]); i += 1          #@before
    while i < len(iv) and iv[i][0] <= ni[1]:  #@cmp
        ni = [min(ni[0], iv[i][0]),
              max(ni[1], iv[i][1])]        #@merge
        i += 1
    out.append(ni)                         #@place
    out += iv[i:]                          #@after
    return out                             #@done` },
    rooms: { js: `
// Minimum meeting rooms (heap of end times)
function minRooms(iv) {
  iv.sort((a, b) => a[0] - b[0]);          //@sort
  const ends = new MinHeap();              // rooms in use
  for (const [s, e] of iv) {               //@loop
    if (ends.size && ends.peek() <= s)     //@cmp
      ends.pop();      // that room is free //@reuse
    ends.push(e);                          //@new
  }
  return ends.size;                        //@done
}`, py: `
import heapq

# Minimum meeting rooms (heap of end times)
def min_rooms(iv):
    iv.sort(key=lambda x: x[0])            #@sort
    ends = []                              # rooms in use
    for s, e in iv:                        #@loop
        if ends and ends[0] <= s:          #@cmp
            heapq.heappop(ends)            #@reuse
        heapq.heappush(ends, e)            #@new
    return len(ends)                       #@done` },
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
    { h: 'Recognise it', html: `<ul><li>“Merge / insert intervals”, “meeting rooms”, “non-overlapping intervals”.</li><li>Overlap test: <code>a.start ≤ b.end &amp;&amp; b.start ≤ a.end</code>.</li></ul><p>Guide: <a href="/patterns/merge-intervals">Merge Intervals pattern page</a>.</p>` },
    { h: 'What to learn here', html: `<ul><li>The overlap test for two intervals <code>[a, b]</code> and <code>[c, d]</code>: they overlap when <code>a ≤ d</code> and <code>c ≤ b</code>. After sorting by start, you only need <code>c ≤ b</code>.</li><li><b>Merge Intervals</b>: sort, then sweep. O(n log n) time.</li><li><b>Insert Interval</b>: the input is already sorted, so skip the sort: copy the intervals before, absorb the overlapping ones, copy the rest. O(n).</li><li><b>Meeting Rooms II</b>: the answer is the largest number of meetings happening at once. Track room end times in a min-heap. O(n log n).</li><li>Related: Non-overlapping Intervals (greedy: sort by <i>end</i>, keep the earliest-ending), Meeting Rooms I (can one person attend all? any overlap after sorting means no).</li><li>Watch out for touching intervals like <code>[1,4]</code> and <code>[4,5]</code>: ask the interviewer whether they count as overlapping (here they do).</li></ul>` },
  ],
  lang: [['JavaScript', `<code>arr.sort()</code> without a comparator sorts as <i>strings</i> — always pass <code>(a,b) => a[0]-b[0]</code>.`], ['Python', `<code>iv.sort()</code> on lists of lists sorts by first item, then second — handy.`]],
  complexity: [['Sort', 'O(n log n)'], ['Sweep', 'O(n)'], ['Space', 'O(n)']],
  note: 'Touching intervals like [1,4] and [4,5] usually count as overlapping (<code>s ≤ end</code>) — check the problem statement.',
  quiz: [
    { q: 'Meetings [0,30], [5,10], [15,20]. How many rooms are needed?', o: ['1', '2', '3', '0'], a: 1, why: '[0,30] overlaps both others, but [5,10] ends before [15,20] starts, so they can share a room: 2 rooms.' },
    { q: 'Why can Insert Interval run in O(n) while Merge Intervals needs O(n log n)?', o: ['It uses a heap', 'Its input is already sorted, so no sort is needed', 'It uses binary search', 'It cannot'], a: 1, why: 'The sort is the O(n log n) part; with sorted input one sweep is enough.' },
    { q: 'Why sort by start time first?', o: ['It looks nicer', 'Overlaps then only happen with the previous interval', 'To find the biggest', 'Sorting is free'], a: 1, why: 'After sorting, a later interval can never start before an earlier one.' },
    { q: 'Merge [1,3] and [2,6] → ?', o: ['[1,3]', '[2,3]', '[1,6]', '[3,6]'], a: 2, why: 'Start = min start (1), end = max end (6).' },
  ],
  create() {
    let cur = SETS.a.map((x) => [...x]), mine = null; // mine: the learner's own intervals, if they gave any
    const X0 = 70, W = 760;
    // bars: [{id, iv, row, cls}] laid out on a shared number line from 0 to mx.
    const view = (bars, labels, mx, o = {}) => {
      const SC = W / mx, rows = Math.max(1, ...bars.map((b) => b.row + 1), ...labels.map((l) => l.row + 1));
      const step = mx > 24 ? 4 : 2;
      const nodes = Array.from({ length: Math.floor(mx / step) + 1 }, (_, i) => ({ id: 'tk' + i, shape: 'text', x: X0 + i * step * SC, y: 22, text: i * step, cls: 'idx', fs: 10 }));
      const Y = (r) => 56 + r * 32;
      labels.forEach((l) => nodes.push({ id: 'l' + l.id, shape: 'text', x: 6, y: Y(l.row), text: l.text, cls: 'idx', anchor: 'start', fs: 11 }));
      bars.forEach((b) => nodes.push({ id: b.id, shape: 'rect', x: X0 + ((b.iv[0] + b.iv[1]) / 2) * SC, y: Y(b.row), w: Math.max(6, (b.iv[1] - b.iv[0]) * SC - 4), h: 24, text: `${b.iv[0]}–${b.iv[1]}`, cls: b.cls || '', fs: 12 }));
      if (o.cursor != null) nodes.push({ id: 'cur', shape: 'rect', x: X0 + o.cursor * SC, y: 40 + rows * 16, w: 2, h: rows * 32 + 10, cls: 'pivot' });
      if (o.note) nodes.push(note(o.note, o.nc, Y(rows) + 16));
      return sc(nodes, [], 860, Y(rows) + 40);
    };
    return {
      scene: () => view(cur.map((iv, i) => ({ id: 'i' + i, iv, row: i })), [{ id: 'in', row: 0, text: 'input' }], Math.max(22, ...cur.map((iv) => iv[1] + 1))),
      reset() { cur = SETS.a.map((x) => [...x]); mine = null; },
      data: {
        ops: ['merge', 'rooms'], label: 'intervals (start-end)', hint: 'Up to 8 intervals such as 1-3, 8-10, 2-6. Merging reads them as set 0; meeting rooms reads them as meetings.',
        get: () => (mine || cur).map((x) => x.join('-')).join(', '),
        set(str) { mine = intervalList(str, { max: 8 }); cur = mine.map((x) => [...x]); return { set: 0 }; },
        random() {
          mine = Array.from({ length: rnd(4, 7) }, () => { const s = rnd(0, 18); return [s, s + rnd(1, 5)]; });
          cur = mine.map((x) => [...x]);
          return { set: 0 };
        },
      },
      run(op, x) {
        const F = [];
        if (op === 'merge') {
          const k = Math.round(x.set); need(k === 1 || k === 2 || (k === 0 && mine), mine ? 'Choose set 0 (yours), 1 or 2.' : 'Choose set 1 or 2.');
          const raw = (k === 0 ? mine : k === 1 ? SETS.a : SETS.b).map((iv, i) => ({ id: 'i' + i, iv: [...iv] }));
          cur = raw.map((r) => [...r.iv]);
          const mx = Math.max(10, ...raw.map((r) => r.iv[1])) + 2;
          let inp = raw;
          const out = [];
          const V = {};
          const sn = (m, t, o = {}) => {
            const bars = [...inp.map((b, i) => ({ ...b, row: i, cls: (o.icls || {})[i] || '' })), ...out.map((iv, j) => ({ id: 'o' + j, iv: [...iv], row: inp.length + 1 + j, cls: (o.ocls || {})[j] || 'c1' }))];
            F.push(fr(view(bars, [{ id: 'in', row: 0, text: 'input' }, { id: 'out', row: inp.length + 1, text: 'merged' }], mx, o), m, t, { ...V, out }));
          };
          sn(`${inp.length} intervals in random order. Overlaps could be anywhere, so comparing every pair would be O(n²).`, 'sort');
          inp = inp.slice().sort((a, b) => a.iv[0] - b.iv[0]);
          sn(`<b>Sort by start</b> (O(n log n)). Now an interval can only overlap the merged interval just before it.`, 'sort');
          out.push(inp[0].iv.slice());
          sn(`Start the result with the first interval, ${inp[0].iv[0]}–${inp[0].iv[1]}.`, 'init', { icls: { 0: 'found' } });
          for (let i = 1; i < inp.length; i++) {
            const [s, e] = inp[i].iv, last = out[out.length - 1];
            Object.assign(V, { s, e });
            sn(`Next: ${s}–${e}. Does it start before the last merged one ends (${s} ≤ ${last[1]})?`, 'cmp', { icls: { [i]: 'compare' }, ocls: { [out.length - 1]: 'compare' }, cursor: s });
            if (s <= last[1]) { const was = last[1]; last[1] = Math.max(was, e); sn(`Yes, they overlap. Extend the end to max(${was}, ${e}) = ${last[1]}, giving <b>${last[0]}–${last[1]}</b>.`, 'merge', { icls: { [i]: 'found' }, ocls: { [out.length - 1]: 'found' } }); }
            else { out.push([s, e]); sn(`No, there is a gap (${s} > ${last[1]}). Start a new merged interval <b>${s}–${e}</b>.`, 'new', { icls: { [i]: 'new' }, ocls: { [out.length - 1]: 'new' } }); }
          }
          sn(`Result: ${out.map((v) => `[${v[0]},${v[1]}]`).join(' ')}. ${inp.length} intervals became ${out.length}. Time <b>O(n log n)</b> for the sort, then one O(n) sweep. Space O(n) for the output.`, 'done', { ocls: Object.fromEntries(out.map((_, i) => [i, 'found'])), note: `${out.length} merged intervals` });
          return F;
        }
        if (op === 'insert') {
          const ni0 = [Math.round(x.start), Math.round(x.end)];
          need(ni0[0] >= 0 && ni0[1] <= 26 && ni0[0] < ni0[1], 'Pick 0 ≤ start < end ≤ 26.');
          const iv = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16], [19, 22]];
          const mx = 26, outB = []; let ni = ni0.slice(), i = 0;
          const V = {};
          const sn = (m, t, o = {}) => {
            Object.assign(V, { i, ni, out: outB });
            const bars = [...iv.map((v, k) => ({ id: 'i' + k, iv: v, row: 0, cls: (o.icls || {})[k] || (k < i ? 'dim' : '') })), { id: 'new', iv: ni.slice(), row: 1, cls: 'pivot' }, ...outB.map((v, k) => ({ id: 'o' + k, iv: v.slice(), row: 3, cls: v === ni ? 'found' : 'c1' }))];
            F.push(fr(view(bars, [{ id: 'a', row: 0, text: 'sorted' }, { id: 'b', row: 1, text: 'new' }, { id: 'c', row: 3, text: 'result' }], mx, o), m, t, V));
          };
          sn(`The list is already sorted and has no overlaps. Insert <b>${ni0[0]}–${ni0[1]}</b> and keep it that way. Three phases: before, overlapping, after.`, 'before');
          while (i < iv.length && iv[i][1] < ni[0]) { outB.push(iv[i]); sn(`${iv[i][0]}–${iv[i][1]} ends before ${ni[0]}, so it comes <b>before</b> the new interval. Copy it.`, 'before', { icls: { [i]: 'found' } }); i++; }
          while (i < iv.length && iv[i][0] <= ni[1]) {
            sn(`${iv[i][0]}–${iv[i][1]} starts at ${iv[i][0]} ≤ ${ni[1]}: it <b>overlaps</b> the new interval.`, 'cmp', { icls: { [i]: 'compare' } });
            ni = [Math.min(ni[0], iv[i][0]), Math.max(ni[1], iv[i][1])];
            sn(`Absorb it: the new interval grows to <b>${ni[0]}–${ni[1]}</b>.`, 'merge', { icls: { [i]: 'swap' } });
            i++;
          }
          outB.push(ni); sn(`No more overlaps. Add the grown interval ${ni[0]}–${ni[1]} to the result.`, 'place');
          while (i < iv.length) { outB.push(iv[i]); sn(`${iv[i][0]}–${iv[i][1]} comes <b>after</b>. Copy it.`, 'after', { icls: { [i]: 'found' } }); i++; }
          sn(`Result: ${outB.map((v) => `[${v[0]},${v[1]}]`).join(' ')}. One pass: <b>O(n)</b> time, no sort needed because the input was sorted.`, 'done', { note: 'inserted ✓' });
          return F;
        }
        // rooms: assign each meeting to a lane (room); a room is free once its last meeting has ended.
        const M = mine ? mine.map((x) => [...x]).sort((p, q) => p[0] - q[0]) : [[0, 6], [1, 4], [3, 8], [5, 9], [8, 12], [10, 13], [11, 15]]; // sorted by start
        const mx = Math.max(16, ...M.map((x) => x[1] + 1)), roomEnd = [], placed = []; // placed: {iv, room}
        const meet = M.map((iv, i) => ({ id: 'm' + i, iv }));
        const V = {};
        const sn = (m, t, o = {}) => {
          const waiting = meet.filter((mm) => !placed.some((p) => p.id === mm.id)).slice(0, 1); // only the next meeting, so bars don't overlap
          const bars = [...waiting.map((mm, k) => ({ id: mm.id, iv: mm.iv, row: 0, cls: (o.cls || {})[mm.id] || 'dim' })), ...placed.map((p) => ({ id: p.id, iv: p.iv, row: 2 + p.room, cls: (o.cls || {})[p.id] || 'c1' }))];
          const labels = [{ id: 'w', row: 0, text: 'next' }, ...roomEnd.map((e, r) => ({ id: 'r' + r, row: 2 + r, text: `room ${r + 1}` }))];
          F.push(fr(view(bars, labels, mx, o), m, t, { ...V, ends: roomEnd, rooms: roomEnd.length }));
        };
        sn(`${M.length} meetings. How many rooms do we need so none of them clash? <b>Sort by start time</b> and give each meeting the first room that is free.`, 'sort');
        for (const mm of meet) {
          const [s, e] = mm.iv;
          Object.assign(V, { s, e });
          const free = roomEnd.map((end, r) => [end, r]).filter(([end]) => end <= s).sort((a, b) => a[0] - b[0])[0];
          sn(`Meeting ${s}–${e}. ${roomEnd.length ? `Rooms end at ${roomEnd.join(', ')}. The earliest ends at ${Math.min(...roomEnd)}: is that ≤ ${s}?` : 'No rooms yet.'}`, 'cmp', { cls: { [mm.id]: 'compare' }, cursor: s });
          if (free) { roomEnd[free[1]] = e; placed.push({ ...mm, room: free[1] }); sn(`Yes: room ${free[1] + 1} is free again. <b>Reuse it</b>; it is now busy until ${e}.`, 'reuse', { cls: { [mm.id]: 'found' } }); }
          else { roomEnd.push(e); placed.push({ ...mm, room: roomEnd.length - 1 }); sn(`No room is free at ${s}. Open <b>room ${roomEnd.length}</b>.`, 'new', { cls: { [mm.id]: 'new' } }); }
        }
        sn(`Answer: <b>${roomEnd.length} rooms</b>, the most meetings running at the same moment. Keeping room end times in a min-heap makes each check O(log n): <b>O(n log n)</b> time, O(n) space.`, 'done', { note: `${roomEnd.length} rooms` });
        return F;
      },
    };
  },
};
