// Interview Guide (100 questions, 8 parts, each with hints, what it teaches,
// an approach table and a hidden full solution) and Warm-up Exercises (with an
// in-browser test runner and hints). Content comes from content-data.js, which
// scripts/build-content.mjs generates from interview-guide/ and exercises/.
import { GUIDE, EXERCISE_STAGES } from './content-data.js';
import { highlight } from './highlight.js';
import { runTests } from './testrunner.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const store = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};
const loadSet = (k) => { try { return new Set(JSON.parse(store.get(k, '[]'))); } catch { return new Set(); } };
const saveSet = (k, s) => store.set(k, JSON.stringify([...s]));
const GUIDE_DONE = 'algolab-guide-done', EX_DONE = 'algolab-exercises-done';
const codeKey = (id) => `algolab-exercise-code:${id}`;

const DIFF = { Easy: '#34d399', Medium: '#fbbf24', Hard: '#fb7185' };
const badge = (d) => `<span class="diff" style="--c:${DIFF[d]}">${d}</span>`;
const GUIDE_COLOR = '#22d3ee', EX_COLOR = '#a3e635';
// Stage names for the learning path, by part number. Stage 1 is the warm-up exercises;
// GUIDE.path gives the order of the parts after it (basics first, hard questions last).
const STAGE_NAMES = { 6: 'Basics: start here', 1: 'Core patterns', 2: 'More fundamentals', 3: 'Trees, graphs and design', 7: 'Arrays, binary search and stacks', 4: 'The remaining patterns', 8: 'Trees, graphs and DP in depth', 5: 'Hard problems' };
const PARTS = GUIDE.path.map((n) => GUIDE.parts.find((p) => p.n === n));
const stageOf = (p) => PARTS.indexOf(p) + 2;
const FIRST_PART = PARTS[0];

// Questions in study order (the order of PARTS), so "next question" follows the path.
const QUESTIONS = PARTS.flatMap((p) => p.items.filter((x) => x.type === 'question').map((q) => ({ ...q, part: p.n })));
const QBY = Object.fromEntries(QUESTIONS.map((q) => [q.n, q]));
const EXERCISES = EXERCISE_STAGES.flatMap((s) => s.items.map((e) => ({ ...e, stage: s })));
const EBY = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export const counts = { questions: QUESTIONS.length, exercises: EXERCISES.length, parts: GUIDE.parts.length };

const countBy = (qs) => ['Easy', 'Medium', 'Hard'].map((d) => [d, qs.filter((q) => q.difficulty === d).length]).filter(([, n]) => n);
const diffSummary = (qs) => countBy(qs).map(([d, n]) => `${n} ${d}`).join(', ');
const progress = (done, total, color) => `<div class="pbar big" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${(100 * done) / total}%;background:${color}"></i></div><span class="pcount"><b>${done}</b> / ${total} done</span>`;

// Copy buttons inside rendered Markdown code blocks.
function wireCopy(root) {
  root.querySelectorAll('[data-copy]').forEach((b) => (b.onclick = () => {
    const text = [...b.closest('.panel').querySelectorAll('.ln')].map((l) => l.lastElementChild.textContent.replace(/^ $/, '')).join('\n');
    navigator.clipboard?.writeText(text);
    b.textContent = '✓'; setTimeout(() => (b.textContent = '⧉'), 1200);
  }));
}

/* ================================================================== guide */
export function mountGuide(root, sub, arg) {
  if (sub === 'part') {
    const p = GUIDE.parts.find((x) => x.n === +arg);
    if (p) return guidePart(root, p);
  }
  if (sub === 'q' && QBY[+arg]) return guideQuestion(root, QBY[+arg]);
  return guideHub(root);
}

