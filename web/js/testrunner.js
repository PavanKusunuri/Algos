// A small Jest-compatible test runner for the warm-up exercises.
//
// It runs the exercises' real, unchanged test.js files against the learner's
// code, entirely in the browser (inside a Web Worker, see test-worker.js).
// It is pure JavaScript with no DOM access, so scripts/validate.mjs runs the
// very same code in Node to check it agrees with real Jest.
//
// Supported, because the exercise tests use them:
//   describe / describe.skip, test / it (+ .skip), beforeEach / afterEach /
//   beforeAll / afterAll, expect(...) with .not and the matchers below,
//   jest.fn() and jest.spyOn() with .mock.calls / .mockRestore(),
//   and CommonJS require('./file') between the exercise's own files.

const MAX_LOGS = 400;

/* ---------------------------------------------------------------- formatting */
export function fmt(x, depth = 0, seen = new Set()) {
  if (typeof x === 'string') return depth ? JSON.stringify(x) : x;
  if (x === undefined) return 'undefined';
  if (x === null) return 'null';
  if (typeof x === 'number') return Object.is(x, -0) ? '-0' : String(x);
  if (typeof x === 'function') return x.mock ? '[jest.fn]' : `[Function ${x.name || 'anonymous'}]`;
  if (typeof x === 'bigint') return x + 'n';
  if (typeof x !== 'object') return String(x);
  if (seen.has(x)) return '[Circular]';
  if (depth > 5) return Array.isArray(x) ? '[Array]' : '[Object]';
  seen.add(x);
  let s;
  if (x instanceof Error) s = `${x.name}: ${x.message}`;
  else if (x instanceof Map) s = `Map(${x.size}) {${[...x].map(([k, v]) => fmt(k, depth + 1, seen) + ' => ' + fmt(v, depth + 1, seen)).join(', ')}}`;
  else if (x instanceof Set) s = `Set(${x.size}) {${[...x].map((v) => fmt(v, depth + 1, seen)).join(', ')}}`;
  else if (Array.isArray(x)) s = '[' + x.map((v) => fmt(v, depth + 1, seen)).join(', ') + ']';
  else {
    const name = x.constructor && x.constructor.name && x.constructor.name !== 'Object' ? x.constructor.name + ' ' : '';
    const keys = Object.keys(x);
    s = name + '{' + (keys.length ? ' ' + keys.map((k) => `${k}: ${fmt(x[k], depth + 1, seen)}`).join(', ') + ' ' : '') + '}';
  }
  seen.delete(x);
  return s;
}

/* ---------------------------------------------------------------- equality */
// Same rules as Jest's toEqual: recursive, Object.is for primitives, ignores
// properties whose value is undefined, and does not compare classes.
export function equals(a, b, seen = new Map()) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (seen.get(a) === b) return true; // already comparing this pair (cycles)
  seen.set(a, b);
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !equals(v, b.get(k), seen)) return false;
    return true;
  }
  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
    for (const v of a) if (!b.has(v) && ![...b].some((w) => equals(v, w, seen))) return false;
    return true;
  }
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!equals(a[i], b[i], seen)) return false;
    return true;
  }
  const ka = Object.keys(a).filter((k) => a[k] !== undefined);
  const kb = Object.keys(b).filter((k) => b[k] !== undefined);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!Object.prototype.hasOwnProperty.call(b, k) || !equals(a[k], b[k], seen)) return false;
  return true;
}

/* ---------------------------------------------------------------- mocks */
function makeFn(impl) {
  const mock = { calls: [], results: [] };
  let current = impl;
  const f = function (...args) {
    mock.calls.push(args);
    const value = current ? current.apply(this, args) : undefined;
    mock.results.push({ type: 'return', value });
    return value;
  };
  f.mock = mock;
  f.mockImplementation = (fn) => { current = fn; return f; };
  f.mockReturnValue = (v) => { current = () => v; return f; };
  f.mockClear = () => { mock.calls.length = 0; mock.results.length = 0; return f; };
  f.mockReset = () => { f.mockClear(); current = undefined; return f; };
  return f;
}

