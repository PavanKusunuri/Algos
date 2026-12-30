import { sc, fr, need } from '../kit.js';
const SIZE = 6;
const hashOf = (k, m) => [...k].reduce((s, c) => s + c.charCodeAt(0), 0) % m;
const explain = (k, m) => `hash("${k}") = (${[...k].map((c) => c.charCodeAt(0)).join(' + ')}) % ${m} = <b>${hashOf(k, m)}</b>`;

// buckets: array of chains [{id,k,v}]. With 12 buckets the rows get thinner so the whole table fits.
function view(buckets, { cls = {}, bcls = {}, label = '', fresh = null, out = null, old = null } = {}) {
  const m = buckets.length, big = m > SIZE, rh = big ? 25 : 50, bh = big ? 21 : 40;
  const RY = (b) => (big ? 62 : 90) + b * rh, CX = (j) => (old ? 470 : 215) + j * (old ? 120 : 175);
  const nodes = [], edges = [];
  for (let b = 0; b < m; b++) {
    nodes.push({ id: 'b' + b, shape: 'rect', x: old ? 400 : 70, y: RY(b), w: 50, h: bh, text: b, cls: 'bucket ' + (bcls[b] || ''), fs: big ? 12 : undefined });
    let prev = 'b' + b;
    buckets[b].forEach((e, j) => {
      nodes.push({ id: 'k' + e.id, shape: 'rect', x: CX(j), y: RY(b), w: old ? 106 : 150, h: bh, text: `${e.k} : ${e.v}`, cls: cls[e.id] || '', fx: fresh === e.id ? CX(j) + 60 : undefined, fy: RY(b), fs: big ? 12 : undefined });
      edges.push({ id: 'e' + e.id, a: prev, b: 'k' + e.id });
      prev = 'k' + e.id;
    });
  }
  if (old) { // the old 6-bucket table, shown on the left while rehashing
    old.forEach((chain, b) => {
      nodes.push({ id: 'ob' + b, shape: 'rect', x: 60, y: 90 + b * 50, w: 44, h: 36, text: b, cls: 'bucket dim' });
      chain.forEach((e, j) => nodes.push({ id: 'k' + e.id, shape: 'rect', x: 150 + j * 104, y: 90 + b * 50, w: 96, h: 36, text: `${e.k} : ${e.v}`, cls: cls[e.id] || 'dim', fs: 12 }));
    });
    nodes.push({ id: 'oldlbl', shape: 'text', x: 60, y: 50, text: `old: ${old.length} buckets`, cls: 'idx', anchor: 'start' });
    nodes.push({ id: 'newlbl', shape: 'text', x: 400, y: 40, text: `new: ${m} buckets`, cls: 'idx', anchor: 'start' });
  }
  nodes.push({ id: 'lbl', shape: 'text', x: 640, y: 24, text: label.replace(/<[^>]+>/g, ''), cls: 'big', anchor: 'middle', fs: 15 });
  const n = buckets.reduce((s, c) => s + c.length, 0) + (old ? old.reduce((s, c) => s + c.length, 0) : 0);
  nodes.push({ id: 'lf', shape: 'text', x: 840, y: 368, text: `load factor ${(n / m).toFixed(2)}  (${n} keys / ${m} buckets)`, cls: 'idx', anchor: 'end' });
  if (out) nodes.push({ id: 'out', shape: 'text', x: 840, y: 60, text: out, cls: 'big found', anchor: 'end' });
  return sc(nodes, edges, 860, 380);
}

// Frequency counting view: the input characters and a count table (a Map).
function countView(word, i, counts, { hot = null, out = null } = {}) {
  const nodes = [];
  nodes.push({ id: 'wl', shape: 'text', x: 40, y: 50, text: 'input:', cls: 'idx', anchor: 'start' });
  [...word].forEach((c, k) => nodes.push({ id: 'w' + k, shape: 'rect', x: 140 + k * 46, y: 50, w: 40, h: 42, text: c, cls: k < i ? 'dim' : k === i ? 'active' : '', fs: 18 }));
  nodes.push({ id: 'ml', shape: 'text', x: 40, y: 140, text: 'map:', cls: 'idx', anchor: 'start' });
  [...counts.keys()].forEach((c, k) => {
    nodes.push({ id: 'mk' + c, shape: 'rect', x: 140 + k * 110, y: 150, w: 46, h: 46, text: c, cls: 'bucket ' + (hot === c ? 'active' : ''), fs: 18 });
    nodes.push({ id: 'mv' + c, shape: 'rect', x: 140 + k * 110 + 46, y: 150, w: 46, h: 46, text: counts.get(c), cls: hot === c ? 'found' : '', fs: 18 });
  });
  if (out) nodes.push({ id: 'out', shape: 'text', x: 430, y: 250, text: out, cls: 'big found' });
  return sc(nodes, [], 860, 280);
}

