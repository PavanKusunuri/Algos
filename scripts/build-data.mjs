// Writes web/js/data/: the site's content, split so that a page downloads only what it shows.
// The folder is generated (and ignored by git). build-pages.mjs runs this first; run it yourself
// before serving web/ directly.
//
//   node scripts/build-data.mjs
//
//   facts.js        counts shown on the home page
//   topics.js       the lessons, without their code (menus, cards, progress)
//   thumbs.js       a still picture of each lesson, as SVG
//   roadmap.js      the roadmap's topic names and levels
//   patterns.js     the pattern names, categories and clues
//   guide.js        every question's title, difficulty and pattern, and the study order
//   parts/N.js      one guide part's introduction and notes
//   q/N.js          one question: statement, hints, approaches, code, test cases
//   prep.js         the "Prepare first" topics
//   exercises.js    the warm-up exercises' titles and levels
//   ex/ID.js        one exercise: files, tests, hints, solutions
//   search.js       the index behind the search box
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildContent } from './build-content.mjs';
import { guideSpec, referenceNames, walkSource } from './guide-tests.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web/js');
const OUT = path.join(WEB, 'data');
const load = (file) => import(pathToFileURL(file).href);
const optional = async (file) => (fs.existsSync(file) ? (await load(file)).default : null);

/** Lessons in the order they are listed and paged through. */
export const LESSONS = ['array', 'linkedlist', 'stack', 'queue', 'hashtable', 'bst', 'heap', 'graph', 'sorting', 'binarysearch', 'recursion', 'dijkstra', 'dp', 'twosum', 'twopointers', 'slidingwindow', 'fastslow', 'prefixsum', 'monostack', 'mergeintervals', 'cyclicsort', 'toposort', 'unionfind', 'backtracking', 'greedy', 'bitmanip', 'trie', 'grid'];

const plain = (html) => String(html).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** Python solutions, one file per guide part: sections start with a "# %% <number>" line. */
function pythonSolutions() {
  const dir = path.join(ROOT, 'interview-guide/python');
  const out = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter((x) => /^part\d+\.py$/.test(x)).sort()) {
    const chunks = fs.readFileSync(path.join(dir, f), 'utf8').split(/^# %% (\d+)[^\n]*\n/m);
    for (let i = 1; i < chunks.length; i += 2) out[+chunks[i]] = chunks[i + 1].replace(/\s+$/, '') + '\n';
  }
  return out;
}

/** Constraints, observations and edge cases per question (interview-guide/extras-*.mjs). */
async function extras() {
  const out = {};
  for (let k = 1; k <= 4; k++) Object.assign(out, (await optional(path.join(ROOT, `interview-guide/extras-${k}.mjs`))) || {});
  return out;
}

