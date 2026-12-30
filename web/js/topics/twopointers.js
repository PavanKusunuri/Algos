import { fr, need, rnd, numberList } from '../kit.js';
import { cells, tags, note, sc, label } from '../arrview.js';
const mkArr = () => { const s = new Set(); while (s.size < 7) s.add(rnd(1, 20)); return [...s].sort((a, b) => a - b); };

export default {
  id: 'twopointers', group: 'Patterns', title: 'Two Pointers', icon: '⇄', color: '#38bdf8',
  tagline: 'Two fingers from both ends — every step rules out whole groups of pairs.',
  ops: [{ id: 'pair', label: 'sorted pair sum', args: [{ n: 'target', d: 12 }] }, { id: 'palin', label: 'palindrome check', args: [{ n: 'text', t: 'str', d: 'racecar' }] }],
  actions: [],
  snippets: {
    pair: { js: `
function twoSum(a, target) {            // a is sorted
  let l = 0, r = a.length - 1;          //@init
  while (l < r) {                       //@loop
    const sum = a[l] + a[r];            //@sum
    if (sum === target) return [l, r];  //@found
    if (sum < target) l++;              //@left
    else r--;                           //@right
  }
  return null;                          //@miss
}`, py: `
def two_sum(a, target):                 # a is sorted
    l, r = 0, len(a) - 1                #@init
    while l < r:                        #@loop
        s = a[l] + a[r]                 #@sum
        if s == target:                 #@found
            return [l, r]
        if s < target:                  #@left
            l += 1
        else:                           #@right
            r -= 1
    return None                         #@miss` },
    palin: { js: `
function isPalindrome(s) {
  let l = 0, r = s.length - 1;          //@init
  while (l < r) {                       //@loop
    if (s[l] !== s[r])                  //@cmp
      return false;                     //@fail
    l++; r--;                           //@move
  }
  return true;                          //@ok
}`, py: `
def is_palindrome(s):
    l, r = 0, len(s) - 1                #@init
    while l < r:                        #@loop
        if s[l] != s[r]:                #@cmp
            return False                #@fail
        l += 1; r -= 1                  #@move
    return True                         #@ok` },
  },
  full: {
    js: `// 1) Pair with a target sum in a SORTED array
function twoSum(a, target) {
  let l = 0, r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    if (s === target) return [l, r];
    s < target ? l++ : r--;
  }
  return null;
}
console.log(twoSum([1, 3, 4, 6, 9, 14], 10));      // [0, 4]  (1 + 9)

// 2) 3Sum: fix one number, two-pointer the rest (O(n^2), not O(n^3))
function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i && nums[i] === nums[i - 1]) continue;     // skip duplicates
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      if (s === 0) { out.push([nums[i], nums[l], nums[r]]); l++; while (l < r && nums[l] === nums[l - 1]) l++; }
      else if (s < 0) l++; else r--;
    }
  }
  return out;
}
console.log(threeSum([-1, 0, 1, 2, -1, -4]));      // [[-1,-1,2],[-1,0,1]]

// 3) Container with most water: move the shorter wall
function maxArea(h) {
  let l = 0, r = h.length - 1, best = 0;
  while (l < r) { best = Math.max(best, Math.min(h[l], h[r]) * (r - l)); h[l] < h[r] ? l++ : r--; }
  return best;
}
console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));  // 49`,
    py: `# 1) Pair with a target sum in a SORTED list
def two_sum(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return [l, r]
        if s < target: l += 1
        else:          r -= 1
    return None
print(two_sum([1, 3, 4, 6, 9, 14], 10))      # [0, 4]  (1 + 9)

# 2) 3Sum: fix one number, two-pointer the rest (O(n^2), not O(n^3))
def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if i and nums[i] == nums[i - 1]:
            continue                          # skip duplicates
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s == 0:
                out.append([nums[i], nums[l], nums[r]]); l += 1
                while l < r and nums[l] == nums[l - 1]: l += 1
            elif s < 0: l += 1
            else:       r -= 1
    return out
print(three_sum([-1, 0, 1, 2, -1, -4]))      # [[-1, -1, 2], [-1, 0, 1]]

# 3) Container with most water: move the shorter wall
def max_area(h):
    l, r, best = 0, len(h) - 1, 0
    while l < r:
        best = max(best, min(h[l], h[r]) * (r - l))
        if h[l] < h[r]: l += 1
        else:           r -= 1
    return best
print(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))  # 49`,
  },
  learn: [
    { h: 'The big idea', html: `<p>To find a <b>pair</b> in a sorted list, you could check every pair — O(n²). Instead, put one finger on the <b>smallest</b> and one on the <b>largest</b>. If their sum is too small, the left number is useless with <i>every</i> remaining partner (the biggest is already too small) — so move left up. Too big? The right number is useless — move it down. Each step throws away a whole row of pairs, so one pass is enough: <b>O(n)</b>.</p>` },
    { h: 'Same trick, different shapes', html: `<ul><li><b>Opposite ends</b> moving inward — pair sums, palindromes, container with most water.</li><li><b>Same direction</b> (a reader and a writer) — remove duplicates in place, move zeroes.</li><li><b>Two lists</b> — merging two sorted lists.</li></ul><p>See the full guide with signals and templates on the <a href="/patterns/two-pointers">Two Pointers pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Swap with destructuring if needed; strings are indexable (<code>s[i]</code>) but immutable, so in-place string tricks need an array of chars.`], ['Python', `Strings are immutable too — convert with <code>list(s)</code> for in-place work. Slicing <code>s[::-1]</code> reverses but costs O(n) extra space.`]],
  complexity: [['Pair sum (sorted)', 'O(n)'], ['Palindrome check', 'O(n)'], ['3Sum', 'O(n²)'], ['Extra space', 'O(1)']],
  note: 'Unsorted input? Sort first (O(n log n)) — or use a hash map instead.',
  quiz: [
    { q: 'Sorted [1,3,4,6,9], target 7. After 1 + 9 = 10 (too big) what do we do?', o: ['Move the left pointer right', 'Move the right pointer left', 'Stop', 'Restart'], a: 1, why: '9 is too big to pair with anything ≥ 1, so it can never be part of the answer.' },
    { q: 'Why is two pointers O(n) rather than O(n²)?', o: ['It sorts the array', 'Each step permanently discards a candidate', 'It uses a hash map', 'It skips half the array'], a: 1, why: 'The pointers only move inward, so there are at most n steps in total.' },
  ],
  create() {
    let a = [1, 3, 4, 6, 8, 11, 15];
    const view = (o = {}) => { const cls = o.cls || {}; return sc([...cells(a.map((v) => ({ v })), { cls, dimOut: o.win }), ...tags(o.ptrs || [], { y: 192 }), ...(o.note ? [note(o.note, o.nc)] : [])], [], 860, 250); };
    return {
      defaults: { target: () => { const i = rnd(0, a.length - 2), j = rnd(i + 1, a.length - 1); return a[i] + a[j]; } },
      data: {
        ops: ['pair'],
        label: 'a (for the pair search)', hint: '2 to 11 whole numbers. The pair search needs sorted data, so they are sorted for you.',
        get: () => a.join(', '),
        set(str) { a = numberList(str, { min: 2, max: 11 }).sort((p, q) => p - q); },
        random() { a = mkArr(); const i = rnd(0, a.length - 2), j = rnd(i + 1, a.length - 1); return { target: a[i] + a[j] }; },
      },
      scene: () => view(),
      reset() { a = [1, 3, 4, 6, 8, 11, 15]; },
      run(op, x) {
        const V = {};
        const F = [], snap = (m, t, o) => F.push(fr(view(o), m, t, V));
        if (op === 'pair') {
          let l = 0, r = a.length - 1; const T = x.target;
          Object.assign(V, { target: T, l, r });
          snap(`Looking for two numbers that add to <b>${T}</b>. Start with <code>l</code> at the smallest and <code>r</code> at the largest.`, 'init', { ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }] });
          while (l < r) {
            Object.assign(V, { l, r, sum: a[l] + a[r] });
            const s = a[l] + a[r], P = [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }], win = [l, r];
            snap(`<code>${a[l]} + ${a[r]} = ${s}</code> — compare with the target ${T}.`, 'sum', { ptrs: P, cls: { [l]: 'compare', [r]: 'compare' }, win: [0, a.length - 1].map((_, k) => (k ? r : l)) });
            if (s === T) { snap(`<b>${s} = ${T}</b> → found the pair <b>${a[l]}</b> and <b>${a[r]}</b> (indices ${l}, ${r}).`, 'found', { ptrs: P, cls: { [l]: 'found', [r]: 'found' }, note: `${a[l]} + ${a[r]} = ${T}` }); return F; }
            if (s < T) { snap(`${s} < ${T}: too small. ${a[l]} is too small to pair with <i>anything</i> left (even the biggest, ${a[r]}, fell short) → <b>l++</b>.`, 'left', { ptrs: P, cls: { [l]: 'swap' }, win: [l, r] }); l++; }
            else { snap(`${s} > ${T}: too big. ${a[r]} is too big to pair with anything left → <b>r--</b>.`, 'right', { ptrs: P, cls: { [r]: 'swap' }, win: [l, r] }); r--; }
          }
          snap(`The pointers met — no pair adds to ${T}. We checked at most ${a.length} steps instead of ${(a.length * (a.length - 1)) / 2} pairs.`, 'miss', { win: [l, l], note: 'no pair found', nc: 'big swap' });
        } else {
          const s = String(x.text || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 11); need(s.length > 1, 'Enter a word of 2–11 letters.');
          const sv = (o = {}) => sc([...cells([...s].map((v) => ({ v })), { cls: o.cls || {}, size: 48, cw: 60, x0: 430 - ((s.length - 1) * 60) / 2 }), ...tags(o.ptrs || [], { y: 190, cw: 60, x0: 430 - ((s.length - 1) * 60) / 2 }), ...(o.note ? [note(o.note, o.nc)] : [])], [], 860, 250);
          const snap2 = (m, t, o) => F.push(fr(sv(o), m, t, V)); let l = 0, r = s.length - 1; const done = {};
          Object.assign(V, { s, l, r });
          snap2(`Is “${s}” a palindrome? Compare the outside letters and move inward.`, 'init', { ptrs: [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }] });
          while (l < r) {
            const P = [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }];
            Object.assign(V, { l, r, 's[l]': s[l], 's[r]': s[r] });
            snap2(`Compare <b>${s[l]}</b> and <b>${s[r]}</b>.`, 'cmp', { ptrs: P, cls: { ...done, [l]: 'compare', [r]: 'compare' } });
            if (s[l] !== s[r]) { snap2(`<b>${s[l]} ≠ ${s[r]}</b> → not a palindrome. We can stop immediately.`, 'fail', { ptrs: P, cls: { ...done, [l]: 'swap', [r]: 'swap' }, note: 'not a palindrome', nc: 'big swap' }); return F; }
            done[l] = done[r] = 'found'; l++; r--;
            Object.assign(V, { l, r, 's[l]': undefined, 's[r]': undefined });
            snap2(`Match! Move both pointers inward.`, 'move', { ptrs: l < r ? [{ name: 'l', slot: l }, { name: 'r', slot: r, cls: 'c2' }] : [], cls: { ...done } });
          }
          snap2(`The pointers met in the middle with every pair matching → <b>palindrome ✓</b>.`, 'ok', { cls: { ...done, ...(l === r ? { [l]: 'found' } : {}) }, note: '✓ palindrome' });
        }
        return F;
      },
    };
  },
};
