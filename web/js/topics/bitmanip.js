import { fr, need } from '../kit.js';
import { sc } from '../kit.js';

const W = 8;
const bits = (n) => Array.from({ length: W }, (_, i) => (n >> (W - 1 - i)) & 1);
export default {
  id: 'bitmanip', group: 'Patterns', title: 'Bit Manipulation', icon: '🔢', color: '#e879f9',
  tagline: 'Work on the 0s and 1s directly — XOR cancels pairs, n & (n−1) clears the lowest bit.',
  ops: [{ id: 'single', label: 'XOR: find the loner', args: [{ n: 'nums', t: 'str', d: '4,1,2,1,2' }] }, { id: 'count', label: 'count set bits', args: [{ n: 'n', d: 77 }] }],
  actions: [],
  snippets: {
    single: { js: `
function singleNumber(a) {
  let x = 0;                             //@init
  for (const v of a) {                   //@loop
    x ^= v;                              //@xor
  }
  return x;                              //@done
}`, py: `
def single_number(a):
    x = 0                                #@init
    for v in a:                          #@loop
        x ^= v                           #@xor
    return x                             #@done` },
    count: { js: `
function popcount(n) {
  let c = 0;                             //@init
  while (n) {                            //@loop
    n &= n - 1;                          //@clear
    c++;                                 //@count
  }
  return c;                              //@done
}`, py: `
def popcount(n):
    c = 0                                #@init
    while n:                             #@loop
        n &= n - 1                       #@clear
        c += 1                           #@count
    return c                             #@done` },
  },
  full: {
    js: `// XOR facts: a ^ a = 0,  a ^ 0 = a,  order doesn't matter
function singleNumber(a) { return a.reduce((x, v) => x ^ v, 0); }
console.log(singleNumber([4, 1, 2, 1, 2]));        // 4

// Count set bits (Brian Kernighan)
function popcount(n) { let c = 0; while (n) { n &= n - 1; c++; } return c; }
console.log(popcount(77), (77).toString(2));        // 4 '1001101'

// Power of two?  Exactly one bit set.
const isPow2 = (n) => n > 0 && (n & (n - 1)) === 0;
console.log(isPow2(64), isPow2(66));                // true false

// Counting bits for 0..n with DP: bits[i] = bits[i >> 1] + (i & 1)
function countBits(n) { const r = [0]; for (let i = 1; i <= n; i++) r[i] = r[i >> 1] + (i & 1); return r; }
console.log(countBits(5));                          // [0,1,1,2,1,2]

// Missing number in 0..n using XOR of indices and values
function missing(a) { let x = a.length; a.forEach((v, i) => (x ^= i ^ v)); return x; }
console.log(missing([3, 0, 1]));                    // 2`,
    py: `# XOR facts: a ^ a = 0,  a ^ 0 = a,  order doesn't matter
from functools import reduce
def single_number(a): return reduce(lambda x, v: x ^ v, a, 0)
print(single_number([4, 1, 2, 1, 2]))              # 4

# Count set bits (Brian Kernighan)
def popcount(n):
    c = 0
    while n: n &= n - 1; c += 1
    return c
print(popcount(77), bin(77))                       # 4 0b1001101

# Power of two?  Exactly one bit set.
is_pow2 = lambda n: n > 0 and (n & (n - 1)) == 0
print(is_pow2(64), is_pow2(66))                    # True False

# Counting bits for 0..n with DP: bits[i] = bits[i >> 1] + (i & 1)
def count_bits(n):
    r = [0]
    for i in range(1, n + 1): r.append(r[i >> 1] + (i & 1))
    return r
print(count_bits(5))                               # [0, 1, 1, 2, 1, 2]

# Missing number in 0..n using XOR of indices and values
def missing(a):
    x = len(a)
    for i, v in enumerate(a): x ^= i ^ v
    return x
print(missing([3, 0, 1]))                          # 2`,
  },
  learn: [
    { h: 'XOR: the pair canceller', html: `<p><code>a ^ a = 0</code> and <code>a ^ 0 = a</code>. So XOR-ing a whole list makes every <b>pair cancel to 0</b>, leaving only the number that has no partner. No hash map, no sorting: O(n) time, O(1) space.</p>` },
    { h: 'n & (n−1): clear the lowest 1-bit', html: `<p>Subtracting 1 flips the lowest set bit to 0 and the zeros below it to 1s. AND-ing with the original wipes exactly that bit. Repeat until n is 0 — the number of repeats is the number of 1-bits. Also: n is a power of two ⇔ <code>n &amp; (n−1) == 0</code>. Guide: <a href="/patterns/bit-manipulation">Bit Manipulation pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Bitwise ops work on <b>32-bit signed</b> ints. Use <code>&gt;&gt;&gt;</code> for an unsigned shift; <code>.toString(2)</code> prints binary.`], ['Python', `Integers are unbounded — negatives need masking (<code>x &amp; 0xFFFFFFFF</code>). <code>bin(x)</code> and <code>x.bit_count()</code> help.`]],
  complexity: [['XOR scan', 'O(n)'], ['Count bits', 'O(set bits)'], ['Space', 'O(1)']],
  note: 'Operator precedence trap: <code>n &amp; 1 == 0</code> parses as <code>n &amp; (1 == 0)</code> — add parentheses.',
  quiz: [
    { q: '5 ^ 5 = ?', o: ['10', '0', '5', '1'], a: 1, why: 'Equal bits cancel: x ^ x = 0.' },
    { q: 'n = 12 (1100). n & (n−1)?', o: ['1000', '0100', '1011', '0000'], a: 0, why: '11 = 1011; 1100 & 1011 = 1000 (lowest 1 cleared).' },
  ],
  create() {
    const row = (id, label, n, y, cls = '', hi = {}) => [
      { id: id + 'L', shape: 'text', x: 20, y, text: label, cls: 'idx', anchor: 'start', fs: 13 },
      ...bits(n).map((b, i) => ({ id: id + i, shape: 'rect', x: 190 + i * 52, y, w: 44, h: 38, text: b, cls: hi[i] || (b ? 'c1' : 'dim') })),
      { id: id + 'V', shape: 'text', x: 640, y, text: `= ${n}`, cls: 'big', anchor: 'start', fs: 18 },
    ];
    return {
      scene: () => sc([...row('a', 'acc', 0, 70), ...row('b', 'next', 0, 130)], [], 860, 240),
      reset() {},
      run(op, x) {
        const F = [];
        if (op === 'single') {
          const a = String(x.nums || '').split(/[,\s]+/).filter(Boolean).map(Number); need(a.length >= 1 && a.length <= 9 && a.every((v) => Number.isInteger(v) && v >= 0 && v < 256), 'Enter up to 9 numbers 0–255, e.g. 4,1,2,1,2.');
          let acc = 0;
          const V = { x: 0 };
          const sn = (m, t, ...rows) => F.push(fr(sc(rows.flat().concat([{ id: 'ar', shape: 'text', x: 430, y: 24, text: a.join('  ,  '), cls: 'idx', fs: 14 }]), [], 860, 240), m, t, V));
          sn('Start with <code>x = 0</code>. XOR every number in: equal bits cancel, so pairs vanish.', 'init', row('a', 'x', 0, 80, 'c1'));
          a.forEach((v) => {
            const prev = acc, nx = prev ^ v, diff = {}; bits(v).forEach((_, i) => { diff[i] = bits(prev)[i] !== bits(v)[i] ? 'new' : ''; });
            V.v = v;
            sn(`Read <b>${v}</b>.`, 'loop', row('a', 'x', prev, 80), row('b', `v = ${v}`, v, 140, 'compare'));
            acc = nx;
            V.x = acc;
            sn(`x ^= ${v}  →  ${prev} ^ ${v} = <b>${acc}</b>. Bits that were equal become 0, bits that differ become 1.`, 'xor', row('a', 'x', prev, 80), row('b', `v = ${v}`, v, 140), row('c', 'result', acc, 200, '', Object.fromEntries(bits(acc).map((b, i) => [i, b ? 'found' : 'dim']))));
          });
          sn(`Every number that appears twice cancelled itself. The loner is <b>${acc}</b>.`, 'done', row('a', 'answer', acc, 100, '', Object.fromEntries(bits(acc).map((b, i) => [i, b ? 'found' : 'dim']))));
        } else {
          let n = Math.round(x.n); need(n >= 0 && n < 256, 'Pick 0–255.');
          let c = 0; const sn = (m, t, ...rows) => F.push(fr(sc(rows.flat().concat([{ id: 'cnt', shape: 'text', x: 780, y: 24, text: `count = ${c}`, cls: 'big found', fs: 16 }]), [], 860, 280), m, t, { n, count: c }));
          sn(`Count the 1-bits of <b>${n}</b> (binary ${n.toString(2)}). Idea: each step deletes exactly one 1-bit.`, 'init', row('n', 'n', n, 80));
          while (n) {
            const m = n - 1, r = n & m;
            const low = bits(n).lastIndexOf(1);
            sn(`n = ${n}, n − 1 = ${m}: subtracting 1 flips the lowest 1 (and the zeros after it).`, 'loop', row('n', 'n', n, 80, '', { [low]: 'compare' }), row('m', 'n − 1', m, 140));
            sn(`n & (n−1) = <b>${r}</b> — the lowest 1-bit is gone.`, 'clear', row('n', 'n', n, 80, '', { [low]: 'swap' }), row('m', 'n − 1', m, 140), row('r', 'n & (n−1)', r, 200, '', Object.fromEntries(bits(r).map((b, i) => [i, b ? 'found' : 'dim']))));
            n = r; c++;
            sn(`That removed one bit → count = <b>${c}</b>.`, 'count', row('n', 'n', n, 100));
          }
          sn(`n is 0 — no 1-bits left. Total set bits: <b>${c}</b>.`, 'done', row('n', 'n', 0, 100));
        }
        return F;
      },
    };
  },
};
