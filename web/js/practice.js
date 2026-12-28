// Prepare First (the topics to know, with self-checks), the Interview Guide (253
// questions, each with hints, an editor with tests, 2 to 3 approaches, how to choose
// between them and a hidden full solution) and Warm-up Exercises (with an
// in-browser test runner and hints). Content comes from content-data.js, which
// scripts/build-content.mjs generates from interview-guide/ and exercises/.
import { GUIDE, EXERCISE_STAGES } from './content-data.js';
import { highlight } from './highlight.js';
import { runTests } from './testrunner.js';
import { TITLE, preparePath, questionPath } from './routes.js';
import { CATALOG, bySlug, loadGuideDone, setGuideDone, loadExercises, setExercise, loadPrep, setPrep } from './progress.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const store = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};
const codeKey = (id) => `algolab-exercise-code:${id}`;

const DIFF = { Easy: '#34d399', Medium: '#fbbf24', Hard: '#fb7185' };
const badge = (d) => `<span class="diff" style="--c:${DIFF[d]}">${d}</span>`;
const GUIDE_COLOR = '#22d3ee', EX_COLOR = '#a3e635', PREP_COLOR = '#fbbf24';
// Stage names for the learning path, by part number. Stage 1 is the warm-up exercises;
// GUIDE.path gives the order of the parts after it (basics first, hard questions last).
const STAGE_NAMES = { 6: 'Basics: start here', 1: 'Core patterns', 2: 'More fundamentals', 9: 'Arrays in depth', 10: 'Strings in depth', 3: 'Trees, graphs and design', 7: 'Arrays, binary search and stacks', 4: 'The remaining patterns', 8: 'Trees, graphs and DP in depth',
  11: 'More arrays, strings and greedy', 12: 'More stacks, intervals and binary search', 13: 'More linked lists', 14: 'More trees', 15: 'Heaps, tries and design', 16: 'More backtracking and graphs', 17: 'More dynamic programming', 18: 'Bits and maths', 5: 'Hard problems' };
const PARTS = GUIDE.path.map((n) => GUIDE.parts.find((p) => p.n === n));
const stageOf = (p) => PARTS.indexOf(p) + 2;
const FIRST_PART = PARTS[0];

// Questions in study order (the order of PARTS), so "next question" follows the path.
export const QUESTIONS = PARTS.flatMap((p) => p.items.filter((x) => x.type === 'question').map((q) => ({ ...q, part: p.n })));
const QBY = Object.fromEntries(QUESTIONS.map((q) => [q.n, q]));
export { EXERCISE_STAGES };
export const TOPICS_FIRST = GUIDE.topics;
export const EXERCISES = EXERCISE_STAGES.flatMap((s) => s.items.map((e) => ({ ...e, stage: s })));
const EBY = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const SLUG = Object.fromEntries(CATALOG.filter((c) => c.n).map((c) => [c.n, c.slug]));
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

/* ================================================================== prepare first */
export function mountPrepare(root, arg) {
  const t = TOPICS_FIRST.find((x) => x.n === +arg);
  return t ? prepTopic(root, t) : prepHub(root);
}