function guideHub(root) {
  document.title = 'Interview Guide — AlgoLab';
  const done = loadSet(GUIDE_DONE);
  let filter = store.get('algolab-guide-filter', 'all');
  const exDone = loadSet(EX_DONE);
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="#/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:${GUIDE_COLOR}">📘</span>Interview Guide</h1>
    <p>${QUESTIONS.length} of the most-asked coding interview questions, from the basics to hard (${diffSummary(QUESTIONS)}). Every question tells you what it teaches, gives you 💡 hints one at a time, compares the brute-force, better and optimal approaches by time and space, and keeps the full solution hidden until you want it. All code is tested. Free, with no sign-up.</p></div>

  <div class="block howto"><h3>How to practise a question</h3>
    <ol class="steps"><li><b>Read the problem</b> and say the brute force out loud, with its time and space.</li><li><b>Stuck for 10 minutes?</b> Open 💡 hint 1. Still stuck, hint 2, then hint 3.</li><li><b>Write the optimal solution</b> yourself, then compare with the approach table.</li><li><b>Open the full solution</b>, read the edge cases, and mark the question done. Come back to it in a week.</li></ol></div>

  <div class="block"><h3>The learning path</h3>
    <p>Work through the stages in order: each one assumes the ones before it. Inside a stage, questions go from easier to harder.</p>
    <ol class="path">
      <li><a href="#/exercises"><b>Stage 1: Warm-ups</b></a> <span class="pmuted">${EXERCISES.length} exercises with tests you run here. Loops, recursion, and building stacks, queues, linked lists and trees.</span> <span class="pcount">${exDone.size} / ${EXERCISES.length}</span></li>
      ${PARTS.map((p) => {
        const qs = QUESTIONS.filter((q) => q.part === p.n);
        return `<li><a href="#/guide/part/${p.n}"><b>Stage ${stageOf(p)}: ${STAGE_NAMES[p.n]}</b></a> <span class="pmuted">Part ${p.n}, questions ${qs[0].n}–${qs[qs.length - 1].n} (${diffSummary(qs)})</span> <span class="pcount">${qs.filter((q) => done.has(q.n)).length} / ${qs.length}</span></li>`;
      }).join('')}
    </ol></div>

  <div class="section-title"><h2>All questions</h2><span id="gcount"></span></div>
  <div class="bar" style="margin-bottom:6px">
    <div class="seg" id="gf" role="group" aria-label="Filter by difficulty">${['all', 'Easy', 'Medium', 'Hard'].map((f) => `<button data-f="${f}" aria-pressed="${f === filter}" class="${f === filter ? 'on' : ''}">${f === 'all' ? 'All' : f}</button>`).join('')}</div>
    <div class="prog grow" id="gprog"></div>
  </div>
  <div id="glist"></div>`;

  function render() {
    $('#gprog').innerHTML = progress(QUESTIONS.filter((q) => done.has(q.n)).length, QUESTIONS.length, GUIDE_COLOR);
    const shown = QUESTIONS.filter((q) => filter === 'all' || q.difficulty === filter);
    $('#gcount').textContent = `${shown.length} question${shown.length === 1 ? '' : 's'}`;
    $('#glist').innerHTML = PARTS.map((p) => {
      const qs = shown.filter((q) => q.part === p.n);
      if (!qs.length) return '';
      return `<h3 class="cathead" style="--c:${GUIDE_COLOR}"><i></i><a href="#/guide/part/${p.n}">Stage ${stageOf(p)} · Part ${p.n}: ${esc(p.subtitle)}</a><span>${qs.filter((q) => done.has(q.n)).length} / ${qs.length} done</span></h3>
        <div class="qlist">${qs.map((q) => qrow(q, done)).join('')}</div>`;
    }).join('');
    wireChecks($('#glist'), done, render);
  }
  $('#gf').querySelectorAll('button').forEach((b) => (b.onclick = () => {
    filter = b.dataset.f; store.set('algolab-guide-filter', filter);
    $('#gf').querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    render();
  }));
  render();
}

const qrow = (q, done) => `<div class="qrow${done.has(q.n) ? ' done' : ''}">
  <button class="chk${done.has(q.n) ? ' on' : ''}" data-q="${q.n}" aria-pressed="${done.has(q.n)}" aria-label="Mark question ${q.n} as done">✓</button>
  <span class="bn">${q.n}</span>
  <div class="qt"><a href="#/guide/q/${q.n}">${esc(q.title)}</a><small>${esc(q.pattern)}</small></div>
  ${badge(q.difficulty)}</div>`;

function wireChecks(scope, done, after) {
  scope.querySelectorAll('.chk[data-q]').forEach((b) => (b.onclick = () => {
    const n = +b.dataset.q;
    done.has(n) ? done.delete(n) : done.add(n);
    saveSet(GUIDE_DONE, done);
    after();
  }));
}

function guidePart(root, p) {
  document.title = `Part ${p.n}: ${p.subtitle} — Interview Guide — AlgoLab`;
  const done = loadSet(GUIDE_DONE);
  const qs = p.items.filter((x) => x.type === 'question');
  const prev = PARTS[PARTS.indexOf(p) - 1], next = PARTS[PARTS.indexOf(p) + 1];
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="#/">Home</a> › <a href="#/guide">Interview guide</a></div>
    <h1><span class="dot" style="--c:${GUIDE_COLOR}">${p.n}</span>Part ${p.n}: ${esc(p.subtitle)}</h1>
    <p>Stage ${stageOf(p)} of the learning path (${STAGE_NAMES[p.n]}) · questions ${qs[0].n}–${qs[qs.length - 1].n} · ${diffSummary(qs)}</p></div>
  <div class="cols2 guide">
    <div class="stack">
      <div class="block md">${p.intro}</div>
      ${p.items.filter((x) => x.type === 'section').map((s) => `<div class="block md"><h3>${esc(s.title)}</h3>${s.html}</div>`).join('')}
    </div>
    <div class="stack sticky">
      <div class="block"><h3>Questions in this part</h3><div class="qlist" id="plist"></div></div>
    </div>
  </div>
  <div class="pager">${prev ? `<a href="#/guide/part/${prev.n}"><small>← Previous part</small><b>Part ${prev.n}: ${esc(prev.subtitle)}</b></a>` : `<a href="#/exercises"><small>← Before this</small><b>Warm-up exercises</b></a>`}${next ? `<a class="next" href="#/guide/part/${next.n}"><small>Next part →</small><b>Part ${next.n}: ${esc(next.subtitle)}</b></a>` : `<a class="next" href="#/guide"><small>Done →</small><b>Back to the guide</b></a>`}</div>`;
  const render = () => { $('#plist').innerHTML = qs.map((q) => qrow(q, done)).join(''); wireChecks($('#plist'), done, render); };
  render();
  wireCopy(root);
}

