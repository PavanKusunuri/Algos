// One pattern, the same shape for all of them: what it is, when (and when not) to use it, how to
// recognise it, a picture, a template, a worked example, mistakes, cost and practice.
import { $, $$, clip, plain } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { badge, langTabs, wireLangTabs, wireCopy, pager, qrow, wireChecks } from '../ui/common.js';
import { playerHTML, Player } from '../viz/player.js';
import { codeFor, loadTopic, opLabel, defaultArgs } from '../viz/run.js';
import { TITLE, SITE, questionPath } from '../routes.js';
import { PATTERNS, CATEGORIES, byId } from '../patterns-data.js';
import { GUIDES, VARIANTS } from '../pattern-guides.js';
import { PROBLEMS } from '../blind75-data.js';
import { bySlug, loadGuideDone } from '../progress.js';
import guide from '../data/guide.js';
import topicList from '../data/topics.js';

const QBY = Object.fromEntries(guide.questions.map((q) => [q.n, q]));
// The operation of each lesson that shows the pattern best (default: its first one).
const DEMO = { 'll-reversal': 'reverse', 'top-k': 'extract', 'k-way-merge': 'extract', 'two-heaps': 'insert', 'tree-bfs': 'levelorder', 'tree-dfs': 'inorder', 'divide-conquer': 'merge', 'stack-matching': 'balanced', 'graph-traversal': 'bfs', 'merge-intervals': 'merge', 'fast-slow': 'cycle', hashing: 'count' };

export async function load({ id }) {
  if (!Object.hasOwn(byId, id)) return null;
  const p = byId[id], g = GUIDES[id];
  return { p, g, example: (await import(`../data/q/${g.example}.js`)).default };
}

const lessonTitle = (id) => topicList.find((t) => t.id === id).title;

