// Builds web/js/content-data.js from the repository's interview guide and
// warm-up exercises, so the AlgoLab site can show them.
//
//   node scripts/build-content.mjs          write web/js/content-data.js
//   node scripts/build-content.mjs --check  fail if the file is out of date (used by validate.mjs)
//
// Sources (edit these, not the generated file):
//   interview-guide/GUIDE*.md                 the 10 guide parts (140 questions)
//   interview-guide/PREPARE.md                the topics to know first, each with its practice list
//   interview-guide/meta-1.mjs ... meta-3.mjs what each question teaches, hints, approach tables
//   interview-guide/cases.mjs                 test cases for the questions you can answer on the site
//   exercises/<name>/{index,test,...}.js      starter code, tests and helper files
//   exercises/linkedlist/directions.html      the linked list API table
//   exercises/solutions/<name>/*.js           reference solutions, and alternative.js: a second way
//   exercises/hints.mjs                       three hints per exercise
//
// No dependencies. The Markdown converter supports exactly what the guides use
// (headings, paragraphs, lists, tables, blockquotes, rules, fenced code, and
// inline code/bold/italic/links) and throws on anything it can't place, such
// as an unknown link target, so problems show up at build time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { guideTest, CASE_NUMBERS } from './guide-tests.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'web/js/content-data.js');
const REPO = 'https://github.com/PavanKusunuri/Algos';
const { highlight } = await import(pathToFileURL(path.join(ROOT, 'web/js/highlight.js')).href);
const EX_HINTS = (await import(pathToFileURL(path.join(ROOT, 'exercises/hints.mjs')).href)).default;
const META = {};
for (const f of ['meta-1.mjs', 'meta-2.mjs', 'meta-3.mjs']) Object.assign(META, (await import(pathToFileURL(path.join(ROOT, 'interview-guide', f)).href)).default);

