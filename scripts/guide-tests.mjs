// Turns interview-guide/cases.mjs into a starter file and a test file for one guide question.
// build-content.mjs puts them on the site (the "Write your answer" editor), and validate.mjs
// runs every approach shown in the guide against the same tests. Both use web/js/testrunner.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../interview-guide');
const CASES = {}, CHECKS = {};
for (const f of ['cases.mjs', 'cases-2.mjs']) {
  const m = await import(pathToFileURL(path.join(DIR, f)).href);
  Object.assign(CASES, m.default); Object.assign(CHECKS, m.CHECKS);
}
const NODES = fs.readFileSync(path.join(DIR, 'nodes.js'), 'utf8');
const HEAP = fs.readFileSync(path.join(DIR, 'heap.js'), 'utf8');
const NEEDS_HEAP = [37, 40, 43]; // JavaScript has no built-in heap, so these questions come with one
const MODES = [undefined, 'inplace', 'prefix', 'any', 'sets', 'valid', 'pair', 'class', 'custom'];
// How linked lists and trees are written in cases: as arrays, turned into nodes and back by nodes.js.
const IN = { list: 'toList', tree: 'toTree' }, OUT = { list: 'fromList', tree: 'fromTree' }, NODE = { list: 'ListNode', tree: 'TreeNode' };

