// The interview guide: where you are (totals, difficulty, topics), what comes next, the order to
// study in, and every question with filters.
import { $, $$, esc, store } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { badge, qrow, wireChecks, diffSummary } from '../ui/common.js';
import { TITLE, SITE, questionPath } from '../routes.js';
import { STAGE_NAMES, stageOf, studyOrder } from '../stages.js';
import { loadGuideDone, loadExercises } from '../progress.js';
import guide from '../data/guide.js';
import facts from '../data/facts.js';

export const load = async () => ({});

const QUESTIONS = studyOrder(guide);
const LEVELS = ['Easy', 'Medium', 'Hard'];
const bar = (label) => `<div class="pbar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuenow="0"><i></i></div>`;

const dashboard = () => `<section class="block dash" aria-labelledby="h-dash">
  <h2 id="h-dash" class="h3">Your progress</h2>
  <dl class="statrow">
    <div><dt>Questions</dt><dd>${QUESTIONS.length}</dd></div>
    <div><dt>Completed</dt><dd id="d-done">0</dd></div>
    <div><dt>Remaining</dt><dd id="d-left">${QUESTIONS.length}</dd></div>
  </dl>
  <div class="bars" id="d-levels">${LEVELS.map((d) => `<div class="ps" data-level="${d}"><span>${d}</span>${bar(`${d} questions completed`)}<b>0/${facts.byDifficulty[d]}</b></div>`).join('')}</div>
  <p class="nextup" id="d-next">Start with <a href="${questionPath(QUESTIONS[0].n)}">${esc(QUESTIONS[0].title)}</a> ${badge(QUESTIONS[0].difficulty)}</p>
</section>`;

const topics = () => `<section class="block" aria-labelledby="h-topics">
  <h2 id="h-topics" class="h3">By topic</h2><p class="note">Pick a topic to list its questions.</p>
  <div class="topicbars" id="d-topics">${guide.groups.map((g, i) => { const n = QUESTIONS.filter((q) => q.group === i).length; return n ? `<button type="button" data-g="${i}" aria-pressed="false"><span>${esc(g)}</span><span class="pbar" aria-hidden="true"><i></i></span><b>0/${n}</b></button>` : ''; }).join('')}</div>
</section>`;

const sequence = () => `<section class="block" aria-labelledby="h-path">
  <h2 id="h-path" class="h3">Recommended order</h2><p class="note">Each stage assumes the ones before it. Inside a stage, questions go from easier to harder.</p>
  <ol class="path">
    <li><a href="/exercises"><b>Warm-ups</b></a><span class="pmuted">${facts.exercises} small exercises with tests: loops, recursion, stacks, queues, lists and trees.</span><span class="pcount" id="d-ex">0 / ${facts.exercises}</span></li>
    ${guide.parts.map((p) => { const qs = QUESTIONS.filter((q) => q.part === p.n); return `<li data-part="${p.n}"><a href="/guide/part/${p.n}"><b>${STAGE_NAMES[p.n]}</b></a><span class="pmuted">${qs.length} questions: ${diffSummary(qs)}</span><span class="pcount">0 / ${qs.length}</span></li>`; }).join('')}
  </ol></section>`;

export function view() {
  return {
    title: TITLE.guide,
    description: `${QUESTIONS.length} of the most-asked coding interview questions in study order, with hints, brute force and optimised approaches, tests you run in the browser, and JavaScript and Python solutions.`,
    active: 'interview',
    crumbs: [['Interview guide', '/guide']],
    html: `${crumbs([['Interview guide']])}
    <header class="thead"><h1>Coding interview guide</h1>
      <p>${QUESTIONS.length} questions from the basics to hard (${diffSummary(QUESTIONS)}). Each one gives you help in layers: examples, constraints, hints, the brute force, the better idea, a step-by-step walkthrough, and only then the code.</p>
      <p class="actions"><a class="btn" id="d-go" href="${questionPath(QUESTIONS[0].n)}">Start practising</a><a class="btn ghost" href="/prepare">Prepare first: ${guide.topics.length} topics</a><a class="btn ghost" href="/blind-75">Blind 75</a></p></header>
    <div class="cols2">
      <div class="stack">${dashboard()}${topics()}</div>
      <div class="stack">${sequence()}</div>
    </div>
    <section class="sec" aria-labelledby="h-all">
      <div class="section-title"><h2 id="h-all">All questions</h2><span id="gcount" role="status">${QUESTIONS.length} questions</span></div>
      <div class="filters" role="search" aria-label="Filter questions">
        <label class="field grow"><span class="vh">Search questions</span><input id="gq" type="search" placeholder="Filter by title or pattern…" autocomplete="off"></label>
        <div class="seg" id="gf" role="group" aria-label="Difficulty">${['all', ...LEVELS].map((d) => `<button type="button" data-v="${d}" aria-pressed="${d === 'all'}" class="${d === 'all' ? 'on' : ''}">${d === 'all' ? 'All' : d}</button>`).join('')}</div>
        <div class="seg" id="gs" role="group" aria-label="Status">${[['all', 'All'], ['todo', 'To do'], ['done', 'Done']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === 'all'}" class="${v === 'all' ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="sel"><span>Topic</span> <select id="gt"><option value="all">All topics</option>${guide.groups.map((g, i) => `<option value="${i}">${esc(g)}</option>`).join('')}</select></label>
      </div>
      <div id="glist">${guide.parts.map((p) => { const qs = QUESTIONS.filter((q) => q.part === p.n); return `<section class="stagegroup" data-part="${p.n}"><h3 class="cathead"><a href="/guide/part/${p.n}">${STAGE_NAMES[p.n]}</a><span class="sub">Stage ${stageOf(guide, p.n)} · Part ${p.n}</span></h3><div class="qlist">${qs.map((q) => qrow(q, new Set())).join('')}</div></section>`; }).join('')}
        <p class="note empty" id="gempty" hidden>No questions match these filters. <button type="button" class="sm" id="gclear">Clear filters</button></p></div>
    </section>
    <section class="block howto"><h2 class="h3">How to practise a question</h2>
      <ol class="steps"><li><b>Read it twice</b>, then check the examples and constraints.</li><li><b>Say the brute force</b> out loud, with its time and space.</li><li><b>Stuck for 10 minutes?</b> Open one hint, not all three.</li><li><b>Write your answer and run the tests.</b> A slow answer that passes is progress: improve it afterwards.</li><li><b>Walk through the best solution</b> and say why it is better, and when it would not be.</li><li><b>Mark it done</b> and come back to it in a week.</li></ol></section>`,
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Coding interview questions', numberOfItems: QUESTIONS.length, itemListElement: QUESTIONS.slice(0, 50).map((q, i) => ({ '@type': 'ListItem', position: i + 1, name: q.title, url: SITE + questionPath(q.n) })) }],
  };
}