/* ---------------------------------------------------------------- warm-up exercises: order and titles */
// Same stages and order as the README's learning path (Stage 1).
export const STAGES = [
  { id: '1a', title: 'Strings and numbers', learn: 'Loops, character maps (frequency counting), array slicing',
    items: [['reversestring', 'Reverse a String'], ['palindrome', 'Palindrome'], ['reverseint', 'Reverse an Integer'], ['maxchar', 'Most Common Character'], ['fizzbuzz', 'FizzBuzz'], ['vowels', 'Count the Vowels'], ['capitalize', 'Capitalize Each Word'], ['chunk', 'Array Chunking'], ['anagrams', 'Anagrams']] },
  { id: '1b', title: 'Printing patterns and recursion', learn: 'Nested loops, boundary tracking, recursion vs iteration, memoization',
    items: [['steps', 'Steps'], ['pyramid', 'Pyramid'], ['matrix', 'Spiral Matrix'], ['fib', 'Fibonacci']] },
  { id: '1c', title: 'Stacks and queues', learn: 'LIFO vs FIFO, building one structure from another, simple design',
    items: [['stack', 'Stack'], ['queue', 'Queue'], ['weave', 'Weave Two Queues'], ['qfroms', 'Queue from Two Stacks'], ['events', 'Event Emitter']] },
  { id: '1d', title: 'Linked lists', learn: 'Pointer handling, fast/slow pointers, fixed-gap pointers',
    items: [['linkedlist', 'Linked List'], ['midpoint', 'Midpoint of a List'], ['circular', 'Circular List'], ['fromlast', 'Nth from Last']] },
  { id: '1e', title: 'Trees and sorting', learn: 'BFS vs DFS, BST insert/search, range validation, O(n²) vs O(n log n) sorts',
    items: [['tree', 'Tree Traversal'], ['levelwidth', 'Level Width'], ['bst', 'Binary Search Tree'], ['validate', 'Validate a BST'], ['sorting', 'Sorting Algorithms']] },
  // Stage 2: real interview questions (strings, arrays, objects), each with its method, time and space in the reference solution.
  { id: '2a', title: 'Real questions: strings and characters', learn: 'Sets, frequency maps (objects), one-pass scans, trimming and splitting',
    items: [['uniquechars', 'Unique Characters'], ['isunique', 'Are All Characters Unique?'], ['firstunique', 'First Non-Repeating Character'], ['duplicatechars', 'Find Duplicate Characters'], ['charfrequency', 'Character Frequency'], ['reversewords', 'Reverse the Words'], ['longestword', 'Longest Word'], ['wordfrequency', 'Word Frequency']] },
  { id: '2b', title: 'Real questions: arrays', learn: 'Set and Map lookups, two pointers, running values, recursion for nesting',
    items: [['uniquearray', 'Unique Elements of an Array'], ['findduplicates', 'Find Duplicates in an Array'], ['secondlargest', 'Second Largest Number'], ['missingnumber', 'Missing Number'], ['intersection', 'Intersection of Two Arrays'], ['mergesorted', 'Merge Two Sorted Arrays'], ['rotatearray', 'Rotate an Array'], ['flattenarray', 'Flatten a Nested Array']] },
  { id: '2c', title: 'Real questions: objects', learn: 'Grouping, inverting, recursion over nested objects, deep copy and deep compare',
    items: [['groupby', 'Group Objects by a Key'], ['invertobject', 'Invert an Object'], ['flattenobject', 'Flatten a Nested Object'], ['deepclone', 'Deep Clone'], ['deepequal', 'Deep Equality'], ['deepmerge', 'Deep Merge']] },
  { id: '2d', title: 'Real questions: challenging', learn: 'Hash sets for O(n), sorting by a computed key, expanding around a centre, string tricks',
    items: [['compressstring', 'String Compression'], ['longestcommonprefix', 'Longest Common Prefix'], ['stringrotation', 'String Rotation'], ['sortbyfrequency', 'Sort by Frequency'], ['longestconsecutive', 'Longest Consecutive Sequence'], ['longestpalindrome', 'Longest Palindromic Substring']] },
];
// Files the learner edits (besides index.js). Every other helper file is read-only.
const EXTRA_EDITABLE = { weave: ['queue.js'] };
// These two index.js files hold the repository owner's own solutions, not the
// starter stub, so the site gets a fresh stub with the same directions.
const STARTER_STUB = {
  palindrome: 'function palindrome(str) {}\n\nmodule.exports = palindrome;\n',
  reversestring: 'function reverse(str) {}\n\nmodule.exports = reverse;\n',
};

