import { sc, fr, need, rnd } from '../kit.js';
import { cells, tags } from '../arrview.js';

const MAX = 9;
// A short array gets a narrower drawing, which fits a phone screen without scrolling.
const width = (n) => (n <= 4 ? 440 : 600);
const layout = (n) => { const cw = Math.min(84, Math.floor(560 / n)); return { cw, x0: width(n) / 2 - ((n - 1) * cw) / 2, size: Math.min(52, cw - 8) }; };

// The array on top, the sum being looked for in the middle, the hash map below it.
function view(nums, o = {}) {
  const at = layout(nums.length), W = width(nums.length);
  const nodes = [
    { id: 'lbl', shape: 'text', x: 16, y: 28, text: 'nums', cls: 'idx', anchor: 'start', fs: 13 },
    ...cells(nums.map((v) => ({ v })), { y: 68, cls: o.cls || {}, ...at }),
    ...tags(o.ptrs || [], { y: 142, ...at }),
  ];
  if (o.target !== undefined) nodes.push({ id: 'target', shape: 'text', x: W - 16, y: 28, text: `target = ${o.target}`, cls: 'big', anchor: 'end', fs: 16 });
  if (o.math) nodes.push({ id: 'math', shape: 'text', x: W / 2, y: 192, text: o.math, cls: o.mathCls || 'big', fs: 17 });
  if (o.map) {
    nodes.push({ id: 'maplbl', shape: 'text', x: 16, y: 232, text: 'seen (value → index)', cls: 'idx', anchor: 'start', fs: 13 });
    if (!o.map.size) nodes.push({ id: 'mapempty', shape: 'text', x: 16, y: 272, text: 'empty', cls: 'idx', anchor: 'start', fs: 13 });
    [...o.map].forEach(([value, index], k) => {
      const x = 60 + (k % 6) * 96, y = 272 + Math.floor(k / 6) * 48;
      nodes.push({ id: 'k' + value, shape: 'rect', x, y, w: 84, h: 38, text: `${value} → ${index}`, cls: o.mapCls?.[value] || '', fs: 15, fx: x, fy: 192 });
    });
  }
  // ref: size the box as for a 600-wide drawing, so a narrow one does not make it taller
  return { ...sc(nodes, [], W, o.map ? (o.map.size > 6 ? 345 : 300) : 215), ref: 600 };
}

const parse = (str) => {
  const a = String(str).split(/[,\s]+/).filter(Boolean).map(Number);
  need(a.length >= 2 && a.length <= MAX && a.every((v) => Number.isInteger(v) && Math.abs(v) <= 999), `Enter 2 to ${MAX} whole numbers between -999 and 999, e.g. 2, 7, 11, 15`);
  return a;
};