// 💡 Hints revealed one at a time (#hints, #hcount, #hnext, #hnl on the page).
function wireHints(hints) {
  let shown = 0;
  const render = () => {
    $('#hints').innerHTML = hints.slice(0, shown).map((h, k) => `<li class="hint"><b>Hint ${k + 1}.</b> ${h}</li>`).join('');
    $('#hcount').textContent = `${shown} of ${hints.length} shown`;
    $('#hnext').hidden = shown >= hints.length;
    $('#hnl').textContent = shown === 0 ? 'Stuck? Show hint 1' : `Show hint ${shown + 1}${shown === hints.length - 1 ? ' (almost the answer)' : ''}`;
  };
  $('#hnext').onclick = () => { shown++; render(); };
  render();
}

function guideQuestion(root, q) {
  document.title = `${q.n}. ${q.title} — Interview Guide — AlgoLab`;
  const done = loadSet(GUIDE_DONE);
  const p = GUIDE.parts.find((x) => x.n === q.part);
  const at = QUESTIONS.findIndex((x) => x.n === q.n), prev = QUESTIONS[at - 1], next = QUESTIONS[at + 1];
  const best = q.approaches.length - 1;
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="#/">Home</a> › <a href="#/guide">Interview guide</a> › <a href="#/guide/part/${p.n}">Stage ${stageOf(p)} · Part ${p.n}</a></div>
    <h1><span class="dot" style="--c:${DIFF[q.difficulty]}">${q.n}</span>${esc(q.title)}</h1>
    <div class="qmeta">${badge(q.difficulty)}<span class="pchip" style="--c:${GUIDE_COLOR}">${esc(q.pattern)}</span>
      <span class="tog"><button class="chk${done.has(q.n) ? ' on' : ''}" id="qdone" aria-pressed="${done.has(q.n)}" aria-label="Mark as done">✓</button><span id="qdl">${done.has(q.n) ? 'Done' : 'Mark as done'}</span></span></div></div>
  <article class="block md qbody qstatement">${q.statement}</article>
  <div class="qgrid">
    <div class="block learnbox"><h3><span aria-hidden="true">🎯</span> What you'll learn</h3><p>${q.learn}</p></div>
    <div class="block hintbox"><h3><span aria-hidden="true">💡</span> Hints <small id="hcount"></small></h3>
      <ol class="hints" id="hints"></ol>
      <button class="hintbtn" id="hnext"><span aria-hidden="true">💡</span> <span id="hnl"></span></button></div>
  </div>
  <div class="block"><h3><span aria-hidden="true">⚖️</span> Approaches at a glance</h3>
    <div class="tablewrap"><table class="mdtable approaches"><thead><tr><th>Approach</th><th>Idea</th><th>Time</th><th>Space</th></tr></thead><tbody>
    ${q.approaches.map(([name, idea, time, space], k) => `<tr class="${k === best ? 'best' : ''}"><td><b>${name}</b>${k === best ? ' <span class="tagok">give this one</span>' : ''}</td><td>${idea}</td><td><code class="cx">${time}</code></td><td><code class="cx">${space}</code></td></tr>`).join('')}
    </tbody></table></div>
    <p class="note" style="margin:10px 0 0">In an interview, say the brute force and its complexity first, then improve it. The last row is the one to finish with.</p></div>
  <div class="solgate" id="solgate"><p>Try it yourself first: write the code, then check it here.</p><button class="run" id="qsol"><span aria-hidden="true">👀</span> Show the full solution</button></div>
  <article class="block md qbody" id="qsolution" hidden><h3 class="solh">Full solution, step by step</h3>${q.html}</article>
  <div class="pager">${prev ? `<a href="#/guide/q/${prev.n}"><small>← Question ${prev.n}</small><b>${esc(prev.title)}</b></a>` : `<a href="#/exercises"><small>← Before this</small><b>Warm-up exercises</b></a>`}${next ? `<a class="next" href="#/guide/q/${next.n}"><small>Next: question ${next.n} →</small><b>${esc(next.title)}</b></a>` : `<a class="next" href="#/guide"><small>Finished →</small><b>Back to the guide</b></a>`}</div>`;

  wireHints(q.hints);
  $('#qsol').onclick = () => { $('#qsolution').hidden = false; $('#solgate').hidden = true; wireCopy($('#qsolution')); $('#qsolution').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#qdone').onclick = () => {
    done.has(q.n) ? done.delete(q.n) : done.add(q.n);
    saveSet(GUIDE_DONE, done);
    $('#qdone').classList.toggle('on', done.has(q.n)); $('#qdone').setAttribute('aria-pressed', done.has(q.n));
    $('#qdl').textContent = done.has(q.n) ? 'Done' : 'Mark as done';
  };
  wireCopy(root);
}

/* ================================================================== exercises hub */
export function mountExercises(root) {
  document.title = 'Warm-up Exercises — AlgoLab';
  const done = loadSet(EX_DONE);
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="#/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:${EX_COLOR}">⌨</span>Warm-up Exercises</h1>
    <p>Stage 1 of the learning path: ${EXERCISES.length} small problems that build the basics. Write your answer in the browser and run the real test suite, the same tests the repository runs with Jest.</p></div>
  <div class="block"><div class="prog" id="eprog"></div>
    <p class="note" style="margin-top:10px">Your code is saved in this browser. An exercise is marked done when every test passes, including any tests that start out skipped. After Stage 1, go on to <a href="#/guide/part/${FIRST_PART.n}">Stage 2 of the Interview Guide: ${STAGE_NAMES[FIRST_PART.n]}</a>.</p></div>
  <div id="elist"></div>`;
  $('#eprog').innerHTML = progress(EXERCISES.filter((e) => done.has(e.id)).length, EXERCISES.length, EX_COLOR);
  $('#elist').innerHTML = EXERCISE_STAGES.map((s) => `
    <h3 class="cathead" style="--c:${EX_COLOR}"><i></i>${s.id}. ${esc(s.title)}<span>${s.items.filter((e) => done.has(e.id)).length} / ${s.items.length} done</span></h3>
    <p class="note" style="margin:-6px 0 10px">${esc(s.learn)}</p>
    <div class="cards ex">${s.items.map((e, k) => `<a class="pcard${done.has(e.id) ? ' isdone' : ''}" href="#/exercise/${e.id}" style="--c:${EX_COLOR}">
      <div class="ptop"><span class="pnum">${s.id}.${k + 1}</span>${done.has(e.id) ? '<span class="tagok">✓ done</span>' : ''}</div>
      <h3>${esc(e.title)}</h3><p>${esc(summaryOf(e))}</p>
      <div class="pmeta"><span><code>${e.id}</code></span>${e.hasSkipped ? '<span>step-by-step tests</span>' : ''}</div></a>`).join('')}</div>`).join('');
}