function prepHub(root) {
  document.title = TITLE.prepare;
  const ready = loadPrep(), done = loadGuideDone();
  const next = TOPICS_FIRST.find((t) => !ready.has(t.n));
  const row = (t) => {
    const solved = t.practise.filter((n) => done.has(n)).length;
    return `<div class="qrow${ready.has(t.n) ? ' done' : ''}"><button class="chk${ready.has(t.n) ? ' on' : ''}" data-t="${t.n}" aria-pressed="${ready.has(t.n)}" aria-label="Mark ${esc(t.title)} as ready">✓</button>
      <span class="bn">${t.n}</span><div class="qt"><a href="${preparePath(t.n)}">${esc(t.title)}</a><small>${solved} of ${t.practise.length} practice questions solved</small></div>${t === next ? '<span class="tagok">start here</span>' : ''}</div>`;
  };
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:${PREP_COLOR}">🧭</span>Prepare First</h1>
    <p>Most people who get stuck on a question are not bad at problem solving. They are missing one small idea that the question takes for granted. Learn those ideas here, check yourself, then solve questions that use them.</p></div>
  <div class="cols2 guide">
    <div class="stack">${GUIDE.prepIntro.map((s) => `<div class="block md"><h3>${esc(s.title)}</h3>${s.html}</div>`).join('')}</div>
    <div class="stack">
      <div class="block"><h3>The topics</h3><div class="prog" id="pprog">${progress(TOPICS_FIRST.filter((t) => ready.has(t.n)).length, TOPICS_FIRST.length, PREP_COLOR).replace(' done<', ' ready<')}</div>
        <h4 class="sub">Arrays and strings</h4><div class="qlist">${TOPICS_FIRST.filter((t) => t.n <= 13).map(row).join('')}</div>
        <h4 class="sub">The rest, in short</h4><div class="qlist">${TOPICS_FIRST.filter((t) => t.n > 13).map(row).join('')}</div></div>
    </div>
  </div>`;
  root.querySelectorAll('.chk[data-t]').forEach((b) => (b.onclick = () => { setPrep(+b.dataset.t, !ready.has(+b.dataset.t)); prepHub(root); $(`.chk[data-t="${b.dataset.t}"]`, root)?.focus({ preventScroll: true }); }));
}

function prepTopic(root, t) {
  document.title = TITLE.prepareTopic(t);
  const done = loadGuideDone(), exDone = loadExercises();
  const prev = TOPICS_FIRST[t.n - 2], next = TOPICS_FIRST[t.n];
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › <a href="/prepare">Prepare first</a></div>
    <h1><span class="dot" style="--c:${PREP_COLOR}">${t.n}</span>${esc(t.title)}</h1></div>
  <div class="cols2 guide prep">
    <div class="stack">
      <div class="block md">${t.html}</div>
      <div class="block"><h3><span aria-hidden="true">🧠</span> Check yourself</h3><p class="note" style="margin:0 0 10px">Say your answer out loud, then open it.</p>
        ${t.checks.map((c) => `<details class="check"><summary>${c.q}</summary><p>${c.a}</p></details>`).join('')}</div>
      <div class="block readybox"><h3><span aria-hidden="true">✅</span> You are ready when</h3><p>${t.ready.charAt(0).toUpperCase() + t.ready.slice(1)}</p><button class="run" id="pready"></button></div>
    </div>
    <div class="stack sticky">
      ${t.warm.length ? `<div class="block"><h3>Warm up</h3><p class="note" style="margin:0 0 10px">Small exercises, with tests.</p><div class="lchips">${t.warm.map((id) => `<a class="lchip${exDone.has(id) ? ' on' : ''}" href="/exercises/${id}">${exDone.has(id) ? '✓ ' : ''}${esc(EBY[id].title)}</a>`).join('')}</div></div>` : ''}
      <div class="block"><h3>See it move</h3><p style="margin:0">${t.see}</p></div>
      <div class="block"><h3>Now solve these, in order</h3><div class="qlist" id="plist"></div></div>
    </div>
  </div>
  <div class="pager">${prev ? `<a href="${preparePath(prev.n)}"><small>← Previous topic</small><b>${esc(prev.title)}</b></a>` : '<a href="/prepare"><small>← Back</small><b>All topics</b></a>'}${next ? `<a class="next" href="${preparePath(next.n)}"><small>Next topic →</small><b>${esc(next.title)}</b></a>` : '<a class="next" href="/guide"><small>Finished →</small><b>Interview guide</b></a>'}</div>`;
  const list = () => { $('#plist').innerHTML = t.practise.map((n) => qrow(QBY[n], done)).join(''); wireChecks($('#plist'), done, list); };
  const ready = () => { const on = loadPrep().has(t.n), b = $('#pready'); b.textContent = on ? '✓ Ready (undo)' : "I'm ready"; b.setAttribute('aria-pressed', on); };
  $('#pready').onclick = () => { setPrep(t.n, !loadPrep().has(t.n)); ready(); };
  list(); ready(); wireCopy(root);
}

