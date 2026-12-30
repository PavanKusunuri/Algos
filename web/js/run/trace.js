// Records a run of a solution: which line ran, and what every variable held. It adds small calls to
// the source (before each statement, around conditions and returns), runs it, and returns a list of
// steps with copies of the values. Pure, so scripts/validate.mjs can trace every question.
import { parse } from '../vendor/acorn.js';
import { ListNode, TreeNode, MinHeap, toList, fromList, toTree, fromTree, namesOf, errorText } from './judge.js';

export const MAX_STEPS = 600;
const LIMIT = { items: 60, depth: 3, nodes: 80 };

/* ---------------------------------------------------------------- instrumenting */
function patternNames(p, out = []) {
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach((x) => patternNames(x.value ?? x.argument, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach((x) => patternNames(x, out));
  else if (p.type === 'AssignmentPattern') patternNames(p.left, out);
  else if (p.type === 'RestElement') patternNames(p.argument, out);
  return out;
}
const declared = (statements) => statements.flatMap((s) => (s.type === 'VariableDeclaration' && s.kind !== 'var' ? s.declarations.flatMap((d) => patternNames(d.id)) : []));
/** `var` declarations belong to the whole function. */
function vars(node, out = []) {
  if (!node || typeof node.type !== 'string' || /Function/.test(node.type)) return out;
  if (node.type === 'VariableDeclaration' && node.kind === 'var') node.declarations.forEach((d) => patternNames(d.id, out));
  for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach((x) => vars(x, out)); else if (v && typeof v.type === 'string') vars(v, out); }
  return out;
}

export function instrument(source) {
  const ast = parse(source, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  const edits = []; // [position, order, text]
  let order = 0;
  const add = (pos, text, closing = false) => edits.push([pos, closing ? -++order : ++order, text]);
  const scopeText = (names) => `{${[...new Set(names)].filter((n) => !n.startsWith('__')).map((n) => `${n === 'this' ? '"this"' : n}:()=>${n}`).join(',')}}`;
  const step = (node, names) => `__t(${node.loc.start.line},${scopeText(names)});`;
  const wrapTest = (node, names) => { if (!node) return; add(node.start, `__c(${node.loc.start.line},${scopeText(names)},(`); add(node.end, '))', true); };

  function statement(s, names, inBlock = true) {
    if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration' || s.type === 'EmptyStatement') return visit(s, names);
    if (s.type === 'BlockStatement') return block(s, names);
    const traced = !['ForStatement', 'WhileStatement', 'IfStatement', 'ReturnStatement'].includes(s.type);
    if (!inBlock) { add(s.start, '{'); }
    if (traced && s.type !== 'ForOfStatement' && s.type !== 'ForInStatement') add(s.start, step(s, names));
    switch (s.type) {
      case 'IfStatement':
        wrapTest(s.test, names); visit(s.test, names);
        statement(s.consequent, names, false);
        if (s.alternate) statement(s.alternate, names, false);
        break;
      case 'ForStatement': {
        const inner = s.init?.type === 'VariableDeclaration' && s.init.kind !== 'var' ? [...names, ...s.init.declarations.flatMap((d) => patternNames(d.id))] : names;
        wrapTest(s.test, inner);
        [s.init, s.test, s.update].forEach((x) => visit(x, inner));
        statement(s.body, inner, false);
        break;
      }
      case 'ForOfStatement': case 'ForInStatement': {
        add(s.start, step(s, names));
        const inner = s.left.type === 'VariableDeclaration' ? [...names, ...s.left.declarations.flatMap((d) => patternNames(d.id))] : names;
        visit(s.right, names);
        statement(s.body, inner, false);
        break;
      }
      case 'WhileStatement': wrapTest(s.test, names); visit(s.test, names); statement(s.body, names, false); break;
      case 'DoWhileStatement': wrapTest(s.test, names); visit(s.test, names); statement(s.body, names, false); break;
      case 'ReturnStatement': {
        const line = s.loc.start.line;
        if (s.argument) {
          add(s.argument.start, `__r(${line},${scopeText(names)},(`);
          add(s.argument.end, '))', true);
          visit(s.argument, names);
        } else add(s.start, `__r(${line},${scopeText(names)});`);
        break;
      }
      case 'LabeledStatement': {
        // A label must stay attached to its loop, so only the inside of the loop is traced.
        const loop = s.body;
        if (loop.body) { if (loop.test) wrapTest(loop.test, names); statement(loop.body, names, false); }
        break;
      }
      case 'TryStatement': block(s.block, names); if (s.handler) block(s.handler.body, [...names, ...patternNames(s.handler.param)]); if (s.finalizer) block(s.finalizer, names); break;
      case 'SwitchStatement': {
        const inner = [...names, ...declared(s.cases.flatMap((c) => c.consequent))];
        s.cases.forEach((c) => c.consequent.forEach((x) => statement(x, inner)));
        break;
      }
      default: visit(s, names);
    }
    if (!inBlock) add(s.end, '}', true);
  }
  function block(b, names) {
    const inner = [...names, ...declared(b.body)];
    b.body.forEach((s) => statement(s, inner));
  }
  function func(f, names, label) {
    const own = [...names, ...f.params.flatMap((p) => patternNames(p))];
    if (f.body.type !== 'BlockStatement') return visit(f.body, own); // a one-line arrow: not traced
    const inner = [...own, ...vars(f.body), ...declared(f.body.body)];
    add(f.body.start + 1, `__enter(${JSON.stringify(label || f.id?.name || 'callback')});try{`);
    add(f.body.end - 1, '}finally{__exit();}', true);
    f.body.body.forEach((s) => statement(s, inner));
  }
  function visit(node, names, label) {
    if (!node || typeof node.type !== 'string') return;
    switch (node.type) {
      case 'FunctionDeclaration': return func(node, names, node.id.name);
      case 'FunctionExpression': case 'ArrowFunctionExpression': return func(node, names, label);
      case 'MethodDefinition': {
        const isCtor = node.kind === 'constructor';
        const name = node.key.name ?? node.key.value;
        // `this` cannot be read in a constructor before super(); the guide has no subclasses.
        return func(node.value, isCtor ? names : [...names, 'this'], name);
      }
      case 'VariableDeclarator': return visit(node.init, names, node.id.name);
      case 'Property': return visit(node.value, names, node.key.name);
      default:
        for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach((x) => visit(x, names)); else if (v && typeof v.type === 'string') visit(v, names); }
    }
  }
  ast.body.forEach((s) => visit(s, []));
  edits.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  let out = source;
  // Edits are applied from the end, so earlier positions stay right. At the same position the
  // one added first ends up outermost.
  for (const [pos, , text] of edits) out = out.slice(0, pos) + text + out.slice(pos);
  return out;
}

/* ---------------------------------------------------------------- copying values */
class Recorder {
  constructor() { this.ids = new WeakMap(); this.next = 1; }
  id(o) { let v = this.ids.get(o); if (!v) this.ids.set(o, (v = this.next++)); return v; }

  value(v, heap, depth = 0) {
    if (v === null || v === undefined) return v === null ? null : { t: 'undef' };
    if (typeof v === 'number') return Number.isFinite(v) ? v : { t: 'num', s: String(v) };
    if (typeof v === 'string') return v.length > 80 ? v.slice(0, 80) + '…' : v;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'bigint') return { t: 'num', s: `${v}n` };
    if (typeof v === 'function') return { t: 'fn' };
    if ('val' in v && ('next' in v || ('left' in v && 'right' in v)) && !Array.isArray(v)) return this.node(v, heap);
    if (depth >= LIMIT.depth) return { t: 'more' };
    const id = this.id(v);
    const take = (list) => list.slice(0, LIMIT.items).map((x) => this.value(x, heap, depth + 1));
    if (Array.isArray(v) || ArrayBuffer.isView(v)) return { t: 'arr', id, items: take(Array.from(v)), length: v.length };
    if (v instanceof Map) return { t: 'map', id, entries: [...v].slice(0, LIMIT.items).map(([k, x]) => [this.value(k, heap, depth + 1), this.value(x, heap, depth + 1)]), length: v.size };
    if (v instanceof Set) return { t: 'set', id, items: take([...v]), length: v.size };
    if (v instanceof MinHeap) return { t: 'arr', id, items: take(v.items), length: v.items.length };
    return { t: 'obj', id, entries: Object.keys(v).slice(0, 20).map((k) => [k, this.value(v[k], heap, depth + 1)]) };
  }

  // Linked-list and tree nodes go into a shared table, so pointers can be drawn between them.
  node(start, heap) {
    const todo = [start];
    while (todo.length && Object.keys(heap).length < LIMIT.nodes) {
      const n = todo.shift(), id = this.id(n);
      if (heap[id]) continue;
      const tree = 'left' in n;
      const entry = (heap[id] = { kind: tree ? 'tree' : 'list', val: typeof n.val === 'object' ? String(n.val) : n.val });
      for (const k of tree ? ['left', 'right'] : ['next', 'random']) {
        if (!(k in n)) continue;
        entry[k] = n[k] ? this.id(n[k]) : null;
        if (n[k]) todo.push(n[k]);
      }
    }
    return { t: 'ref', id: this.id(start) };
  }
}