export function mount(root) {
  const done = loadGuideDone(), exDone = loadExercises();
  const QBY = Object.fromEntries(QUESTIONS.map((q) => [q.n, q]));
  const rows = $$('#glist .qrow', root).map((el) => ({ el, q: QBY[+$('.chk', el).dataset.q] }));
  const st = { q: '', d: store.get('algolab-guide-filter', 'all'), s: 'all', t: 'all' };
  if (!['all', ...LEVELS].includes(st.d)) st.d = 'all';

  const setBar = (scope, a, b) => {
    const i = $('.pbar i', scope), p = $('.pbar', scope);
    i.style.width = `${b ? (100 * a) / b : 0}%`;
    if (p.getAttribute('role')) { p.setAttribute('aria-valuemax', b); p.setAttribute('aria-valuenow', a); }
  };
  const count = (qs) => qs.filter((q) => done.has(q.n)).length;
  function stats() {
    const n = count(QUESTIONS);
    $('#d-done', root).textContent = n;
    $('#d-left', root).textContent = QUESTIONS.length - n;
    $$('#d-levels .ps', root).forEach((el) => {
      const qs = QUESTIONS.filter((q) => q.difficulty === el.dataset.level), a = count(qs);
      setBar(el, a, qs.length); $('b', el).textContent = `${a}/${qs.length}`;
    });
    $$('#d-topics button', root).forEach((el) => {
      const qs = QUESTIONS.filter((q) => q.group === +el.dataset.g), a = count(qs);
      setBar(el, a, qs.length); $('b', el).textContent = `${a}/${qs.length}`;
    });
    $$('.path li[data-part]', root).forEach((el) => {
      const qs = QUESTIONS.filter((q) => q.part === +el.dataset.part), a = count(qs);
      $('.pcount', el).textContent = `${a} / ${qs.length}`; el.classList.toggle('done', a === qs.length);
    });
    $('#d-ex', root).textContent = `${exDone.size} / ${facts.exercises}`;
    const next = QUESTIONS.find((q) => !done.has(q.n));
    $('#d-next', root).innerHTML = next ? `${n ? 'Next' : 'Start with'} <a href="${questionPath(next.n)}">${esc(next.title)}</a> ${badge(next.difficulty)}` : 'You have finished every question. Well done.';
    if (next) { $('#d-go', root).setAttribute('href', questionPath(next.n)); $('#d-go', root).textContent = n ? 'Continue practising' : 'Start practising'; }
  }

  function filter() {
    let shown = 0;
    for (const { el, q } of rows) {
      const ok = (st.d === 'all' || q.difficulty === st.d) && (st.t === 'all' || q.group === +st.t) && (st.s === 'all' || done.has(q.n) === (st.s === 'done')) && (!st.q || `${q.title} ${q.pattern} ${q.n}`.toLowerCase().includes(st.q));
      el.hidden = !ok; if (ok) shown++;
    }
    $$('.stagegroup', root).forEach((g) => (g.hidden = !$('.qrow:not([hidden])', g)));
    $('#gempty', root).hidden = shown > 0;
    $('#gcount', root).textContent = `${shown} question${shown === 1 ? '' : 's'}`;
    for (const [id, v] of [['#gf', st.d], ['#gs', st.s]]) $$(`${id} button`, root).forEach((b) => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); });
    $$('#d-topics button', root).forEach((b) => { b.classList.toggle('on', b.dataset.g === st.t); b.setAttribute('aria-pressed', b.dataset.g === st.t); });
    $('#gt', root).value = st.t;
  }

  for (const { el, q } of rows) {
    if (!done.has(q.n)) continue;
    el.classList.add('done'); const b = $('.chk', el); b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
  }
  wireChecks($('#glist', root), done, () => { stats(); if (st.s !== 'all') filter(); });

  $('#gq', root).oninput = (e) => { st.q = e.target.value.trim().toLowerCase(); filter(); };
  $('#gf', root).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.d = b.dataset.v; store.set('algolab-guide-filter', st.d); filter(); } };
  $('#gs', root).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.s = b.dataset.v; filter(); } };
  $('#gt', root).onchange = (e) => { st.t = e.target.value; filter(); };
  $('#d-topics', root).onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    st.t = st.t === b.dataset.g ? 'all' : b.dataset.g; filter();
    if (st.t !== 'all') $('#h-all', root).scrollIntoView({ block: 'start' });
  };
  $('#gclear', root).onclick = () => { Object.assign(st, { q: '', d: 'all', s: 'all', t: 'all' }); $('#gq', root).value = ''; store.set('algolab-guide-filter', 'all'); filter(); $('#gq', root).focus(); };
  stats();
  filter();
}