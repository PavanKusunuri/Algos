import { fr, need, rnd, intervalList } from '../kit.js';
import { cells, tags, note, sc } from '../arrview.js';

const IV = [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]];
export default {
  id: 'greedy', group: 'Patterns', title: 'Greedy', icon: '🍀', color: '#4ade80',
  tagline: 'Take the best-looking choice right now and never look back — when it provably works.',
  ops: [{ id: 'activities', label: 'max activities', args: [] }, { id: 'jump', label: 'jump game', args: [{ n: 'jumps', t: 'str', d: '2,3,1,1,4' }] }],
  actions: [],
  snippets: {
    activities: { js: `
function maxActivities(iv) {
  iv.sort((a, b) => a[1] - b[1]);        //@sort
  let end = -Infinity, count = 0;        //@init
  for (const [s, e] of iv) {             //@loop
    if (s < end) continue;               //@skip
    count++; end = e;                    //@take
  }
  return count;                          //@done
}`, py: `
def max_activities(iv):
    iv.sort(key=lambda x: x[1])          #@sort
    end, count = float('-inf'), 0        #@init
    for s, e in iv:                      #@loop
        if s < end: continue             #@skip
        count += 1; end = e              #@take
    return count                         #@done` },
    jump: { js: `
function canJump(a) {
  let reach = 0;                         //@init
  for (let i = 0; i < a.length; i++) {   //@loop
    if (i > reach) return false;         //@stuck
    reach = Math.max(reach, i + a[i]);   //@update
  }
  return true;                           //@done
}`, py: `
def can_jump(a):
    reach = 0                            #@init
    for i, x in enumerate(a):            #@loop
        if i > reach: return False       #@stuck
        reach = max(reach, i + x)        #@update
    return True                          #@done` },
  },
  full: {
    js: `// Activity selection: finish-earliest-first
function maxActivities(iv) {
  iv.sort((a, b) => a[1] - b[1]);
  let end = -Infinity, count = 0;
  for (const [s, e] of iv) if (s >= end) { count++; end = e; }
  return count;
}
console.log(maxActivities([[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]])); // 4

// Jump Game: can you reach the last index?
function canJump(a) { let reach = 0; for (let i = 0; i < a.length; i++) { if (i > reach) return false; reach = Math.max(reach, i + a[i]); } return true; }
console.log(canJump([2, 3, 1, 1, 4]), canJump([3, 2, 1, 0, 4]));  // true false

// Best time to buy & sell stock: track the cheapest price so far
function maxProfit(p) { let low = Infinity, best = 0; for (const x of p) { low = Math.min(low, x); best = Math.max(best, x - low); } return best; }
console.log(maxProfit([7, 1, 5, 3, 6, 4]));                         // 5

// Maximum subarray (Kadane): extend or restart
function maxSub(a) { let cur = a[0], best = a[0]; for (const x of a.slice(1)) { cur = Math.max(x, cur + x); best = Math.max(best, cur); } return best; }
console.log(maxSub([-2, 1, -3, 4, -1, 2, 1, -5, 4]));               // 6`,
    py: `# Activity selection: finish-earliest-first
def max_activities(iv):
    iv.sort(key=lambda x: x[1])
    end, count = float('-inf'), 0
    for s, e in iv:
        if s >= end: count += 1; end = e
    return count
print(max_activities([(1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (6, 10), (8, 11), (8, 12), (2, 14), (12, 16)]))  # 4

# Jump Game: can you reach the last index?
def can_jump(a):
    reach = 0
    for i, x in enumerate(a):
        if i > reach: return False
        reach = max(reach, i + x)
    return True
print(can_jump([2, 3, 1, 1, 4]), can_jump([3, 2, 1, 0, 4]))   # True False

# Best time to buy & sell stock: track the cheapest price so far
def max_profit(p):
    low, best = float('inf'), 0
    for x in p: low = min(low, x); best = max(best, x - low)
    return best
print(max_profit([7, 1, 5, 3, 6, 4]))                         # 5

# Maximum subarray (Kadane): extend or restart
def max_sub(a):
    cur = best = a[0]
    for x in a[1:]: cur = max(x, cur + x); best = max(best, cur)
    return best
print(max_sub([-2, 1, -3, 4, -1, 2, 1, -5, 4]))               # 6`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A greedy algorithm makes the <b>locally best</b> choice at each step and never reconsiders. It's wonderfully simple and fast — but only correct when a local choice can't hurt the global answer. The skill is finding the <i>right</i> thing to be greedy about.</p>` },
    { h: 'Example: pick the most activities', html: `<p>Sorting by <b>earliest finish time</b> is the winning rule: the activity that ends first leaves the most room for the rest. (Earliest <i>start</i> or <i>shortest</i> both fail on counter-examples.) Guide: <a href="/patterns/greedy">Greedy pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Sort with a comparator: <code>(a,b) => a[1]-b[1]</code>.`], ['Python', `<code>sort(key=lambda x: x[1])</code>.`]],
  complexity: [['Activities', 'O(n log n)'], ['Jump game', 'O(n)'], ['Space', 'O(1)']],
  note: 'If you can’t convince yourself the greedy choice is safe, try small counter-examples — or use DP.',
  quiz: [
    { q: 'Which sort order makes activity selection optimal?', o: ['By start time', 'By duration', 'By finish time', 'Random'], a: 2, why: 'Finishing earliest leaves the most room for later activities.' },
    { q: 'Greedy fails when…', o: ['Input is sorted', 'A locally best choice blocks a better global answer', 'n is small', 'You use a loop'], a: 1, why: 'E.g. coin change with coins {1,3,4} for 6 — greedy picks 4+1+1 instead of 3+3.' },
  ],
  create() {
    const SC = 40, X0 = 40;
    const bar = (id, iv, y, cls) => ({ id, shape: 'rect', x: X0 + ((iv[0] + iv[1]) / 2) * SC, y, w: Math.max((iv[1] - iv[0]) * SC, 8), h: 22, text: `${iv[0]}–${iv[1]}`, cls, fs: 11 });
    let jumps = [2, 3, 1, 1, 4], iv = IV;
    const acts = (list, cls, n) => sc([...Array.from({ length: 9 }, (_, i) => ({ id: 'tk' + i, shape: 'text', x: X0 + i * 2 * SC, y: 14, text: i * 2, cls: 'idx', fs: 10 })), ...list.map((iv, i) => bar('a' + iv[0] + '_' + iv[1], iv, 42 + i * 28, cls[i] || '')), ...(n != null ? [{ id: 'cnt', shape: 'text', x: 760, y: 42, text: `chosen: ${n}`, cls: 'big found', fs: 16 }] : [])], [], 860, 60 + list.length * 28);
    const jmp = (o = {}) => sc([...cells(jumps.map((v) => ({ v })), { cls: o.cls || {}, cw: 70, x0: 430 - ((jumps.length - 1) * 70) / 2 }), ...tags(o.ptrs || [], { y: 192, cw: 70, x0: 430 - ((jumps.length - 1) * 70) / 2 }), ...(o.note ? [note(o.note, o.nc)] : [])], [], 860, 250);
    return {
      scene: () => acts(iv, {}),
      reset() { jumps = [2, 3, 1, 1, 4]; iv = IV; },
      data: {
        ops: ['activities'], label: 'activities (start-end)', hint: 'Up to 11 intervals such as 1-4, 3-5, 6-9, with ends no later than 16.',
        get: () => iv.map((x) => x.join('-')).join(', '),
        set(str) {
          const list = intervalList(str, { max: 11, hi: 16 });
          need(new Set(list.map(String)).size === list.length, 'Make every activity different.');
          iv = list;
        },
        random() {
          const seen = new Map();
          while (seen.size < 8) { const s = rnd(0, 12), e = Math.min(16, s + rnd(1, 5)); seen.set(`${s}-${e}`, [s, e]); }
          iv = [...seen.values()];
        },
      },
      run(op, x) {
        const F = [];
        if (op === 'activities') {
          let list = iv.map((v) => [...v]), chosen = 0, end = -Infinity;
          F.push(fr(acts(list, {}, 0), `Pick as many <b>non-overlapping</b> activities as possible. Unsorted, it's hard to see the best.`, 'sort'));
          list = list.sort((a, b) => a[1] - b[1]);
          F.push(fr(acts(list, {}, 0), `<b>Greedy rule: sort by finish time.</b> The one that ends first leaves the most room.`, 'sort'));
          const cls = {};
          list.forEach(([s, e], i) => {
            const vars = () => ({ s, e, end, count: chosen });
            F.push(fr(acts(list, { ...cls, [i]: 'compare' }, chosen), `Next: ${s}–${e}. Does it start at or after the last chosen end (${end === -Infinity ? 'none yet' : end})?`, 'loop', vars()));
            if (s < end) { cls[i] = 'dim'; F.push(fr(acts(list, { ...cls, [i]: 'swap' }, chosen), `${s} < ${end} → overlaps. <b>Skip</b>.`, 'skip', vars())); }
            else { chosen++; end = e; cls[i] = 'found'; F.push(fr(acts(list, cls, chosen), `No overlap → <b>take it</b>. New end = ${e}.`, 'take', vars())); }
          });
          F.push(fr(acts(list, cls, chosen), `Maximum number of activities: <b>${chosen}</b>. One sort + one pass.`, 'done', { end, count: chosen }));
        } else {
          jumps = String(x.jumps || '').split(/[,\s]+/).filter(Boolean).map(Number); need(jumps.length >= 2 && jumps.length <= 10 && jumps.every((v) => Number.isInteger(v) && v >= 0 && v <= 9), 'Enter 2–10 numbers 0–9, e.g. 2,3,1,1,4.');
          let reach = 0; const n = jumps.length;
          const rc = (r) => Object.fromEntries(jumps.map((_, i) => [i, i <= r ? 'c1' : 'dim']));
          F.push(fr(jmp({ cls: rc(0), ptrs: [{ name: 'reach', slot: 0, cls: 'c2' }] }), `Each number is the max jump length from that cell. Track <code>reach</code>: the farthest index we can get to so far.`, 'init', { reach }));
          for (let i = 0; i < n; i++) {
            F.push(fr(jmp({ cls: { ...rc(reach), [i]: 'compare' }, ptrs: [{ name: 'i', slot: i }, { name: 'reach', slot: Math.min(reach, n - 1), cls: 'c2' }] }), `At index ${i}: is ${i} ≤ reach (${reach})?`, 'loop', { i, 'a[i]': jumps[i], reach }));
            if (i > reach) { F.push(fr(jmp({ cls: { ...rc(reach), [i]: 'swap' }, ptrs: [{ name: 'reach', slot: Math.min(reach, n - 1), cls: 'c2' }], note: 'stuck — can’t reach the end', nc: 'big swap' }), `Index ${i} is beyond reach ${reach} → we can never get here. <b>Return false</b>.`, 'stuck', { i, reach })); return F; }
            reach = Math.max(reach, i + jumps[i]);
            F.push(fr(jmp({ cls: { ...rc(reach), [i]: 'found' }, ptrs: [{ name: 'i', slot: i }, { name: 'reach', slot: Math.min(reach, n - 1), cls: 'c2' }] }), `reach = max(reach, ${i} + ${jumps[i]}) = <b>${reach}</b>.`, 'update', { i, 'a[i]': jumps[i], reach }));
            if (reach >= n - 1) break;
          }
          F.push(fr(jmp({ cls: Object.fromEntries(jumps.map((_, i) => [i, 'found'])), note: '✓ last index reachable' }), `reach ≥ last index (${n - 1}) → <b>true</b>.`, 'done', { reach }));
        }
        return F;
      },
    };
  },
};