/* ================================================================== the 150-question lists */
export function mountList(root, l) {
  document.title = TITLE.list(l);
  const done = loadGuideDone(), all = l.sections.flatMap((s) => s.slugs.map((x) => QBY[bySlug[x].n]));
  const st = { d: 'all', hide: false };
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:${l.color}">${l.icon}</span>${l.name}</h1>
    <p>${esc(l.about)} ${all.length} questions (${diffSummary(all)}), and all of them are here, with hints, 2 to 3 solutions, and how to choose between them. ${all.filter((q) => q.test).length} have tests you run in the browser; the others link to LeetCode. Ticks are shared with the Interview Guide and the other lists.</p></div>
  <div class="bar" style="margin-bottom:6px">
    <div class="seg" id="lf" role="group" aria-label="Filter by difficulty">${['all', 'Easy', 'Medium', 'Hard'].map((d) => `<button data-d="${d}">${d === 'all' ? 'All' : d}</button>`).join('')}</div>
    <label class="tog"><input type="checkbox" id="lhide"> hide solved</label>
    <div class="prog grow" id="lprog" style="flex-basis:260px"></div>
  </div>
  <div id="llist"></div>
  <p class="note" style="margin-top:14px">AlgoLab is not connected to NeetCode or LeetCode. The order of the questions follows the published list, and the explanations and code are our own.</p>`;
  function render() {
    $('#lprog').innerHTML = progress(all.filter((q) => done.has(q.n)).length, all.length, l.color);
    $('#lf').querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.d === st.d); b.setAttribute('aria-pressed', b.dataset.d === st.d); });
    $('#llist').innerHTML = l.sections.map((s) => {
      const qs = s.slugs.map((x) => QBY[bySlug[x].n]), shown = qs.filter((q) => (st.d === 'all' || q.difficulty === st.d) && !(st.hide && done.has(q.n)));
      return shown.length ? `<h3 class="cathead" style="--c:${l.color}"><i></i>${esc(s.name)}<span>${qs.filter((q) => done.has(q.n)).length} / ${qs.length} done</span></h3><div class="qlist">${shown.map((q) => qrow(q, done)).join('')}</div>` : '';
    }).join('') || '<p class="note">No questions match these filters.</p>';
    wireChecks($('#llist'), done, render);
  }
  $('#lf').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.d = b.dataset.d; render(); } };
  $('#lhide').onchange = (e) => { st.hide = e.target.checked; render(); };
  render();
}

/* ================================================================== guide */
export const mountGuide = (root) => guideHub(root);
export const mountQuestion = (root, n) => guideQuestion(root, QBY[n]);
/** Returns null when there is no such part. */
export function mountPart(root, n) {
  const p = GUIDE.parts.find((x) => String(x.n) === n);
  return p ? guidePart(root, p) ?? (() => {}) : null;
}

function guideHub(root) {
  document.title = TITLE.guide;
  const done = loadGuideDone();
  let filter = store.get('algolab-guide-filter', 'all');
  const exDone = loadExercises();
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:${GUIDE_COLOR}">📘</span>Interview Guide</h1>
    <p>${QUESTIONS.length} of the most-asked coding interview questions, from the basics to hard (${diffSummary(QUESTIONS)}). Every question tells you what it teaches, gives you 💡 hints one at a time, solves it in 2 to 3 different ways, explains how to choose the best one, and keeps the full solution hidden until you want it. For most questions you can write your answer here and run tests on it. Free, with no sign-up.</p></div>

  <a class="block prepcta" href="/prepare"><span class="dot" style="--c:${PREP_COLOR}">🧭</span><span><b>Not confident yet? Prepare first.</b> ${TOPICS_FIRST.length} short topics that the questions take for granted, each with quick checks and a practice order.</span><span class="go" aria-hidden="true">→</span></a>

  <div class="block howto"><h3>How to practise a question</h3>
    <ol class="steps"><li><b>Check the topics</b> under "Prepare first" on the question page. If one is new to you, read it before you start.</li><li><b>Read the problem</b> and say the brute force out loud, with its time and space.</li><li><b>Stuck for 10 minutes?</b> Open 💡 hint 1. Still stuck, hint 2, then hint 3.</li><li><b>Write your answer and run the tests.</b> A slow answer that passes is a real success: improve it afterwards.</li><li><b>Compare the approaches</b> and read "How to choose". Can you say why the last one is best, and when it would not be?</li><li><b>Open the full solution</b>, read the edge cases, and mark the question done. Come back to it in a week.</li></ol></div>

  <div class="block"><h3>The learning path</h3>
    <p>Work through the stages in order: each one assumes the ones before it. Inside a stage, questions go from easier to harder.</p>
    <ol class="path">
      <li><a href="/exercises"><b>Stage 1: Warm-ups</b></a> <span class="pmuted">${EXERCISES.length} exercises with tests you run here. Loops, recursion, and building stacks, queues, linked lists and trees.</span> <span class="pcount">${exDone.size} / ${EXERCISES.length}</span></li>
      ${PARTS.map((p) => {
        const qs = QUESTIONS.filter((q) => q.part === p.n);
        return `<li><a href="/guide/part/${p.n}"><b>Stage ${stageOf(p)}: ${STAGE_NAMES[p.n]}</b></a> <span class="pmuted">Part ${p.n}, questions ${qs[0].n}–${qs[qs.length - 1].n} (${diffSummary(qs)})</span> <span class="pcount">${qs.filter((q) => done.has(q.n)).length} / ${qs.length}</span></li>`;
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
      return `<h3 class="cathead" style="--c:${GUIDE_COLOR}"><i></i><a href="/guide/part/${p.n}">Stage ${stageOf(p)} · Part ${p.n}: ${esc(p.subtitle)}</a><span>${qs.filter((q) => done.has(q.n)).length} / ${qs.length} done</span></h3>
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
  <div class="qt"><a href="${questionPath(q.n)}">${esc(q.title)}</a><small>${esc(q.pattern)}</small></div>
  ${badge(q.difficulty)}</div>`;

function wireChecks(scope, done, after) {
  scope.querySelectorAll('.chk[data-q]').forEach((b) => (b.onclick = () => {
    const n = +b.dataset.q;
    done.has(n) ? done.delete(n) : done.add(n);
    setGuideDone(n, done.has(n));
    after();
  }));
}

function guidePart(root, p) {
  document.title = TITLE.part(p);
  const done = loadGuideDone();
  const qs = p.items.filter((x) => x.type === 'question');
  const prev = PARTS[PARTS.indexOf(p) - 1], next = PARTS[PARTS.indexOf(p) + 1];
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › <a href="/guide">Interview guide</a></div>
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
  <div class="pager">${prev ? `<a href="/guide/part/${prev.n}"><small>← Previous part</small><b>Part ${prev.n}: ${esc(prev.subtitle)}</b></a>` : `<a href="/exercises"><small>← Before this</small><b>Warm-up exercises</b></a>`}${next ? `<a class="next" href="/guide/part/${next.n}"><small>Next part →</small><b>Part ${next.n}: ${esc(next.subtitle)}</b></a>` : `<a class="next" href="/guide"><small>Done →</small><b>Back to the guide</b></a>`}</div>`;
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
  document.title = TITLE.question(q);
  const done = loadGuideDone();
  const p = GUIDE.parts.find((x) => x.n === q.part);
  const at = QUESTIONS.findIndex((x) => x.n === q.n), prev = QUESTIONS[at - 1], next = QUESTIONS[at + 1];
  const best = q.approaches.length - 1, prep = loadPrep();
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › <a href="/guide">Interview guide</a> › <a href="/guide/part/${p.n}">Stage ${stageOf(p)} · Part ${p.n}</a></div>
    <h1><span class="dot" style="--c:${DIFF[q.difficulty]}">${q.n}</span>${esc(q.title)}</h1>
    <div class="qmeta">${badge(q.difficulty)}<span class="pchip" style="--c:${GUIDE_COLOR}">${esc(q.pattern)}</span>
      <span class="tog"><button class="chk${done.has(q.n) ? ' on' : ''}" id="qdone" aria-pressed="${done.has(q.n)}" aria-label="Mark as done">✓</button><span id="qdl">${done.has(q.n) ? 'Done' : 'Mark as done'}</span></span></div></div>
  <article class="block md qbody qstatement">${q.statement}</article>
  <div class="qgrid">
    <div class="stack">
      <div class="block learnbox"><h3><span aria-hidden="true">🎯</span> What you'll learn</h3><p>${q.learn}</p></div>
      <div class="block prepbox"><h3><span aria-hidden="true">🧭</span> Prepare first</h3><p class="note" style="margin:0 0 10px">This question uses:</p>
        <div class="lchips">${q.topics.map((n) => `<a class="lchip${prep.has(n) ? ' on' : ''}" href="${preparePath(n)}">${prep.has(n) ? '✓ ' : ''}${esc(TOPICS_FIRST[n - 1].title)}${prep.has(n) ? '<span class="vh"> (ready)</span>' : ''}</a>`).join('')}</div></div></div>
    <div class="block hintbox"><h3><span aria-hidden="true">💡</span> Hints <small id="hcount"></small></h3>
      <ol class="hints" id="hints"></ol>
      <button class="hintbtn" id="hnext"><span aria-hidden="true">💡</span> <span id="hnl"></span></button></div>
  </div>
  ${answerHtml(q)}
  <details class="block compare"><summary><h3><span aria-hidden="true">⚖️</span> Compare ${q.approaches.length} approaches and choose the best</h3><span class="note">Try the question first: this shows how it is solved.</span></summary>
    <div class="tablewrap"><table class="mdtable approaches"><thead><tr><th>Approach</th><th>Idea</th><th>Time</th><th>Space</th></tr></thead><tbody>
    ${q.approaches.map(([name, idea, time, space], k) => `<tr class="${k === best ? 'best' : ''}"><td><b>${name}</b>${k === best ? ' <span class="tagok">give this one</span>' : ''}</td><td>${idea}</td><td><code class="cx">${time}</code></td><td><code class="cx">${space}</code></td></tr>`).join('')}
    </tbody></table></div>
    <div class="choose"><h4>How to choose</h4><p>${q.choose}</p></div>
    <p class="note" style="margin:10px 0 0">In an interview, say the brute force and its complexity first, then improve it. The last row is the one to finish with. <a href="/prepare">How to choose between two correct answers</a> has the general rules.</p></details>
  <div class="solgate" id="solgate"><p>All ${q.approaches.length} approaches in code, with why they work and the edge cases.</p><button class="run" id="qsol"><span aria-hidden="true">👀</span> Show the full solution</button></div>
  <article class="block md qbody" id="qsolution" hidden><h3 class="solh">Full solution, step by step</h3>${q.html}</article>
  <div class="pager">${prev ? `<a href="${questionPath(prev.n)}"><small>← Question ${prev.n}</small><b>${esc(prev.title)}</b></a>` : `<a href="/exercises"><small>← Before this</small><b>Warm-up exercises</b></a>`}${next ? `<a class="next" href="${questionPath(next.n)}"><small>Next: question ${next.n} →</small><b>${esc(next.title)}</b></a>` : `<a class="next" href="/guide"><small>Finished →</small><b>Back to the guide</b></a>`}</div>`;

  wireHints(q.hints);
  const stopAnswer = wireAnswer(q, () => { if (!done.has(q.n)) $('#qdone').click(); });
  $('#qsol').onclick = () => { $('#qsolution').hidden = false; $('#solgate').hidden = true; wireCopy($('#qsolution')); $('#qsolution').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#qdone').onclick = () => {
    done.has(q.n) ? done.delete(q.n) : done.add(q.n);
    setGuideDone(q.n, done.has(q.n));
    $('#qdone').classList.toggle('on', done.has(q.n)); $('#qdone').setAttribute('aria-pressed', done.has(q.n));
    $('#qdl').textContent = done.has(q.n) ? 'Done' : 'Mark as done';
  };
  wireCopy(root);
  return stopAnswer;
}

/* ---------- write your answer to a guide question and test it */
function answerHtml(q) {
  const lc = `https://leetcode.com/problems/${SLUG[q.n]}/`;
  if (!q.test) return `<div class="block"><h3><span aria-hidden="true">⌨</span> Write your answer</h3><p style="margin:0">Write it in an editor or on paper, then test it on <a href="${lc}" target="_blank" rel="noopener noreferrer">LeetCode ↗</a>. This question uses linked nodes or a class, so it has no tests here.</p></div>`;
  return `<section class="panel play answer" aria-label="Write your answer">
    <div class="phead"><b style="padding:0 6px"><span aria-hidden="true">⌨</span> Write your answer</b><span class="note" style="margin:0">JavaScript, saved in this browser</span><a class="lcl" style="margin-left:auto" href="${lc}" target="_blank" rel="noopener noreferrer">Also on LeetCode ↗</a></div>
    <textarea id="aCode" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your answer in JavaScript"></textarea>
    <div class="phead foot"><button class="run" id="aRun">▶ Run tests</button><button class="sm" id="aReset" title="Put the starter code back">Reset</button><span class="ehint">Ctrl/⌘ + Enter runs the tests</span></div>
    <div class="ares" id="ares" aria-live="polite"><p class="note" style="margin:0">Start with any answer that works, even a slow one. Then press <b>Run tests</b>.</p></div>
    <details class="atests"><summary>See the tests</summary>${roCode(q.test.tests)}</details>
  </section>`;
}