function makeJest(restorers) {
  return {
    fn: makeFn,
    // Like Jest, a spy still calls the original method.
    spyOn(obj, key) {
      const original = obj[key];
      if (typeof original !== 'function') throw new TypeError(`Cannot spy on ${String(key)}: it is not a function`);
      const spy = makeFn(function (...args) { return original.apply(this, args); });
      spy.mockRestore = () => { obj[key] = original; };
      obj[key] = spy;
      restorers.push(spy.mockRestore);
      return spy;
    },
  };
}

/* ---------------------------------------------------------------- expect */
class AssertionError extends Error {
  constructor(message) { super(message); this.name = 'AssertionError'; }
}

function makeExpect() {
  return function expect(received) {
    const build = (negated) => {
      const check = (pass, matcher, expectedText, receivedText = fmt(received, 1)) => {
        if (pass !== negated) return;
        const not = negated ? '.not' : '';
        const lines = [`expect(received)${not}.${matcher}`];
        if (expectedText !== undefined) lines.push(`Expected: ${negated ? 'not ' : ''}${expectedText}`);
        lines.push(`Received: ${receivedText}`);
        throw new AssertionError(lines.join('\n'));
      };
      return {
        toBe: (exp) => check(Object.is(received, exp), 'toBe(expected)', fmt(exp, 1)),
        toEqual: (exp) => check(equals(received, exp), 'toEqual(expected)', fmt(exp, 1)),
        toStrictEqual: (exp) => check(equals(received, exp) && Object.getPrototypeOf(Object(received)) === Object.getPrototypeOf(Object(exp)), 'toStrictEqual(expected)', fmt(exp, 1)),
        toBeTruthy: () => check(!!received, 'toBeTruthy()', undefined),
        toBeFalsy: () => check(!received, 'toBeFalsy()', undefined),
        toBeDefined: () => check(received !== undefined, 'toBeDefined()', undefined),
        toBeUndefined: () => check(received === undefined, 'toBeUndefined()', undefined),
        toBeNull: () => check(received === null, 'toBeNull()', undefined),
        toContain: (item) => check(received != null && typeof received.includes === 'function' && received.includes(item), 'toContain(expected)', fmt(item, 1)),
        toHaveLength: (n) => check(received != null && received.length === n, 'toHaveLength(expected)', String(n), received == null ? fmt(received, 1) : `length ${received.length}`),
        toThrow: (exp) => {
          if (typeof received !== 'function') throw new AssertionError('expect(received).toThrow()\n\nReceived value must be a function');
          let thrown = null;
          try { received(); } catch (e) { thrown = e; }
          let pass = thrown !== null;
          if (pass && exp !== undefined) {
            const msg = thrown && thrown.message !== undefined ? String(thrown.message) : String(thrown);
            pass = exp instanceof RegExp ? exp.test(msg) : typeof exp === 'string' ? msg.includes(exp) : typeof exp === 'function' ? thrown instanceof exp : true;
          }
          check(pass, 'toThrow()', exp === undefined ? 'a thrown error' : fmt(exp, 1), thrown === null ? 'function did not throw' : `threw ${fmt(thrown)}`);
        },
      };
    };
    const matchers = build(false);
    matchers.not = build(true);
    return matchers;
  };
}

/* ---------------------------------------------------------------- runner */
/**
 * Run `testFile` from `files` (an object of { 'name.js': source }).
 * Returns { tests: [{ name, path, status: 'pass'|'fail'|'skip', error? }], logs, fatal }.
 * With includeSkipped, describe.skip / test.skip blocks run as normal ones.
 */
