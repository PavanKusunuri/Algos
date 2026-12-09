// CI validation for AlgoLab (no dependencies, Node 20+).
// Checks: every topic's animation frames, snippet tags, runnable JS playground code,
// pattern & Blind 75 data integrity, and vercel.json.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const js = (p) => import(pathToFileURL(path.join(root, 'web/js', p)).href);
let errors = 0;
const bad = (m) => { errors++; console.error('✗ ' + m); };

const { parseSnippet } = await js('kit.js');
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

// ---- deploy config + entry files
const v = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
if (v.outputDirectory !== 'web') bad('vercel.json: outputDirectory must be "web"');
for (const f of ['web/index.html', 'web/css/style.css', 'web/js/app.js']) if (!fs.existsSync(path.join(root, f))) bad(`missing ${f}`);
// every relative import in web/js must resolve
for (const f of fs.readdirSync(path.join(root, 'web/js'), { recursive: true }).filter((x) => x.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(root, 'web/js', f), 'utf8');
  for (const m of src.matchAll(/from\s+'(\.[^']+)'/g)) if (!fs.existsSync(path.resolve(root, 'web/js', path.dirname(f), m[1]))) bad(`${f}: import ${m[1]} not found`);
}

if (errors) { console.error(`\n${errors} problem(s) found`); process.exit(1); }
console.log('\nAll checks passed');