function summaryOf(e) {
  const lines = e.directions.split('\n').filter((l) => l.trim() && !/^---/.test(l.trim()));
  const text = lines.join(' ').replace(/\s+/g, ' ').trim();
  if (e.api) return `Build a Node class and a LinkedList class with ${e.api.filter((a) => a.section.startsWith('LinkedList')).length} features, one test group at a time.`;
  return text.length > 110 ? text.slice(0, 107).replace(/\s+\S*$/, '') + '…' : text;
}

/* ================================================================== one exercise */
const RUN_TIMEOUT = 5000;

function startRun(files, includeSkipped, onDone) {
  let worker = null, timer = 0, finished = false;
  const finish = (r) => { if (finished) return; finished = true; clearTimeout(timer); worker?.terminate(); onDone(r); };
  try {
    worker = new Worker(new URL('./test-worker.js', import.meta.url), { type: 'module' });
  } catch {
    // No module workers: run on the page. A runaway loop would freeze the tab, so say so.
    setTimeout(() => { try { finish(runTests(files, { includeSkipped })); } catch (e) { finish({ tests: [], logs: [], fatal: String(e.message || e) }); } }, 0);
    return () => {};
  }
  worker.onmessage = (e) => finish(e.data);
  worker.onerror = (e) => { e.preventDefault?.(); finish({ tests: [], logs: [], fatal: `The test runner crashed: ${e.message || 'unknown error'}` }); };
  timer = setTimeout(() => finish({ tests: [], logs: [], fatal: `Stopped: the tests ran longer than ${RUN_TIMEOUT / 1000} seconds. Look for a loop that never ends, or recursion with no base case.`, timeout: true }), RUN_TIMEOUT);
  worker.postMessage({ files, includeSkipped });
  return () => finish({ tests: [], logs: [], fatal: 'Stopped.' });
}