/** The JavaScript approaches shown for each question, as runnable source (last one is the best). */
function jsBlocks(parts) {
  const out = {};
  for (const p of parts) {
    const md = fs.readFileSync(path.join(ROOT, 'interview-guide', p.file), 'utf8').replace(/\r\n/g, '\n');
    for (const section of md.split(/^(?=## )/m)) {
      const n = +section.match(/^## (\d+)\. /)?.[1];
      if (n) out[n] = [...section.matchAll(/```js\n([\s\S]*?)```/g)].map((m) => m[1].replace(/\s+$/, ''));
    }
  }
  return out;
}

/** Up to six other questions that practise the same idea, easiest first. */
function relatedTo(q, all) {
  const key = (p) => p.toLowerCase().split(/[,(+/]/)[0].trim();
  const score = (o) => (key(o.pattern) === key(q.pattern) ? 4 : 0) + o.topics.filter((t) => q.topics.includes(t)).length + (o.group === q.group ? 1 : 0);
  const rank = { Easy: 0, Medium: 1, Hard: 2 };
  return all.filter((o) => o.n !== q.n).map((o) => [score(o), o]).filter(([s]) => s >= 2)
    .sort((a, b) => b[0] - a[0] || Math.abs(rank[a[1].difficulty] - rank[q.difficulty]) - Math.abs(rank[b[1].difficulty] - rank[q.difficulty]) || Math.abs(a[1].n - q.n) - Math.abs(b[1].n - q.n))
    .slice(0, 6).sort((a, b) => rank[a[1].difficulty] - rank[b[1].difficulty] || a[1].n - b[1].n).map(([, o]) => o.n);
}

/** A small fixed-seed generator, so the pictures are the same on every build. */
function seeded(seed, fn) {
  const real = Math.random;
  let a = seed >>> 0;
  Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = real; }
}

/** One picture per lesson, taken part-way through its first operation so something is happening. */
export function thumbnailScene(topic, index = 0) {
  return seeded(index + 7, () => {
    const inst = topic.create(), op = topic.thumb?.op ?? topic.ops[0];
    const id = typeof op === 'string' ? op : op.id;
    const spec = topic.ops.find((o) => o.id === id);
    const args = Object.fromEntries(spec.args.map((a) => [a.n, inst.defaults?.[a.n]?.() ?? a.d]));
    const frames = inst.run(id, args);
    return frames[Math.floor((frames.length - 1) * (topic.thumb?.at ?? 0.65))].scene;
  });
}

/** The empty Python function or class an answer starts from. Custom-tested questions have none. */
function pythonStarter(spec) {
  if (!spec || spec.mode === 'custom') return null;
  const args = (list) => list.split(',').map((a) => a.trim()).filter(Boolean);
  if (spec.mode === 'class') {
    const methods = spec.starter.map((line) => {
      const [, name, params] = line.match(/^(\w+)\((.*)\)$/);
      return `    def ${name === 'constructor' ? '__init__' : name}(${['self', ...args(params)].join(', ')}):\n        pass`;
    });
    return `class ${spec.fn}:\n${methods.join('\n\n')}\n`;
  }
  const kinds = new Set([...(spec.in ?? []), spec.out].filter(Boolean));
  const note = `${kinds.has('list') ? '# Lists are ListNode objects with .val and .next\n' : ''}${kinds.has('tree') ? '# Trees are TreeNode objects with .val, .left and .right\n' : ''}`;
  if (spec.mode === 'pair') {
    const [a, b] = spec.fn.split('+');
    return `${note}def ${a}(${args(spec.params).join(', ')}):\n    pass\n\n\ndef ${b}(text):\n    pass\n`;
  }
  return `${note}def ${spec.fn}(${args(spec.params).join(', ')}):\n    pass\n`;
}

export async function writeData() {
  const { GUIDE, EXERCISE_STAGES } = buildContent();
  const { PATTERNS, CATEGORIES, CLUES } = await load(path.join(WEB, 'patterns-data.js'));
  const { QTOPICS, CATALOG } = await load(path.join(WEB, 'progress.js'));
  const { PREP_SLUGS, questionPath, preparePath } = await load(path.join(WEB, 'routes.js'));
  const { STAGES, ROADMAP, hubPath } = await load(path.join(WEB, 'roadmap-data.js'));
  const exMeta = (await optional(path.join(ROOT, 'exercises/meta.mjs'))) || {};
  const py = pythonSolutions(), more = await extras(), js = jsBlocks(GUIDE.parts);

  const lessons = [];
  const found = fs.readdirSync(path.join(WEB, 'topics')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
  const unlisted = found.filter((id) => !LESSONS.includes(id));
  if (unlisted.length) throw new Error(`build-data: add ${unlisted.join(', ')} to LESSONS`);
  for (const id of LESSONS) lessons.push((await load(path.join(WEB, 'topics', `${id}.js`))).default);

  fs.rmSync(OUT, { recursive: true, force: true });
  for (const d of ['parts', 'q', 'ex']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  const write = (file, data) => fs.writeFileSync(path.join(OUT, file), `export default ${JSON.stringify(data)};\n`);

  const topics = lessons.map((t) => ({ id: t.id, group: t.group, title: t.title, icon: t.icon, color: t.color, tagline: t.tagline, ops: t.ops.map((o) => o.label), cost: t.complexity[0][1], quiz: t.quiz.map((q) => q.o.length) }));
  write('topics.js', topics);
  // Just enough for menus and cards, so most pages need not download the full text.
  write('roadmap.js', { stages: STAGES, topics: ROADMAP.map((t) => ({ slug: t.slug, name: t.name, stage: t.stage, level: t.level, minutes: t.minutes, lesson: t.lesson, prereqs: t.prereqs })) });
  write('patterns.js', { categories: CATEGORIES, clues: CLUES, patterns: PATTERNS.map((p) => ({ id: p.id, name: p.name, cat: p.cat, lesson: p.lesson ?? null })) });
  const { sceneToSVG } = await load(path.join(WEB, 'viz/thumbnail.js'));
  write('thumbs.js', Object.fromEntries(lessons.map((t, i) => [t.id, sceneToSVG(thumbnailScene(t, i))])));

  // The guide, in study order.
  const parts = GUIDE.path.map((n) => GUIDE.parts.find((p) => p.n === n));
  const topicOf = Object.fromEntries(CATALOG.filter((c) => c.n).map((c) => [c.n, QTOPICS.indexOf(c.topic)]));
  const questions = parts.flatMap((p) => p.items.filter((x) => x.type === 'question').map((q) => ({ ...q, part: p.n, group: topicOf[q.n] })));
  const exercises = EXERCISE_STAGES.flatMap((s) => s.items);
  write('guide.js', {
    path: GUIDE.path,
    parts: parts.map((p) => ({ n: p.n, subtitle: p.subtitle, intro: p.intro, questions: questions.filter((q) => q.part === p.n).map((q) => q.n) })),
    questions: questions.map((q) => ({ n: q.n, title: q.title, difficulty: q.difficulty, pattern: q.pattern, part: q.part, group: q.group })).sort((a, b) => a.n - b.n),
    groups: QTOPICS,
    topics: GUIDE.topics.map((t) => ({ n: t.n, title: t.title, practise: t.practise })),
  });
  for (const p of parts) write(`parts/${p.n}.js`, { sections: p.items.filter((x) => x.type === 'section').map(({ title, html }) => ({ title, html })) });

  const { judge } = await load(path.join(WEB, 'run/judge.js'));
  for (const q of questions) {
    const spec = guideSpec(q.n), x = more[q.n] || {};
    const ref = referenceNames(spec, js[q.n], judge);
    write(`q/${q.n}.js`, {
      n: q.n, title: q.title, difficulty: q.difficulty, pattern: q.pattern, part: q.part, statement: q.statement, html: q.html, choose: q.choose,
      learn: q.learn, hints: q.hints, approaches: q.approaches, topics: q.topics, related: relatedTo(q, questions),
      js: js[q.n], py: py[q.n] ?? null, spec, ref, walk: walkSource(spec, js[q.n], ref, judge), starter: q.test?.starter ?? null, pyStarter: pythonStarter(spec), files: q.test?.files ?? {}, tests: q.test?.tests ?? null,
      constraints: x.c ?? [], observations: x.o ?? [], edges: x.e ?? [],
    });
  }

  write('prep.js', { intro: GUIDE.prepIntro, topics: GUIDE.topics });

  const stages = EXERCISE_STAGES.map((s) => ({ id: s.id, title: s.title, learn: s.learn, items: s.items.map((e) => ({ id: e.id, title: e.title, level: exMeta[e.id]?.level ?? null, editable: e.editable })) }));
  write('exercises.js', stages);
  for (const s of EXERCISE_STAGES) for (const e of s.items) write(`ex/${e.id}.js`, { ...e, meta: exMeta[e.id] ?? null });

  const byDifficulty = Object.fromEntries(['Easy', 'Medium', 'Hard'].map((d) => [d, questions.filter((q) => q.difficulty === d).length]));
  const facts = { lessons: topics.length, questions: questions.length, patterns: PATTERNS.length, exercises: exercises.length, prep: GUIDE.topics.length, roadmap: ROADMAP.length, byDifficulty };
  write('facts.js', facts);

  // Search: [type, title, detail, address, extra words].
  const search = [
    ...ROADMAP.map((t) => ['Topic', t.name, t.intro, hubPath(t.slug), `${t.level} roadmap learn`]),
    ...topics.map((t) => ['Visualization', t.title, t.tagline, `/lessons/${t.id}`, `${t.group} lesson animation ${t.ops.join(' ')}`]),
    ...PATTERNS.map((p) => ['Pattern', p.name, plain(p.tagline), `/patterns/${p.id}`, p.signals.join(' ')]),
    ...questions.map((q) => ['Question', q.title, `${q.difficulty} · ${q.pattern}`, questionPath(q.n), '']),
    ...exercises.map((e) => ['Exercise', e.title, e.directions.replace(/^-+ Directions\s*/, '').replace(/\s+/g, ' ').slice(0, 110), `/exercises/${e.id}`, '']),
    ...GUIDE.topics.map((t) => ['Prepare', t.title, 'What to know before the questions', preparePath(t.n), PREP_SLUGS[t.n - 1].replace(/-/g, ' ')]),
    ['Page', 'DSA roadmap', 'Every topic in order, from fundamentals to graph algorithms', '/learn', 'learn path curriculum'],
    ['Page', 'Visualizations', 'All interactive animations', '/visualizations', 'animation visualize'],
    ['Page', 'Interview guide', 'Questions by part, difficulty and topic', '/guide', 'dashboard questions'],
    ['Page', 'Big-O explorer', 'Compare growth rates', '/big-o', 'complexity time space'],
    ['Page', 'My progress', 'What is done and what is next', '/progress', 'backup restore'],
    ['Page', 'Blind 75', 'The classic list with hints', '/blind-75', 'tracker'],
    ['Page', 'NeetCode 150', 'Every question solved and explained', '/neetcode-150', 'list'],
    ['Page', 'Top Interview 150', 'Every question solved and explained', '/top-interview-150', 'list leetcode'],
    ['Page', 'Warm-up exercises', 'Small coding exercises with tests', '/exercises', 'practice'],
  ];
  write('search.js', search);
  return { GUIDE, EXERCISE_STAGES, facts, questions };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { facts } = await writeData();
  console.log(`Wrote web/js/data/: ${facts.lessons} lessons, ${facts.questions} questions, ${facts.exercises} exercises`);
}