function wireAnswer(q, onPass) {
  if (!q.test) return () => {};
  const key = codeKey('q-' + q.n), { starter, tests, files } = q.test, ta = $('#aCode');
  let stop = null, timer = 0;
  try { const saved = JSON.parse(store.get(key, '{}')); ta.value = typeof saved?.['index.js'] === 'string' ? saved['index.js'] : starter; } catch { ta.value = starter; }
  const save = () => { if (ta.value !== starter) store.set(key, JSON.stringify({ 'index.js': ta.value })); else store.del(key); };
  ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(save, 300); });
  editorKeys(ta, () => run());
  $('#aReset').onclick = () => { if (ta.value !== starter && !confirm('Reset to the starter code? Your answer will be lost.')) return; ta.value = starter; save(); };
  $('#aRun').onclick = () => run();
  function run() {
    if (stop) return;
    save();
    const btn = $('#aRun');
    btn.disabled = true; btn.textContent = '… running';
    stop = startRun({ ...files, 'index.js': ta.value, 'test.js': tests }, false, (r) => {
      stop = null;
      if (!btn.isConnected) return;
      btn.disabled = false; btn.textContent = '▶ Run tests';
      const fail = r.tests.filter((t) => t.status === 'fail').length, all = r.tests.length;
      const passed = !r.fatal && all > 0 && !fail;
      if (passed) onPass();
      $('#ares').innerHTML = (r.fatal ? `<div class="verdict bad">✗ ${esc(r.fatal)}</div>` : `<div class="verdict ${fail ? 'bad' : 'good'}">${fail ? `✗ ${fail} failing` : '✓ All tests pass'}<span class="tally"><b class="g">${all - fail} of ${all} passed</b></span></div>`) +
        (passed ? '<p class="note good">You solved it. Now say its time and space out loud, then open "Compare approaches" below: is there a better one?</p>' : fail ? '<p class="note">Take the first failing test and run it by hand, line by line. Most bugs show up within a minute.</p>' : '') + testRows(r);
    });
  }
  return () => { stop?.(); clearTimeout(timer); save(); };
}

