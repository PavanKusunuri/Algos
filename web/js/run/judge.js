// Checks an answer to a guide question, case by case. Pure (no DOM), so it runs in a worker on the
// site and in Node when scripts/validate.mjs checks the guide. judge.py is its Python twin.
//
// spec (see scripts/guide-tests.mjs): { fn, params, cases, mode, in, out, check? }

export class ListNode { constructor(val = 0, next = null) { this.val = val; this.next = next; } }
export class TreeNode { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }

export function toList(values) {
  const dummy = new ListNode();
  let tail = dummy;
  for (const v of values) tail = tail.next = new ListNode(v);
  return dummy.next;
}
export function fromList(head) {
  const out = [];
  for (let node = head; node; node = node.next) {
    if (out.length > 10000) throw new Error('This list never ends: its nodes form a cycle.');
    out.push(node.val);
  }
  return out;
}
export function toTree(values) {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]), queue = [root];
  let i = 1;
  for (const node of queue) {
    if (i >= values.length) break;
    for (const side of ['left', 'right']) {
      const v = values[i++];
      if (v !== null && v !== undefined) queue.push((node[side] = new TreeNode(v)));
    }
  }
  return root;
}
export function fromTree(root) {
  const out = [], queue = [root];
  for (const node of queue) {
    if (out.length > 10000) throw new Error('This tree never ends: its nodes form a cycle.');
    out.push(node ? node.val : null);
    if (node) queue.push(node.left, node.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

const IN = { list: toList, tree: toTree }, OUT = { list: fromList, tree: fromTree };

/** A value as JSON-like text, the way the tests write it. */
export function show(v) {
  if (v === undefined) return 'undefined';
  if (typeof v === 'number' && !Number.isFinite(v)) return String(v);
  if (typeof v === 'bigint') return `${v}n`;
  try { return JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x === undefined ? null : x)); } catch { return String(v); }
}

const same = (a, b) => {
  if (a === b) return true; // also 0 and -0
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => same(a[k], b[k]));
  }
  return false;
};
const sorted = (list, inner) => (Array.isArray(list) ? list.map((x) => show(inner && Array.isArray(x) ? [...x].sort() : x)).sort() : list);

/** "twoSum([2,7,11,15], 9)" */
export const callText = (spec, args) => `${spec.fn}(${args.map(show).join(', ')})`;

/**
 * Run one case. api is what the code exports: { [name]: functionOrClass }.
 * Returns { input, expected, actual, passed, error? }.
 */
export function judgeCase(spec, api, testCase, checkFn) {
  const copy = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  const convert = (x, i) => (spec.in?.[i] ? IN[spec.in[i]](copy(x)) : copy(x));
  const back = (x) => (spec.out ? OUT[spec.out](x) : x);
  if (spec.mode === 'class') {
    const [name, ctor, ops] = testCase;
    const result = { input: `${name}\nnew ${spec.fn}(${ctor.map(show).join(', ')})`, expected: [], actual: [], passed: true };
    try {
      const x = new api[spec.fn](...ctor.map(convert));
      for (const [method, args, ...want] of ops) {
        const call = `${method}(${args.map(show).join(', ')})`;
        result.input += `\n.${call}`;
        const got = x[method](...copy(args));
        if (!want.length) continue;
        const ok = same(got ?? null, want[0]);
        result.expected.push(`${call} → ${show(want[0])}`);
        result.actual.push(`${call} → ${show(got)}`);
        if (!ok) { result.passed = false; break; }
      }
    } catch (e) { return { ...result, expected: result.expected.join('\n'), actual: result.actual.join('\n'), passed: false, error: errorText(e) }; }
    return { ...result, expected: result.expected.join('\n'), actual: result.actual.join('\n') };
  }
  if (spec.mode === 'pair') {
    const [enc, dec] = spec.fn.split('+'), [x] = testCase[0];
    const base = { input: `${dec}(${enc}(${show(x)}))`, expected: show(x) };
    try {
      const text = api[enc](convert(x, 0));
      if (typeof text !== 'string') return { ...base, actual: `${enc} returned ${show(text)}`, passed: false, error: `${enc} must return a string.` };
      const got = back(api[dec](text));
      return { ...base, actual: show(got), passed: same(got, x) };
    } catch (e) { return { ...base, actual: '', passed: false, error: errorText(e) }; }
  }
  const [args, expected] = testCase;
  const base = { input: callText(spec, args), expected: show(expected) };
  try {
    const live = args.map(convert);
    const returned = api[spec.fn](...live);
    let got;
    if (spec.mode === 'inplace') got = spec.in?.[0] ? OUT[spec.in[0]](live[0]) : live[0];
    else if (spec.mode === 'prefix') got = Number.isInteger(returned) && returned >= 0 ? live[0].slice(0, returned) : `returned ${show(returned)}, not a length`;
    else got = back(returned);
    const passed = spec.mode === 'any' ? same(sorted(got), sorted(expected))
      : spec.mode === 'sets' ? same(sorted(got, true), sorted(expected, true))
        : spec.mode === 'valid' ? !!checkFn?.(got, copy(args), expected)
          : same(got, expected);
    return { ...base, expected: spec.mode === 'valid' ? `${show(expected)} (or another valid answer)` : base.expected, actual: show(got), passed };
  } catch (e) { return { ...base, actual: '', passed: false, error: errorText(e) }; }
}

