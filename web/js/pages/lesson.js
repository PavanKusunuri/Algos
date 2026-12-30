// A lesson: the visualizer with synced code, the explanation, a playground, costs and a quiz.
import { $, $$, esc, clip, plain, reducedMotion } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { crumbs } from '../ui/layout.js';
import { pager, qrow, wireChecks } from '../ui/common.js';
import { playerHTML, Player } from '../viz/player.js';
import { codeFor, loadTopic, opLabel, defaultArgs } from '../viz/run.js';
import { sandboxHTML, mountSandbox } from '../ui/sandbox.js';
import { TITLE, SITE } from '../routes.js';
import { UserError } from '../kit.js';
import { STAGES, BY_SLUG, hubPath, hubForLesson } from '../roadmap-data.js';
import { loadLessons, setLesson, loadQuiz, setQuizAnswer, clearQuiz, loadGuideDone } from '../progress.js';
import TOPICS from '../data/topics.js';
import guide from '../data/guide.js';

const QBY = Object.fromEntries(guide.questions.map((q) => [q.n, q]));

export async function load({ id }) {
  const meta = TOPICS.find((t) => t.id === id);
  return meta ? { T: await loadTopic(id) } : null;
}

const code = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const argInput = (a, value) => `<label class="field${a.t === 'str' ? ' str' : ''}"><span>${a.n}</span><input name="${a.n}" data-t="${a.t || 'int'}" ${a.t === 'str' ? 'type="text" maxlength="12"' : 'type="number" step="1" inputmode="numeric"'} value="${esc(value)}"></label>`;
const argsHTML = (T, op, values) => {
  const spec = T.ops.find((o) => o.id === op);
  return `${spec.args.map((a) => argInput(a, values[a.n] ?? a.d)).join('')}<button type="submit" class="btn sm-btn">Run ${esc(opLabel(T, op))}</button>${(T.actions || []).map((a) => `<button type="button" class="sm" data-action="${a.id}">${a.label}</button>`).join('')}<button type="button" class="sm" data-reset>Reset data</button>`;
};

const controls = (T, inst) => `<div class="ctl">
  <div class="seg" id="ops" role="group" aria-label="Operation">${T.ops.map((o, i) => `<button type="button" data-op="${o.id}" aria-pressed="${!i}" class="${i ? '' : 'on'}">${o.label}</button>`).join('')}</div>
  <form class="row args" id="args" aria-label="Inputs for the operation">${argsHTML(T, T.ops[0].id, {})}</form>
  ${inst.data ? `<form class="row datarow" id="data" aria-label="Your own data">
    <label class="field grow"><span>${inst.data.label}</span><input name="data" type="text" autocomplete="off" spellcheck="false" aria-describedby="datahint"></label>
    <button type="submit" class="sm">Use my data</button><button type="button" class="sm" data-random>${icon('shuffle')} Random</button>
    <p class="hinttext" id="datahint">${esc(inst.data.hint)}</p></form>` : ''}
</div>`;

const introMsg = (T) => T.intro || 'Pick an operation above, set its inputs, and press Run. Then play, pause or step through every move.';