/* ================================================================== exercises hub */
export function mountExercises(root) {
  document.title = TITLE.exercises;
  const done = loadExercises();
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:${EX_COLOR}">⌨</span>Warm-up Exercises</h1>
    <p>Stage 1 of the learning path: ${EXERCISES.length} small problems that build the basics, each with two solutions and how to choose between them. Write your answer in the browser and run the real test suite, the same tests the repository runs with Jest.</p></div>
  <div class="block"><div class="prog" id="eprog"></div>
    <p class="note" style="margin-top:10px">Your code is saved in this browser. An exercise is marked done when every test passes, including any tests that start out skipped. After Stage 1, go on to <a href="/guide/part/${FIRST_PART.n}">Stage 2 of the Interview Guide: ${STAGE_NAMES[FIRST_PART.n]}</a>.</p></div>
  <div id="elist"></div>`;
  $('#eprog').innerHTML = progress(EXERCISES.filter((e) => done.has(e.id)).length, EXERCISES.length, EX_COLOR);
  $('#elist').innerHTML = EXERCISE_STAGES.map((s) => `
    <h3 class="cathead" style="--c:${EX_COLOR}"><i></i>${s.id}. ${esc(s.title)}<span>${s.items.filter((e) => done.has(e.id)).length} / ${s.items.length} done</span></h3>
    <p class="note" style="margin:-6px 0 10px">${esc(s.learn)}</p>
    <div class="cards ex">${s.items.map((e, k) => `<a class="pcard${done.has(e.id) ? ' isdone' : ''}" href="/exercises/${e.id}" style="--c:${EX_COLOR}">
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

// Tab indents, and Ctrl/Cmd + Enter runs.
function editorKeys(ta, run) {
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  });
}
const roCode = (src) => `<pre class="code ro" tabindex="0">${src.replace(/\n$/, '').split('\n').map((l, i) => `<div class="ln"><span class="no">${i + 1}</span><span>${highlight(l, 'js') || ' '}</span></div>`).join('')}</pre>`;
function testRows(r) {
  const rows = r.tests.map((t) => `<li class="t ${t.status}"><span class="ic">${t.status === 'pass' ? '✓' : t.status === 'fail' ? '✗' : '○'}</span><div><span class="tn">${t.path.length ? `<span class="tp">${esc(t.path.join(' › '))} › </span>` : ''}${esc(t.name)}</span>${t.error ? `<pre class="terr">${esc(t.error)}</pre>` : ''}</div></li>`).join('');
  const logs = r.logs.length ? `<h4 class="sub">Console output</h4><pre class="out">${r.logs.map((l) => `<span class="${l.level === 'log' ? '' : 'e'}">${esc(l.text)}</span>`).join('\n')}</pre>` : '';
  return `${rows ? `<ul class="tests">${rows}</ul>` : ''}${logs}`;
}

export function mountExercise(root, id) {
  const ex = EBY[id];
  if (!ex) return mountExercises(root);
  document.title = TITLE.exercise(ex);
  const idx = EXERCISES.indexOf(ex), prev = EXERCISES[idx - 1], next = EXERCISES[idx + 1];
  const done = loadExercises();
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
    ...(showSolution ? [{ id: 'sol:alternative.js', label: 'another way', kind: 'sol', note: 'a second solution, and how to choose' }] : []),
  ];
  const sourceOf = (t) => (t === 'sol:alternative.js' ? ex.alternative : t.startsWith('sol:') ? ex.solution[t.slice(4)] : t === 'test.js' ? ex.tests : ex.files[t]);

  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › <a href="/exercises">Warm-up exercises</a> › Stage ${ex.stage.id}</div>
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
  <div class="pager">${prev ? `<a href="/exercises/${prev.id}"><small>← Previous</small><b>${esc(prev.title)}</b></a>` : `<a href="/exercises"><small>← Back</small><b>All exercises</b></a>`}${next ? `<a class="next" href="/exercises/${next.id}"><small>Next →</small><b>${esc(next.title)}</b></a>` : `<a class="next" href="/guide/part/${FIRST_PART.n}"><small>Stage 2 →</small><b>Interview Guide: ${STAGE_NAMES[FIRST_PART.n]}</b></a>`}</div>`;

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
      editorKeys(ta, () => run());
    } else {
      const src = sourceOf(tab);
      box.innerHTML = `<div class="rohead">${tab.startsWith('sol:') ? (tab === 'sol:alternative.js' ? 'A second way to solve it. The comment says how to choose.' : 'Reference solution: try the exercise yourself first. Then open "another way".') : tab === 'test.js' ? 'The tests your code must pass (read-only).' : 'A helper file the exercise uses (read-only).'}${tab.startsWith('sol:') ? ' <button class="sm" id="eUse">Copy into my code</button>' : ''}</div>${roCode(src)}`;
      $('#eUse')?.addEventListener('click', () => {
        const src = sourceOf(tab), f = tab === 'sol:alternative.js' ? 'index.js' : tab.slice(4);
        if (code[f] !== ex.files[f] && code[f] !== ex.solution[f] && code[f] !== ex.alternative && !confirm(`Replace your ${f} with this solution?`)) return;
        code[f] = src; save(); tab = f; renderTabs(); renderEditor();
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
    if (allDone && !done.has(id)) { done.add(id); setExercise(id); }
    const head = r.fatal
      ? `<div class="verdict bad">✗ ${esc(r.fatal)}</div>`
      : `<div class="verdict ${fail ? 'bad' : skip ? 'mid' : 'good'}">${fail ? `✗ ${fail} failing` : skip ? '✓ Everything that ran passed' : '✓ All tests pass'}<span class="tally"><b class="g">${pass} passed</b>${fail ? ` · <b class="r">${fail} failed</b>` : ''}${skip ? ` · ${skip} skipped` : ''}</span></div>
         ${allDone ? `<p class="note good">Exercise complete. ${next ? `Next up: <a href="/exercises/${next.id}">${esc(next.title)}</a>.` : `That was the last warm-up: on to <a href="/guide/part/${FIRST_PART.n}">the Interview Guide, Stage 2</a>.`}</p>` : ''}
         ${!fail && skip ? `<p class="note">${skip} test${skip === 1 ? ' is' : 's are'} skipped. Tick <b>include skipped tests</b> when you are ready for the next group (in the repo, you would change <code>describe.skip</code> to <code>describe</code>).</p>` : ''}`;
    $('#results').innerHTML = `<h3>Test results</h3>${head}${testRows(r)}`;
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
