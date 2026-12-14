import { sc, fr, need } from '../kit.js';
const SIZE = 6, RY = (b) => 90 + b * 50, CX = (j) => 215 + j * 175;
const hash = (k) => [...k].reduce((s, c) => s + c.charCodeAt(0), 0) % SIZE;
const explain = (k) => `hash("${k}") = (${[...k].map((c) => c.charCodeAt(0)).join(' + ')}) % ${SIZE} = <b>${hash(k)}</b>`;

function view(buckets, { cls = {}, bcls = {}, label = '', fresh = null } = {}) {
  const nodes = [], edges = [];
  for (let b = 0; b < SIZE; b++) {
    nodes.push({ id: 'b' + b, shape: 'rect', x: 70, y: RY(b), w: 54, h: 40, text: b, cls: 'bucket ' + (bcls[b] || '') });
    let prev = 'b' + b;
    buckets[b].forEach((e, j) => {
      nodes.push({ id: 'k' + e.id, shape: 'rect', x: CX(j), y: RY(b), w: 150, h: 40, text: `${e.k} : ${e.v}`, cls: cls[e.id] || '', fx: fresh === e.id ? CX(j) + 60 : undefined, fy: RY(b) });
      edges.push({ id: 'e' + e.id, a: prev, b: 'k' + e.id });
      prev = 'k' + e.id;
    });
  }
  nodes.push({ id: 'lbl', shape: 'text', x: 640, y: 30, text: label.replace(/<[^>]+>/g, ''), cls: 'big', anchor: 'middle', fs: 15 });
  const n = buckets.reduce((s, b) => s + b.length, 0);
  nodes.push({ id: 'lf', shape: 'text', x: 800, y: 355, text: `load factor ${(n / SIZE).toFixed(2)}  (${n} keys / ${SIZE} buckets)`, cls: 'idx', anchor: 'end' });
  return sc(nodes, edges, 860, 380);
}

export default {
  id: 'hashtable', group: 'Data Structures', title: 'Hash Table', icon: '#', color: '#fb7185',
  tagline: 'Turn a key into an index — lookups in (almost) constant time.',
  ops: [
    { id: 'set', label: 'set', args: [{ n: 'key', t: 'str', d: 'fig' }, { n: 'value', t: 'str', d: '7' }] },
    { id: 'get', label: 'get', args: [{ n: 'key', t: 'str', d: 'act' }] },
    { id: 'remove', label: 'delete', args: [{ n: 'key', t: 'str', d: 'dog' }] },
  ],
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
}`, py: `
def delete(self, key):
    bucket = self.buckets[self._hash(key)]  #@hash,bucket
    for i, (k, _) in enumerate(bucket):     #@scan
        if k == key:                        #@same
            del bucket[i]                   #@remove
            return` },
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
    { h: 'Collisions', html: `<p>Different keys can land in the same bucket — that's a <b>collision</b>. <code>cat</code> and <code>act</code> use the same letters, so with this simple hash they <i>always</i> collide. We handle it with <b>chaining</b>: each bucket holds a little list. If the table gets crowded (high load factor) real implementations <b>resize</b> and re-hash everything to keep chains short.</p>` },
  ],
  lang: [
    ['JavaScript', `Use <code>Map</code> for any key type with insertion order, or plain objects for string keys. <code>Set</code> is a hash table with only keys.`],
    ['Python', `<code>dict</code> and <code>set</code> are hash tables (open addressing). Keys must be <b>hashable</b> — immutable types like str, int, tuple; not list.`],
  ],
  complexity: [['get / set / delete (average)', 'O(1)'], ['get / set / delete (worst: all collide)', 'O(n)'], ['Iterate all', 'O(n)']],
  quiz: [
    { q: 'Why do "cat" and "act" collide in this demo?', o: ['They are both 3 letters', 'The sum of char codes is identical', 'Bucket 0 is special', 'Keys are sorted'], a: 1, why: 'Addition ignores order, so anagrams hash to the same bucket.' },
    { q: 'What is the average cost of get(key)?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, why: 'Compute the bucket, then scan a short chain.' },
  ],
  create() {
    let uid = 0, buckets;
    const setup = () => { uid = 0; buckets = Array.from({ length: SIZE }, () => []); [['cat', '1'], ['dog', '2'], ['act', '3']].forEach(([k, v]) => buckets[hash(k)].push({ id: uid++, k, v })); };
    setup();
    return {
      scene: () => view(buckets),
      reset: setup,
      run(op, a) {
        const F = [], snap = (msg, tag, o) => F.push(fr(view(buckets, { label: o?.label || '', ...o }), msg, tag));
        const key = String(a.key || '').trim().slice(0, 8);
        need(key.length > 0, 'Type a key (letters/numbers)');
        const b = hash(key), lab = `hash("${key}") % ${SIZE} = ${b}`;
        snap(`Step 1 — hash the key: ${explain(key)}.`, 'hash', { label: lab, bcls: { [b]: 'active' } });
        snap(`Step 2 — jump straight to bucket <b>${b}</b>. It holds ${buckets[b].length} item(s).`, 'bucket', { label: lab, bcls: { [b]: 'active' } });
        const chain = buckets[b];
        if (op === 'set') {
          need(chain.length < 4 && buckets.flat().length < 14 || chain.some((e) => e.k === key), 'Table is getting full for this demo — delete a key.');
          for (const e of chain) {
            snap(`Compare with <b>${e.k}</b>${e.k === key ? ' — same key!' : ' — different key (that was a collision), keep looking.'}`, 'same', { label: lab, bcls: { [b]: 'active' }, cls: { [e.id]: e.k === key ? 'found' : 'compare' } });
            if (e.k === key) { e.v = String(a.value); snap(`Key already exists → <b>update</b> its value to ${a.value}.`, 'update', { label: lab, cls: { [e.id]: 'found' } }); return F; }
          }
          const e = { id: uid++, k: key, v: String(a.value) }; chain.push(e);
          snap(chain.length > 1 ? `No match. Collision handled by <b>chaining</b>: append to bucket ${b}'s list.` : `Bucket ${b} is empty — store the entry here. <b>O(1)</b>.`, 'add', { label: lab, bcls: { [b]: 'active' }, cls: { [e.id]: 'found' }, fresh: e.id });
        } else {
          let hit = null;
          for (const e of chain) {
            hit = e.k === key ? e : null;
            snap(`Compare with <b>${e.k}</b>${hit ? ' — found it!' : ' — not it.'}`, 'same', { label: lab, bcls: { [b]: 'active' }, cls: { [e.id]: hit ? 'found' : 'compare' } });
            if (hit) break;
          }
          if (!hit) snap(`Reached the end of the chain — <b>${key}</b> isn't in the table.`, 'miss', { label: lab, bcls: { [b]: 'active' } });
          else if (op === 'get') snap(`<code>get("${key}")</code> → <b>${hit.v}</b>. We only looked at ${chain.length} item(s), not the whole table.`, 'same', { label: lab, cls: { [hit.id]: 'found' } });
          else { chain.splice(chain.indexOf(hit), 1); snap(`Removed <b>${key}</b> from bucket ${b}.`, 'remove', { label: lab, bcls: { [b]: 'active' } }); }
        }
        return F;
      },
    };
  },
};
