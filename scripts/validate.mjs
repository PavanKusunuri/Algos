// CI validation for AlgoLab (no dependencies, Node 22+; python3 for the Python checks).
// Checks: every topic's animation frames, snippet tags and runnable playground code, pattern,
// roadmap and Blind 75 data, the interview guide and warm-up exercises (every JavaScript and Python
// solution passes the tests the site runs, every walk-through draws), progress and backups, the
// pre-built pages and their links, and vercel.json.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const js = (p) => import(pathToFileURL(path.join(root, 'web/js', p)).href);
let errors = 0;
const bad = (m) => { errors++; console.error('✗ ' + m); };

const { parseSnippet, UserError } = await js('kit.js');
const dir = path.join(root, 'web/js/topics');
const topics = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort()) topics.push((await js('topics/' + f)).default);

// ---- topics
const ids = new Set();
for (const T of topics) {
  if (ids.has(T.id)) bad(`duplicate topic id ${T.id}`); ids.add(T.id);
  for (const k of ['title', 'tagline', 'ops', 'snippets', 'full', 'learn', 'complexity', 'quiz', 'create']) if (!T[k]) bad(`${T.id}: missing ${k}`);
  for (const q of T.quiz || []) if (!(q.a >= 0 && q.a < q.o.length)) bad(`${T.id}: quiz answer index out of range`);
  const inst = T.create(); let frames = 0;
  for (const op of T.ops) {
    const args = {}; for (const a of op.args) args[a.n] = a.t === 'str' ? a.d : (inst.defaults?.[a.n]?.() ?? a.d);
    const sn = T.snippets[op.id]; if (!sn) { bad(`${T.id}/${op.id}: no snippet`); continue; }
    const jt = new Set(parseSnippet(sn.js).tags.flat()), pt = new Set(parseSnippet(sn.py).tags.flat());
    let F; try { F = inst.run(op.id, args); } catch (e) { bad(`${T.id}/${op.id}: threw ${e.message}`); continue; }
    if (!F.length) bad(`${T.id}/${op.id}: no frames`);
    frames += F.length;
    for (const fr of F) {
      if (fr.tag && !jt.has(fr.tag)) bad(`${T.id}/${op.id}: tag "${fr.tag}" missing in JS snippet`);
      if (fr.tag && !pt.has(fr.tag)) bad(`${T.id}/${op.id}: tag "${fr.tag}" missing in Python snippet`);
      const nid = new Set(fr.scene.nodes.map((n) => n.id));
      if (nid.size !== fr.scene.nodes.length) { bad(`${T.id}/${op.id}: duplicate node ids ("${fr.msg}")`); break; }
      for (const e of fr.scene.edges) if (!nid.has(e.a) || !nid.has(e.b)) { bad(`${T.id}/${op.id}: dangling edge ${e.id}`); break; }
    }
    // the variables panel: most steps show what the code is holding
    if (F.filter((fr) => fr.vars).length < F.length / 2) bad(`${T.id}/${op.id}: most frames have no variables`);
    // nothing is drawn outside the canvas (the stack's side walls run off the top on purpose)
    const off = F.flatMap((fr) => fr.scene.nodes.filter((n) => {
      const box = ['rect', 'circle', 'bar'].includes(n.shape), w = box ? n.w / 2 : 0, h = box ? n.h / 2 : 0;
      return n.cls !== 'wall' && (n.x - w < -6 || n.x + w > fr.scene.w + 6 || n.y - h < -6 || n.y + h > fr.scene.h + 6);
    }));
    if (off.length) bad(`${T.id}/${op.id}: "${off[0].id}" is drawn outside the canvas`);
    inst.reset?.();
  }
  // a learner's own data: it round-trips, rejects nonsense, and every operation accepts random data
  if (inst.data) {
    const argsFor = (op, extra = {}) => Object.fromEntries(op.args.map((a) => [a.n, extra[a.n] ?? (a.t === 'str' ? a.d : (inst.defaults?.[a.n]?.() ?? a.d))]));
    const uses = T.ops.filter((op) => !inst.data.ops || inst.data.ops.includes(op.id));
    const shown = inst.data.get();
    inst.data.set(shown, argsFor(uses[0]));
    if (inst.data.get() !== shown) bad(`${T.id}: data does not round-trip: ${shown} -> ${inst.data.get()}`);
    try { inst.data.set('%%%', argsFor(uses[0])); bad(`${T.id}: data accepts nonsense`); }
    catch (e) { if (!(e instanceof UserError)) bad(`${T.id}: data threw ${e.message}`); }
    for (let k = 0; k < 10; k++) {
      for (const op of uses) {
        const next = inst.data.random(op.id);
        try { inst.run(op.id, argsFor(op, next)); } catch (e) { if (!(e instanceof UserError)) bad(`${T.id}/${op.id}: threw on random data ${inst.data.get()}: ${e.message}`); }
      }
    }
    inst.reset?.();
  }
  // the JS playground sample must run to completion
  try { vm.runInNewContext(T.full.js, { console: { log() {} }, performance }, { timeout: 20000 }); } catch (e) { bad(`${T.id}: full.js failed: ${e.message}`); }
  console.log(`✓ ${T.id} (${frames} frames)`);
}

