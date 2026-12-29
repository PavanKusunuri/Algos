// Random inputs for the solutions files: every way of solving a question must give the same answer.
// The numbers are seeded, so a failure can be repeated.
const assert = require('assert');
const { TreeNode, fromTree } = require('./nodes');

let seed = 20240611;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
const grid = (rows, cols, a, b) => Array.from({ length: rows }, () => arr(cols, a, b));
const word = (n, letters) => Array.from({ length: n }, () => letters[ri(0, letters.length - 1)]).join('');
const sorted = (list) => [...list].sort((a, b) => a - b);
const shuffled = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** A random tree with n nodes, as a level-order array. */
const tree = (n, a, b) => {
  if (!n) return [];
  const root = new TreeNode(ri(a, b));
  for (let k = 1; k < n; k++) {
    let node = root;
    for (;;) { const side = rand() < 0.5 ? 'left' : 'right'; if (!node[side]) { node[side] = new TreeNode(ri(a, b)); break; } node = node[side]; }
  }
  return fromTree(root);
};
/** A random binary search tree of different values, as a level-order array. */
const bst = (n, a, b) => {
  let root = null;
  for (const v of new Set(arr(n, a, b))) {
    if (!root) { root = new TreeNode(v); continue; }
    let node = root;
    for (;;) { const side = v < node.val ? 'left' : 'right'; if (!node[side]) { node[side] = new TreeNode(v); break; } node = node[side]; }
  }
  return fromTree(root);
};
const copy = (x) => JSON.parse(JSON.stringify(x));
const agree = (fns, makeArgs, norm = (x) => x, times = 300) => {
  for (let t = 0; t < times; t++) {
    const args = makeArgs(), [first, ...rest] = fns.map((f) => norm(f(...copy(args))));
    rest.forEach((got, k) => assert.deepStrictEqual(got, first, `way ${k + 2} (${fns[k + 1].name}) disagrees with way 1 (${fns[0].name}) on ${JSON.stringify(args)}`));
  }
};
const anyOrder = (list) => list.map((x) => JSON.stringify(x)).sort();
const anyOrderSets = (list) => list.map((x) => JSON.stringify([...x].sort())).sort();
/** Run the same random calls on every class and compare each result. ops: () => [[method, args], ...] */
const agreeClasses = (classes, makeCtorArgs, makeOps, times = 100) => {
  for (let t = 0; t < times; t++) {
    const ctor = makeCtorArgs(), ops = makeOps(), objects = classes.map((C) => new C(...copy(ctor)));
    for (const [method, args] of ops) {
      const [first, ...rest] = objects.map((o) => o[method](...copy(args)));
      rest.forEach((got, k) => assert.deepStrictEqual(got, first, `${classes[k + 1].name}.${method} disagrees on ${JSON.stringify(args)} after ${JSON.stringify(ops)}`));
    }
  }
};

module.exports = { rand, ri, arr, grid, word, sorted, shuffled, tree, bst, agree, agreeClasses, anyOrder, anyOrderSets };