export function view({ T }) {
  const i = TOPICS.findIndex((t) => t.id === T.id), prev = TOPICS[i - 1], next = TOPICS[i + 1];
  const slug = hubForLesson(T.id), hub = slug ? BY_SLUG[slug] : null;
  const stage = hub && STAGES.find((s) => s.id === hub.stage);
  const trail = hub ? [['Learn', '/learn'], [stage.title, `/learn#${stage.id}`], [hub.name, hubPath(hub.slug)], [T.title, `/lessons/${T.id}`]] : [['Visualizations', '/visualizations'], [T.title, `/lessons/${T.id}`]];
  const related = hub?.questions ?? [];
  return {
    title: TITLE.lesson(T),
    description: clip(`${T.title}, step by step with animations. ${plain(T.tagline)} JavaScript and Python code, complexity and a quiz.`),
    active: hub ? 'learn' : 'visualize',
    crumbs: trail,
    html: `${crumbs([...trail.slice(0, -1), [T.title]])}
    <header class="thead lessonhead">
      <div><h1>${esc(T.title)}</h1><p>${T.tagline}</p></div>
      <button type="button" class="donebtn" id="ldone" aria-pressed="false"><span class="tick" aria-hidden="true">✓</span> <span class="lbl">Mark as done</span></button>
    </header>
    ${playerHTML({ id: 'lesson', label: T.title, top: controls(T, T.create()) })}
    <div class="cols2 lessonbody">
      <div class="stack">
        ${T.learn.map((s) => `<section class="block"><h2 class="h3">${s.h}</h2>${s.html}</section>`).join('')}
        <section class="block"><h2 class="h3">In JavaScript and Python</h2><div class="langs">${T.lang.map(([n, h]) => `<div class="lang"><h3 class="h4">${n}</h3>${h}</div>`).join('')}</div></section>
        ${sandboxHTML({ id: 'play', title: 'Playground' })}
      </div>
      <div class="stack">
        <section class="block"><h2 class="h3">Complexity</h2><table class="cx"><thead><tr><th scope="col">Operation</th><th scope="col">Cost</th></tr></thead><tbody>${T.complexity.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>${T.note ? `<p class="note">${T.note}</p>` : ''}</section>
        <section class="block" aria-labelledby="h-quiz"><h2 class="h3" id="h-quiz">Quick check</h2><p class="note">Answer every question correctly and the lesson is marked done.</p>
          <div id="quiz">${T.quiz.map((q, qi) => `<fieldset class="q" data-qi="${qi}"><legend>${code(q.q)}</legend>${q.o.map((o, oi) => `<button type="button" class="opt" data-oi="${oi}">${o}</button>`).join('')}<p class="why" role="status"></p></fieldset>`).join('')}</div>
          <button type="button" class="sm" id="qagain" hidden>Clear my answers and try again</button></section>
        ${related.length ? `<section class="block"><h2 class="h3">Practise this</h2><div class="qlist" id="rel">${related.slice(0, 6).map((n) => qrow(QBY[n], new Set())).join('')}</div><p class="note"><a href="${hubPath(hub.slug)}">Everything about ${esc(hub.name.toLowerCase())} ${icon('arrow')}</a></p></section>` : ''}
      </div>
    </div>
    ${pager(prev ? [`/lessons/${prev.id}`, 'Previous', prev.title] : ['/visualizations', 'Back', 'All visualizations'], next ? [`/lessons/${next.id}`, 'Next', next.title] : ['/big-o', 'Next', 'Big-O explorer'])}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: `${T.title}: interactive visualization`, description: clip(plain(T.tagline)), url: `${SITE}/lessons/${T.id}`, learningResourceType: ['Lesson', 'Interactive visualization'], inLanguage: 'en', isAccessibleForFree: true, about: T.title }],
  };
}

export function mount(root, { T }) {
  const player = new Player($('#lesson', root), { keys: 'global' });
  let inst = T.create(), op = T.ops[0].id;

  const showOp = () => {
    player.setCode(codeFor(T, op), opLabel(T, op));
  };
  const still = (msg) => player.load([{ scene: inst.scene(), msg, tag: null }]);
  const values = () => Object.fromEntries($$('#args input', root).map((i) => [i.name, i.value]));
  const numbers = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v)]));

  function renderArgs(keep = {}) {
    $('#args', root).innerHTML = argsHTML(T, op, { ...defaultArgs(T, inst, op), ...keep });
  }
  // On a small screen the drawing can be below the fold: bring it up, so that Run visibly does something.
  const reveal = () => {
    const stage = $('#lesson .stage', root), box = stage.getBoundingClientRect();
    if (box.top < 60 || box.bottom + 90 > innerHeight) stage.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  function run(autoplay = true) {
    // An operation may change the data (push, insert); show that, unless the learner is typing.
    const untouched = dataForm && dataForm.elements.data.value === synced;
    const args = {};
    for (const input of $$('#args input', root)) {
      const v = input.value.trim();
      args[input.name] = input.dataset.t === 'str' ? v : Number(v);
      if (input.dataset.t !== 'str' && (v === '' || !Number.isInteger(args[input.name]))) return player.error(`“${input.name}” needs a whole number.`);
    }
    const before = inst.scene();
    try {
      const frames = inst.run(op, args);
      player.load([{ scene: before, msg: 'Before: the data as it is now.', tag: null }, ...frames], { autoplay });
      if (autoplay) reveal();
      if (untouched) syncData();
    } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      player.error(e.message);
    }
  }

  function selectOp(id) {
    op = id;
    $$('#ops button', root).forEach((x) => { x.classList.toggle('on', x.dataset.op === id); x.setAttribute('aria-pressed', x.dataset.op === id); });
    renderArgs(values());
    showOp();
  }
  $$('#ops button', root).forEach((b) => (b.onclick = () => {
    selectOp(b.dataset.op);
    still(`Set the inputs, then press <b>Run ${esc(opLabel(T, op))}</b>.`);
  }));
  const argsForm = $('#args', root);
  argsForm.onsubmit = (e) => { e.preventDefault(); run(); };
  argsForm.onclick = (e) => {
    const action = e.target.closest('[data-action]');
    if (action) { player.load(inst.action(action.dataset.action)); renderArgs(values()); }
    if (e.target.closest('[data-reset]')) { inst.reset(); renderArgs(); syncData(); still('The data is back to where it started.'); }
  };

  // Learner's own data, for the lessons that accept it.
  const dataForm = $('#data', root);
  let synced = '';
  function syncData() { if (dataForm) dataForm.elements.data.value = synced = inst.data.get(); }
  if (dataForm) {
    // Some data only feeds some operations: move to one of those before running it.
    const useData = (change) => {
      if (inst.data.ops && !inst.data.ops.includes(op)) selectOp(inst.data.ops[0]);
      try {
        const next = change();
        syncData();
        renderArgs({ ...values(), ...next });
        run();
      } catch (err) { if (!(err instanceof UserError)) console.error(err); player.error(err.message); }
    };
    dataForm.onsubmit = (e) => { e.preventDefault(); useData(() => inst.data.set(dataForm.elements.data.value, numbers(values()))); };
    $('[data-random]', dataForm).onclick = () => useData(() => inst.data.random(op));
    syncData();
  }

  renderArgs();
  showOp();
  still(introMsg(T));

  const stopSandbox = mountSandbox($('#play', root), { js: T.full.js.trim(), py: T.full.py.trim() });

  /* quiz and "done" */
  const doneBtn = $('#ldone', root);
  const showDone = () => {
    const on = loadLessons().has(T.id);
    doneBtn.classList.toggle('on', on); doneBtn.setAttribute('aria-pressed', on);
    $('.lbl', doneBtn).textContent = on ? 'Done' : 'Mark as done';
  };
  doneBtn.onclick = () => { setLesson(T.id, !loadLessons().has(T.id)); showDone(); };
  showDone();
  const questions = $$('.q', root), answers = loadQuiz(T.id);
  function drawQuiz() {
    questions.forEach((q, qi) => {
      const item = T.quiz[qi], k = answers[qi], answered = k >= 0 && k < item.o.length, why = $('.why', q);
      $$('.opt', q).forEach((b, oi) => {
        b.disabled = answered;
        b.classList.toggle('good', answered && oi === item.a);
        b.classList.toggle('bad', answered && oi === k && k !== item.a);
      });
      why.textContent = answered ? `${k === item.a ? '✓ Correct.' : '✗ Not quite.'} ${item.why}` : '';
      why.classList.toggle('show', answered);
    });
    $('#qagain', root).hidden = !Object.keys(answers).length;
  }
  questions.forEach((q, qi) => $$('.opt', q).forEach((b, oi) => (b.onclick = () => {
    answers[qi] = oi; setQuizAnswer(T.id, qi, oi); drawQuiz();
    if (T.quiz.every((x, i) => answers[i] === x.a)) { setLesson(T.id); showDone(); }
  })));
  $('#qagain', root).onclick = () => { for (const k of Object.keys(answers)) delete answers[k]; clearQuiz(T.id); drawQuiz(); $('.opt', questions[0])?.focus(); };
  drawQuiz();

  const rel = $('#rel', root);
  if (rel) {
    const done = loadGuideDone();
    $$('.chk', rel).forEach((b) => { const on = done.has(+b.dataset.q); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.closest('.qrow').classList.toggle('done', on); });
    wireChecks(rel, done);
  }

  return () => { player.destroy(); stopSandbox(); };
}
