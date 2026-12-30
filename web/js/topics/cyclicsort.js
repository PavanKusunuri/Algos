import { fr, need, shuffle, numberList, rnd } from '../kit.js';
import { cells, tags, note, sc } from '../arrview.js';

export default {
  id: 'cyclicsort', group: 'Patterns', title: 'Cyclic Sort', icon: '🔄', color: '#c084fc',
  tagline: 'Numbers 1..n? Each value has exactly one home — send it there in O(n).',
  ops: [{ id: 'sort', label: 'cyclic sort 1..n', args: [] }, { id: 'missing', label: 'find the missing number', args: [] }],
  actions: [],
  snippets: {
    sort: { js: `
function cyclicSort(a) {                   // values are 1..n
  let i = 0;                               //@init
  while (i < a.length) {                   //@loop
    const j = a[i] - 1;                    //@home
    if (a[i] !== a[j])                     //@cmp
      [a[i], a[j]] = [a[j], a[i]];         //@swap
    else i++;                              //@next
  }
  return a;                                //@done
}`, py: `
def cyclic_sort(a):                        # values are 1..n
    i = 0                                  #@init
    while i < len(a):                      #@loop
        j = a[i] - 1                       #@home
        if a[i] != a[j]:                   #@cmp
            a[i], a[j] = a[j], a[i]        #@swap
        else:
            i += 1                         #@next
    return a                               #@done` },
    missing: { js: `
function missing(a) {                      // n numbers from 0..n, one missing
  let i = 0;                               //@init
  while (i < a.length) {                   //@loop
    const j = a[i];                        //@home
    if (j < a.length && a[i] !== a[j])     //@cmp
      [a[i], a[j]] = [a[j], a[i]];         //@swap
    else i++;                              //@next
  }
  return a.findIndex((v, k) => v !== k);   //@done
}`, py: `
def missing(a):                            # n numbers from 0..n, one missing
    i = 0                                  #@init
    while i < len(a):                      #@loop
        j = a[i]                           #@home
        if j < len(a) and a[i] != a[j]:    #@cmp
            a[i], a[j] = a[j], a[i]        #@swap
        else:
            i += 1                         #@next
    return next(k for k, v in enumerate(a) if v != k)  #@done` },
  },
  full: {
    js: `function cyclicSort(a) {
  let i = 0;
  while (i < a.length) {
    const j = a[i] - 1;                    // where a[i] belongs
    if (a[i] !== a[j]) [a[i], a[j]] = [a[j], a[i]];
    else i++;
  }
  return a;
}
console.log(cyclicSort([3, 1, 5, 4, 2]));          // [1,2,3,4,5]

// Missing number in 0..n (n numbers given)
function missingNumber(a) {
  a = a.slice(); let i = 0;
  while (i < a.length) { const j = a[i]; if (j < a.length && a[i] !== a[j]) [a[i], a[j]] = [a[j], a[i]]; else i++; }
  const k = a.findIndex((v, idx) => v !== idx);
  return k === -1 ? a.length : k;
}
console.log(missingNumber([3, 0, 1]));             // 2

// Find all duplicates in 1..n
function findDuplicates(a) {
  a = a.slice(); let i = 0;
  while (i < a.length) { const j = a[i] - 1; if (a[i] !== a[j]) [a[i], a[j]] = [a[j], a[i]]; else i++; }
  return a.filter((v, idx) => v !== idx + 1).filter((v, k, arr) => arr.indexOf(v) === k);
}
console.log(findDuplicates([4, 3, 2, 7, 8, 2, 3, 1])); // [2,3]`,
    py: `def cyclic_sort(a):
    i = 0
    while i < len(a):
        j = a[i] - 1                      # where a[i] belongs
        if a[i] != a[j]: a[i], a[j] = a[j], a[i]
        else: i += 1
    return a
print(cyclic_sort([3, 1, 5, 4, 2]))        # [1, 2, 3, 4, 5]

# Missing number in 0..n (n numbers given)
def missing_number(a):
    a = a[:]; i = 0
    while i < len(a):
        j = a[i]
        if j < len(a) and a[i] != a[j]: a[i], a[j] = a[j], a[i]
        else: i += 1
    return next((k for k, v in enumerate(a) if v != k), len(a))
print(missing_number([3, 0, 1]))           # 2

# Find all duplicates in 1..n
def find_duplicates(a):
    a = a[:]; i = 0
    while i < len(a):
        j = a[i] - 1
        if a[i] != a[j]: a[i], a[j] = a[j], a[i]
        else: i += 1
    return sorted({v for k, v in enumerate(a) if v != k + 1})
print(find_duplicates([4, 3, 2, 7, 8, 2, 3, 1]))  # [2, 3]`,
  },
  learn: [
    { h: 'The big idea', html: `<p>If values are exactly <code>1..n</code>, value <b>v</b> belongs at index <b>v−1</b> — no comparison sort needed. Look at <code>a[i]</code>: if it's not home, <b>swap it into its home slot</b> and look at the new <code>a[i]</code> again. Each swap puts one number in its final place permanently, so there are at most n swaps → <b>O(n) time, O(1) space</b>.</p>` },
    { h: 'What it solves', html: `<p>After sorting, anything <i>out of place</i> is the answer: the <b>missing</b> number, the <b>duplicate</b>, the smallest missing positive. Guide: <a href="/patterns/cyclic-sort">Cyclic Sort pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Swap with destructuring: <code>[a[i], a[j]] = [a[j], a[i]]</code>.`], ['Python', `<code>a[i], a[j] = a[j], a[i]</code> — evaluate <code>j</code> first, since a[i] changes!`]],
  complexity: [['Time', 'O(n)'], ['Space', 'O(1)']],
  note: 'Only when values map neatly to indices (1..n or 0..n). Otherwise use sorting or hashing.',
  quiz: [
    { q: 'In a 1..n array, value 4 belongs at index…', o: ['4', '3', '5', '0'], a: 1, why: 'Index = value − 1.' },
    { q: 'Why not increment i after every swap?', o: ['No reason', 'The swapped-in value may also be out of place', 'It would be faster', 'Swaps are free'], a: 1, why: 'We must re-check the new a[i] before moving on.' },
  ],
  create() {
    let a = [3, 1, 5, 4, 2, 6], mine = null; // mine: the learner's own numbers, if they gave any
    let start = a.slice(); // the array as it was before the latest run
    const view = (o = {}) => sc([...cells(a.map((v) => ({ v })), { cls: o.cls || {}, cw: 72, x0: 80 }), ...tags(o.ptrs || [], { y: 192, cw: 72, x0: 80 }), ...(o.note ? [note(o.note, o.nc)] : [])], [], 860, 260);
    return {
      scene: () => view(),
      reset() { a = [3, 1, 5, 4, 2, 6]; mine = null; start = a.slice(); },
      data: {
        label: 'a', hint: 'Different numbers, up to 10 of them. To sort: 1 to n in any order. To find the missing one: n numbers from 0 to n.',
        get: () => (mine || start).join(', '),
        set(str) {
          const list = numberList(str, { min: 2, max: 10, lo: 0, hi: 10 });
          need(new Set(list).size === list.length, 'Each number can appear only once here.');
          need(Math.max(...list) <= list.length, `With ${list.length} numbers, none can be larger than ${list.length}.`);
          mine = list; a = list.slice(); start = list.slice();
        },
        random() { mine = shuffle(Array.from({ length: rnd(5, 10) }, (_, i) => i + 1)); a = mine.slice(); start = a.slice(); return undefined; },
      },
      run(op, x) {
        const V = {};
        const F = [], sn = (m, t, o) => F.push(fr(view(o), m, t, V));
        let b;
        if (mine) {
          need(op !== 'sort' || !mine.includes(0), 'Sorting expects the numbers 1 to n. With a 0 in the list, use “find the missing number”.');
          b = mine.slice();
        } else if (op === 'sort') {
          // "Find the missing number" leaves 0..n values behind, which this sort cannot place.
          b = a.every((v) => v >= 1 && v <= a.length) ? a.slice() : shuffle([1, 2, 3, 4, 5, 6]);
        } else b = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 6);
        a = b; start = b.slice(); let i = 0, guard = 0;
        const base = op === 'sort' ? 1 : 0;
        const homeOk = () => Object.fromEntries(a.map((v, k) => [k, v === k + base ? 'found' : '']).filter(([, c]) => c));
        sn(op === 'sort' ? `Values are 1–${a.length}. Value v belongs at index v−1.` : `${a.length} numbers drawn from 0–${a.length}; one is missing. Value v belongs at index v.`, 'init', { ptrs: [{ name: 'i', slot: 0 }] });
        while (i < a.length && guard++ < 60) {
          const j = op === 'sort' ? a[i] - 1 : a[i], P = [{ name: 'i', slot: i }];
          Object.assign(V, { i, 'a[i]': a[i], home: j });
          sn(`<code>a[${i}] = ${a[i]}</code> belongs at index <b>${j}</b>${j >= a.length ? ' — out of range, leave it' : ''}.`, 'home', { ptrs: P, cls: { ...homeOk(), [i]: 'compare', ...(j < a.length ? { [j]: 'compare' } : {}) } });
          if (j < a.length && a[i] !== a[j]) { [a[i], a[j]] = [a[j], a[i]]; V['a[i]'] = a[i]; sn(`Swap into place. The value now at index ${i} is ${a[i]} — check it again (don't advance).`, 'swap', { ptrs: P, cls: { ...homeOk(), [i]: 'swap' } }); }
          else { sn(`${j < a.length ? 'Already home (or duplicate)' : 'Out of range'} → move on, i++.`, 'next', { ptrs: P, cls: homeOk() }); i++; }
        }
        if (op === 'sort') sn('Sorted in place: every number sits at its home index. Each swap fixed one number for good → O(n).', 'done', { cls: homeOk(), note: '✓ sorted' });
        else { const k = a.findIndex((v, idx) => v !== idx); const m = k === -1 ? a.length : k; sn(`The first index whose value is wrong is <b>${m}</b> → the missing number is <b>${m}</b>.`, 'done', { cls: { ...homeOk(), ...(k >= 0 ? { [k]: 'swap' } : {}) }, note: `missing = ${m}` }); }
        return F;
      },
    };
  },
};