export default {
  id: 'hashtable', group: 'Data Structures', title: 'Hash Table', icon: '#', color: '#fb7185',
  tagline: 'Turn a key into an index — lookups in (almost) constant time.',
  ops: [
    { id: 'set', label: 'set', args: [{ n: 'key', t: 'str', d: 'fig' }, { n: 'value', t: 'str', d: '7' }] },
    { id: 'get', label: 'get', args: [{ n: 'key', t: 'str', d: 'act' }] },
    { id: 'remove', label: 'delete', args: [{ n: 'key', t: 'str', d: 'dog' }] },
    { id: 'resize', label: 'resize + rehash', args: [] },
    { id: 'count', label: 'count letters', args: [{ n: 'word', t: 'str', d: 'banana' }] },
  ],
  intro: `A hash table computes where a key lives instead of searching for it. Try <b>set</b> with <code>tac</code> to cause a collision, <b>resize + rehash</b> to see how tables stay fast, and <b>count letters</b> for the pattern behind dozens of interview questions.`,
  snippets: {
    set: { js: `
hash(key) {
  let sum = 0;
  for (const ch of key) sum += ch.charCodeAt(0);
  return sum % this.buckets.length;       //@hash
}
set(key, value) {
  const bucket = this.buckets[this.hash(key)]; //@bucket
  for (const entry of bucket) {           //@scan
    if (entry.key === key) {              //@same
      entry.value = value;                //@update
      return;
    }
  }
  bucket.push({ key, value });            //@add
}`, py: `
def _hash(self, key):
    return sum(ord(c) for c in key) % len(self.buckets)  #@hash

def set(self, key, value):
    bucket = self.buckets[self._hash(key)]  #@bucket
    for entry in bucket:                    #@scan
        if entry[0] == key:                 #@same
            entry[1] = value                #@update
            return
    bucket.append([key, value])             #@add` },
    get: { js: `
get(key) {
  const bucket = this.buckets[this.hash(key)]; //@hash,bucket
  for (const entry of bucket) {           //@scan
    if (entry.key === key) return entry.value; //@same
  }
  return undefined;                       //@miss
}`, py: `
def get(self, key):
    bucket = self.buckets[self._hash(key)]  #@hash,bucket
    for k, v in bucket:                     #@scan
        if k == key:                        #@same
            return v
    return None                             #@miss` },
    remove: { js: `
delete(key) {
  const bucket = this.buckets[this.hash(key)]; //@hash,bucket
  const i = bucket.findIndex((e) => e.key === key); //@scan,same
  if (i !== -1) bucket.splice(i, 1);      //@remove
  // i === -1: key not found, nothing to do //@miss
}`, py: `
def delete(self, key):
    bucket = self.buckets[self._hash(key)]  #@hash,bucket
    for i, (k, _) in enumerate(bucket):     #@scan
        if k == key:                        #@same
            del bucket[i]                   #@remove
            return
    # not found: nothing to do              #@miss` },
    resize: { js: `
resize() {
  const old = this.buckets;
  this.buckets = Array.from(
    { length: old.length * 2 }, () => []); //@alloc
  for (const bucket of old)
    for (const { key, value } of bucket) {
      const i = this.hash(key);          //@rehash
      this.buckets[i].push({ key, value }); //@place
    }
}
// Called when size / buckets > 0.75  //@check`, py: `
def resize(self):
    old = self.buckets
    self.buckets = [[] for _ in range(len(old) * 2)]  #@alloc
    for bucket in old:
        for key, value in bucket:
            i = self._hash(key)            #@rehash
            self.buckets[i].append([key, value])  #@place
# Called when size / buckets > 0.75    #@check` },
    count: { js: `
function countChars(word) {
  const counts = new Map();
  for (const ch of word) {                     //@loop
    counts.set(ch, (counts.get(ch) || 0) + 1); //@inc
  }
  return counts;                               //@done
}`, py: `
def count_chars(word):
    counts = {}
    for ch in word:                            #@loop
        counts[ch] = counts.get(ch, 0) + 1     #@inc
    return counts                              #@done
# or: collections.Counter(word)` },
  },
  full: {
    js: `class HashTable {
  constructor(size = 6) { this.buckets = Array.from({ length: size }, () => []); }
  hash(key) {
    let sum = 0;
    for (const ch of key) sum += ch.charCodeAt(0);
    return sum % this.buckets.length;
  }
  set(key, value) {
    const bucket = this.buckets[this.hash(key)];
    const entry = bucket.find((e) => e.key === key);
    if (entry) entry.value = value; else bucket.push({ key, value });
  }
  get(key) {
    const entry = this.buckets[this.hash(key)].find((e) => e.key === key);
    return entry ? entry.value : undefined;
  }
}

const h = new HashTable();
h.set('cat', 1); h.set('dog', 2); h.set('act', 3);   // 'cat' and 'act' collide!
console.log(h.get('cat'), h.get('act'), h.get('fish'));
console.log(h.buckets.map((b) => b.map((e) => e.key)));

// Built in: Map (any key type) and plain objects (string keys)
const m = new Map([['cat', 1]]);
console.log(m.get('cat'), m.has('dog'));`,
    py: `class HashTable:
    def __init__(self, size=6):
        self.buckets = [[] for _ in range(size)]

    def _hash(self, key):
        return sum(ord(c) for c in key) % len(self.buckets)

    def set(self, key, value):
        bucket = self.buckets[self._hash(key)]
        for entry in bucket:
            if entry[0] == key:
                entry[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for k, v in self.buckets[self._hash(key)]:
            if k == key:
                return v
        return None


h = HashTable()
h.set("cat", 1); h.set("dog", 2); h.set("act", 3)   # 'cat' and 'act' collide!
print(h.get("cat"), h.get("act"), h.get("fish"))
print([[k for k, _ in b] for b in h.buckets])

# Built in: dict (and set) are hash tables
d = {"cat": 1}
print(d.get("cat"), "dog" in d)`,
  },
  learn: [
    { h: 'The big idea', html: `<p>A hash table gives every key a <b>home address</b>. A <b>hash function</b> turns the key into a number, and <code>number % size</code> picks a bucket. To look something up you don't search — you compute the bucket and go straight there.</p><p>Here the hash is just "add up the character codes". Real hash functions mix the bits much better, but the idea is the same.</p>` },
    { h: 'Collisions', html: `<p>Different keys can land in the same bucket — that's a <b>collision</b>. <code>cat</code> and <code>act</code> use the same letters, so with this simple hash they <i>always</i> collide. We handle it with <b>chaining</b>: each bucket holds a little list. If the table gets crowded (high load factor) real implementations <b>resize</b> and re-hash everything to keep chains short. Run <b>resize + rehash</b> to watch it.</p>` },
    { h: 'What to learn here', html: `<ul><li>get, set and delete are <b>O(1) on average</b>: hash the key, jump to the bucket, scan a short chain.</li><li>The worst case is <b>O(n)</b>, when every key lands in one bucket. Good hash functions and <b>resizing</b> (doubling when the load factor passes about 0.75) keep chains short.</li><li>After a resize every key must be <b>rehashed</b>, because <code>hash % size</code> changes when size changes. That one step is O(n), but it is rare, so the average stays O(1).</li><li>The interview patterns: <b>"have I seen it?"</b> (a Set: duplicates, Two Sum), <b>counting</b> (a Map: anagrams, first unique character, top-k frequent), <b>grouping</b> by a key (group anagrams), and <b>caching</b> (memoization, LRU cache).</li><li>Trading space for time: a hash map turns many O(n²) brute-force answers into O(n).</li></ul>` },
  ],
  lang: [
    ['JavaScript', `Use <code>Map</code> for any key type with insertion order, or plain objects for string keys. <code>Set</code> is a hash table with only keys.`],
    ['Python', `<code>dict</code> and <code>set</code> are hash tables (open addressing). Keys must be <b>hashable</b> — immutable types like str, int, tuple; not list.`],
  ],
  complexity: [['get / set / delete (average)', 'O(1)'], ['get / set / delete (worst: all collide)', 'O(n)'], ['Resize + rehash', 'O(n), rare'], ['Iterate all', 'O(n)'], ['Space', 'O(n)']],
  quiz: [
    { q: 'Why do "cat" and "act" collide in this demo?', o: ['They are both 3 letters', 'The sum of char codes is identical', 'Bucket 0 is special', 'Keys are sorted'], a: 1, why: 'Addition ignores order, so anagrams hash to the same bucket.' },
    { q: 'What is the average cost of get(key)?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, why: 'Compute the bucket, then scan a short chain.' },
    { q: 'After resizing from 6 to 12 buckets, why must every key be re-inserted?', o: ['To sort them', 'Because hash % size gives a different bucket when size changes', 'To delete duplicates', 'It is optional'], a: 1, why: 'The bucket index depends on the table size, so old positions are no longer valid.' },
    { q: 'Which question is solved by counting with a hash map?', o: ['Valid Anagram', 'Binary search', 'Reverse a linked list', 'Merge sort'], a: 0, why: 'Two strings are anagrams when every character appears the same number of times in both.' },
  ],
  create() {
    let uid = 0, buckets;
    const setup = () => { uid = 0; buckets = Array.from({ length: SIZE }, () => []); [['cat', '1'], ['dog', '2'], ['act', '3'], ['gnu', '4'], ['pig', '5']].forEach(([k, v]) => buckets[hashOf(k, SIZE)].push({ id: uid++, k, v })); };
    setup();
    return {
      scene: () => view(buckets),
      reset: setup,
      run(op, a) {
        const V = {};
        const F = [], snap = (msg, tag, o) => F.push(fr(view(buckets, { label: o?.label || '', ...o }), msg, tag, V));
        const m = buckets.length;
        if (op === 'count') {
          const word = String(a.word || '').trim().slice(0, 12);
          need(word.length > 0, 'Type a word, e.g. banana');
          const counts = new Map();
          F.push(fr(countView(word, -1, counts), `Count every letter of <b>${word}</b> in one pass, using a Map from letter to count.`, 'loop', { counts }));
          [...word].forEach((c, i) => {
            const had = counts.get(c) || 0;
            F.push(fr(countView(word, i, counts, { hot: counts.has(c) ? c : null }), `Letter ${i + 1}: <b>${c}</b>. ${had ? `Seen ${had} time${had > 1 ? 's' : ''} before.` : 'Not in the map yet.'}`, 'loop', { ch: c, counts }));
            counts.set(c, had + 1);
            F.push(fr(countView(word, i, counts, { hot: c }), `counts["${c}"] = ${had} + 1 = <b>${had + 1}</b>. One O(1) map update.`, 'inc', { ch: c, counts }));
          });
          const top = [...counts].sort((x, y) => y[1] - x[1])[0];
          F.push(fr(countView(word, word.length, counts, { hot: top[0], out: `most common: "${top[0]}" × ${top[1]}` }), `Done in <b>O(n)</b> time with O(k) space for k distinct letters. The same map answers "most common character", "is it an anagram?", "first unique character" and "can I build this word?".`, 'done', { counts }));
          return F;
        }
        if (op === 'resize') {
          const n = buckets.flat().length;
          snap(`The table holds ${n} keys in ${m} buckets: load factor ${(n / m).toFixed(2)}${n / m > 0.75 ? ', over the usual limit of 0.75' : ''}. Past about 0.75, chains get long and lookups slow down, so real tables <b>grow</b>.`, 'check', { bcls: Object.fromEntries(buckets.map((c, b) => [b, c.length > 1 ? 'swap' : ''])) });
          need(m <= SIZE, 'Already resized. Press Reset first.');
          const old = buckets; const nb = Array.from({ length: m * 2 }, () => []);
          buckets = nb;
          V['buckets.length'] = nb.length;
          snap(`Allocate a new table with <b>${m * 2}</b> empty buckets.`, 'alloc', { old });
          for (const chain of old) {
            while (chain.length) {
              const e = chain[0];
              const i = hashOf(e.k, m * 2);
              Object.assign(V, { key: e.k, i });
              snap(`Rehash <b>${e.k}</b>: was bucket ${hashOf(e.k, m)}; now ${explain(e.k, m * 2)}.`, 'rehash', { old, cls: { [e.id]: 'active' }, bcls: { [i]: 'active' } });
              chain.shift(); nb[i].push(e);
              snap(`Place <b>${e.k}</b> in bucket ${i}.`, 'place', { old, cls: { [e.id]: 'found' }, bcls: { [i]: 'active' } });
            }
          }
          const longest = Math.max(...nb.map((c) => c.length));
          snap(`Done. Load factor is now ${(n / nb.length).toFixed(2)} and the longest chain has ${longest} key${longest === 1 ? '' : 's'} (cat and act still share one: with this toy hash, anagrams always collide). Resizing cost O(n) once, which keeps every later get/set O(1) on average.`, 'place', { out: 'rehashed ✓' });
          return F;
        }
        const key = String(a.key || '').trim().slice(0, 8);
        need(key.length > 0, 'Type a key (letters/numbers)');
        const b = hashOf(key, m), lab = `hash("${key}") % ${m} = ${b}`;
        Object.assign(V, { key, value: op === 'set' ? String(a.value) : undefined, 'hash(key)': b });
        snap(`Step 1: hash the key. ${explain(key, m)}.`, 'hash', { label: lab, bcls: { [b]: 'active' } });
        snap(`Step 2: jump straight to bucket <b>${b}</b>. No searching through other buckets. It holds ${buckets[b].length} item${buckets[b].length === 1 ? '' : 's'}.`, 'bucket', { label: lab, bcls: { [b]: 'active' } });
        const chain = buckets[b];
        if (op === 'set') {
          need((chain.length < 4 && buckets.flat().length < 14) || chain.some((e) => e.k === key), 'The table is getting full for this demo. Delete a key or press Reset.');
          for (const e of chain) {
            V['entry.key'] = e.k;
            snap(`Step 3: compare with <b>${e.k}</b>${e.k === key ? ': same key!' : `: a different key in the same bucket (a <b>collision</b>), keep looking.`}`, 'same', { label: lab, bcls: { [b]: 'active' }, cls: { [e.id]: e.k === key ? 'found' : 'compare' } });
            if (e.k === key) { e.v = String(a.value); snap(`The key already exists, so <b>update</b> its value to ${a.value}. Keys stay unique.`, 'update', { label: lab, cls: { [e.id]: 'found' } }); return F; }
          }
          const e = { id: uid++, k: key, v: String(a.value) }; chain.push(e);
          snap(chain.length > 1 ? `No match, so append <b>${key}</b> to bucket ${b}'s chain. This is <b>chaining</b>: collisions share a bucket as a short list.` : `Bucket ${b} was empty, so store the entry here. <b>O(1)</b>.`, 'add', { label: lab, bcls: { [b]: 'active' }, cls: { [e.id]: 'found' }, fresh: e.id });
        } else {
          let hit = null;
          if (!chain.length) snap(`Bucket ${b} is empty.`, 'scan', { label: lab, bcls: { [b]: 'active' } });
          for (const e of chain) {
            V['entry.key'] = e.k;
            hit = e.k === key ? e : null;
            snap(`Step 3: compare with <b>${e.k}</b>${hit ? ': found it!' : ': not it, move along the chain.'}`, 'same', { label: lab, bcls: { [b]: 'active' }, cls: { [e.id]: hit ? 'found' : 'compare' } });
            if (hit) break;
          }
          if (!hit) snap(`Reached the end of the chain: <b>${key}</b> isn't in the table. ${op === 'get' ? 'Return undefined / None.' : 'Nothing to delete.'}`, 'miss', { label: lab, bcls: { [b]: 'active' } });
          else if (op === 'get') snap(`<code>get("${key}")</code> → <b>${hit.v}</b>. We looked at ${chain.indexOf(hit) + 1} entr${chain.indexOf(hit) ? 'ies' : 'y'}, not the whole table.`, 'same', { label: lab, cls: { [hit.id]: 'found' }, out: `→ ${hit.v}` });
          else { chain.splice(chain.indexOf(hit), 1); snap(`Removed <b>${key}</b> from bucket ${b}. The rest of the chain stays linked.`, 'remove', { label: lab, bcls: { [b]: 'active' } }); }
        }
        return F;
      },
    };
  },
};
