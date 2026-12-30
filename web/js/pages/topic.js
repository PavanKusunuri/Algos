// One roadmap topic: what it is, what to know first, how to picture it, code, cost and practice.
import { esc, clip } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { crumbs } from '../ui/layout.js';
import { qrow, wireChecks, langTabs, wireLangTabs, wireCopy, pager } from '../ui/common.js';
import { TITLE, SITE, preparePath } from '../routes.js';
import { STAGES, ROADMAP, BY_SLUG, hubPath } from '../roadmap-data.js';
import { loadGuideDone, loadExercises } from '../progress.js';
import TOPICS from '../data/topics.js';
import thumbs from '../data/thumbs.js';
import guide from '../data/guide.js';
import patternData from '../data/patterns.js';
import exerciseStages from '../data/exercises.js';

const QBY = Object.fromEntries(guide.questions.map((q) => [q.n, q]));
const EBY = Object.fromEntries(exerciseStages.flatMap((s) => s.items).map((e) => [e.id, e]));
const PBY = Object.fromEntries(patternData.patterns.map((p) => [p.id, p]));
const lessonTitle = (id) => TOPICS.find((t) => t.id === id).title;

export async function load({ slug }) {
  return Object.hasOwn(BY_SLUG, slug) ? { t: BY_SLUG[slug] } : null;
}

const visual = (t) => {
  const lesson = t.see ?? t.lesson;
  const parts = [];
  if (lesson) parts.push(`<a class="vizlink" href="/lessons/${lesson}"><span class="pic">${thumbs[lesson]}</span><span class="vizlink-text"><b>Open the ${esc(lessonTitle(lesson))} visualization</b><span>Step through it, change the input, follow the code</span></span></a>`);
  if (t.explorer) parts.push(`<a class="btn" href="${t.explorer}">Open the Big-O explorer</a>`);
  if (t.also?.length) parts.push(`<p class="note">Also animated: ${t.also.map((id) => `<a href="/lessons/${id}">${esc(lessonTitle(id))}</a>`).join(', ')}.</p>`);
  return parts.join('');
};

export function view({ t }) {
  const i = ROADMAP.indexOf(t), stage = STAGES.find((s) => s.id === t.stage);
  const prev = ROADMAP[i - 1], next = ROADMAP[i + 1];
  const trail = [['Learn', '/learn'], [stage.title, `/learn#${stage.id}`], [t.name, hubPath(t.slug)]];
  const lessonIds = [t.see ?? t.lesson, ...(t.also ?? [])].filter(Boolean);
  const lessonDone = t.lesson ?? null;
  return {
    title: TITLE.topic(t),
    description: clip(`${t.name}: ${t.intro}`),
    active: 'learn',
    crumbs: trail,
    html: `${crumbs([...trail.slice(0, 2), [t.name]])}
    <header class="thead"><p class="eyebrow">Topic ${i + 1} of ${ROADMAP.length}</p><h1>${esc(t.name)}</h1>
      <ul class="meta"><li><span class="level level-${t.level.toLowerCase()}">${t.level}</span></li><li>${icon('clock')} about ${t.minutes} minutes</li><li>${stage.title}</li></ul>
      <p class="prereq"><b>Before this:</b> ${t.prereqs.length ? t.prereqs.map((s) => `<a href="${hubPath(s)}">${esc(BY_SLUG[s].name)}</a>${ROADMAP.indexOf(BY_SLUG[s]) > ROADMAP.indexOf(t) ? ' (further down the roadmap: read it first)' : ''}`).join(', ') : 'nothing, start here.'}</p></header>
    <div class="cols2">
      <div class="stack">
        <section class="block"><h2 class="h3">Introduction</h2><p>${esc(t.intro)}</p>
          <h3 class="h4">How to picture it</h3><ul>${t.idea.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
        <section aria-label="Implementation"><h2 class="h3">In JavaScript and Python</h2>${langTabs('impl', t.js, t.py)}</section>
      </div>
      <div class="stack">
        ${visual(t) ? `<section class="block"><h2 class="h3">See it</h2>${visual(t)}</section>` : ''}
        <section class="block"><h2 class="h3">Complexity</h2><table class="cx"><thead><tr><th scope="col">Operation</th><th scope="col">Cost</th></tr></thead><tbody>${t.complexity.map(([a, b]) => `<tr><th scope="row">${esc(a)}</th><td><code>${esc(b)}</code></td></tr>`).join('')}</tbody></table></section>
        ${t.patterns.length || t.prep ? `<section class="block"><h2 class="h3">Go further</h2><ul class="linklist">${t.prep ? `<li><a href="${preparePath(t.prep)}">What to know before the questions: ${esc(guide.topics[t.prep - 1].title)}</a></li>` : ''}${t.patterns.map((p) => `<li><a href="/patterns/${p}">${esc(PBY[p].name)} pattern</a></li>`).join('')}</ul></section>` : ''}
      </div>
    </div>
    ${t.questions.length || t.exercises.length ? `<section class="sec" aria-labelledby="h-practice"><h2 id="h-practice">Practise</h2>
      ${t.exercises.length ? `<h3 class="h4">Warm-up exercises</h3><ul class="chiplist">${t.exercises.map((id) => `<li><a class="lchip" data-ex="${id}" href="/exercises/${id}">${esc(EBY[id].title)}</a></li>`).join('')}</ul>` : ''}
      ${t.questions.length ? `<h3 class="h4">Interview questions</h3><div class="qlist" id="tq">${t.questions.map((n) => qrow(QBY[n], new Set())).join('')}</div>` : ''}</section>` : ''}
    ${pager(prev ? [hubPath(prev.slug), 'Previous topic', prev.name] : ['/learn', 'Back', 'Roadmap'], next ? [hubPath(next.slug), 'Next topic', next.name] : ['/guide', 'Next', 'Interview guide'])}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: t.name, description: clip(t.intro), url: SITE + hubPath(t.slug), educationalLevel: t.level, timeRequired: `PT${t.minutes}M`, learningResourceType: lessonIds.length || lessonDone ? ['Lesson', 'Interactive visualization'] : 'Lesson', inLanguage: 'en', isAccessibleForFree: true }],
  };
}

export function mount(root) {
  wireLangTabs(root);
  wireCopy(root);
  const done = loadGuideDone(), exDone = loadExercises();
  root.querySelectorAll('[data-ex]').forEach((a) => { if (exDone.has(a.dataset.ex)) { a.classList.add('on'); a.insertAdjacentHTML('beforeend', ' <span aria-label="done">✓</span>'); } });
  const list = root.querySelector('#tq');
  if (!list) return;
  list.querySelectorAll('.chk').forEach((b) => { const on = done.has(+b.dataset.q); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.closest('.qrow').classList.toggle('done', on); });
  wireChecks(list, done);
}
