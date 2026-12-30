import { sc, fr, need, rnd, shuffle } from '../kit.js';

export default {
  id: 'trie', group: 'Patterns', title: 'Trie (Prefix Tree)', icon: '🌲', color: '#2dd4bf',
  tagline: 'A tree of letters: words that share a prefix share a path.',
  ops: [{ id: 'insert', label: 'insert word', args: [{ n: 'word', t: 'str', d: 'cart' }] }, { id: 'search', label: 'search word', args: [{ n: 'word', t: 'str', d: 'car' }] }, { id: 'prefix', label: 'starts with', args: [{ n: 'prefix', t: 'str', d: 'ca' }] }],
  actions: [],
  snippets: {
    insert: { js: `
class Trie {
  constructor() { this.root = { kids: {}, end: false }; }
  insert(word) {
    let node = this.root;                  //@init
    for (const ch of word) {               //@loop
      if (!node.kids[ch])                  //@check
        node.kids[ch] = { kids: {}, end: false }; //@create
      node = node.kids[ch];                //@step
    }
    node.end = true;                       //@mark
  }`, py: `
class Trie:
    def __init__(self): self.root = {}
    def insert(self, word):
        node = self.root                   #@init
        for ch in word:                    #@loop
            if ch not in node:             #@check
                node[ch] = {}              #@create
            node = node[ch]                #@step
        node['$'] = True                   #@mark` },
    search: { js: `
  search(word) {
    let node = this.root;                  //@init
    for (const ch of word) {               //@loop
      node = node.kids[ch];                //@step
      if (!node) return false;             //@miss
    }
    return node.end;                       //@done
  }`, py: `
    def search(self, word):
        node = self.root                   #@init
        for ch in word:                    #@loop
            if ch not in node: return False #@miss
            node = node[ch]                #@step
        return '$' in node                 #@done` },
    prefix: { js: `
  startsWith(prefix) {
    let node = this.root;                  //@init
    for (const ch of prefix) {             //@loop
      node = node.kids[ch];                //@step
      if (!node) return false;             //@miss
    }
    return true;                           //@done
  }
}`, py: `
    def starts_with(self, prefix):
        node = self.root                   #@init
        for ch in prefix:                  #@loop
            if ch not in node: return False #@miss
            node = node[ch]                #@step
        return True                        #@done` },
  },
  full: {
    js: `class Trie {
  constructor() { this.root = { kids: {}, end: false }; }
  insert(word) {
    let node = this.root;
    for (const ch of word) { node = node.kids[ch] ??= { kids: {}, end: false }; }
    node.end = true;
  }
  _walk(s) { let n = this.root; for (const ch of s) { n = n.kids[ch]; if (!n) return null; } return n; }
  search(w) { const n = this._walk(w); return !!n && n.end; }
  startsWith(p) { return this._walk(p) !== null; }
  // all words that start with a prefix (autocomplete)
  suggest(p) {
    const out = [], n = this._walk(p); if (!n) return out;
    (function dfs(node, acc) { if (node.end) out.push(acc); for (const [c, k] of Object.entries(node.kids)) dfs(k, acc + c); })(n, p);
    return out;
  }
}
const t = new Trie();
['cat', 'car', 'cart', 'dog', 'do'].forEach((w) => t.insert(w));
console.log(t.search('car'), t.search('ca'), t.startsWith('ca'));   // true false true
console.log(t.suggest('ca'));                                        // [ 'cat', 'car', 'cart' ]
console.log(t.suggest('do'));                                        // [ 'do', 'dog' ]`,
    py: `class Trie:
    def __init__(self): self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word: node = node.setdefault(ch, {})
        node['$'] = True
    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node: return None
            node = node[ch]
        return node
    def search(self, w): n = self._walk(w); return bool(n) and '$' in n
    def starts_with(self, p): return self._walk(p) is not None
    def suggest(self, p):                      # autocomplete
        out, n = [], self._walk(p)
        def dfs(node, acc):
            if '$' in node: out.append(acc)
            for c, k in node.items():
                if c != '$': dfs(k, acc + c)
        if n is not None: dfs(n, p)
        return out

t = Trie()
for w in ['cat', 'car', 'cart', 'dog', 'do']: t.insert(w)
print(t.search('car'), t.search('ca'), t.starts_with('ca'))   # True False True
print(t.suggest('ca'))                                          # ['cat', 'car', 'cart']
print(t.suggest('do'))                                          # ['do', 'dog']`,
  },
  learn: [
    { h: 'The big idea', html: `<p>Store words letter by letter along tree paths. <b>cat</b>, <b>car</b> and <b>cart</b> all start with c → a, so they share those two nodes and only branch afterwards. Looking up a word or prefix costs <b>O(length of the word)</b> — independent of how many words are stored.</p>` },
    { h: 'End-of-word marker', html: `<p>Is “car” in the trie if only “cart” was inserted? The path exists but no word <i>ends</i> there. A green node means “a word ends here”: <b>search</b> needs it, <b>startsWith</b> doesn't. Guide: <a href="/patterns/trie">Trie pattern page</a>.</p>` },
  ],
  lang: [['JavaScript', `Use <code>Map</code> or an object for children. <code>??=</code> creates the child only if missing.`], ['Python', `Nested dicts with a <code>'$'</code> sentinel are the quickest trie; <code>setdefault</code> creates children.`]],
  complexity: [['Insert / search / prefix', 'O(L)'], ['Space', 'O(total letters)']],
  note: 'Great for autocomplete, spell-check and word-search boards. For a handful of words a hash set is simpler.',
  quiz: [
    { q: 'Only “cart” was inserted. search("car") returns…', o: ['true', 'false', 'error', 'depends on size'], a: 1, why: 'The path c-a-r exists, but no word ends at r.' },
    { q: 'Time to look up a word of length L among a million words?', o: ['O(1,000,000)', 'O(L)', 'O(log n)', 'O(L × n)'], a: 1, why: 'You walk one node per letter.' },
  ],
  create() {
    let root;
    const fill = (words) => { root = { kids: {}, end: false }; words.forEach((w) => ins(w)); };
    const init = () => fill(['cat', 'car', 'dog']);
    const words = () => { const out = []; (function walk(n, at) { if (n.end) out.push(at); for (const c of Object.keys(n.kids).sort()) walk(n.kids[c], at + c); })(root, ''); return out; };
    const BANK = ['cat', 'car', 'cart', 'dog', 'do', 'dot', 'tea', 'ten', 'to', 'bat', 'bad', 'sun', 'sum', 'map', 'mat'];
    const ins = (w) => { let n = root; for (const c of w) n = n.kids[c] ||= { kids: {}, end: false }; n.end = true; };
    init();
    const draw = (o = {}) => {
      let leaf = 0, maxD = 0; const pos = {}, dep = {}, list = [];
      const rec = (n, id, d) => { list.push([id, n, d]); dep[id] = d; maxD = Math.max(maxD, d); const ks = Object.keys(n.kids).sort(); if (!ks.length) { pos[id] = leaf++; return; } ks.forEach((c) => rec(n.kids[c], id + c, d + 1)); pos[id] = (pos[id + ks[0]] + pos[id + ks[ks.length - 1]]) / 2; };
      rec(root, '', 0);
      const cw = Math.min(80, 780 / Math.max(leaf, 1)), x0 = 430 - ((leaf - 1) * cw) / 2, nodes = [], edges = [];
      for (const [id, n, d] of list) {
        nodes.push({ id: 't' + id, shape: 'circle', x: x0 + pos[id] * cw, y: 50 + d * 66, w: 42, h: 42, text: id ? id[id.length - 1] : '•', cls: (o.cls || {})[id] || (n.end ? 'found' : id ? '' : 'c1'), fx: x0 + pos[id.slice(0, -1)] * cw, fy: 50 + (d - 1) * 66 });
        if (id) edges.push({ id: 'e' + id, a: 't' + id.slice(0, -1), b: 't' + id, arrow: false });
      }
      const words = []; (function w(n, a) { if (n.end) words.push(a); for (const c of Object.keys(n.kids).sort()) w(n.kids[c], a + c); })(root, '');
      nodes.push({ id: 'wl', shape: 'text', x: 430, y: 50 + maxD * 66 + 55, text: `words: ${words.join(', ') || '—'}`, cls: 'idx', fs: 13 });
      return sc(nodes, edges, 860, 50 + maxD * 66 + 90);
    };
    return {
      scene: () => draw(),
      reset() { init(); },
      data: {
        label: 'words', hint: '1 to 6 words of up to 8 letters, separated by commas.',
        get: () => words().join(', '),
        set(str) {
          const list = String(str).toLowerCase().split(/[^a-z]+/).filter(Boolean);
          need(list.length >= 1 && list.length <= 6 && list.every((w) => w.length <= 8), 'Enter 1 to 6 words of up to 8 letters.');
          fill(list);
        },
        random(op) {
          fill(shuffle(BANK).slice(0, 5));
          const w = words()[rnd(0, words().length - 1)];
          return op === 'prefix' ? { prefix: w.slice(0, 2) } : op === 'search' ? { word: w } : undefined;
        },
      },
      run(op, x) {
        const F = [], s = String(x.word ?? x.prefix ?? '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 8); need(s.length >= 1, 'Enter a word (letters a–z, up to 8).');
        let n = root, id = '';
        const V = { [op === 'prefix' ? 'prefix' : 'word']: s };
        const sn = (m, t, cls) => F.push(fr(draw({ cls }), m, t, { ...V, 'node (path)': id || 'root', 'node.end': n.end }));
        if (op === 'insert') {
          sn(`Insert “${s}”: walk from the root, creating missing letters.`, 'init', { '': 'compare' });
          for (const ch of s) {
            V.ch = ch;
            if (n.kids[ch]) { n = n.kids[ch]; id += ch; sn(`<b>${ch}</b> already exists — reuse it (shared prefix!).`, 'step', { [id]: 'compare' }); }
            else { n.kids[ch] = { kids: {}, end: false }; n = n.kids[ch]; id += ch; sn(`No child <b>${ch}</b> → create a new node.`, 'create', { [id]: 'new' }); }
          }
          n.end = true; sn(`Mark the last node as <b>end of word</b> (green).`, 'mark', { [id]: 'found' });
        } else {
          sn(`${op === 'search' ? 'Search' : 'Prefix check'} “${s}”: follow one edge per letter.`, 'init', { '': 'compare' });
          for (const ch of s) {
            V.ch = ch;
            if (!n.kids[ch]) { sn(`No child <b>${ch}</b> → <b>false</b>.`, 'miss', { [id]: 'swap' }); return F; }
            n = n.kids[ch]; id += ch; sn(`Follow <b>${ch}</b>.`, 'step', { [id]: 'compare' });
          }
          if (op === 'prefix') sn(`The whole prefix exists → <b>true</b> (it doesn't need to be a full word).`, 'done', { [id]: 'found' });
          else if (n.end) sn(`Path exists and a word ends here → <b>true</b>.`, 'done', { [id]: 'found' });
          else sn(`The path exists, but no word ends here → <b>false</b> (only a prefix of longer words).`, 'done', { [id]: 'swap' });
        }
        return F;
      },
    };
  },
};