/* ---------------------------------------------------------------- running */
class Stop extends Error {}

/**
 * source: the solution (all the question's blocks). names: the functions to call. args: plain JSON
 * arguments (for class questions, [title, constructorArgs, ops]).
 * Returns { steps, result, truncated, error? }.
 */
export function trace({ source, names, spec, args }) {
  const clean = source.replace(/^const \{?.*require\(.*$/gm, '').replace(/^module\.exports.*$/gm, '');
  const code = instrument(clean);
  const steps = [], rec = new Recorder(), stack = [];
  let truncated = false, on = false;
  const snapshot = (line, scope, kind, result) => {
    if (!on) return;
    if (steps.length >= MAX_STEPS) { truncated = true; throw new Stop(); }
    const heap = {}, values = {};
    for (const [name, get] of Object.entries(scope)) {
      let v;
      try { v = get(); } catch { continue; } // not declared yet
      if (typeof v === 'function' || v === undefined) continue;
      if (name === 'this') { for (const k of Object.keys(v)) if (typeof v[k] !== 'function') values[`this.${k}`] = rec.value(v[k], heap); continue; }
      values[name] = rec.value(v, heap);
    }
    const s = { line, kind, vars: values, heap, depth: stack.length, fn: stack[stack.length - 1] ?? '' };
    if (kind === 'cond') s.result = !!result;
    if (kind === 'return') s.result = result === undefined ? { t: 'undef' } : rec.value(result, heap);
    steps.push(s);
  };
  const env = {
    __t: (line, scope) => snapshot(line, scope, 'line'),
    __c: (line, scope, value) => { snapshot(line, scope, 'cond', value); return value; },
    __r: (line, scope, value) => { snapshot(line, scope, 'return', value); return value; },
    __enter: (name) => { if (stack.length > 200) throw new RangeError('The recursion is too deep to record. Try a smaller input.'); stack.push(name); },
    __exit: () => stack.pop(),
    ListNode, TreeNode, MinHeap, toList, fromList, toTree, fromTree,
  };
  const provided = Object.keys(env).filter((n) => !new RegExp(`^\\s*(?:class|function|const|let|var)\\s+${n}\\b`, 'm').test(clean));
  const quiet = { log() {}, info() {}, warn() {}, error() {}, debug() {} };
  const wanted = names.map((n) => `${JSON.stringify(n)}: ${n}`).join(', ');
  const api = new Function(...provided, 'console', `${code}\n;return { ${wanted} };`)(...provided.map((n) => env[n]), quiet);
  const byName = Object.fromEntries(namesOf(spec).map((n, i) => [n, api[names[i]]]));

  const copy = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  const convert = (x, i) => (spec.in?.[i] === 'list' ? toList(copy(x)) : spec.in?.[i] === 'tree' ? toTree(copy(x)) : copy(x));
  let result, error;
  on = true;
  try {
    if (spec.mode === 'class') {
      const [, ctor, ops] = args;
      const x = new byName[spec.fn](...ctor.map(convert));
      for (const [method, a] of ops) result = x[method](...copy(a));
    } else if (spec.mode === 'pair') {
      const [enc, dec] = spec.fn.split('+');
      result = byName[dec](byName[enc](convert(args[0], 0)));
    } else {
      const live = args.map(convert);
      result = byName[spec.fn](...live);
      if (spec.mode === 'inplace') result = live[0];
      if (spec.mode === 'prefix') result = live[0].slice(0, result);
    }
    if (spec.out === 'list') result = fromList(result);
    if (spec.out === 'tree') result = fromTree(result);
  } catch (e) {
    if (!(e instanceof Stop)) error = errorText(e);
  }
  on = false;
  const heap = {};
  return { steps, result: error || truncated ? null : rec.value(result, heap), truncated, ...(error ? { error } : {}) };
}