const show = (x) => (Array.isArray(x) ? `[${x.map(show).join(', ')}]` : typeof x === 'string' ? `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : String(x));
const title = (s) => (s.length > 90 ? s.slice(0, 87) + '...' : s);
const hasZero = (x) => (Array.isArray(x) ? x.some(hasZero) : x === 0);

const HELPERS = {
  clean: '// 0 and -0 are the same answer here.\nconst clean = (x) => (Array.isArray(x) ? x.map(clean) : x === 0 ? 0 : x);\n',
  any: '// Any order is fine, so sort before comparing.\nconst sorted = (list) => (Array.isArray(list) ? list.map((x) => JSON.stringify(x)).sort() : list);\n',
  sets: '// Any order is fine, inside and outside, so sort before comparing.\nconst sorted = (list) => (Array.isArray(list) ? list.map((x) => JSON.stringify(Array.isArray(x) ? [...x].sort() : x)).sort() : list);\n',
};

export const CASE_NUMBERS = Object.keys(CASES).map(Number);

/** The raw cases of one question, for the site's JavaScript and Python judges. */
export function guideSpec(n) {
  const entry = CASES[n];
  if (!entry) return null;
  const [fn, params, cases, mode = 'exact', opts = {}] = entry;
  return { n, fn, params, cases, mode, in: opts.in ?? [], out: opts.out ?? null, ...(CHECKS[n] ? { check: CHECKS[n] } : {}), ...(opts.starter ? { starter: opts.starter } : {}) };
}

export function guideTest(n) {
  const entry = CASES[n];
  if (!entry) return null;
  const [fn, params, cases, mode, opts = {}] = entry;
  if (!MODES.includes(mode)) throw new Error(`cases.mjs: question ${n} has unknown mode ${mode}`);
  if (cases.length < 2) throw new Error(`cases.mjs: question ${n} needs at least 2 cases`);
  if ((mode === 'valid') !== !!CHECKS[n]) throw new Error(`cases.mjs: question ${n} needs both mode "valid" and a CHECKS entry`);
  const heap = NEEDS_HEAP.includes(n) || !!opts.heap, arity = params.split(',').length;
  const inTypes = opts.in ?? [], kinds = [...new Set([...inTypes, opts.out, ...(opts.nodes ?? [])].filter(Boolean))];
  for (const k of kinds) if (!IN[k]) throw new Error(`cases: question ${n} has unknown type ${k}`);
  const files = { ...(heap ? { 'heap.js': HEAP } : {}), ...(kinds.length ? { 'nodes.js': NODES } : {}) };
  let head = '';
  if (heap) head += "const { MinHeap } = require('./heap'); // new MinHeap((a, b) => a - b), push, pop, peek, size()\n";
  if (kinds.length) head += `const { ${kinds.map((k) => NODE[k]).join(', ')} } = require('./nodes'); // ${kinds.map((k) => (k === 'list' ? 'new ListNode(val, next)' : 'new TreeNode(val, left, right)')).join(', ')}\n`;
  if (head) head += '\n';
  // What the tests need from nodes.js.
  const need = [...new Set([...inTypes.map((k) => IN[k]), OUT[opts.out], ...(opts.nodes ?? []).flatMap((k) => [NODE[k], IN[k], OUT[k]])].filter(Boolean))];
  const nodeLine = need.length ? `const { ${need.join(', ')} } = require('./nodes');\n` : '';

  if (mode === 'class') { // [title, constructor arguments, [[method, arguments, expected result (leave out to only call it)], ...]]
    return {
      fn, files,
      starter: `${head}class ${fn} {\n${opts.starter.map((l) => `  ${l} {}`).join('\n')}\n}\n\nmodule.exports = ${fn};\n`,
      tests: `const ${fn} = require('./index');\n${nodeLine}\n` + cases.map(([name, ctor, ops]) =>
        `test(${show(name)}, () => {\n  const x = new ${fn}(${ctor.map((a, i) => (inTypes[i] ? `${IN[inTypes[i]]}(${show(a)})` : show(a))).join(', ')});\n${ops.map(([m, args, ...want]) => { const call = `x.${m}(${args.map(show).join(', ')})`; return want.length ? `  expect(${call}).toEqual(${show(want[0])});` : `  ${call};`; }).join('\n')}\n});\n`).join('\n'),
    };
  }
  if (mode === 'custom') { // [title, body of the test]
    return {
      fn, files,
      starter: `${head}${opts.starter ?? `function ${fn}(${params}) {}`}\n\nmodule.exports = ${fn};\n`,
      tests: `const ${fn} = require('./index');\n${nodeLine}\n${opts.setup ? opts.setup + '\n\n' : ''}` + cases.map(([name, body]) => `test(${show(name)}, () => {\n${body.trim().split('\n').map((l) => `  ${l}`).join('\n')}\n});\n`).join('\n'),
    };
  }

  if (mode === 'pair') {
    const [a, b] = fn.split('+');
    return {
      fn, files,
      starter: `${head}function ${a}(${params}) {}\n\nfunction ${b}(text) {}\n\nmodule.exports = { ${a}, ${b} };\n`,
      tests: `const { ${a}, ${b} } = require('./index');\n${nodeLine}\n` +
        cases.map(([[x]]) => `test(${show(title(`${b}(${a}(x)) gives back x = ${show(x)}`))}, () => {\n  const text = ${a}(${inTypes[0] ? `${IN[inTypes[0]]}(${show(x)})` : show(x)});\n  expect(typeof text).toEqual('string');\n  expect(${opts.out ? `${OUT[opts.out]}(${b}(text))` : `${b}(text)`}).toEqual(${show(x)});\n});\n`).join('\n'),
    };
  }

  const zero = cases.some(([, e]) => hasZero(e)) && ['any', 'sets', 'valid'].includes(mode) === false;
  let tests = `const ${fn} = require('./index');\n${nodeLine}\n`;
  const arg = (x, i) => (inTypes[i] ? `${IN[inTypes[i]]}(${show(x)})` : show(x)), result = (s) => (opts.out ? `${OUT[opts.out]}(${s})` : s);
  if (HELPERS[mode]) tests += HELPERS[mode] + '\n';
  if (zero) tests += HELPERS.clean + '\n';
  if (mode === 'valid') tests += `// Several answers can be right: this checks that yours is one of them.\nconst isValid = ${CHECKS[n]};\n\n`;
  const wrap = (s) => (zero ? `clean(${result(s)})` : result(s));
  tests += cases.map(([args, expected]) => {
    if (args.length !== arity) throw new Error(`cases.mjs: question ${n} has a case with ${args.length} arguments, expected ${arity}`);
    const list = args.map(arg).join(', '), call = `${fn}(${list})`, plainCall = `${fn}(${args.map(show).join(', ')})`;
    let body;
    if (mode === 'inplace' || mode === 'prefix') {
      const [first, ...rest] = args, what = params.split(',')[0].trim();
      const again = [what, ...rest.map((x, i) => arg(x, i + 1))].join(', ');
      body = mode === 'inplace'
        ? `  const ${what} = ${arg(first, 0)};\n  ${fn}(${again});            // it must change ${what} itself\n  expect(${wrap(what)}).toEqual(${show(expected)});`
        : `  const ${what} = ${show(first)};\n  const k = ${fn}(${again});  // it must change ${what} itself and return the new length\n  expect(k).toEqual(${expected.length});\n  expect(${what}.slice(0, k)).toEqual(${show(expected)});`;
    } else if (mode === 'any' || mode === 'sets') body = `  expect(sorted(${result(call)})).toEqual(sorted(${show(expected)}));`;
    else if (mode === 'valid') body = `  const answer = ${call};\n${typeof expected === 'string' ? "  expect(typeof answer).toEqual('string');\n" : ''}  if (!isValid(answer, [${list}], ${show(expected)})) expect(answer).toEqual(${show(expected)}); // shows one right answer`;
    else body = `  expect(${wrap(call)}).toEqual(${show(expected)});`;
    return `test(${show(title(plainCall))}, () => {\n${body}\n});\n`;
  }).join('\n');
  return { fn, files, starter: `${head}function ${fn}(${params}) {}\n\nmodule.exports = ${fn};\n`, tests };
}