// ---- patterns + Blind 75
const { PATTERNS, byId } = await js('patterns-data.js');
const { PROBLEMS } = await js('blind75-data.js');
for (const p of PATTERNS) {
  if (p.lesson && !ids.has(p.lesson)) bad(`pattern ${p.id}: unknown lesson ${p.lesson}`);
  if (!p.lesson) bad(`pattern ${p.id}: no animated lesson`);
  for (const k of ['signals', 'example', 'pitfalls']) if (!p[k]?.length) bad(`pattern ${p.id}: empty ${k}`);
  try { new vm.Script(`(function(){${p.js}\n})`); } catch (e) { bad(`pattern ${p.id}: JS template does not parse: ${e.message}`); }
}
const slugs = new Set();
for (const q of PROBLEMS) {
  if (slugs.has(q.slug)) bad(`duplicate problem ${q.slug}`); slugs.add(q.slug);
  for (const pid of q.patterns) if (!byId[pid]) bad(`problem ${q.slug}: unknown pattern ${pid}`);
}
if (PROBLEMS.length !== 75) bad(`Blind 75 has ${PROBLEMS.length} problems`);
console.log(`✓ ${PATTERNS.length} patterns, ${PROBLEMS.length} Blind 75 problems`);

// ---- Python samples must at least compile (syntax check)
const py = [];
for (const T of topics) { py.push([`${T.id}/full`, T.full.py]); for (const [op, s] of Object.entries(T.snippets)) py.push([`${T.id}/${op}`, s.py]); }
for (const p of PATTERNS) py.push([`pattern ${p.id}`, p.py]);
const probe = spawnSync('python3', ['-I', '-c', '1'], { encoding: 'utf8' });
if (probe.error) console.warn('! python3 not found — skipping Python syntax checks');
else for (const [name, code] of py) {
  const r = spawnSync('python3', ['-I', '-c', 'import sys, textwrap; compile(textwrap.dedent(sys.stdin.read()), "x", "exec")'], { input: code.replace(/^\n/, ''), encoding: 'utf8' });
  if (r.status !== 0) bad(`${name}: Python does not compile: ${r.stderr.trim().split('\n').pop()}`);
}
if (!probe.error) console.log(`✓ ${py.length} Python snippets compile`);