export function mountExercise(root, id) {
  const ex = EBY[id];
  if (!ex) return mountExercises(root);
  document.title = `${ex.title} — Warm-up Exercises — AlgoLab`;
  const idx = EXERCISES.indexOf(ex), prev = EXERCISES[idx - 1], next = EXERCISES[idx + 1];
  const done = loadSet(EX_DONE);
  const helpers = Object.keys(ex.files).filter((f) => !ex.editable.includes(f));
  let saved = {};
  try { saved = JSON.parse(store.get(codeKey(id), '{}')) || {}; } catch {}
  const code = Object.fromEntries(ex.editable.map((f) => [f, typeof saved[f] === 'string' ? saved[f] : ex.files[f]]));
  let tab = ex.editable[0], showSolution = false;
  let includeSkipped = store.get('algolab-include-skipped:' + id, '0') === '1';
  let stop = null;

  const tabs = () => [
    ...ex.editable.map((f) => ({ id: f, label: f, kind: 'edit' })),
    ...helpers.map((f) => ({ id: f, label: f, kind: 'ro', note: 'helper, read-only' })),
    { id: 'test.js', label: 'test.js', kind: 'ro', note: 'tests, read-only' },
    ...(showSolution ? Object.keys(ex.solution).map((f) => ({ id: 'sol:' + f, label: `solution/${f}`, kind: 'sol', note: 'reference solution' })) : []),
  ];
  const sourceOf = (t) => (t.startsWith('sol:') ? ex.solution[t.slice(4)] : t === 'test.js' ? ex.tests : ex.files[t]);

  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="#/">Home</a> › <a href="#/exercises">Warm-up exercises</a> › Stage ${ex.stage.id}</div>
    <h1><span class="dot" style="--c:${EX_COLOR}">⌨</span>${esc(ex.title)}</h1>
    <p>${esc(ex.stage.title)}: ${esc(ex.stage.learn)}</p></div>
  <section class="lab exlab">
    <div class="panel play">
      <div class="phead">
        <div class="tabs ftabs" id="ftabs" role="tablist" aria-label="Files"></div>
      </div>
      <div id="editorBox"></div>
      <div class="phead foot">
        <button class="run" id="eRun">▶ Run tests</button>
        <button class="sm" id="eReset" title="Put the starter code back">Reset</button>
        <button class="sm" id="eSol" aria-pressed="false">Show solution</button>
        ${ex.hasSkipped ? `<label class="tog" title="Like changing describe.skip to describe in the test file"><input type="checkbox" id="eSkip" ${includeSkipped ? 'checked' : ''}> include skipped tests</label>` : ''}
        <span class="ehint">Ctrl/⌘ + Enter runs the tests</span>
      </div>
    </div>
    <div class="stack">
      <div class="block"><h3>Directions</h3>${directionsHtml(ex)}</div>
      <div class="block hintbox"><h3><span aria-hidden="true">💡</span> Hints <small id="hcount"></small></h3>
        <ol class="hints" id="hints"></ol>
        <button class="hintbtn" id="hnext"><span aria-hidden="true">💡</span> <span id="hnl"></span></button></div>
      <div class="block" id="results" aria-live="polite"><h3>Test results</h3><p class="note" style="margin:0">Press <b>Run tests</b> to check your code.</p></div>
    </div>
  </section>
  <div class="pager">${prev ? `<a href="#/exercise/${prev.id}"><small>← Previous</small><b>${esc(prev.title)}</b></a>` : `<a href="#/exercises"><small>← Back</small><b>All exercises</b></a>`}${next ? `<a class="next" href="#/exercise/${next.id}"><small>Next →</small><b>${esc(next.title)}</b></a>` : `<a class="next" href="#/guide/part/${FIRST_PART.n}"><small>Stage 2 →</small><b>Interview Guide: ${STAGE_NAMES[FIRST_PART.n]}</b></a>`}</div>`;

  const save = () => {
    const changed = Object.fromEntries(ex.editable.filter((f) => code[f] !== ex.files[f]).map((f) => [f, code[f]]));
    if (Object.keys(changed).length) store.set(codeKey(id), JSON.stringify(changed)); else store.del(codeKey(id));
  };
  let saveTimer = 0;

  function renderTabs() {
    $('#ftabs').innerHTML = tabs().map((t) => `<button role="tab" class="tab${t.id === tab ? ' on' : ''}${t.kind !== 'edit' ? ' ro' : ''}" data-t="${esc(t.id)}" aria-selected="${t.id === tab}" title="${t.note ? esc(t.note) : 'your code'}"><i style="background:${t.kind === 'edit' ? '#facc15' : t.kind === 'sol' ? '#34d399' : '#64748b'}"></i>${esc(t.label)}</button>`).join('');
    $('#ftabs').querySelectorAll('button').forEach((b) => (b.onclick = () => { tab = b.dataset.t; renderTabs(); renderEditor(); }));
  }
  function renderEditor() {
    const box = $('#editorBox');
    if (ex.editable.includes(tab)) {
      box.innerHTML = `<textarea id="eCode" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${esc(tab)}, editable"></textarea>`;
      const ta = $('#eCode');
      ta.value = code[tab];
      ta.addEventListener('input', () => { code[tab] = ta.value; clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); });
      ta.addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); code[tab] = ta.value; }
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
      });
    } else {
      const src = sourceOf(tab);
      box.innerHTML = `<div class="rohead">${tab.startsWith('sol:') ? 'Reference solution: try the exercise yourself first.' : tab === 'test.js' ? 'The tests your code must pass (read-only).' : 'A helper file the exercise uses (read-only).'}${tab.startsWith('sol:') ? ' <button class="sm" id="eUse">Copy into my code</button>' : ''}</div><pre class="code ro" tabindex="0">${src.replace(/\n$/, '').split('\n').map((l, i) => `<div class="ln"><span class="no">${i + 1}</span><span>${highlight(l, 'js') || ' '}</span></div>`).join('')}</pre>`;
      $('#eUse')?.addEventListener('click', () => {
        const f = tab.slice(4);
        if (code[f] !== ex.files[f] && code[f] !== ex.solution[f] && !confirm(`Replace your ${f} with the reference solution?`)) return;
        code[f] = ex.solution[f]; save(); tab = f; renderTabs(); renderEditor();
      });
    }
  }
  renderTabs(); renderEditor();
  wireHints(ex.hints);

  $('#eReset').onclick = () => {
    if (ex.editable.some((f) => code[f] !== ex.files[f]) && !confirm('Reset to the starter code? Your changes to this exercise will be lost.')) return;
    for (const f of ex.editable) code[f] = ex.files[f];
    save(); if (!ex.editable.includes(tab)) tab = ex.editable[0];
    renderTabs(); renderEditor();
  };
  $('#eSol').onclick = () => {
    showSolution = !showSolution;
    $('#eSol').textContent = showSolution ? 'Hide solution' : 'Show solution';
    $('#eSol').setAttribute('aria-pressed', showSolution);
    tab = showSolution ? 'sol:' + Object.keys(ex.solution)[0] : tab.startsWith('sol:') ? ex.editable[0] : tab;
    renderTabs(); renderEditor();
  };
  $('#eSkip')?.addEventListener('change', (e) => { includeSkipped = e.target.checked; store.set('algolab-include-skipped:' + id, includeSkipped ? '1' : '0'); });
  $('#eRun').onclick = () => run();

  function run() {
    if (stop) return;
    const files = { ...ex.files, ...code, 'test.js': ex.tests };
    const btn = $('#eRun');
    btn.disabled = true; btn.textContent = '… running';
    $('#results').innerHTML = '<h3>Test results</h3><p class="note" style="margin:0">Running…</p>';
    stop = startRun(files, includeSkipped, (r) => {
      stop = null;
      if (!btn.isConnected) return;
      btn.disabled = false; btn.textContent = '▶ Run tests';
      showResults(r);
    });
  }

  function showResults(r) {
    const pass = r.tests.filter((t) => t.status === 'pass').length, fail = r.tests.filter((t) => t.status === 'fail').length, skip = r.tests.filter((t) => t.status === 'skip').length;
    const allDone = !r.fatal && r.tests.length > 0 && fail === 0 && skip === 0;
    if (allDone && !done.has(id)) { done.add(id); saveSet(EX_DONE, done); }
    const head = r.fatal
      ? `<div class="verdict bad">✗ ${esc(r.fatal)}</div>`
      : `<div class="verdict ${fail ? 'bad' : skip ? 'mid' : 'good'}">${fail ? `✗ ${fail} failing` : skip ? '✓ Everything that ran passed' : '✓ All tests pass'}<span class="tally"><b class="g">${pass} passed</b>${fail ? ` · <b class="r">${fail} failed</b>` : ''}${skip ? ` · ${skip} skipped` : ''}</span></div>
         ${allDone ? `<p class="note good">Exercise complete. ${next ? `Next up: <a href="#/exercise/${next.id}">${esc(next.title)}</a>.` : `That was the last warm-up: on to <a href="#/guide/part/${FIRST_PART.n}">the Interview Guide, Stage 2</a>.`}</p>` : ''}
         ${!fail && skip ? `<p class="note">${skip} test${skip === 1 ? ' is' : 's are'} skipped. Tick <b>include skipped tests</b> when you are ready for the next group (in the repo, you would change <code>describe.skip</code> to <code>describe</code>).</p>` : ''}`;
    const rows = r.tests.map((t) => `<li class="t ${t.status}"><span class="ic">${t.status === 'pass' ? '✓' : t.status === 'fail' ? '✗' : '○'}</span><div><span class="tn">${t.path.length ? `<span class="tp">${esc(t.path.join(' › '))} › </span>` : ''}${esc(t.name)}</span>${t.error ? `<pre class="terr">${esc(t.error)}</pre>` : ''}</div></li>`).join('');
    const logs = r.logs.length ? `<h4 class="sub">Console output</h4><pre class="out">${r.logs.map((l) => `<span class="${l.level === 'log' ? '' : 'e'}">${esc(l.text)}</span>`).join('\n')}</pre>` : '';
    $('#results').innerHTML = `<h3>Test results</h3>${head}${rows ? `<ul class="tests">${rows}</ul>` : ''}${logs}`;
  }

  return () => { stop?.(); clearTimeout(saveTimer); save(); };
}

