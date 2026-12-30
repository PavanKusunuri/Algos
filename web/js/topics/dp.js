import { sc, fr, need } from '../kit.js';
const COINS = [1, 5, 6], ITEMS = [[1, 1], [3, 4], [4, 5], [5, 7]];

// Generic table scene. vals/cls are keyed "r_c". rowLab/colLab: arrays of strings.
function grid({ rows, cols, vals = {}, cls = {}, rowLab = [], colLab = [], rowHL = {}, colHL = {}, cw = 48, ch = 40, top = [], x0 = 110, y0 = 78, note = '' }) {
  const nodes = [], w = Math.max(860, x0 + cols * cw + 30);
  top.forEach((t, i) => nodes.push({ id: 'top' + i, shape: 'text', x: 24, y: 24 + i * 24, text: t, cls: 'idx', anchor: 'start', fs: 14 }));
  colLab.forEach((t, c) => nodes.push({ id: 'cl' + c, shape: 'text', x: x0 + c * cw + cw / 2, y: y0 - 22, text: t, cls: colHL[c] ? 'big found' : 'idx', fs: 14 }));
  rowLab.forEach((t, r) => nodes.push({ id: 'rl' + r, shape: 'text', x: x0 - 12, y: y0 + r * ch + ch / 2, text: t, cls: rowHL[r] ? 'big found' : 'idx', anchor: 'end', fs: 13 }));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r + '_' + c, v = vals[k];
    nodes.push({ id: 'c' + k, shape: 'rect', x: x0 + c * cw + cw / 2, y: y0 + r * ch + ch / 2, w: cw - 4, h: ch - 4, text: v === undefined ? '' : v, cls: cls[k] || (v === undefined ? 'dim' : ''), fs: 15 });
  }
  if (note) nodes.push({ id: 'note', shape: 'text', x: w / 2, y: y0 + rows * ch + 34, text: note, cls: 'big found', fs: 16 });
  return sc(nodes, [], w, y0 + rows * ch + 56);
}

