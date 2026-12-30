import { fr, need } from '../kit.js';
import { sc } from '../kit.js';

export default {
  id: 'backtracking', group: 'Patterns', title: 'Backtracking', icon: '↩️', color: '#f59e0b',
  tagline: 'Try a choice, explore, and undo it if it leads nowhere — a depth-first search of decisions.',
  ops: [{ id: 'queens', label: 'N-Queens', args: [{ n: 'n', d: 4 }] }, { id: 'subsets', label: 'all subsets', args: [{ n: 'items', t: 'str', d: '123' }] }],
  actions: [],
  snippets: {
    queens: { js: `
function solveNQueens(n) {
  const cols = [];                          //@init
  const safe = (r, c) => cols.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr);
  function place(r) {
    if (r === n) return true;               //@solved
    for (let c = 0; c < n; c++) {           //@try
      if (!safe(r, c)) continue;            //@conflict
      cols.push(c);                         //@place
      if (place(r + 1)) return true;
      cols.pop();                           //@undo
    }
    return false;                           //@dead
  }
  place(0);
  return cols;
}`, py: `
def solve_n_queens(n):
    cols = []                               #@init
    def safe(r, c):
        return all(cc != c and abs(cc - c) != r - rr for rr, cc in enumerate(cols))
    def place(r):
        if r == n: return True              #@solved
        for c in range(n):                  #@try
            if not safe(r, c): continue     #@conflict
            cols.append(c)                  #@place
            if place(r + 1): return True
            cols.pop()                      #@undo
        return False                        #@dead
    place(0)
    return cols` },
    subsets: { js: `
function subsets(nums) {
  const res = [], path = [];                //@init
  function dfs(i) {
    if (i === nums.length) {                //@leaf
      res.push([...path]); return;
    }
    path.push(nums[i]); dfs(i + 1);         //@take
    path.pop(); dfs(i + 1);                 //@skip
  }
  dfs(0);
  return res;                               //@done
}`, py: `
def subsets(nums):
    res, path = [], []                      #@init
    def dfs(i):
        if i == len(nums):                  #@leaf
            res.append(path[:]); return
        path.append(nums[i]); dfs(i + 1)    #@take
        path.pop(); dfs(i + 1)              #@skip
    dfs(0)
    return res                              #@done` },
  },
  full: {
    js: `// N-Queens: first solution
function solveNQueens(n) {
  const cols = [];
  const safe = (r, c) => cols.every((cc, rr) => cc !== c && Math.abs(cc - c) !== r - rr);
  (function place(r) {
    if (r === n) return true;
    for (let c = 0; c < n; c++) { if (!safe(r, c)) continue; cols.push(c); if (place(r + 1)) return true; cols.pop(); }
    return false;
  })(0);
  return cols;
}
console.log(solveNQueens(6));                     // [1,3,5,0,2,4]

// Subsets
function subsets(nums) {
  const res = [], path = [];
  (function dfs(i) {
    if (i === nums.length) { res.push([...path]); return; }
    path.push(nums[i]); dfs(i + 1); path.pop(); dfs(i + 1);
  })(0);
  return res;
}
console.log(JSON.stringify(subsets([1, 2, 3])));  // 8 subsets

// Permutations
function permute(nums) {
  const res = [], used = Array(nums.length).fill(false), path = [];
  (function dfs() {
    if (path.length === nums.length) return res.push([...path]);
    for (let i = 0; i < nums.length; i++) { if (used[i]) continue; used[i] = true; path.push(nums[i]); dfs(); path.pop(); used[i] = false; }
  })();
  return res;
}
console.log(permute([1, 2, 3]).length);           // 6

// Combination sum (reuse allowed)
function combSum(c, target) {
  const res = [];
  (function dfs(i, left, path) {
    if (left === 0) return res.push([...path]);
    if (left < 0 || i === c.length) return;
    path.push(c[i]); dfs(i, left - c[i], path); path.pop();   // take (stay on i)
    dfs(i + 1, left, path);                                    // skip
  })(0, target, []);
  return res;
}
console.log(JSON.stringify(combSum([2, 3, 6, 7], 7))); // [[2,2,3],[7]]`,
    py: `# N-Queens: first solution
def solve_n_queens(n):
    cols = []
    safe = lambda r, c: all(cc != c and abs(cc - c) != r - rr for rr, cc in enumerate(cols))
    def place(r):
        if r == n: return True
        for c in range(n):
            if not safe(r, c): continue
            cols.append(c)
            if place(r + 1): return True
            cols.pop()
        return False
    place(0)
    return cols
print(solve_n_queens(6))                       # [1, 3, 5, 0, 2, 4]

# Subsets
def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums): res.append(path[:]); return
        path.append(nums[i]); dfs(i + 1)
        path.pop(); dfs(i + 1)
    dfs(0)
    return res
print(subsets([1, 2, 3]))                      # 8 subsets

# Permutations
def permute(nums):
    res, used, path = [], [False] * len(nums), []
    def dfs():
        if len(path) == len(nums): res.append(path[:]); return
        for i in range(len(nums)):
            if used[i]: continue
            used[i] = True; path.append(nums[i]); dfs(); path.pop(); used[i] = False
    dfs()
    return res
print(len(permute([1, 2, 3])))                 # 6

# Combination sum (reuse allowed)
def comb_sum(c, target):
    res = []
    def dfs(i, left, path):
        if left == 0: res.append(path[:]); return
        if left < 0 or i == len(c): return
        path.append(c[i]); dfs(i, left - c[i], path); path.pop()   # take (stay on i)
        dfs(i + 1, left, path)                                      # skip
    dfs(0, target, [])
    return res
print(comb_sum([2, 3, 6, 7], 7))               # [[2, 2, 3], [7]]`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Build a solution <b>one decision at a time</b>. After each choice, recurse. If the partial solution can't work (or you've finished and recorded it), <b>undo the last choice</b> and try the next one. It's DFS over a tree of decisions — and “pruning” (skipping a choice early because it already breaks a rule) is what keeps it fast.</p>` },
    { h: 'The 3-step template', html: `<ol><li><b>Choose</b> — add an option to the path.</li><li><b>Explore</b> — recurse.</li><li><b>Un-choose</b> — remove it again (<code>path.pop()</code>).</li></ol><p>Watch the queens: a red cell means “conflict, skip”; when a row has no safe cell we step back and move the previous queen. Guide: <a href="/patterns/backtracking">Backtracking pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Push <code>[...path]</code> (a copy!) into results — pushing <code>path</code> itself stores a reference that later changes.`], ['Python', `Same: <code>res.append(path[:])</code> or <code>list(path)</code>.`]],
  complexity: [['Subsets', 'O(2ⁿ)'], ['Permutations', 'O(n!)'], ['N-Queens', '≈ O(n!) pruned']],
  note: 'Exponential in the worst case — pruning early is the whole game.',
  quiz: [
    { q: 'Why call path.pop() after the recursive call?', o: ['To save memory only', 'To undo the choice so the next option starts clean', 'It returns the answer', 'Python requires it'], a: 1, why: 'Backtracking = undoing the last decision.' },
    { q: 'Why push a copy of path into results?', o: ['Speed', 'path keeps changing; a reference would end up empty/wrong', 'Sorting', 'No reason'], a: 1, why: 'The same array is reused for every branch.' },
  ],
  create() {
    const CS = 54;
    const board = (n, cols, o = {}) => {
      const nodes = [], x0 = 430 - (n * CS) / 2 + CS / 2;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const q = cols[r] === c && r < cols.length;
        nodes.push({ id: `b${r}_${c}`, shape: 'rect', x: x0 + c * CS, y: 40 + r * CS, w: CS - 6, h: CS - 6, text: q ? '♛' : '', cls: (o.cls || {})[`${r}_${c}`] || ((r + c) % 2 ? 'dim' : ''), fs: 26 });
      }
      return sc(nodes, [], 860, 80 + n * CS);
    };
    const sub = (items, path, res, i, o = {}) => {
      const nodes = [{ id: 'hd', shape: 'text', x: 430, y: 30, text: 'items', cls: 'idx' }];
      items.forEach((v, k) => nodes.push({ id: 'it' + k, shape: 'rect', x: 430 + (k - (items.length - 1) / 2) * 60, y: 75, w: 46, h: 46, text: v, cls: k < i ? ((o.taken || [])[k] ? 'found' : 'dim') : k === i ? 'compare' : '' }));
      nodes.push({ id: 'path', shape: 'text', x: 430, y: 140, text: `path = [ ${path.join(', ')} ]`, cls: 'big', fs: 18 });
      nodes.push({ id: 'rh', shape: 'text', x: 430, y: 185, text: `subsets found: ${res.length}`, cls: 'idx' });
      res.forEach((s, k) => nodes.push({ id: 'r' + k, shape: 'rect', x: 115 + (k % 8) * 90, y: 225 + Math.floor(k / 8) * 40, w: 78, h: 30, text: `{${s.join(',')}}`, cls: k === res.length - 1 && o.newest ? 'new' : 'found', fs: 12 }));
      return sc(nodes, [], 860, 250 + Math.ceil(Math.max(res.length, 1) / 8) * 40);
    };
    return {
      scene: () => board(4, []),
      reset() {},
      run(op, x) {
        const F = [];
        if (op === 'queens') {
          const n = Math.round(x.n); need(n >= 4 && n <= 6, 'n must be 4, 5 or 6 (the animation gets long!).');
          const V = { n };
          const cols = [], bd = (m, t, cls) => F.push(fr(board(n, cols, { cls }), m, t, { ...V, cols }));
          bd(`Place ${n} queens so none attacks another. Go row by row; in each row try the columns left → right.`, 'init', {});
          const why = (r, c) => { for (let rr = 0; rr < cols.length; rr++) { if (cols[rr] === c) return [rr, `same column as the queen in row ${rr}`]; if (Math.abs(cols[rr] - c) === r - rr) return [rr, `same diagonal as the queen in row ${rr}`]; } return null; };
          const place = (r) => {
            if (r === n) { bd(`All ${n} rows have a queen — <b>solved!</b> cols = [${cols.join(', ')}].`, 'solved', Object.fromEntries(cols.map((c, rr) => [`${rr}_${c}`, 'found']))); return true; }
            for (let c = 0; c < n; c++) {
              Object.assign(V, { row: r, col: c });
              const w = why(r, c);
              if (w) { bd(`Row ${r}, column ${c}: ✗ ${w[1]}.`, 'conflict', { [`${r}_${c}`]: 'swap', [`${w[0]}_${cols[w[0]]}`]: 'compare' }); continue; }
              cols.push(c); bd(`Row ${r}, column ${c} is safe → place a queen.`, 'place', { [`${r}_${c}`]: 'new' });
              if (place(r + 1)) return true;
              cols.pop(); Object.assign(V, { row: r, col: c }); bd(`Dead end below — <b>backtrack</b>: remove the queen from row ${r}, column ${c} and try the next column.`, 'undo', { [`${r}_${c}`]: 'swap' });
            }
            bd(`Row ${r} has no safe column → return to the previous row.`, 'dead', {});
            return false;
          };
          place(0);
        } else {
          const items = [...new Set(String(x.items || '').replace(/\s/g, ''))].slice(0, 4); need(items.length >= 1, 'Enter 1–4 distinct characters, e.g. 123.');
          const path = [], res = [], taken = [];
          const sn = (m, t, i, o) => F.push(fr(sub(items, path, res, i, { taken: taken.slice(), ...o }), m, t, { i, path, subsets: res.length }));
          sn(`Every item has two choices: <b>take</b> it or <b>skip</b> it. That makes 2<sup>${items.length}</sup> = ${2 ** items.length} subsets.`, 'init', 0);
          const dfs = (i) => {
            if (i === items.length) { res.push([...path]); sn(`Decided on every item → record <b>{${path.join(', ')}}</b>.`, 'leaf', i, { newest: true }); return; }
            path.push(items[i]); taken[i] = true; sn(`Item ${items[i]}: <b>take</b> it.`, 'take', i); dfs(i + 1);
            path.pop(); taken[i] = false; sn(`Backtrack: remove ${items[i]} and try <b>skipping</b> it.`, 'skip', i); dfs(i + 1);
          };
          dfs(0);
          sn(`All ${res.length} subsets found.`, 'done', items.length);
        }
        return F;
      },
    };
  },
};