/* ---------------------------------------------------------------- markdown */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function mapUrl(url) {
  let m;
  if ((m = url.match(/^\.\/GUIDE(?:-(\d+))?\.md$/))) return { href: `#/guide/part/${m[1] || 1}` };
  if (url === './PREPARE.md') return { href: '#/prepare' };
  if ((m = url.match(/^https:\/\/algolab-mu\.vercel\.app\/(#\/.*)$/))) return { href: m[1] }; // the site itself
  if (url === '../README.md') return { href: '#/guide' }; // the learning path lives on the guide's home page
  if (/^\.\/[\w.-]+\.js$/.test(url)) return { href: `${REPO}/blob/master/interview-guide/${url.slice(2)}`, external: true };
  if (/^https:\/\//.test(url)) return { href: url, external: true };
  throw new Error(`build-content: don't know where to point the link "${url}"`);
}

export function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const { href, external } = mapUrl(url.replace(/&amp;/g, '&'));
    return `<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[^*\w])\*(?!\s)([^*]+?)(?<!\s)\*(?!\*)/g, '$1<i>$2</i>');
  if (/(^|[^\\])\*\*/.test(s)) throw new Error(`build-content: unbalanced ** in: ${text}`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}

export function codeBlock(code, lang) {
  const hl = lang === 'js' || lang === 'javascript' ? 'js' : lang === 'py' || lang === 'python' ? 'py' : null;
  const label = hl === 'js' ? 'JavaScript' : hl === 'py' ? 'Python' : lang || 'code';
  const lines = code.split('\n').map((ln, k) => `<div class="ln"><span class="no">${k + 1}</span><span>${(hl ? highlight(ln, hl) : esc(ln)) || ' '}</span></div>`).join('');
  return `<div class="panel mdcode"><div class="codeh"><span class="ttl" style="margin-left:0">${esc(label)}</span><button class="sm" data-copy title="Copy code" aria-label="Copy code">⧉</button></div><pre class="code" tabindex="0">${lines}</pre></div>`;
}

function splitRow(row) {
  const cells = []; let cur = '', tick = false;
  const body = row.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (const ch of body) {
    if (ch === '`') tick = !tick;
    if (ch === '|' && !tick) { cells.push(cur.trim()); cur = ''; } else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

function table(rows) {
  if (rows.length < 2 || !/^\|\s*:?-{2,}/.test(rows[1])) throw new Error(`build-content: malformed table starting: ${rows[0]}`);
  const head = splitRow(rows[0]), body = rows.slice(2).map(splitRow);
  for (const r of body) if (r.length !== head.length) throw new Error(`build-content: table row has ${r.length} cells, header has ${head.length}: ${r.join(' | ')}`);
  return `<div class="tablewrap"><table class="mdtable"><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

const BLOCK_START = /^(```|#{1,4} |---\s*$|\||> |- |\d+\. )/;
export function markdown(md) {
  const lines = md.split('\n'), out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(/^```(\w*)\s*$/))) {
      const buf = []; i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
      if (i >= lines.length) throw new Error('build-content: unclosed ``` code fence');
      i++;
      out.push(codeBlock(buf.join('\n'), m[1]));
    } else if ((m = line.match(/^(#{1,4}) (.*)$/))) {
      const level = Math.min(6, m[1].length + 2); // # -> h3: pages already have h1/h2
      out.push(`<h${level}>${inline(m[2])}</h${level}>`); i++;
    } else if (/^---\s*$/.test(line)) {
      out.push('<hr>'); i++;
    } else if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      out.push(table(rows));
    } else if (line.startsWith('> ')) {
      const buf = [];
      while (i < lines.length && /^>( |$)/.test(lines[i])) buf.push(lines[i++].replace(/^> ?/, ''));
      out.push(`<blockquote>${markdown(buf.join('\n'))}</blockquote>`);
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line), re = ordered ? /^\d+\. / : /^- /, start = ordered ? parseInt(line, 10) : 1;
      const items = [];
      while (i < lines.length && (re.test(lines[i]) || (items.length && /^\s{2,}\S/.test(lines[i])))) {
        if (re.test(lines[i])) items.push(lines[i].replace(re, '')); else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}${ordered && start !== 1 ? ` start="${start}"` : ''}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
    } else {
      const buf = [];
      while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) buf.push(lines[i++].trim());
      out.push(`<p>${inline(buf.join(' '))}</p>`);
    }
  }
  return out.join('\n');
}

const plain = (s) => s.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
const trimRules = (lines) => {
  while (lines.length && (!lines[0].trim() || /^---\s*$/.test(lines[0]))) lines.shift();
  while (lines.length && (!lines[lines.length - 1].trim() || /^---\s*$/.test(lines[lines.length - 1]))) lines.pop();
  return lines;
};

/* ---------------------------------------------------------------- guide */
const Q_HEADING = /^(\d+)\. (.+) \((Easy|Medium|Hard)\), Pattern: (.+)$/;
function parsePart(file, n) {
  const lines = fs.readFileSync(path.join(ROOT, 'interview-guide', file), 'utf8').replace(/\r\n/g, '\n').split('\n');
  if (!lines[0].startsWith('# ')) throw new Error(`build-content: ${file} must start with a "# " title`);
  const title = lines[0].slice(2).trim();
  const sections = []; let cur = { heading: null, lines: [] };
  for (const line of lines.slice(1)) {
    if (line.startsWith('## ')) { sections.push(cur); cur = { heading: line.slice(3).trim(), lines: [] }; } else cur.lines.push(line);
  }
  sections.push(cur);
  const intro = markdown(trimRules(sections.shift().lines).join('\n'));
  const items = sections.map(({ heading, lines: body }) => {
    const text = trimRules(body).join('\n');
    const q = heading.match(Q_HEADING);
    if (!q) return { type: 'section', title: plain(heading), html: markdown(text) };
    const problem = text.match(/^\*\*Problem:\*\*\s*([^\n]+)/m);
    if (!problem) throw new Error(`build-content: question ${q[1]} in ${file} has no "**Problem:**" line`);
    // The statement is the "**Problem:**" paragraph; everything after it is the solution,
    // which the site keeps hidden until the learner asks for it.
    const tl = text.split('\n'), p0 = tl.findIndex((l) => /^\*\*Problem:\*\*/.test(l));
    let p1 = p0;
    while (p1 < tl.length && tl[p1].trim()) p1++;
    const statement = tl.slice(p0, p1).join('\n'), solution = trimRules([...tl.slice(0, p0), ...tl.slice(p1)]).join('\n');
    const meta = META[+q[1]];
    if (!meta) throw new Error(`build-content: question ${q[1]} has no entry in interview-guide/meta-*.mjs`);
    if (!meta.learn || meta.hints?.length !== 3 || !meta.approaches?.length || meta.approaches.some((a) => a.length !== 4))
      throw new Error(`build-content: meta for question ${q[1]} needs learn, 3 hints and approaches [name, idea, time, space]`);
    // "How to choose" is shown next to the approach table, so take it out of the solution.
    const sl = solution.split('\n'), c0 = sl.findIndex((l) => l.startsWith('**How to choose:** '));
    if (c0 < 0 || (sl[c0 + 1] ?? '').trim()) throw new Error(`build-content: question ${q[1]} in ${file} needs a one-paragraph "**How to choose:**"`);
    const choose = sl.splice(c0, 1)[0].replace('**How to choose:** ', '');
    const ways = (solution.match(/^```js$/gm) || []).length;
    if (ways < 2) throw new Error(`build-content: question ${q[1]} in ${file} shows ${ways} coded approach, expected at least 2`);
    if (meta.approaches.length !== ways) throw new Error(`build-content: question ${q[1]} shows ${ways} coded approaches but its approach table in meta-*.mjs has ${meta.approaches.length}`);
    return {
      type: 'question', n: +q[1], title: plain(q[2]), difficulty: q[3], pattern: plain(q[4]), summary: plain(problem[1]),
      statement: markdown(statement), html: markdown(sl.join('\n')), choose: inline(choose), test: guideTest(+q[1]),
      learn: inline(meta.learn), hints: meta.hints.map(inline), approaches: meta.approaches.map((a) => a.map(inline)),
    };
  });
  return { n, file, title, subtitle: title.replace(/^Coding Interview Guide(, Part \d+)?:\s*/, ''), intro, items };
}

function buildGuide() {
  const files = ['GUIDE.md', 'GUIDE-2.md', 'GUIDE-3.md', 'GUIDE-4.md', 'GUIDE-5.md', 'GUIDE-6.md', 'GUIDE-7.md', 'GUIDE-8.md', 'GUIDE-9.md', 'GUIDE-10.md'];
  const parts = files.map((f, k) => parsePart(f, k + 1));
  const numbers = parts.flatMap((p) => p.items.filter((x) => x.type === 'question').map((x) => x.n));
  numbers.forEach((num, k) => { if (num !== k + 1) throw new Error(`build-content: guide questions must be numbered 1..N in order; found ${num} at position ${k + 1}`); });
  const extra = Object.keys(META).map(Number).filter((n) => !numbers.includes(n));
  if (extra.length) throw new Error(`build-content: meta-*.mjs has entries for questions that don't exist: ${extra.join(', ')}`);
  // Study order shown on the site: basics first, hard questions last. Part numbers stay as the files are named.
  const path = [6, 1, 2, 9, 10, 3, 7, 4, 8, 5];
  if ([...path].sort((a, b) => a - b).join() !== parts.map((p) => p.n).join()) throw new Error('build-content: the guide path must list every part once');
  const noQuestion = CASE_NUMBERS.filter((n) => !numbers.includes(n));
  if (noQuestion.length) throw new Error(`build-content: cases.mjs has entries for questions that don't exist: ${noQuestion.join(', ')}`);
  const { intro: prepIntro, topics } = parsePrepare(numbers);
  for (const q of parts.flatMap((p) => p.items.filter((x) => x.type === 'question'))) {
    q.topics = topics.filter((t) => t.practise.includes(q.n)).map((t) => t.n);
    if (!q.topics.length) throw new Error(`build-content: question ${q.n} is not in any "Practise in this order" list in PREPARE.md`);
  }
  return { parts, path, prepIntro, topics };
}

/* ---------------------------------------------------------------- the "prepare first" topics */
// PREPARE.md: "## Title" sections to read first, then "## N. Title" topics. A topic is free text
// plus five fixed parts: **Check yourself:** (a list of "question *Answer: ...*"), **You are ready
// when**, **Warm up:**, **See it move:** and **Practise in this order:**.
function parsePrepare(numbers) {
  const sections = fs.readFileSync(path.join(ROOT, 'interview-guide/PREPARE.md'), 'utf8').replace(/\r\n/g, '\n').split(/^(?=## )/m).slice(1);
  const exercises = STAGES.flatMap((s) => s.items.map(([id]) => id));
  const intro = [], topics = [];
  for (const section of sections) {
    const [heading, ...rest] = section.split('\n');
    const m = heading.match(/^## (\d+)\. (.+)$/);
    if (!m) { intro.push({ title: plain(heading.slice(3)), html: markdown(trimRules(rest).join('\n')) }); continue; }
    const n = +m[1], fail = (what) => { throw new Error(`build-content: PREPARE.md topic ${n}: ${what}`); };
    if (n !== topics.length + 1) fail('topics must be numbered 1..N in order');
    const lines = trimRules(rest), at = lines.indexOf('**Check yourself:**');
    if (at < 0) fail('has no "**Check yourself:**" line');
    const checks = []; let k = at + 1;
    for (; lines[k]?.startsWith('- '); k++) {
      const c = lines[k].match(/^- (.+?) \*Answer: (.+)\*$/);
      if (!c) fail(`this check has no "*Answer: ...*": ${lines[k]}`);
      checks.push({ q: inline(c[1]), a: inline(c[2]) });
    }
    if (checks.length < 2) fail('needs at least 2 checks');
    const field = (label, required = true) => {
      const l = lines.find((x) => x.startsWith(`**${label}**`));
      if (!l && required) fail(`has no "**${label}**" line`);
      return l ? l.slice(label.length + 4).trim() : '';
    };
    const warm = [...field('Warm up:', false).matchAll(/`(\w+)`/g)].map((x) => x[1]);
    const practise = field('Practise in this order:').split(',').map((x) => Number(x.trim()));
    for (const id of warm) if (!exercises.includes(id)) fail(`unknown exercise ${id}`);
    for (const x of practise) if (!numbers.includes(x)) fail(`unknown question ${x}`);
    if (new Set(practise).size !== practise.length) fail('lists a question twice');
    topics.push({ n, title: plain(m[2]), html: markdown(lines.slice(0, at).join('\n')), checks, ready: inline(field('You are ready when')), warm, see: inline(field('See it move:')), practise });
  }
  if (!topics.length) throw new Error('build-content: PREPARE.md has no topics');
  return { intro, topics };
}

/* ---------------------------------------------------------------- exercises */
const readJs = (dir) => Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));

function directionsComment(src) {
  const lines = [];
  for (const line of src.split('\n')) { if (/^\s*\/\//.test(line)) lines.push(line); else if (line.trim() || lines.length) break; }
  return lines;
}

function linkedListApi() {
  const html = fs.readFileSync(path.join(ROOT, 'exercises/linkedlist/directions.html'), 'utf8');
  const text = (c) => c.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const api = [];
  for (const [, table] of [...html.matchAll(/<h1>(.*?)<\/h1>\s*<table[^>]*>([\s\S]*?)<\/table>/g)].map((m) => [m[1], m])) {
    const section = text(table[1]);
    for (const [, row] of table[2].matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
      const cells = [...row.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
      if (cells.length !== 5) throw new Error('build-content: linked list directions row does not have 5 cells');
      if (text(cells[0]) === 'Function') continue;
      const pre = cells[4].match(/<pre>([\s\S]*?)<\/pre>/);
      const example = pre ? pre[1].split('\n').map((l) => l.trim()).join('\n').trim() : '';
      api.push({ section, fn: text(cells[0]), args: text(cells[1]), returns: text(cells[2]), text: text(cells[3]), example });
    }
  }
  if (api.length < 10) throw new Error('build-content: could not read the linked list API table');
  return api;
}

function buildExercises() {
  const dirs = fs.readdirSync(path.join(ROOT, 'exercises')).filter((d) => fs.existsSync(path.join(ROOT, 'exercises', d, 'test.js'))).sort();
  const listed = STAGES.flatMap((s) => s.items.map(([id]) => id));
  const missing = dirs.filter((d) => !listed.includes(d)), unknown = listed.filter((d) => !dirs.includes(d));
  if (missing.length || unknown.length || new Set(listed).size !== listed.length)
    throw new Error(`build-content: STAGES must list every exercise once. Missing: ${missing.join(', ') || '-'}; not found: ${unknown.join(', ') || '-'}`);

  return STAGES.map((stage) => ({
    ...stage,
    items: stage.items.map(([id, title]) => {
      const dir = path.join(ROOT, 'exercises', id);
      const all = readJs(dir);
      const tests = all['test.js'];
      delete all['test.js'];
      const comment = directionsComment(all['index.js']);
      if (STARTER_STUB[id]) all['index.js'] = comment.join('\n') + '\n\n' + STARTER_STUB[id];
      const solution = readJs(path.join(ROOT, 'exercises/solutions', id));
      // alternative.js solves the same exercise another way and says how to choose. It replaces index.js.
      let alternative = solution['alternative.js'];
      delete solution['alternative.js'];
      if (!alternative || !/^\/\/ How to choose: /m.test(alternative)) throw new Error(`build-content: exercises/solutions/${id}/alternative.js must exist and have a "// How to choose: " comment`);
      if (id === 'qfroms') {
        // In the repo the solution lives in another folder; on the site it sits next to stack.js.
        if (!solution['index.js'].includes("require('../../qfroms/stack')")) throw new Error('build-content: qfroms solution import changed');
        solution['index.js'] = solution['index.js'].replace("require('../../qfroms/stack')", "require('./stack')");
        alternative = alternative.replace("require('../../qfroms/stack')", "require('./stack')");
      }
      for (const f of Object.keys(solution)) if (!(f in all)) throw new Error(`build-content: solution file ${id}/${f} has no matching exercise file`);
      if (EX_HINTS[id]?.length !== 3) throw new Error(`build-content: exercise ${id} needs 3 hints in exercises/hints.mjs`);
      return {
        id, title,
        directions: comment.map((l) => l.replace(/^\s*\/\/ ?/, '')).join('\n').trim(),
        api: id === 'linkedlist' ? linkedListApi() : null,
        files: all,
        editable: ['index.js', ...(EXTRA_EDITABLE[id] || [])],
        tests,
        hasSkipped: /\b(describe|test|it)\.skip\(/.test(tests),
        hints: EX_HINTS[id].map(inline),
        solution, alternative,
      };
    }),
  }));
}

/* ---------------------------------------------------------------- output */
export function buildContent() {
  const guide = buildGuide();
  const exercises = buildExercises();
  return [
    '// GENERATED FILE: do not edit. Run `node scripts/build-content.mjs` to rebuild it from',
    '// interview-guide/*.md and exercises/. CI fails if this file is out of date.',
    `export const GUIDE = ${JSON.stringify(guide)};`,
    `export const EXERCISE_STAGES = ${JSON.stringify(exercises)};`,
    '',
  ].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const next = buildContent();
  if (process.argv.includes('--check')) {
    const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (now !== next) { console.error('✗ web/js/content-data.js is out of date. Run: node scripts/build-content.mjs'); process.exit(1); }
    console.log('✓ web/js/content-data.js is up to date');
  } else {
    fs.writeFileSync(OUT, next);
    console.log(`Wrote ${path.relative(ROOT, OUT)} (${(next.length / 1024).toFixed(0)} KB)`);
  }
}
