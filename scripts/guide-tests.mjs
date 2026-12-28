// Turns interview-guide/cases.mjs into a starter file and a test file for one guide question.
// build-content.mjs puts them on the site (the "Write your answer" editor), and validate.mjs
// runs every approach shown in the guide against the same tests. Both use web/js/testrunner.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../interview-guide');
const { default: CASES, CHECKS } = await import(pathToFileURL(path.join(DIR, 'cases.mjs')).href);
const HEAP = fs.readFileSync(path.join(DIR, 'heap.js'), 'utf8');
const NEEDS_HEAP = [37, 40, 43]; // JavaScript has no built-in heap, so these questions come with one
const MODES = [undefined, 'inplace', 'prefix', 'any', 'sets', 'valid', 'pair'];

const show = (x) => (Array.isArray(x) ? `[${x.map(show).join(', ')}]` : typeof x === 'string' ? `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : String(x));
const title = (s) => (s.length > 90 ? s.slice(0, 87) + '...' : s);
const hasZero = (x) => (Array.isArray(x) ? x.some(hasZero) : x === 0);

const HELPERS = {
  clean: '// 0 and -0 are the same answer here.\nconst clean = (x) => (Array.isArray(x) ? x.map(clean) : x === 0 ? 0 : x);\n',
  any: '// Any order is fine, so sort before comparing.\nconst sorted = (list) => (Array.isArray(list) ? list.map((x) => JSON.stringify(x)).sort() : list);\n',
  sets: '// Any order is fine, inside and outside, so sort before comparing.\nconst sorted = (list) => (Array.isArray(list) ? list.map((x) => JSON.stringify(Array.isArray(x) ? [...x].sort() : x)).sort() : list);\n',
};

export const CASE_NUMBERS = Object.keys(CASES).map(Number);

export function guideTest(n) {
  const entry = CASES[n];
  if (!entry) return null;
  const [fn, params, cases, mode] = entry;
  if (!MODES.includes(mode)) throw new Error(`cases.mjs: question ${n} has unknown mode ${mode}`);
  if (cases.length < 2) throw new Error(`cases.mjs: question ${n} needs at least 2 cases`);
  if ((mode === 'valid') !== !!CHECKS[n]) throw new Error(`cases.mjs: question ${n} needs both mode "valid" and a CHECKS entry`);
  const heap = NEEDS_HEAP.includes(n), arity = params.split(',').length;
  const files = heap ? { 'heap.js': HEAP } : {};
  const head = heap ? "const { MinHeap } = require('./heap'); // push, pop, peek, size: use it if you like\n\n" : '';

  if (mode === 'pair') {
    const [a, b] = fn.split('+');
    return {
      fn, files,
      starter: `function ${a}(${params}) {}\n\nfunction ${b}(text) {}\n\nmodule.exports = { ${a}, ${b} };\n`,
      tests: `const { ${a}, ${b} } = require('./index');\n\n` +
        cases.map(([[x]]) => `test(${show(title(`${b}(${a}(x)) gives back x = ${show(x)}`))}, () => {\n  const text = ${a}(${show(x)});\n  expect(typeof text).toEqual('string');\n  expect(${b}(text)).toEqual(${show(x)});\n});\n`).join('\n'),
    };
  }

  const zero = cases.some(([, e]) => hasZero(e)) && ['any', 'sets', 'valid'].includes(mode) === false;
  let tests = `const ${fn} = require('./index');\n\n`;
  if (HELPERS[mode]) tests += HELPERS[mode] + '\n';
  if (zero) tests += HELPERS.clean + '\n';
  if (mode === 'valid') tests += `// Several answers can be right: this checks that yours is one of them.\nconst isValid = ${CHECKS[n]};\n\n`;
  const wrap = (s) => (zero ? `clean(${s})` : s);
  tests += cases.map(([args, expected]) => {
    if (args.length !== arity) throw new Error(`cases.mjs: question ${n} has a case with ${args.length} arguments, expected ${arity}`);
    const list = args.map(show).join(', '), call = `${fn}(${list})`;
    let body;
    if (mode === 'inplace' || mode === 'prefix') {
      const [first, ...rest] = args, what = params.split(',')[0].trim();
      const again = [what, ...rest.map(show)].join(', ');
      body = mode === 'inplace'
        ? `  const ${what} = ${show(first)};\n  ${fn}(${again});            // it must change ${what} itself\n  expect(${wrap(what)}).toEqual(${show(expected)});`
        : `  const ${what} = ${show(first)};\n  const k = ${fn}(${again});  // it must change ${what} itself and return the new length\n  expect(k).toEqual(${expected.length});\n  expect(${what}.slice(0, k)).toEqual(${show(expected)});`;
    } else if (mode === 'any' || mode === 'sets') body = `  expect(sorted(${call})).toEqual(sorted(${show(expected)}));`;
    else if (mode === 'valid') body = `  const answer = ${call};\n  expect(typeof answer).toEqual('string');\n  if (!isValid(answer, [${list}], ${show(expected)})) expect(answer).toEqual(${show(expected)}); // shows one right answer`;
    else body = `  expect(${wrap(call)}).toEqual(${show(expected)});`;
    return `test(${show(title(call))}, () => {\n${body}\n});\n`;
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
  const names = (code) => [...code.matchAll(/^(?:function|const) (\w+)/gm)].map((m) => m[1]);
  const all = (t.files['heap.js'] ? "const { MinHeap } = require('./heap');\n" : '') + blocks.join('\n').replace(/^const \{?.*require\(.*$/gm, '');
  const run = (exported) => {
    const r = runTests({ ...t.files, 'index.js': `${all}\nmodule.exports = ${exported};`, 'test.js': t.tests });
    const failed = r.tests.filter((x) => x.status !== 'pass');
    return r.fatal || (r.tests.length ? failed.map((x) => `${x.name}: ${x.error}`).join(' | ') : 'no tests ran');
  };
  const problems = [];
  if (t.fn.includes('+')) {
    for (const code of blocks) {
      const enc = names(code).find((x) => /^encode/.test(x)), dec = names(code).find((x) => /^decode/.test(x));
      const p = enc && dec ? run(`{ encode: ${enc}, decode: ${dec} }`) : 'no encode and decode functions';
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