export function runTests(files, { testFile = 'test.js', includeSkipped = false } = {}) {
  const logs = [];
  const log = (level) => (...args) => {
    if (logs.length < MAX_LOGS) logs.push({ level, text: args.map((a) => fmt(a)).join(' ') });
    else if (logs.length === MAX_LOGS) logs.push({ level: 'warn', text: `… more output hidden (over ${MAX_LOGS} lines)` });
  };
  const fakeConsole = { log: log('log'), info: log('log'), debug: log('log'), warn: log('warn'), error: log('error') };

  // collection
  const root = { name: '', skip: false, children: [], beforeEach: [], afterEach: [], beforeAll: [], afterAll: [], parent: null };
  let current = root;
  const addTest = (skip) => (name, fn) => current.children.push({ type: 'test', name: String(name), fn, skip, parent: current });
  const addDescribe = (skip) => (name, fn) => {
    const block = { type: 'describe', name: String(name), skip: skip && !includeSkipped, children: [], beforeEach: [], afterEach: [], beforeAll: [], afterAll: [], parent: current };
    current.children.push(block);
    const prev = current;
    current = block;
    try { fn(); } finally { current = prev; }
  };
  const describe = addDescribe(false); describe.skip = addDescribe(true); describe.only = describe;
  const test = addTest(false); test.skip = includeSkipped ? addTest(false) : addTest(true); test.only = test;
  const hook = (kind) => (fn) => current[kind].push(fn);

  const restorers = [];
  const env = {
    describe, test, it: test, expect: makeExpect(), jest: makeJest(restorers),
    beforeEach: hook('beforeEach'), afterEach: hook('afterEach'), beforeAll: hook('beforeAll'), afterAll: hook('afterAll'),
    console: fakeConsole,
  };
  const names = Object.keys(env);

  // CommonJS modules, limited to the exercise's own files
  const cache = {};
  const resolve = (from, request) => {
    if (!/^\.\//.test(request)) throw new Error(`${from}: cannot require('${request}'). Only this exercise's own files can be required here.`);
    let name = request.slice(2);
    if (!(name in files) && name + '.js' in files) name += '.js';
    if (!(name in files)) throw new Error(`${from}: cannot find module '${request}'`);
    return name;
  };
  const load = (name) => {
    if (cache[name]) return cache[name].exports;
    const module = { exports: {} };
    cache[name] = module;
    let factory;
    try {
      factory = new Function('module', 'exports', 'require', ...names, `${files[name]}\n//# sourceURL=${name}`);
    } catch (e) {
      throw new Error(`${name} has a syntax error: ${e.message}`);
    }
    factory(module, module.exports, (req) => load(resolve(name, req)), ...names.map((n) => env[n]));
    return module.exports;
  };

  try {
    load(testFile);
  } catch (e) {
    return { tests: [], logs, fatal: e && e.message ? (/syntax error|cannot (find|require)/.test(e.message) ? e.message : `${e.name || 'Error'}: ${e.message}`) : String(e) };
  }

  // execution
  const tests = [];
  const pathOf = (node) => { const p = []; for (let n = node.parent; n && n !== root; n = n.parent) p.unshift(n.name); return p; };
  const isSkipped = (node) => { for (let n = node; n; n = n.parent) if (n.skip) return true; return false; };
  const chain = (node, kind) => { const hooks = []; for (let n = node.parent; n; n = n.parent) hooks.unshift(...n[kind]); return hooks; };
  const errorText = (e) => (e instanceof AssertionError ? e.message : e && e.name ? `${e.name}: ${e.message}` : String(e));

  const runBlock = (block) => {
    const active = block.children.some(function hasActive(c) { return c.type === 'test' ? !isSkipped(c) : c.children.some(hasActive); });
    let blockError = null;
    if (active) for (const h of block.beforeAll) { try { h(); } catch (e) { blockError = e; break; } }
    for (const child of block.children) {
      if (child.type === 'describe') { runBlock(child); continue; }
      const entry = { name: child.name, path: pathOf(child) };
      if (isSkipped(child)) { tests.push({ ...entry, status: 'skip' }); continue; }
      if (blockError) { tests.push({ ...entry, status: 'fail', error: `beforeAll hook failed: ${errorText(blockError)}` }); continue; }
      let error = null;
      try {
        for (const h of chain(child, 'beforeEach')) h();
        child.fn();
      } catch (e) { error = e; }
      for (const h of chain(child, 'afterEach').reverse()) { try { h(); } catch (e) { error = error || e; } }
      tests.push(error ? { ...entry, status: 'fail', error: errorText(error) } : { ...entry, status: 'pass' });
    }
    if (active) for (const h of block.afterAll) { try { h(); } catch { /* reported via tests */ } }
  };
  runBlock(root);
  // Undo any spy a test forgot to restore, so nothing leaks between runs.
  for (const restore of restorers.reverse()) restore();
  return { tests, logs, fatal: null };
}