/**
 * Run every code block of a question against its tests. `blocks` are the JavaScript blocks shown
 * in the guide, in order. Each one must define a function that passes. Returns a list of problems.
 */
export function checkBlocks(n, blocks, runTests) {
  const t = guideTest(n);
  if (!t) return [];
  const names = (code) => [...code.matchAll(/^(?:function|const|class) (\w+)/gm)].map((m) => m[1]);
  const all = (t.files['heap.js'] ? "const { MinHeap } = require('./heap');\n" : '') + (t.files['nodes.js'] ? "const { ListNode, TreeNode } = require('./nodes');\n" : '') + blocks.join('\n').replace(/^const \{?.*require\(.*$/gm, '');
  const run = (exported) => {
    const r = runTests({ ...t.files, 'index.js': `${all}\nmodule.exports = ${exported};`, 'test.js': t.tests });
    const failed = r.tests.filter((x) => x.status !== 'pass');
    return r.fatal || (r.tests.length ? failed.map((x) => `${x.name}: ${x.error}`).join(' | ') : 'no tests ran');
  };
  const problems = [];
  if (t.fn.includes('+')) {
    const [a, b] = t.fn.split('+');
    for (const code of blocks) {
      const enc = names(code).find((x) => x.startsWith(a)), dec = names(code).find((x) => x.startsWith(b));
      const p = enc && dec ? run(`{ ${a}: ${enc}, ${b}: ${dec} }`) : `no ${a} and ${b} functions`;
      if (p) problems.push(`${enc}: ${p}`);
    }
    return problems;
  }
  if (!blocks.some((b) => names(b).includes(t.fn))) problems.push(`cases.mjs names ${t.fn}, which no code block defines`);
  for (const code of blocks) {
    const results = names(code).map((x) => [x, run(x)]);
    if (!results.some(([, p]) => !p)) problems.push(results.length ? `${results.map((x) => x[0]).join(', ')}: ${results[results.length - 1][1]}` : `no function in block: ${code.split('\n')[0]}`);
  }
  return problems;
}

/**
 * The functions in the guide's own code that a judge can use to work out expected answers: the
 * best approach (the last block) if it passes on its own terms, else an earlier one that does.
 */
export function referenceNames(spec, blocks, judge) {
  if (!spec || spec.mode === 'custom') return null;
  const declared = (code) => [...code.matchAll(/^(?:function|const|class) (\w+)/gm)].map((m) => m[1]);
  const source = blocks.join('\n').replace(/^const \{?.*require\(.*$/gm, '');
  const works = (names) => {
    const fns = spec.mode === 'pair' ? spec.fn.split('+') : [spec.fn];
    const renamed = `${source}\n${fns.map((f, i) => (f === names[i] ? '' : `var ${f}__ref = ${names[i]};`)).join('\n')}`;
    const r = judge({ spec, code: `${renamed}\n${fns.map((f, i) => (f === names[i] ? '' : `${f} = ${f}__ref;`)).join('\n')}` });
    return !r.fatal && r.results.length > 0 && r.results.every((x) => x.passed);
  };
  for (const block of [...blocks].reverse()) {
    const names = declared(block);
    if (spec.mode === 'pair') {
      const pick = spec.fn.split('+').map((f) => names.find((x) => x.startsWith(f)));
      if (pick.every(Boolean)) return pick;
      continue;
    }
    // Prefer the exact name, then variants such as twoSumBrute.
    for (const name of [...names].sort((a, b) => (b === spec.fn) - (a === spec.fn))) if (works([name])) return [name];
  }
  return null;
}

/**
 * The code a walk-through shows: the block that defines the reference function, with earlier
 * blocks added only if it needs their helpers.
 */
export function walkSource(spec, blocks, names, judge) {
  if (!names) return null;
  const fns = spec.mode === 'pair' ? spec.fn.split('+') : [spec.fn];
  const at = blocks.map((b, i) => [b, i]).reverse().find(([b]) => new RegExp(`^(?:function|const|class) ${names[0]}\\b`, 'm').test(b))?.[1] ?? blocks.length - 1;
  const passes = (source) => {
    const code = `${source.replace(/^const \{?.*require\(.*$/gm, '')}\n${fns.map((f, i) => (f === names[i] ? '' : `var ${f}__ref = ${names[i]}; ${f} = ${f}__ref;`)).join('\n')}`;
    const r = judge({ spec, code });
    return !r.fatal && r.results.every((x) => x.passed);
  };
  for (let from = at; from >= 0; from--) {
    const source = blocks.slice(from, at + 1).join('\n\n');
    if (passes(source)) return source;
  }
  return blocks.join('\n\n');
}