export const errorText = (e) => (e && e.name ? `${e.name}: ${e.message}` : String(e));

/** The names a piece of code is expected to define. */
export const namesOf = (spec) => (spec.mode === 'pair' ? spec.fn.split('+') : [spec.fn]);

/**
 * Evaluate source and pull out the named functions. `helpers` are extra names the code may use.
 * The code is the learner's own, running in their own browser.
 */
export function load(source, names, helpers = {}, fakeConsole = console) {
  const module = { exports: {} };
  const scope = { ListNode, TreeNode, MinHeap, toList, fromList, toTree, fromTree, ...helpers };
  const wanted = names.map((n) => `${JSON.stringify(n)}: typeof ${n} !== 'undefined' ? ${n} : undefined`).join(', ');
  const body = `${source.replace(/^const \{?.*require\(.*$/gm, '')}\n;return { ${wanted} };`;
  const provided = Object.keys(scope).filter((n) => !new RegExp(`^\\s*(?:class|function|const|let|var)\\s+${n}\\b`, 'm').test(source));
  const out = new Function('module', 'exports', 'require', 'console', ...provided, body)(module, module.exports, () => scope, fakeConsole, ...provided.map((n) => scope[n]));
  const missing = names.filter((n) => typeof out[n] !== 'function');
  if (missing.length) throw new Error(`Define a ${kindOf(missing[0])} called ${missing.join(' and ')}.`);
  return out;
}
const kindOf = (n) => (/^[A-Z]/.test(n) ? 'class' : 'function');

export class MinHeap {
  constructor(compare = (a, b) => a - b) { this.compare = compare; this.items = []; }
  size() { return this.items.length; }
  peek() { return this.items[0]; }
  push(item) {
    const a = this.items;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(a[i], a[p]) >= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        let m = i;
        const l = 2 * i + 1, r = l + 1;
        if (l < a.length && this.compare(a[l], a[m]) < 0) m = l;
        if (r < a.length && this.compare(a[r], a[m]) < 0) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}

/**
 * Judge `code` against the spec's cases, or against one custom list of arguments whose expected
 * result is worked out by `reference` (our own solution).
 * Returns { results: [...], logs: [...], fatal? }.
 */
export function judge({ spec, code, reference, custom }) {
  const logs = [];
  const log = (err) => (...a) => { if (logs.length < 200) logs.push({ err, text: a.map((x) => (typeof x === 'string' ? x : show(x))).join(' ') }); };
  const fake = { log: log(false), info: log(false), debug: log(false), warn: log(true), error: log(true) };
  const checkFn = spec.check ? new Function(`return (${spec.check})`)() : null;
  let api;
  try { api = load(code, namesOf(spec), {}, fake); } catch (e) { return { results: [], logs, fatal: errorText(e) }; }
  let cases = spec.cases;
  if (custom) {
    let ref;
    try { ref = load(reference.source, reference.names, {}, { log() {}, info() {}, debug() {}, warn() {}, error() {} }); } catch (e) { return { results: [], logs, fatal: `Could not work out the expected answer: ${errorText(e)}` }; }
    const named = Object.fromEntries(namesOf(spec).map((n, i) => [n, ref[reference.names[i]]]));
    if (spec.mode === 'pair') cases = [[custom]];
    else {
      const run = judgeCase({ ...spec, mode: spec.mode === 'valid' ? 'exact' : spec.mode }, named, [custom, null], checkFn);
      if (run.error) return { results: [], logs, fatal: `Our solution could not handle that input (${run.error}). Check that it fits the problem.` };
      cases = [[custom, run.actual === 'undefined' ? undefined : JSON.parse(run.actual)]];
    }
  }
  return { results: cases.map((c) => judgeCase(spec, api, c, checkFn)), logs };
}