export default {
  id: 'twosum', group: 'Algorithms', title: 'Two Sum: Hash Map', icon: '∑', color: '#38bdf8',
  tagline: 'Find two numbers that add up to a target in one pass, by remembering what you have seen',
  ops: [
    { id: 'hash', label: 'hash map (one pass)', args: [{ n: 'target', d: 9 }] },
    { id: 'brute', label: 'brute force (every pair)', args: [{ n: 'target', d: 9 }] },
  ],
  snippets: {
    hash: {
      js: `
function twoSum(nums, target) {
  const seen = new Map();          // value -> index  //@init
  for (let i = 0; i < nums.length; i++) {             //@loop
    const need = target - nums[i];                    //@need
    if (seen.has(need)) {                             //@check
      return [seen.get(need), i];                     //@found
    }
    seen.set(nums[i], i);                             //@store
  }
  return [];                                          //@none
}`,
      py: `
def two_sum(nums, target):
    seen = {}                      # value -> index  #@init
    for i, x in enumerate(nums):                     #@loop
        need = target - x                            #@need
        if need in seen:                             #@check
            return [seen[need], i]                   #@found
        seen[x] = i                                  #@store
    return []                                        #@none`,
    },
    brute: {
      js: `
function twoSumBrute(nums, target) {
  for (let i = 0; i < nums.length; i++) {             //@outer
    for (let j = i + 1; j < nums.length; j++) {       //@inner
      if (nums[i] + nums[j] === target) {             //@check
        return [i, j];                                //@found
      }
    }
  }
  return [];                                          //@none
}`,
      py: `
def two_sum_brute(nums, target):
    for i in range(len(nums)):                       #@outer
        for j in range(i + 1, len(nums)):            #@inner
            if nums[i] + nums[j] == target:          #@check
                return [i, j]                        #@found
    return []                                        #@none`,
    },
  },
  full: {
    js: `function twoSum(nums, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));   // [0, 1]
console.log(twoSum([3, 2, 4], 6));        // [1, 2]
console.log(twoSum([3, 3], 6));           // [0, 1]
console.log(twoSum([1, 2, 3], 100));      // []`,
    py: `def two_sum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
print(two_sum([3, 2, 4], 6))        # [1, 2]
print(two_sum([3, 3], 6))           # [0, 1]
print(two_sum([1, 2, 3], 100))      # []`,
  },
  learn: [
    { h: 'The idea', html: '<p>For the current number <code>x</code>, only one value can complete the pair: <code>target − x</code>. Instead of searching the array for it (O(n) each time), keep every number you have passed in a hash map and ask the map (O(1) each time).</p>' },
    { h: 'Why check before storing?', html: '<p>Looking up <code>need</code> before adding <code>x</code> means an element can never pair with itself. With <code>nums = [3, 2, 4]</code> and <code>target = 6</code>, the 3 is not matched with itself.</p>' },
    { h: 'Why it stops early', html: '<p>The pair is found at the moment its <b>second</b> element is reached, because the first one is already in the map. There is nothing left to do, so the function returns.</p>' },
  ],
  lang: [
    ['JavaScript', '<p>Use <code>Map</code>, not a plain object: keys keep their type and <code>has</code> is explicit. <code>if (seen.get(need))</code> would be wrong for index 0.</p>'],
    ['Python', '<p>A <code>dict</code> does the same job, and <code>need in seen</code> is the lookup. <code>enumerate</code> gives index and value together.</p>'],
  ],
  complexity: [['Hash map, one pass', 'O(n)'], ['Extra space for the map', 'O(n)'], ['Brute force', 'O(n²)']],
  quiz: [
    { q: 'For target 10 and current number 4, what do you look up?', o: ['4', '6', '10', '14'], a: 1, why: 'The partner must be target − x = 10 − 4 = 6.' },
    { q: 'What does the map store?', o: ['index → value', 'value → index', 'value → count', 'pairs that sum to target'], a: 1, why: 'You look up by value and need to return an index.' },
    { q: 'The array is sorted and you want O(1) extra space. What fits better?', o: ['A hash map', 'Two pointers from both ends', 'Recursion', 'A stack'], a: 1, why: 'On sorted data, moving two pointers inward needs no extra memory.' },
  ],
  create() {
    let nums = [2, 7, 11, 15];
    const sample = (max = 7) => {
      const n = rnd(4, max), a = [];
      while (a.length < n) { const v = rnd(1, 30); if (!a.includes(v)) a.push(v); }
      return a;
    };
    return {
      defaults: {},
      scene: () => view(nums),
      reset() { nums = [2, 7, 11, 15]; },
      data: {
        label: 'nums', hint: `2 to ${MAX} whole numbers`,
        get: () => nums.join(', '),
        set(str) { nums = parse(str); },
        random(op, max) {
          nums = sample(max);
          // Pick a target that has an answer, so the walk-through ends with a match.
          const i = rnd(0, nums.length - 2), j = rnd(i + 1, nums.length - 1);
          return { target: nums[i] + nums[j] };
        },
      },
      run(op, a) {
        const t = a.target, F = [];
        const snap = (msg, tag, o, vars) => F.push({ ...fr(view(nums, { target: t, ...o }), msg, tag), vars });
        if (op === 'brute') {
          let tries = 0;
          snap(`Try every pair and check whether it adds up to <b>${t}</b>.`, 'outer', {}, { target: t });
          for (let i = 0; i < nums.length; i++) {
            for (let j = i + 1; j < nums.length; j++) {
              tries++;
              const hit = nums[i] + nums[j] === t;
              const o = { ptrs: [{ name: 'i', slot: i }, { name: 'j', slot: j, cls: 'c2' }], cls: { [i]: hit ? 'found' : 'compare', [j]: hit ? 'found' : 'compare' }, math: `${nums[i]} + ${nums[j]} = ${nums[i] + nums[j]} ${hit ? '=' : '≠'} ${t}`, mathCls: hit ? 'big found' : 'big' };
              snap(`Pair ${tries}: <code>nums[${i}] + nums[${j}] = ${nums[i] + nums[j]}</code>${hit ? ' — that is the target.' : '.'}`, 'check', o, { i, j, 'nums[i] + nums[j]': nums[i] + nums[j], target: t, pairsTried: tries });
              if (hit) {
                snap(`Return <b>[${i}, ${j}]</b> after ${tries} pair${tries === 1 ? '' : 's'}. In the worst case there are n(n−1)/2 = ${(nums.length * (nums.length - 1)) / 2} pairs: O(n²).`, 'found', o, { i, j, result: [i, j] });
                return F;
              }
            }
          }
          snap(`All ${tries} pairs tried, none adds up to ${t}. Return an empty list.`, 'none', {}, { target: t, pairsTried: tries, result: [] });
          return F;
        }
        const seen = new Map();
        const vars = (extra) => ({ target: t, ...extra, seen: new Map(seen) });
        snap(`Start with an empty map <code>seen</code>. It will remember every number we pass and where it was.`, 'init', { map: new Map(seen) }, vars({}));
        for (let i = 0; i < nums.length; i++) {
          const x = nums[i], needed = t - x, ptrs = [{ name: 'i', slot: i }];
          const done = Object.fromEntries(Array.from({ length: i }, (_, k) => [k, 'visited']));
          snap(`Look at index <b>${i}</b>: the current number is <b>${x}</b>.`, 'loop', { ptrs, cls: { ...done, [i]: 'active' }, map: new Map(seen) }, vars({ i, x }));
          snap(`Its partner must be <code>target − x = ${t} − ${x}</code> = <b>${needed}</b>.`, 'need', { ptrs, cls: { ...done, [i]: 'active' }, math: `need = ${t} − ${x} = ${needed}`, map: new Map(seen) }, vars({ i, x, need: needed }));
          const hit = seen.has(needed);
          snap(hit ? `Is <b>${needed}</b> in <code>seen</code>? <b>Yes</b>, at index ${seen.get(needed)}.` : `Is <b>${needed}</b> in <code>seen</code>? No.`, 'check',
            { ptrs, cls: { ...done, [i]: 'active', ...(hit ? { [seen.get(needed)]: 'compare' } : {}) }, math: `seen.has(${needed}) → ${hit}`, mathCls: hit ? 'big found' : 'big', map: new Map(seen), mapCls: hit ? { [needed]: 'found' } : {} },
            vars({ i, x, need: needed, 'seen.has(need)': hit }));
          if (hit) {
            const j = seen.get(needed);
            snap(`Match: <code>nums[${j}] + nums[${i}] = ${needed} + ${x} = ${t}</code>. Return <b>[${j}, ${i}]</b>. The loop stops here: the pair is found when its second number arrives, so nothing after index ${i} needs to be read.`, 'found',
              { ptrs, cls: { ...done, [j]: 'found', [i]: 'found' }, math: `${needed} + ${x} = ${t}`, mathCls: 'big found', map: new Map(seen), mapCls: { [needed]: 'found' } }, vars({ i, x, need: needed, result: [j, i] }));
            return F;
          }
          seen.set(x, i);
          snap(`Not there, so remember this one: <code>seen.set(${x}, ${i})</code>. A later number may need it.`, 'store', { ptrs, cls: { ...done, [i]: 'visited' }, map: new Map(seen), mapCls: { [x]: 'new' } }, vars({ i, x, need: needed }));
        }
        snap(`Every element was checked and no pair adds up to <b>${t}</b>, so return an empty list. Each element was visited once: O(n).`, 'none', { map: new Map(seen) }, vars({ result: [] }));
        return F;
      },
    };
  },
};
