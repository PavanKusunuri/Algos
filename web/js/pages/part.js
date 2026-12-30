// One part of the guide: its introduction and notes, and its questions.
import { $, $$, esc, clip } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { qrow, wireChecks, wireCopy, pager, diffSummary, progressBar } from '../ui/common.js';
import { TITLE } from '../routes.js';
import { STAGE_NAMES, stageOf, studyOrder } from '../stages.js';
import { loadGuideDone } from '../progress.js';
import guide from '../data/guide.js';

const QUESTIONS = studyOrder(guide);

export async function load({ n }) {
  const part = guide.parts.find((p) => String(p.n) === n);
  return part ? { part, ...(await import(`../data/parts/${part.n}.js`)).default } : null;
}

export function view({ part: p, sections }) {
  const qs = QUESTIONS.filter((q) => q.part === p.n), at = guide.parts.indexOf(p), prev = guide.parts[at - 1], next = guide.parts[at + 1];
  return {
    title: TITLE.part(p),
    description: clip(`${p.subtitle}. ${p.intro}`),
    active: 'interview',
    crumbs: [['Interview guide', '/guide'], [STAGE_NAMES[p.n], `/guide/part/${p.n}`]],
    html: `${crumbs([['Interview guide', '/guide'], [STAGE_NAMES[p.n]]])}
    <header class="thead"><p class="eyebrow">Stage ${stageOf(guide, p.n)} of the learning path · Part ${p.n}</p><h1>${STAGE_NAMES[p.n]}</h1>
      <p>${esc(p.subtitle)}. ${qs.length} questions: ${diffSummary(qs)}.</p></header>
    <div class="cols2">
      <div class="stack"><div class="block md">${p.intro}</div>${sections.map((s) => `<section class="block md"><h2 class="h3">${esc(s.title)}</h2>${s.html}</section>`).join('')}</div>
      <div class="stack"><section class="block sticky"><h2 class="h3">Questions in this part</h2><div class="prog" id="pprog">${progressBar(0, qs.length)}</div><div class="qlist" id="plist">${qs.map((q) => qrow(q, new Set())).join('')}</div></section></div>
    </div>
    ${pager(prev ? [`/guide/part/${prev.n}`, 'Previous stage', STAGE_NAMES[prev.n]] : ['/exercises', 'Before this', 'Warm-up exercises'], next ? [`/guide/part/${next.n}`, 'Next stage', STAGE_NAMES[next.n]] : ['/guide', 'Done', 'Back to the guide'])}`,
  };
}

export function mount(root, { part: p }) {
  const done = loadGuideDone(), qs = QUESTIONS.filter((q) => q.part === p.n);
  const stats = () => ($('#pprog', root).innerHTML = progressBar(qs.filter((q) => done.has(q.n)).length, qs.length));
  $$('#plist .chk', root).forEach((b) => { const on = done.has(+b.dataset.q); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.closest('.qrow').classList.toggle('done', on); });
  wireChecks($('#plist', root), done, stats);
  stats();
  wireCopy(root);
}