export default {
  id: 'dp', group: 'Algorithms', title: 'Dynamic Programming', icon: '▦▦', color: '#14b8a6',
  tagline: 'Solve a big problem by filling a table of smaller answers — each computed once.',
  ops: [
    { id: 'coin', label: 'coin change', args: [{ n: 'amount', d: 10 }] },
    { id: 'lcs', label: 'longest common subsequence', args: [{ n: 'a', t: 'str', d: 'AGGTAB' }, { n: 'b', t: 'str', d: 'GXTXAYB' }] },
    { id: 'knap', label: '0/1 knapsack', args: [{ n: 'capacity', d: 7 }] },
  ],
  snippets: {
    coin: { js: `
function minCoins(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);   //@init
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {            //@loop
    for (const c of coins) {                     //@try
      if (c <= i && dp[i - c] + 1 < dp[i]) {     //@pick
        dp[i] = dp[i - c] + 1;                   //@set
      }
    }
  }
  return dp[amount];                              //@done
}`, py: `
def min_coins(coins, amount):
    dp = [float("inf")] * (amount + 1)           #@init
    dp[0] = 0
    for i in range(1, amount + 1):               #@loop
        for c in coins:                          #@try
            if c <= i and dp[i - c] + 1 < dp[i]: #@pick
                dp[i] = dp[i - c] + 1            #@set
    return dp[amount]                            #@done` },
    lcs: { js: `
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 },
    () => Array(b.length + 1).fill(0));          //@init
  for (let i = 1; i <= a.length; i++) {          //@loop
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {               //@cmp
        dp[i][j] = dp[i - 1][j - 1] + 1;         //@match
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); //@nomatch
      }
    }
  }
  // walk back from the corner to recover the string
  let i = a.length, j = b.length, out = '';      //@trace
  while (i > 0 && j > 0) {                       //@trace
    if (a[i - 1] === b[j - 1]) { out = a[i - 1] + out; i--; j--; } //@trace
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;  //@trace
    else j--;                                    //@trace
  }
  return out;                                     //@done
}`, py: `
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]   #@init
    for i in range(1, len(a) + 1):               #@loop
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:             #@cmp
                dp[i][j] = dp[i - 1][j - 1] + 1  #@match
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  #@nomatch
    # walk back from the corner to recover the string
    i, j, out = len(a), len(b), ""               #@trace
    while i > 0 and j > 0:                       #@trace
        if a[i - 1] == b[j - 1]:                 #@trace
            out = a[i - 1] + out; i -= 1; j -= 1 #@trace
        elif dp[i - 1][j] >= dp[i][j - 1]:       #@trace
            i -= 1                               #@trace
        else:
            j -= 1                               #@trace
    return out                                   #@done` },
    knap: { js: `
function knapsack(items, cap) {                  // items: [[weight, value], ...]
  const n = items.length;
  const dp = Array.from({ length: n + 1 },
    () => Array(cap + 1).fill(0));               //@init
  for (let i = 1; i <= n; i++) {                 //@loop
    const [w, v] = items[i - 1];
    for (let c = 0; c <= cap; c++) {
      if (w > c) dp[i][c] = dp[i - 1][c];        //@skip
      else dp[i][c] = Math.max(dp[i - 1][c],
                               dp[i - 1][c - w] + v); //@take
    }
  }
  // which items were chosen? walk back
  const chosen = []; let c = cap;                //@trace
  for (let i = n; i > 0; i--) {                  //@trace
    if (dp[i][c] !== dp[i - 1][c]) {             //@trace
      chosen.push(i); c -= items[i - 1][0];      //@trace
    }
  }
  return { best: dp[n][cap], chosen };            //@done
}`, py: `
def knapsack(items, cap):                        # items: [(weight, value), ...]
    n = len(items)
    dp = [[0] * (cap + 1) for _ in range(n + 1)] #@init
    for i in range(1, n + 1):                    #@loop
        w, v = items[i - 1]
        for c in range(cap + 1):
            if w > c:
                dp[i][c] = dp[i - 1][c]          #@skip
            else:
                dp[i][c] = max(dp[i - 1][c], dp[i - 1][c - w] + v)  #@take
    # which items were chosen? walk back
    chosen, c = [], cap                          #@trace
    for i in range(n, 0, -1):                    #@trace
        if dp[i][c] != dp[i - 1][c]:             #@trace
            chosen.append(i); c -= items[i - 1][0]  #@trace
    return dp[n][cap], chosen                    #@done` },
  },
  full: {
    js: `// 1) Coin change: fewest coins that add up to the amount
function minCoins(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++)
    for (const c of coins) if (c <= i && dp[i - c] + 1 < dp[i]) dp[i] = dp[i - c] + 1;
  return dp[amount];
}
console.log('DP    :', minCoins([1, 5, 6], 10));   // 2 coins (5+5)
// A greedy "biggest coin first" strategy gets this wrong: 6+1+1+1+1 = 5 coins
const greedy = (coins, amt) => { let n = 0; for (const c of [...coins].sort((a, b) => b - a)) { n += Math.floor(amt / c); amt %= c; } return n; };
console.log('greedy:', greedy([1, 5, 6], 10));

// 2) Longest common subsequence
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  let i = a.length, j = b.length, out = '';
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { out = a[i - 1] + out; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  return out;
}
console.log(lcs('AGGTAB', 'GXTXAYB'));            // GTAB

// 3) 0/1 knapsack
function knapsack(items, cap) {
  const n = items.length, dp = Array.from({ length: n + 1 }, () => Array(cap + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    const [w, v] = items[i - 1];
    for (let c = 0; c <= cap; c++) dp[i][c] = w > c ? dp[i - 1][c] : Math.max(dp[i - 1][c], dp[i - 1][c - w] + v);
  }
  return dp[n][cap];
}
console.log(knapsack([[1, 1], [3, 4], [4, 5], [5, 7]], 7));   // 9 (items 3kg+4kg => 4+5)`,
    py: `from functools import lru_cache

# 1) Coin change: fewest coins that add up to the amount
def min_coins(coins, amount):
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0
    for i in range(1, amount + 1):
        for c in coins:
            if c <= i and dp[i - c] + 1 < dp[i]:
                dp[i] = dp[i - c] + 1
    return dp[amount]

print("DP    :", min_coins([1, 5, 6], 10))      # 2 coins (5+5)

def greedy(coins, amt):                          # biggest coin first -> wrong here!
    n = 0
    for c in sorted(coins, reverse=True):
        n, amt = n + amt // c, amt % c
    return n
print("greedy:", greedy([1, 5, 6], 10))          # 5 coins (6+1+1+1+1)

# Same problem, top-down: recursion + memoization (the Recursion lesson's trick)
@lru_cache(maxsize=None)
def top_down(amount):
    if amount == 0: return 0
    return min((top_down(amount - c) + 1 for c in (1, 5, 6) if c <= amount), default=float("inf"))
print("top-down:", top_down(10))

# 2) Longest common subsequence
def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            dp[i][j] = dp[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(dp[i-1][j], dp[i][j-1])
    i, j, out = len(a), len(b), ""
    while i > 0 and j > 0:
        if a[i-1] == b[j-1]: out = a[i-1] + out; i -= 1; j -= 1
        elif dp[i-1][j] >= dp[i][j-1]: i -= 1
        else: j -= 1
    return out
print(lcs("AGGTAB", "GXTXAYB"))                  # GTAB

# 3) 0/1 knapsack
def knapsack(items, cap):
    n = len(items)
    dp = [[0] * (cap + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        w, v = items[i - 1]
        for c in range(cap + 1):
            dp[i][c] = dp[i-1][c] if w > c else max(dp[i-1][c], dp[i-1][c-w] + v)
    return dp[n][cap]
print(knapsack([(1, 1), (3, 4), (4, 5), (5, 7)], 7))   # 9`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Dynamic programming (DP) is <b>recursion that never repeats itself</b>. If a problem can be split into smaller sub-problems, and the <i>same</i> sub-problems keep showing up, solve each one <b>once</b>, write the answer in a <b>table</b>, and reuse it. (You've seen the top-down version: memoized Fibonacci. Here we go <b>bottom-up</b>: fill the table from the smallest cases upward.)</p><p>Two signs a problem fits: <b>overlapping sub-problems</b> and <b>optimal substructure</b> (the best answer is built from best answers to smaller pieces).</p>` },
    { h: 'The three tables', html: `<ul><li><b>Coin change</b> — <code>dp[i]</code> = fewest coins to make amount <i>i</i>. For each coin, look back <code>dp[i - coin]</code> and add one. A greedy “biggest coin first” strategy fails for coins 1, 5, 6 and amount 10; DP finds 5 + 5.</li><li><b>Longest common subsequence</b> — <code>dp[i][j]</code> = LCS of the first <i>i</i> letters of A and first <i>j</i> of B. Equal letters extend the diagonal; otherwise take the better of up or left. Then walk back to read off the string.</li><li><b>0/1 knapsack</b> — <code>dp[i][c]</code> = best value using the first <i>i</i> items with capacity <i>c</i>: either skip item <i>i</i> (value above) or take it (value of the smaller bag plus its worth).</li></ul>` },
    { h: 'How to design one', html: `<ol style="color:var(--mute)"><li>Say in words what <code>dp[…]</code> means.</li><li>Fill in the smallest cases (usually 0).</li><li>Write how a cell depends on earlier cells.</li><li>Choose a fill order so dependencies are ready.</li><li>Read the answer from the right cell (and walk back if you need the actual solution).</li></ol>` },
  ],
  lang: [
    ['JavaScript', `Build tables with <code>Array.from({ length }, () => Array(m).fill(0))</code> — never <code>Array(n).fill(Array(m))</code>, which makes every row the <i>same</i> array!`],
    ['Python', `Same trap: use <code>[[0]*m for _ in range(n)]</code>, not <code>[[0]*m]*n</code>. For top-down DP, <code>@functools.lru_cache</code> gives memoization for free.`],
  ],
  complexity: [['Coin change', 'O(amount × coins)'], ['LCS', 'O(n × m)'], ['0/1 knapsack', 'O(items × capacity)'], ['Without the table (plain recursion)', 'exponential']],
  note: 'Many tables can be shrunk: when a row only needs the previous row, keep just two rows.',
  quiz: [
    { q: 'Coins 1, 5, 6 and amount 10. What do greedy and DP give?', o: ['Both 2 coins', 'Greedy 5 coins, DP 2 coins', 'Greedy 2 coins, DP 5 coins', 'Both 5 coins'], a: 1, why: 'Greedy takes 6 then four 1s. DP discovers 5 + 5.' },
    { q: 'What makes DP faster than plain recursion?', o: ['It uses less code', 'Each sub-problem is solved once and reused', 'It avoids loops', 'It sorts the input'], a: 1, why: 'Overlapping sub-problems are computed once and stored, turning exponential time into polynomial.' },
  ],
  create() {
    return {
      scene: () => grid({ rows: 1, cols: 1, vals: { '0_0': '' }, top: ['Pick a problem, set its inputs, and press Run to watch the table fill in.'] }),
      reset() {},
      run(op, a) {
        const F = [];
        if (op === 'coin') {
          const n = a.amount; need(Number.isInteger(n) && n >= 1 && n <= 15, 'Amount must be between 1 and 15.');
          const dp = { 0: 0 }, ch = {}, vals = { '0_0': 0 }, cls = {};
          const top = [`coins: ${COINS.join(', ')}  ·  dp[i] = fewest coins that make amount i`];
          const mk = (extra = {}, cl = {}) => grid({ rows: 1, cols: n + 1, vals: { ...vals }, cls: { ...cls, ...cl }, colLab: Array.from({ length: n + 1 }, (_, i) => i), rowLab: ['coins'], cw: Math.min(52, 760 / (n + 1)), ch: 44, top, y0: 100, ...extra });
          const V = { amount: n };
          const table = () => Array.from({ length: Object.keys(dp).length }, (_, i) => dp[i]);
          const snap = (msg, tag, cl, extra) => F.push(fr(mk(extra, cl), msg, tag, { ...V, dp: table() }));
          snap(`<code>dp[0] = 0</code> — zero coins make amount 0. Everything else is unknown (<b>∞</b>) until we compute it.`, 'init', { '0_0': 'found' });
          for (let i = 1; i <= n; i++) {
            let best = Infinity, bc = null;
            Object.assign(V, { i, coin: undefined, best: '∞' });
            snap(`Fill <b>dp[${i}]</b>: try every coin that fits.`, 'loop', { ['0_' + i]: 'active' });
            for (const c of COINS) {
              V.coin = c;
              if (c > i) { snap(`Coin ${c} is bigger than ${i} — can't use it.`, 'try', { ['0_' + i]: 'active' }); continue; }
              const cand = dp[i - c] + 1;
              snap(`Use a <b>${c}</b>-coin: <code>dp[${i - c}] + 1 = ${dp[i - c]} + 1 = ${cand}</code>. Best so far: ${best === Infinity ? '∞' : best}.`, 'try', { ['0_' + i]: 'active', ['0_' + (i - c)]: 'compare' });
              if (cand < best) { best = cand; bc = c; V.best = best; }
            }
            dp[i] = best; ch[i] = bc; vals['0_' + i] = best; cls['0_' + i] = 'found';
            snap(`<b>dp[${i}] = ${best}</b> (best coin: ${bc}).`, 'set', { ['0_' + i]: 'found' });
          }
          let r = n; const used = [], hl = {};
          while (r > 0) { used.push(ch[r]); hl['0_' + r] = 'pivot'; r -= ch[r]; }
          hl['0_0'] = 'pivot';
          snap(`Answer: <b>${dp[n]} coin${dp[n] > 1 ? 's' : ''}</b> — read it by following the chosen coins back from ${n}: <b>${used.join(' + ')}</b>.`, 'done', hl, { note: `${n} = ${used.join(' + ')}` });
        } else if (op === 'lcs') {
          const A = String(a.a || '').slice(0, 7), B = String(a.b || '').slice(0, 7);
          need(A && B, 'Enter two short strings (up to 7 letters each).');
          const R = A.length + 1, C = B.length + 1, vals = {}, cls = {};
          for (let i = 0; i < R; i++) vals[i + '_0'] = 0; for (let j = 0; j < C; j++) vals['0_' + j] = 0;
          const dp = Array.from({ length: R }, () => Array(C).fill(0));
          const mk = (cl = {}, rowHL = {}, colHL = {}, note = '') => grid({ rows: R, cols: C, vals: { ...vals }, cls: { ...cls, ...cl }, rowLab: ['', ...A], colLab: ['', ...B], rowHL, colHL, cw: 46, ch: 38, y0: 80, top: [`A = ${A}  ·  B = ${B}  ·  dp[i][j] = LCS of A's first i letters and B's first j`], note });
          const V = {};
          const snap = (msg, tag, cl, rh, chl, note) => F.push(fr(mk(cl, rh, chl, note), msg, tag, V));
          snap(`An empty prefix has no common letters, so the first row and column are <b>0</b>.`, 'init');
          for (let i = 1; i < R; i++) for (let j = 1; j < C; j++) {
            const eq = A[i - 1] === B[j - 1], k = i + '_' + j;
            Object.assign(V, { i, j, 'a[i-1]': A[i - 1], 'b[j-1]': B[j - 1] });
            if (eq) {
              dp[i][j] = dp[i - 1][j - 1] + 1;
              snap(`<b>${A[i - 1]} = ${B[j - 1]}</b> → a match! Extend the diagonal: <code>dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}</code>.`, 'match', { [k]: 'active', [(i - 1) + '_' + (j - 1)]: 'compare' }, { [i]: 1 }, { [j]: 1 });
              vals[k] = dp[i][j]; cls[k] = 'found';
            } else {
              dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
              snap(`<b>${A[i - 1]} ≠ ${B[j - 1]}</b> → take the better of up (${dp[i - 1][j]}) and left (${dp[i][j - 1]}) = <b>${dp[i][j]}</b>.`, 'nomatch', { [k]: 'active', [(i - 1) + '_' + j]: 'compare', [i + '_' + (j - 1)]: 'compare' }, { [i]: 1 }, { [j]: 1 });
              vals[k] = dp[i][j];
            }
          }
          let i = R - 1, j = C - 1, out = ''; const hl = { [i + '_' + j]: 'pivot' };
          delete V['a[i-1]']; delete V['b[j-1]']; Object.assign(V, { i, j, lcs: out });
          snap(`Table complete: the LCS length is <b>${dp[i][j]}</b>. Now walk back from the bottom-right corner to find the actual letters.`, 'trace', hl);
          while (i > 0 && j > 0) {
            Object.assign(V, { i, j, lcs: out });
            if (A[i - 1] === B[j - 1]) { out = A[i - 1] + out; i--; j--; hl[i + '_' + j] = 'pivot'; snap(`Letters match (<b>${A[i]}</b>) → part of the answer; move diagonally. So far: <b>${out}</b>`, 'trace', { ...hl }); }
            else if (dp[i - 1][j] >= dp[i][j - 1]) { i--; hl[i + '_' + j] = 'swap'; snap(`No match; the larger neighbour is above → move up.`, 'trace', { ...hl }); }
            else { j--; hl[i + '_' + j] = 'swap'; snap(`No match; the larger neighbour is to the left → move left.`, 'trace', { ...hl }); }
          }
          snap(`Longest common subsequence: <b>${out || '(none)'}</b> (length ${out.length}).`, 'done', { ...hl }, {}, {}, `LCS = ${out || '(none)'}`);
        } else {
          const cap = a.capacity; need(Number.isInteger(cap) && cap >= 1 && cap <= 9, 'Capacity must be between 1 and 9.');
          const n = ITEMS.length, vals = {}, cls = {};
          for (let c = 0; c <= cap; c++) vals['0_' + c] = 0; for (let i = 0; i <= n; i++) vals[i + '_0'] = 0;
          const dp = Array.from({ length: n + 1 }, () => Array(cap + 1).fill(0));
          const mk = (cl = {}, rowHL = {}, note = '') => grid({ rows: n + 1, cols: cap + 1, vals: { ...vals }, cls: { ...cls, ...cl }, rowLab: ['no items', ...ITEMS.map(([w, v], i) => `item ${i + 1}  (${w}kg, $${v})`)], colLab: Array.from({ length: cap + 1 }, (_, c) => c), rowHL, cw: 50, ch: 40, x0: 170, y0: 82, top: [`capacity ${cap}kg  ·  dp[i][c] = best value using the first i items in a bag of size c`], note });
          const V = { capacity: cap };
          const snap = (msg, tag, cl, rh, note) => F.push(fr(mk(cl, rh, note), msg, tag, V));
          snap(`With no items — or no capacity — the best value is <b>0</b>.`, 'init');
          for (let i = 1; i <= n; i++) for (let c = 1; c <= cap; c++) {
            const [w, v] = ITEMS[i - 1], k = i + '_' + c;
            Object.assign(V, { i, c, weight: w, value: v });
            if (w > c) {
              dp[i][c] = dp[i - 1][c];
              snap(`Item ${i} weighs ${w}kg — too heavy for a ${c}kg bag. Copy the value from above: <b>${dp[i][c]}</b>.`, 'skip', { [k]: 'active', [(i - 1) + '_' + c]: 'compare' }, { [i]: 1 });
            } else {
              const skip = dp[i - 1][c], take = dp[i - 1][c - w] + v; dp[i][c] = Math.max(skip, take);
              snap(`Skip item ${i}: <b>${skip}</b>. Take it: <code>dp[${i - 1}][${c - w}] + ${v} = ${take}</code>. Best = <b>${dp[i][c]}</b>${take > skip ? ' (take it!)' : ''}.`, 'take', { [k]: 'active', [(i - 1) + '_' + c]: 'compare', [(i - 1) + '_' + (c - w)]: 'compare' }, { [i]: 1 });
            }
            vals[k] = dp[i][c]; cls[k] = 'found';
          }
          let c = cap; const chosen = [], hl = { [n + '_' + cap]: 'pivot' };
          snap(`Table complete — the best value is <b>${dp[n][cap]}</b>. Which items made it? Walk back from the corner.`, 'trace', hl);
          for (let i = n; i > 0; i--) {
            if (dp[i][c] !== dp[i - 1][c]) { chosen.push(i); c -= ITEMS[i - 1][0]; hl[(i - 1) + '_' + c] = 'pivot'; snap(`The value changed compared with the row above → item ${i} was <b>taken</b>. Remaining capacity: ${c}.`, 'trace', { ...hl }); }
            else { hl[(i - 1) + '_' + c] = 'swap'; snap(`Same value as the row above → item ${i} was <b>not</b> needed.`, 'trace', { ...hl }); }
          }
          chosen.reverse();
          snap(`Best haul: items <b>${chosen.join(' + ') || '—'}</b> for a total of <b>$${dp[n][cap]}</b>.`, 'done', { ...hl }, {}, `take items ${chosen.join(' & ') || '—'}  →  $${dp[n][cap]}`);
        }
        return F;
      },
    };
  },
};
