// "Prepare first": the short topics that interview questions take for granted.
import { $, $$, esc, clip } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { qrow, wireChecks, wireCopy, pager, progressBar } from '../ui/common.js';
import { TITLE, preparePath, prepareNumber } from '../routes.js';
import { loadGuideDone, loadExercises, loadPrep, setPrep } from '../progress.js';
import prep from '../data/prep.js';
import guide from '../data/guide.js';
import exerciseStages from '../data/exercises.js';

const QBY = Object.fromEntries(guide.questions.map((q) => [q.n, q]));
const EBY = Object.fromEntries(exerciseStages.flatMap((s) => s.items).map((e) => [e.id, e]));

export async function load({ slug }) {
  if (slug === undefined) return { topic: null };
  const n = prepareNumber(slug);
  return n ? { topic: prep.topics.find((t) => t.n === n) } : null;
}

function hubView() {
  const row = (t) => `<div class="qrow" data-t="${t.n}"><button type="button" class="chk" data-ready="${t.n}" aria-pressed="false" aria-label="Mark ${esc(t.title)} as ready">✓</button>
    <span class="bn">${t.n}</span><div class="qt"><a href="${preparePath(t.n)}">${esc(t.title)}</a><small>${t.practise.length} practice questions</small></div></div>`;
  const groups = [['Arrays and strings', prep.topics.filter((t) => t.n <= 13)], ['The rest, in short', prep.topics.filter((t) => t.n > 13)]];
  return {
    title: TITLE.prepare,
    description: `${prep.topics.length} short topics that coding interview questions take for granted, each with the idea in plain words, code to know by heart and quick checks.`,
    active: 'interview',
    crumbs: [['Prepare first', '/prepare']],
    html: `${crumbs([['Interview guide', '/guide'], ['Prepare first']])}
    <header class="thead"><h1>What to know before the questions</h1>
      <p>Most people who get stuck are not bad at problem solving. They are missing one small idea the question takes for granted. Learn those here, check yourself, then solve questions that use them.</p></header>
    <div class="cols2">
      <div class="stack">${prep.intro.map((s) => `<section class="block md"><h2 class="h3">${esc(s.title)}</h2>${s.html}</section>`).join('')}</div>
      <div class="stack"><section class="block"><h2 class="h3">The topics</h2><div class="prog" id="pprog">${progressBar(0, prep.topics.length, 'ready')}</div>
        ${groups.map(([name, ts]) => `<h3 class="h5">${name}</h3><div class="qlist">${ts.map(row).join('')}</div>`).join('')}</section></div>
    </div>`,
  };
}

function topicView(t) {
  const prev = prep.topics[t.n - 2], next = prep.topics[t.n];
  return {
    title: TITLE.prepareTopic(t),
    description: clip(`${t.title}: ${t.html}`),
    active: 'interview',
    crumbs: [['Prepare first', '/prepare'], [t.title, preparePath(t.n)]],
    html: `${crumbs([['Interview guide', '/guide'], ['Prepare first', '/prepare'], [t.title]])}
    <header class="thead"><p class="eyebrow">Topic ${t.n} of ${prep.topics.length}</p><h1>${esc(t.title)}</h1></header>
    <div class="cols2 prep">
      <div class="stack">
        <div class="block md">${t.html}</div>
        <section class="block"><h2 class="h3">Check yourself</h2><p class="note">Say your answer out loud, then open it.</p>${t.checks.map((c) => `<details class="check"><summary>${c.q}</summary><p>${c.a}</p></details>`).join('')}</section>
        <section class="block readybox"><h2 class="h3">You are ready when</h2><p>${t.ready.charAt(0).toUpperCase() + t.ready.slice(1)}</p><button type="button" class="btn sm-btn" id="pready" aria-pressed="false">I'm ready</button></section>
      </div>
      <div class="stack">
        ${t.warm.length ? `<section class="block"><h2 class="h3">Warm up</h2><ul class="chiplist">${t.warm.map((id) => `<li><a class="lchip" data-ex="${id}" href="/exercises/${id}">${esc(EBY[id].title)}</a></li>`).join('')}</ul></section>` : ''}
        <section class="block"><h2 class="h3">See it move</h2><p>${t.see}</p></section>
        <section class="block"><h2 class="h3">Then solve these, in order</h2><div class="qlist" id="plist">${t.practise.map((n) => qrow(QBY[n], new Set())).join('')}</div></section>
      </div>
    </div>
    ${pager(prev ? [preparePath(prev.n), 'Previous topic', prev.title] : ['/prepare', 'Back', 'All topics'], next ? [preparePath(next.n), 'Next topic', next.title] : ['/guide', 'Finished', 'Interview guide'])}`,
  };
}

export const view = ({ topic }) => (topic ? topicView(topic) : hubView());

export function mount(root, { topic: t }) {
  wireCopy(root);
  if (!t) {
    const draw = () => {
      const ready = loadPrep();
      $$('[data-ready]', root).forEach((b) => { const on = ready.has(+b.dataset.ready); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.closest('.qrow').classList.toggle('done', on); });
      $('#pprog', root).innerHTML = progressBar(prep.topics.filter((x) => ready.has(x.n)).length, prep.topics.length, 'ready');
    };
    $$('[data-ready]', root).forEach((b) => (b.onclick = () => { setPrep(+b.dataset.ready, !loadPrep().has(+b.dataset.ready)); draw(); }));
    draw();
    return;
  }
  const done = loadGuideDone(), exDone = loadExercises();
  $$('#plist .chk', root).forEach((b) => { const on = done.has(+b.dataset.q); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.closest('.qrow').classList.toggle('done', on); });
  wireChecks($('#plist', root), done);
  $$('[data-ex]', root).forEach((a) => { if (exDone.has(a.dataset.ex)) { a.classList.add('on'); a.insertAdjacentHTML('beforeend', ' <span aria-label="done">✓</span>'); } });
  const btn = $('#pready', root);
  const show = () => { const on = loadPrep().has(t.n); btn.textContent = on ? '✓ Ready (undo)' : "I'm ready"; btn.setAttribute('aria-pressed', on); };
  btn.onclick = () => { setPrep(t.n, !loadPrep().has(t.n)); show(); };
  show();
}
