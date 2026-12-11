// Checks every animation: frames are well formed, captions exist, and the final frame shows the CORRECT answer.
// Run:  node visualizer/test.js
const assert = require('assert');
const { ALGOS, INF } = require('./algorithms.js');
const get = (id) => ALGOS.find((a) => a.id === id);
const run = (id, i = 0) => Array.from(get(id).gen(get(id).examples()[i]));
const last = (fr) => fr[fr.length - 1];

// structural checks on every frame of every example
for (const a of ALGOS) {
  assert(a.about && a.code.length && a.time && a.space && a.guide, `${a.id}: metadata`);
  a.examples().forEach((ex, n) => {
    const fr = Array.from(a.gen(ex));
    assert(fr.length > 1 && fr.length < 600, `${a.id}#${n}: frame count ${fr.length}`);
    fr.forEach((f, k) => {
      assert(['bars', 'grid', 'graph'].includes(f.type), `${a.id}: type`);
      assert(typeof f.cap === 'string' && f.cap.length, `${a.id}#${n} frame ${k}: caption`);
      assert(Number.isInteger(f.line) && f.line >= 0 && f.line < a.code.length, `${a.id}#${n} frame ${k}: code line ${f.line} of ${a.code.length}`);
    });
  });
}

// sorting ends sorted
for (const id of ['bubble-sort', 'merge-sort', 'quick-sort']) {
  for (let t = 0; t < 30; t++) {
    const arr = Array.from({ length: 1 + Math.floor(Math.random() * 12) }, () => Math.floor(Math.random() * 30));
    const fr = Array.from(get(id).gen({ arr }));
    assert.deepStrictEqual(last(fr).arr, arr.slice().sort((x, y) => x - y), `${id} sorted`);
  }
}
for (let t = 0; t < 30; t++) { // heap sort: the final array chips are the sorted array
  const arr = Array.from({ length: 1 + Math.floor(Math.random() * 12) }, () => Math.floor(Math.random() * 30));
  const fr = Array.from(get('heap-sort').gen({ arr }));
  assert.deepStrictEqual(last(fr).aux[0].items.map((c) => c.t), arr.slice().sort((x, y) => x - y), 'heap sort');
}

// binary search
assert(/Found at index 5/.test(last(run('binary-search', 0)).cap));
assert(/not in the array/.test(last(run('binary-search', 1)).cap));
assert(/Found at index 6/.test(last(run('binary-search', 2)).cap));

// graphs
const dist = (fr) => last(fr).labels;
assert.deepStrictEqual(dist(run('dijkstra', 0)), { A: 0, B: 3, C: 2, D: 8, E: 10, F: 11, G: 15, H: 17 });
assert.deepStrictEqual(dist(run('bellman-ford')), { S: 0, A: 3, B: 5, C: 6, D: 5 });
assert.deepStrictEqual(dist(run('bfs', 0)), { A: 0, B: 1, C: 1, D: 2, E: 2, F: 3, G: 4, H: 4 });
assert.strictEqual(dist(run('bfs', 0)).A, 0);
assert.strictEqual(dist(run('bfs', 0)).F, 3);
assert(/Minimum total weight = 20/.test(last(run('kruskal')).cap));
assert(/ordered: /.test(last(run('topo-sort')).cap));
const order = last(run('topo-sort')).cap.match(/ordered: ([A-H →]+)\./)[1].split(' → ');
const pos = Object.fromEntries(order.map((n, i) => [n, i]));
for (const e of get('topo-sort').examples()[0].G.edges) assert(pos[e.a] < pos[e.b], `topo order ${e.a}->${e.b}`);
assert.strictEqual(order.length, 8);
assert(last(run('dfs')).labels.A === 1);

// floyd-warshall
const fw = last(run('floyd-warshall')).rows.slice(1).map((r) => r.cells.slice(1).map((c) => (c.t === '∞' ? INF : c.t)));
assert.deepStrictEqual(fw, [[0, 3, 5, 6], [5, 0, 2, 3], [3, 6, 0, 1], [2, 5, 7, 0]]);

// DP: the answer cell
const cell = (fr, i, j) => last(fr).rows[i + 1].cells[j + 1].t;
let fr = run('edit-distance', 0); assert.strictEqual(cell(fr, 5, 3), 3);
fr = run('edit-distance', 1); assert.strictEqual(cell(fr, 6, 7), 3);
fr = run('edit-distance', 2); assert.strictEqual(cell(fr, 6, 8), 3);
fr = run('lcs', 0); assert.strictEqual(cell(fr, 7, 6), 4);
fr = run('lcs', 1); assert.strictEqual(cell(fr, 5, 3), 3);
fr = run('knapsack', 0); assert.strictEqual(cell(fr, 4, 7), 9);
fr = run('knapsack', 1); assert.strictEqual(cell(fr, 3, 5), 7);

// KMP
assert(/starts at index 10/.test(last(run('kmp', 0)).cap));
assert(/starts at index 2/.test(last(run('kmp', 1)).cap));
const failRow = Array.from(get('kmp').gen(get('kmp').examples()[0])).find((f) => /Step 2/.test(f.cap)).rows[3].cells.map((c) => c.t);
assert.deepStrictEqual(failRow, [0, 0, 1, 2, 0, 1, 2, 3, 4]);

console.log(`All ${ALGOS.length} animations produce valid frames and correct final answers.`);