export function view({ p, g, example }) {
  const i = PATTERNS.indexOf(p), prev = PATTERNS[i - 1], next = PATTERNS[i + 1];
  const family = CATEGORIES.find(([id]) => id === p.cat)[1];
  const blind = PROBLEMS.filter((x) => x.patterns.includes(p.id));
  const extra = blind.filter((x) => !g.practice.includes(bySlug[x.slug]?.n) && bySlug[x.slug]?.n !== g.example);
  const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const trail = [['Patterns', '/patterns'], [p.name, `/patterns/${p.id}`]];
  return {
    title: TITLE.pattern(p),
    description: clip(`${p.name} pattern: ${plain(g.what)}`),
    active: 'patterns',
    crumbs: trail,
    html: `${crumbs([['Patterns', '/patterns'], [p.name]])}
    <header class="thead"><p class="eyebrow">${family}</p><h1>${p.name} pattern</h1><p>${p.tagline}</p>
      <ul class="meta"><li>Time <code>${p.time}</code></li><li>Space <code>${p.space}</code></li></ul>
      <nav class="jump" aria-label="On this page">${[['what', 'What it is'], ['when', 'When to use it'], ['see', 'See it'], ['code', 'Template'], ['example', 'Example'], ['mistakes', 'Mistakes'], ['cost', 'Cost'], ['practice', 'Practice']].map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')}</nav></header>
    <div class="cols2 even">
      <section class="block" id="what" tabindex="-1"><h2 class="h3">What it is</h2><p>${g.what}</p><p>${p.idea}</p></section>
      <section class="block"><h2 class="h3">How to recognise it</h2><p class="note">Words and shapes in the problem statement that point here.</p>${list(p.signals)}</section>
    </div>
    <div class="cols2 even" id="when" tabindex="-1">
      <section class="block good-edge"><h2 class="h3">Use it when</h2>${list(g.use)}</section>
      <section class="block bad-edge"><h2 class="h3">Do not use it when</h2>${list(g.avoid)}</section>
    </div>
    ${VARIANTS[p.id] ? `<section aria-labelledby="h-var"><h2 id="h-var">Fixed or variable?</h2>${VARIANTS[p.id].map((v, k) => `<div class="block variant"><h3 class="h4">${v.name}</h3><p>${v.text}</p>${langTabs(`var${k}`, v.js, v.py)}</div>`).join('')}</section>` : ''}
    <section id="see" tabindex="-1" aria-labelledby="h-see"><h2 id="h-see">See it move</h2>
      <p class="lede">From the <a href="/lessons/${p.lesson}">${lessonTitle(p.lesson)} lesson</a>. Open the lesson to try your own input.</p>
      ${playerHTML({ id: 'patviz', label: `${p.name}: animation` })}</section>
    <section id="code" tabindex="-1" aria-labelledby="h-code"><h2 id="h-code">Reusable template</h2>${langTabs('tpl', p.js, p.py)}
      <div class="block"><h3 class="h4">Walking through it</h3><ol class="steps">${p.example.map((s) => `<li>${s}</li>`).join('')}</ol></div></section>
    <section id="example" tabindex="-1" aria-labelledby="h-exq"><h2 id="h-exq">In a real question: <a href="${questionPath(example.n)}">${example.title}</a> ${badge(example.difficulty)}</h2>
      <div class="block md">${example.statement}<p><b>Approach:</b> ${example.approaches.at(-1)[1]}</p></div>
      ${example.py ? langTabs('ex', example.walk, example.py) : ''}
      <p class="more"><a href="${questionPath(example.n)}">Try it yourself first, with tests</a></p></section>
    <div class="cols2 even">
      <section class="block" id="mistakes" tabindex="-1"><h2 class="h3">Common mistakes</h2>${list(p.pitfalls)}</section>
      <section class="block" id="cost" tabindex="-1"><h2 class="h3">Complexity</h2><p>${g.cost}</p></section>
    </div>
    <section id="practice" tabindex="-1" aria-labelledby="h-pr"><h2 id="h-pr">Practice</h2>
      <div class="qlist" id="plist">${g.practice.map((n) => qrow(QBY[n], new Set())).join('')}</div>
      ${extra.length ? `<h3 class="h5">More from the Blind 75</h3><ul class="chiplist">${extra.map((x) => (bySlug[x.slug]?.n ? `<li><a class="lchip" href="${questionPath(bySlug[x.slug].n)}">${x.title}</a></li>` : `<li><a class="lchip" href="https://leetcode.com/problems/${x.slug}/" target="_blank" rel="noopener noreferrer">${x.title} ↗</a></li>`)).join('')}</ul>` : ''}</section>
    ${pager(prev ? [`/patterns/${prev.id}`, 'Previous pattern', prev.name] : ['/patterns', 'Back', 'All patterns'], next ? [`/patterns/${next.id}`, 'Next pattern', next.name] : ['/blind-75', 'Next', 'Blind 75 tracker'])}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: `${p.name} pattern`, description: clip(plain(g.what)), url: `${SITE}/patterns/${p.id}`, learningResourceType: 'Lesson', inLanguage: 'en', isAccessibleForFree: true }],
  };
}

export function mount(root, { p }) {
  wireLangTabs(root);
  wireCopy(root);
  const done = loadGuideDone();
  $$('#plist .chk', root).forEach((b) => { const on = done.has(+b.dataset.q); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.closest('.qrow').classList.toggle('done', on); });
  wireChecks($('#plist', root), done);

  let player = null, dead = false, io = null;
  const start = async () => {
    const T = await loadTopic(p.lesson);
    if (dead) return;
    player = new Player($('#patviz', root), { pauseOffscreen: true });
    const inst = T.create(), op = DEMO[p.id] && T.ops.some((o) => o.id === DEMO[p.id]) ? DEMO[p.id] : T.ops[0].id;
    player.setCode(codeFor(T, op), opLabel(T, op));
    try { player.load(inst.run(op, defaultArgs(T, inst, op))); } catch { player.load([{ scene: inst.scene(), msg: `Open the ${T.title} lesson to run it.` }]); }
  };
  const box = $('#see', root);
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '500px' });
    io.observe(box);
  } else start();
  return () => { dead = true; io?.disconnect(); player?.destroy(); };
}