function directionsHtml(ex) {
  if (ex.api) {
    const groups = [...new Set(ex.api.map((a) => a.section))];
    return `<p>Build a <code>Node</code> class and a <code>LinkedList</code> class with the methods below. The tests are grouped by method and start out skipped: turn on <b>include skipped tests</b> when you have written them all, or work through them one group at a time by reading <code>test.js</code>.</p>
      ${groups.map((g) => `<h4 class="sub">${esc(g)}</h4><div class="api">${ex.api.filter((a) => a.section === g).map((a) => `<details><summary><code>${esc(a.fn)}${/\s/.test(a.fn) ? '' : a.args && a.args !== '-' ? esc(a.args) : '()'}</code>${a.returns && a.returns !== '-' ? `<span class="ret">returns ${esc(a.returns.replace(/^\((.*)\)$/, '$1'))}</span>` : ''}</summary><p>${esc(a.text)}</p>${a.example ? `<pre class="dirs">${esc(a.example)}</pre>` : ''}</details>`).join('')}</div>`).join('')}`;
  }
  const lines = ex.directions.split('\n');
  const parts = []; let buf = [];
  const flush = () => { if (buf.length) parts.push(`<pre class="dirs">${esc(buf.join('\n').replace(/^\n+|\n+$/g, ''))}</pre>`); buf = []; };
  for (const l of lines) {
    const m = l.trim().match(/^---\s*(.+?):?$/);
    if (m) { flush(); if (!/^directions$/i.test(m[1])) parts.push(`<h4 class="sub">${esc(m[1])}</h4>`); } else buf.push(l);
  }
  flush();
  return parts.join('');
}