// ---- generated data (web/js/data/), then the interview guide + warm-up exercises
const { writeData } = await import(pathToFileURL(path.join(root, 'scripts/build-data.mjs')).href);
const { GUIDE, EXERCISE_STAGES, questions: ALL_QUESTIONS } = await writeData();
{
  const { runTests } = await js('testrunner.js');
  const questions = GUIDE.parts.flatMap((p) => p.items.filter((x) => x.type === 'question'));
  const exercises = EXERCISE_STAGES.flatMap((s) => s.items);
  let solved = 0;
  for (const e of exercises) {
    // The reference solution must pass every test, skipped ones included.
    const r = runTests({ ...e.files, ...e.solution, 'test.js': e.tests }, { includeSkipped: true });
    const failed = r.tests.filter((t) => t.status !== 'pass');
    if (r.fatal || !r.tests.length || failed.length) bad(`exercise ${e.id}: reference solution does not pass in the site's runner: ${r.fatal || failed.map((t) => `${t.name}: ${t.error || t.status}`).join('; ') || 'no tests ran'}`);
    else solved++;
    // So must the second way of solving it.
    const alt = runTests({ ...e.files, ...e.solution, 'index.js': e.alternative, 'test.js': e.tests }, { includeSkipped: true });
    const altFailed = alt.tests.filter((t) => t.status !== 'pass');
    if (alt.fatal || !alt.tests.length || altFailed.length) bad(`exercise ${e.id}: alternative.js does not pass: ${alt.fatal || altFailed.map((t) => `${t.name}: ${t.error || t.status}`).join('; ') || 'no tests ran'}`);
    // The starter code must load (failing tests are expected, a crash is not).
    const s = runTests({ ...e.files, 'test.js': e.tests });
    if (s.fatal) bad(`exercise ${e.id}: starter code does not load: ${s.fatal}`);
  }
  // Counts written by hand in page titles.
  const { TITLE } = await js('routes.js');
  if (!TITLE.patterns.startsWith(`${PATTERNS.length} `)) bad(`routes.js: TITLE.patterns should start with ${PATTERNS.length}`);
  // Every guide solutions file must run, and every code block in every part must be the tested code
  // in its solutionsN.js (comments may differ).
  for (const f of fs.readdirSync(path.join(root, 'interview-guide')).filter((x) => /^solutions\d*\.js$/.test(x))) {
    const r = spawnSync(process.execPath, [path.join(root, 'interview-guide', f)], { encoding: 'utf8' });
    if (r.status !== 0) bad(`interview-guide/${f} fails: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 4).join(' ')}`);
  }
  const bare = (code) => code.replace(/(^|\s)\/\/ .*$/gm, '').replace(/\s+/g, ' ').trim();
  // Every approach to a question in cases.mjs must also pass the tests the site runs on your answer,
  // and the starter code must load and not pass them.
  const { checkBlocks } = await import(pathToFileURL(path.join(root, 'scripts/guide-tests.mjs')).href);
  let ways = 0, withTests = 0;
  for (const { n, file } of GUIDE.parts) {
    const md = fs.readFileSync(path.join(root, 'interview-guide', file), 'utf8');
    const src = bare(fs.readFileSync(path.join(root, `interview-guide/solutions${n === 1 ? '' : n}.js`), 'utf8'));
    for (const section of md.split(/^(?=## )/m)) {
      const blocks = [...section.matchAll(/```js\n([\s\S]*?)```/g)].map((m) => m[1]);
      const q = questions.find((x) => x.n === +section.match(/^## (\d+)\. /)?.[1]);
      for (const code of blocks) if (!src.includes(bare(code))) bad(`${file}: this code block is not in solutions${n === 1 ? '' : n}.js, so it is untested: ${code.split('\n')[0]}`);
      if (!q) continue;
      ways += blocks.length;
      if (!q.test) { bad(`question ${q.n} (${q.title}) has no tests: add it to cases.mjs or cases-2.mjs`); continue; }
      withTests++;
      for (const p of checkBlocks(q.n, blocks, runTests)) bad(`question ${q.n} (${q.title}): ${p}`);
      const s = runTests({ ...q.test.files, 'index.js': q.test.starter, 'test.js': q.test.tests });
      if (s.fatal) bad(`question ${q.n}: starter code does not load: ${s.fatal}`);
      else if (s.tests.every((t) => t.status === 'pass')) bad(`question ${q.n}: the empty starter code passes every test`);
    }
  }
  console.log(`✓ guide: ${GUIDE.parts.length} parts, ${questions.length} questions solved ${ways} ways, ${withTests} with an editor and tests, ${GUIDE.topics.length} topics to prepare`);
  console.log(`✓ exercises: ${solved}/${exercises.length} reference solutions pass in the browser test runner, each with a second way`);
}

// ---- progress: the question catalog, and saving, sharing, backing up and restoring
{
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  const P = await js('progress.js');
  const questions = GUIDE.parts.flatMap((p) => p.items.filter((x) => x.type === 'question'));
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const blind = Object.fromEntries(PROBLEMS.map((p) => [p.slug, p]));
  const seen = new Set();
  for (const c of P.CATALOG) {
    if (seen.has(c.slug)) bad(`progress.js: ${c.slug} is listed twice`); seen.add(c.slug);
    if (!c.n && !blind[c.slug]) bad(`progress.js: ${c.slug} is in neither the guide nor the Blind 75`);
  }
  for (const p of PROBLEMS) if (!P.bySlug[p.slug]) bad(`progress.js: Blind 75 problem ${p.slug} has no topic`);
  for (const q of questions) {
    const c = P.CATALOG.filter((x) => x.n === q.n);
    if (c.length !== 1) { bad(`progress.js: guide question ${q.n} (${q.title}) is listed ${c.length} times, expected 1`); continue; }
    if (!norm(c[0].slug).startsWith(norm(q.title))) bad(`progress.js: guide question ${q.n} (${q.title}) is linked to ${c[0].slug}`);
    const b = PROBLEMS.find((p) => norm(p.title.replace(/\(.*\)/, '')) === norm(q.title));
    if (b && b.slug !== c[0].slug) bad(`progress.js: guide question ${q.n} should be linked to ${b.slug}`);
    const d = blind[c[0].slug]?.d;
    if (d && d !== q.difficulty[0]) bad(`${q.title}: difficulty is ${q.difficulty} in the guide but ${d} in the Blind 75`);
  }
  for (const c of P.CATALOG) if (c.n && !questions.some((q) => q.n === c.n)) bad(`progress.js: ${c.slug} is linked to guide question ${c.n}, which does not exist`);

  const check = (ok, m) => { if (!ok) bad(`progress.js: ${m}`); };
  const known = { exercises: Object.fromEntries(EXERCISE_STAGES.flatMap((s) => s.items).map((e) => [e.id, e.editable])), lessons: Object.fromEntries(topics.map((t) => [t.id, t.quiz.map((q) => q.o.length)])),
    answers: { 'q-1': ['index.js', 'index.py'] }, prep: GUIDE.topics.map((t) => t.n) };
  const refuses = (text) => { try { P.importProgress(text, known); return false; } catch { return true; } };
  // progress saved by older versions of the site, when the two trackers were separate
  mem.set('algolab-blind75', '["two-sum","same-tree"]'); mem.set('algolab-guide-done', '[4]');
  check([...P.loadSolved()].sort().join() === 'binary-search,same-tree,two-sum', 'old progress is not combined');
  check([...P.loadGuideDone()].sort((a, b) => a - b).join() === '1,4,176', 'a Blind 75 tick does not show in the guide');
  P.setSolved('two-sum', false); check(!P.loadSolved().has('two-sum') && !P.loadGuideDone().has(1), 'unticking does not clear both trackers');
  P.setGuideDone(1, true); check(JSON.parse(mem.get('algolab-blind75')).includes('two-sum'), 'a guide tick does not reach the Blind 75');
  P.setExercise('fib'); P.setLesson('array'); P.setQuizAnswer('array', 0, 1);
  mem.set('algolab-exercise-code:fib', '{"index.js":"mine"}');
  mem.set('algolab-exercise-code:q-1', '{"index.js":"answer"}'); P.setPrep(4);
  const backup = JSON.stringify(P.exportProgress([...Object.keys(known.exercises), ...Object.keys(known.answers)]));
  mem.clear();
  P.importProgress(backup, known);
  check(P.loadSolved().size === 3 && P.loadExercises().has('fib') && P.loadLessons().has('array') && P.loadQuiz('array')[0] === 1 && JSON.parse(mem.get('algolab-exercise-code:fib'))['index.js'] === 'mine' && JSON.parse(mem.get('algolab-exercise-code:q-1'))['index.js'] === 'answer' && P.loadPrep().has(4), 'a backup does not restore everything');
  mem.set('algolab-exercise-code:fib', '{"index.js":"newer"}'); P.setSolved('3sum', true);
  const again = P.importProgress(backup, known);
  check(again.keptCode === 1 && again.code === 0 && again.prep === 0 && mem.get('algolab-exercise-code:fib').includes('newer') && P.loadSolved().has('3sum'), 'restoring overwrites newer work');
  mem.set('algolab-exercise-code:q-1', '{"index.py":"python here"}');
  P.importProgress(backup, known);
  check(JSON.parse(mem.get('algolab-exercise-code:q-1'))['index.js'] === 'answer' && JSON.parse(mem.get('algolab-exercise-code:q-1'))['index.py'] === 'python here', 'a backup in one language does not join an answer in the other');
  const before = JSON.stringify([...mem]);
  check(refuses('nope') && refuses('null') && refuses('{"app":"other"}') && refuses('{"app":"algolab","version":99}'), 'a file that is not a backup is accepted');
  P.importProgress('{"app":"algolab","version":1,"solved":["__proto__","nope",7],"exercises":["constructor"],"lessons":{},"prep":[99,"4"],"quiz":{"heap":{"0":99,"x":1}},"code":{"nope":{"index.js":"x"},"chunk":{"evil.js":"x"}}}', known);
  check(before === JSON.stringify([...mem]), 'junk in a backup is saved');
  mem.clear(); for (const k of ['algolab-blind75', 'algolab-guide-done', 'algolab-quiz']) mem.set(k, '{broken');
  check(P.loadSolved().size === 0 && Object.keys(P.loadQuiz('array')).length === 0, 'damaged saved data is not ignored');
  delete globalThis.localStorage;
  // The 150-question lists: complete, without repeats, and every question solved in the guide.
  const { LISTS } = await js('lists.js');
  for (const l of LISTS) {
    const all = l.sections.flatMap((s) => s.slugs);
    if (all.length !== 150 || new Set(all).size !== 150) bad(`lists.js: ${l.name} has ${new Set(all).size} different questions, expected 150`);
    for (const s of all) if (!P.bySlug[s]?.n) bad(`lists.js: ${l.name}: ${s} is not in the guide`);
  }
  for (const p of PROBLEMS) if (!P.bySlug[p.slug]?.n) bad(`Blind 75: ${p.slug} is not in the guide`);
  console.log(`✓ lists: ${LISTS.map((l) => l.name).join(', ')} and the Blind 75 are all solved in the guide`);
  console.log(`✓ progress: ${P.CATALOG.length} different questions in ${P.QTOPICS.length} topics, saving and backups work`);
}

// ---- the pre-built pages: every address has one, every link leads to one, old links still work
{
  const B = await import(pathToFileURL(path.join(root, 'scripts/build-pages.mjs')).href);
  const R = await js('routes.js');
  const tools = { SITE: R.SITE, shell: (await js('ui/layout.js')).shell, ...(await js('seo.js')) };
  const pages = await B.buildPages(), known = new Set(pages.map((p) => p.path));
  const template = fs.readFileSync(path.join(root, 'web/index.html'), 'utf8');
  if (known.size !== pages.length) bad('build-pages: two pages have the same address');
  if (R.PREP_SLUGS.length !== GUIDE.topics.length || new Set(R.PREP_SLUGS).size !== R.PREP_SLUGS.length) bad(`routes.js: PREP_SLUGS needs one address for each of the ${GUIDE.topics.length} topics`);
  for (const key of ['title', 'description']) {
    const by = new Map();
    for (const p of pages) { if (!p[key] || /undefined|\[object/.test(p[key])) bad(`page ${p.path}: bad ${key}: ${p[key]}`); if (by.has(p[key])) bad(`pages ${by.get(p[key])} and ${p.path} have the same ${key}`); by.set(p[key], p.path); }
  }
  for (const p of pages) {
    const html = await B.renderPage(template, p, tools);
    if (html.includes('<!--head-->') || html.includes('<!--page-->')) bad(`page ${p.path}: template was not filled in`);
    for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"#]*)(?:#[^"]*)?"/g)) if (!known.has(href)) bad(`page ${p.path}: link to ${href}, which does not exist`);
    if (/href="#\//.test(html)) bad(`page ${p.path}: has an old "#/" link`);
    if ((html.match(/<h1[ >]/g) ?? []).length !== 1) bad(`page ${p.path}: needs exactly one <h1>`);
    const seen = new Set();
    for (const [, id] of html.matchAll(/<[a-z][^<>]*? id="([^"]+)"/g)) { if (seen.has(id)) bad(`page ${p.path}: the id "${id}" is used twice`); seen.add(id); }
  }
  for (const [hash, to] of [['#/', '/'], ['#/t/heap', '/lessons/heap'], ['#/pattern/dp', '/patterns/dp'], ['#/guide/q/1', '/questions/two-sum'], ['#/guide/part/9', '/guide/part/9'], ['#/prepare/6', '/prepare/two-pointers'], ['#/exercise/fib', '/exercises/fib'], ['#/blind75', '/blind-75'], ['#/bigo', '/big-o'], ['#/nope', '/'], ['#/guide/q/9999', '/guide']]) {
    if (R.fromHash(hash) !== to || !known.has(to)) bad(`routes.js: old address ${hash} leads to ${R.fromHash(hash)}, expected ${to}`);
  }
  // Links written in the app's own code.
  for (const f of fs.readdirSync(path.join(root, 'web/js'), { recursive: true }).filter((x) => x.endsWith('.js') && !/^(data|vendor)\//.test(x))) {
    const src = fs.readFileSync(path.join(root, 'web/js', f), 'utf8');
    if (/href="#\//.test(src)) bad(`${f}: has an old "#/" link`);
    for (const [, href] of src.matchAll(/href="(\/[^"$#]*)"/g)) if (!known.has(href)) bad(`${f}: link to ${href}, which does not exist`);
  }
  console.log(`✓ pages: ${pages.length} addresses, ${B.sitemap(pages, R.SITE).split('<loc>').length - 1} in the sitemap, all links resolve`);
}

// ---- roadmap and pattern guides: every reference leads somewhere, and the samples run
{
  const { STAGES, ROADMAP } = await js('roadmap-data.js');
  const { GUIDES, VARIANTS } = await js('pattern-guides.js');
  const numbers = new Set(ALL_QUESTIONS.map((q) => q.n)), exIds = new Set(EXERCISE_STAGES.flatMap((s) => s.items).map((e) => e.id));
  const before = new Set(), quiet = { console: { log() {}, info() {}, warn() {}, error() {} }, performance, setTimeout() {} };
  const samples = [];
  for (const t of ROADMAP) {
    const where = `roadmap ${t.slug}`;
    if (before.has(t.slug)) bad(`${where}: listed twice`);
    if (!STAGES.some((s) => s.id === t.stage)) bad(`${where}: unknown stage ${t.stage}`);
    // A prerequisite may sit later in the list (the page says so), but never in a circle.
    const needs = (slug, seen = new Set()) => (ROADMAP.find((x) => x.slug === slug)?.prereqs ?? []).some((p) => p === t.slug || (!seen.has(p) && needs(p, seen.add(p))));
    for (const p of t.prereqs) if (!ROADMAP.some((x) => x.slug === p)) bad(`${where}: unknown prerequisite ${p}`);
    if (needs(t.slug)) bad(`${where}: its prerequisites go round in a circle`);
    for (const id of [t.lesson, t.see, ...(t.also ?? [])]) if (id && !ids.has(id)) bad(`${where}: unknown lesson ${id}`);
    for (const id of t.patterns) if (!byId[id]) bad(`${where}: unknown pattern ${id}`);
    for (const n of t.questions) if (!numbers.has(n)) bad(`${where}: unknown question ${n}`);
    for (const id of t.exercises) if (!exIds.has(id)) bad(`${where}: unknown exercise ${id}`);
    if (t.prep && !GUIDE.topics.some((x) => x.n === t.prep)) bad(`${where}: unknown prepare topic ${t.prep}`);
    if (!t.intro || !t.idea?.length || !t.complexity?.length || !t.js || !t.py) bad(`${where}: intro, idea, complexity, js and py are all required`);
    try { vm.runInNewContext(t.js, quiet, { timeout: 10000 }); } catch (e) { bad(`${where}: JavaScript sample fails: ${e.message}`); }
    samples.push([where, t.py]);
    before.add(t.slug);
  }
  for (const p of PATTERNS) {
    const g = GUIDES[p.id];
    if (!g) { bad(`pattern-guides.js: nothing for ${p.id}`); continue; }
    for (const k of ['what', 'cost']) if (!g[k]) bad(`pattern-guides.js ${p.id}: missing ${k}`);
    for (const k of ['use', 'avoid', 'practice']) if (!g[k]?.length) bad(`pattern-guides.js ${p.id}: empty ${k}`);
    for (const n of [g.example, ...g.practice]) if (!numbers.has(n)) bad(`pattern-guides.js ${p.id}: unknown question ${n}`);
  }
  for (const [id, variants] of Object.entries(VARIANTS)) for (const v of variants) {
    const printed = [];
    try { vm.runInNewContext(v.js, { console: { log: (x) => printed.push(String(x)) } }, { timeout: 5000 }); } catch (e) { bad(`${id} "${v.name}": ${e.message}`); }
    if (printed.join() !== v.js.match(/\/\/ (\d+)\s*$/)?.[1]) bad(`${id} "${v.name}": prints ${printed.join()}, not what its comment says`);
    samples.push([`${id} ${v.name}`, v.py]);
  }
  if (!probe.error) for (const [name, code] of samples) {
    const r = spawnSync('python3', ['-I', '-c', 'import sys; exec(compile(sys.stdin.read(), "x", "exec"), {"__name__": "__main__"})'], { input: code, encoding: 'utf8', timeout: 20000 });
    if (r.status !== 0) bad(`${name}: Python sample fails: ${r.stderr.trim().split('\n').pop()}`);
  }
  console.log(`✓ roadmap: ${ROADMAP.length} topics, all links and samples good; ${Object.keys(GUIDES).length} pattern guides`);
}

// ---- question pages: the judge, the Python solutions, the walk-throughs and the study notes
{
  const { guideSpec } = await import(pathToFileURL(path.join(root, 'scripts/guide-tests.mjs')).href);
  const { judge } = await js('run/judge.js');
  const { trace } = await js('run/trace.js');
  const { walkFrames } = await js('viz/walk-frames.js');
  const load = async (n) => (await js(`data/q/${n}.js`)).default;
  const pyJobs = [];
  let checked = 0, walked = 0;
  for (const { n, title } of ALL_QUESTIONS) {
    const q = await load(n), where = `question ${n} (${title})`;
    const spec = guideSpec(n);
    if (spec.mode !== 'custom') {
      if (!q.ref) { bad(`${where}: no reference solution passes the judge`); continue; }
      const starter = judge({ spec, code: q.starter });
      if (!starter.fatal && starter.results.every((x) => x.passed)) bad(`${where}: the empty starter code passes`);
      checked++;
      const lines = q.walk.replace(/^const \{?.*require\(.*$/gm, '').replace(/^\n+|\s+$/g, '').split('\n');
      for (const c of spec.cases) {
        const args = spec.mode === 'class' ? c : c[0];
        const t = trace({ source: lines.join('\n'), names: q.ref, spec, args });
        if (t.error || !t.steps.length) { bad(`${where}: the walk-through fails: ${t.error || 'no steps'}`); break; }
        const frames = walkFrames(t, { lines, params: spec.params.split(',').map((x) => x.trim()).filter(Boolean), call: spec.fn });
        const broken = frames.find((f) => new Set(f.scene.nodes.map((x) => x.id)).size !== f.scene.nodes.length || f.scene.nodes.some((x) => !Number.isFinite(x.x) || !Number.isFinite(x.y)));
        if (broken) { bad(`${where}: the walk-through draws a broken picture`); break; }
        walked++;
      }
      if (!q.py) bad(`${where}: no Python solution (interview-guide/python/)`);
      else pyJobs.push({ where, n, spec, code: q.py, reference: null, custom: null });
      if (q.pyStarter) pyJobs.push({ where: `${where} starter`, n, spec, code: q.pyStarter, reference: null, custom: null, mustFail: true });
    } else if (q.py) pyJobs.push({ where, n, spec: null, code: q.py });
    else bad(`${where}: no Python solution (interview-guide/python/)`);
    if (!q.constraints.length || !q.observations.length || !q.edges.length) bad(`${where}: constraints, observations and edge cases are all required (interview-guide/extras-*.mjs)`);
  }
  console.log(`✓ judge: ${checked} questions, walk-throughs drawn for ${walked} inputs`);
  if (!probe.error) {
    const r = spawnSync('python3', ['-I', path.join(root, 'scripts/check-python.py'), path.join(root, 'web/py/judge.py')], { input: JSON.stringify(pyJobs), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 600000 });
    if (r.status !== 0) bad(`check-python.py failed: ${r.stderr.trim().split('\n').slice(-3).join(' ')}`);
    else {
      for (const line of JSON.parse(r.stdout)) bad(line);
      console.log(`✓ Python: ${pyJobs.filter((j) => !j.mustFail).length} solutions checked`);
    }
  }
}

// ---- warm-up exercises: the notes shown beside each one
for (const e of EXERCISE_STAGES.flatMap((s) => s.items)) {
  const m = (await js(`data/ex/${e.id}.js`)).default.meta;
  if (!m || !['Beginner', 'Intermediate', 'Advanced'].includes(m.level) || !m.examples?.length || !m.explanation || !m.time || !m.space) bad(`exercises/meta.mjs: ${e.id} needs level, examples, explanation, time and space`);
}

// ---- deploy config + entry files
const v = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
if (v.outputDirectory !== 'dist' || v.buildCommand !== 'node scripts/build-pages.mjs') bad('vercel.json: must build with scripts/build-pages.mjs and publish "dist"');
for (const f of ['web/index.html', 'web/css/style.css', 'web/js/app.js']) if (!fs.existsSync(path.join(root, f))) bad(`missing ${f}`);
// every relative import in web/js must resolve
for (const f of fs.readdirSync(path.join(root, 'web/js'), { recursive: true }).filter((x) => x.endsWith('.js') && !/^(data|vendor)\//.test(x))) {
  const src = fs.readFileSync(path.join(root, 'web/js', f), 'utf8');
  for (const m of src.matchAll(/(?:from\s+|import\(|new URL\()'(\.[^']+)'/g)) if (!fs.existsSync(path.resolve(root, 'web/js', path.dirname(f), m[1]))) bad(`${f}: import ${m[1]} not found`);
}

if (errors) { console.error(`\n${errors} problem(s) found`); process.exit(1); }
console.log('\nAll checks passed');
