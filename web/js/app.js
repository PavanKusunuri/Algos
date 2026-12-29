import { Scene } from './scene.js';
import { parseSnippet } from './kit.js';
import { highlight } from './highlight.js';
import { runJS, runPy } from './playground.js';
import { mountBigO } from './bigo.js';
import { mountPatterns, mountPattern, mountBlind75 } from './prep.js';
import { byId as PBY } from './patterns-data.js';
import { LISTS, listById } from './lists.js';
import { SITE, TITLE, cleanPath, fromHash, prepareNumber, questionNumber } from './routes.js';
import { CATALOG, loadSolved, loadLessons, setLesson, loadQuiz, setQuizAnswer, clearQuiz } from './progress.js';
import array from './topics/array.js';
import linkedlist from './topics/linkedlist.js';
import stack from './topics/stack.js';
import queue from './topics/queue.js';
import hashtable from './topics/hashtable.js';
import bst from './topics/bst.js';
import heap from './topics/heap.js';
import graph from './topics/graph.js';
import sorting from './topics/sorting.js';
import binarysearch from './topics/binarysearch.js';
import recursion from './topics/recursion.js';
import dijkstra from './topics/dijkstra.js';
import dp from './topics/dp.js';
import twopointers from './topics/twopointers.js';
import slidingwindow from './topics/slidingwindow.js';
import fastslow from './topics/fastslow.js';
import prefixsum from './topics/prefixsum.js';
import monostack from './topics/monostack.js';
import mergeintervals from './topics/mergeintervals.js';
import cyclicsort from './topics/cyclicsort.js';
import toposort from './topics/toposort.js';
import unionfind from './topics/unionfind.js';
import backtracking from './topics/backtracking.js';
import greedy from './topics/greedy.js';
import bitmanip from './topics/bitmanip.js';
import trie from './topics/trie.js';
import grid from './topics/grid.js';

const TOPICS = [array, linkedlist, stack, queue, hashtable, bst, heap, graph, sorting, binarysearch, recursion, dijkstra, dp, twopointers, slidingwindow, fastslow, prefixsum, monostack, mergeintervals, cyclicsort, toposort, unionfind, backtracking, greedy, bitmanip, trie, grid];
const GROUPS = ['Data Structures', 'Algorithms', 'Patterns'];
const $ = (s, r = document) => r.querySelector(s);
const store = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const md = (s) => s; // narration is authored HTML

const LOGO = `<svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="#0b1226" stroke="#233157"/><rect x="12" y="34" width="9" height="18" rx="3" fill="url(#lg)"/><rect x="24" y="24" width="9" height="28" rx="3" fill="url(#lg)"/><rect x="36" y="14" width="9" height="38" rx="3" fill="url(#lg)"/><rect x="48" y="28" width="6" height="24" rx="3" fill="#34d399"/></svg>`;

const app = $('#app');
let cleanup = () => {};

/* ---------- shell ---------- */
function shell() {
  app.innerHTML = `
  <header class="top"><div class="wrap">
    <a class="logo" href="/" aria-label="AlgoLab home">${LOGO}<span>AlgoLab</span></a>
    <span class="spacer"></span>
    <button class="navbtn" id="menuBtn" aria-expanded="false" aria-controls="menu">☰ <span class="lbl">Topics</span></button>
    <a class="navbtn" href="/progress" aria-label="My progress">📈 <span class="lbl">Progress</span></a>
    <a class="navbtn" href="/big-o">⏱ <span class="lbl">Big-O</span></a>
    <button class="navbtn" id="themeBtn" aria-label="Toggle light/dark theme">🌓</button>
  </div>
  <nav class="menu" id="menu"><div class="wrap cols">${GROUPS.map((g) => `<div><h4>${g}</h4>${TOPICS.filter((t) => t.group === g).map((t) => `<a class="item" href="/lessons/${t.id}"><span class="dot" style="--c:${t.color}">${t.icon}</span>${t.title}</a>`).join('')}</div>`).join('')}<div><h4>Interview prep</h4><a class="item" href="/prepare"><span class="dot" style="--c:#fbbf24">🧭</span>Prepare First</a><a class="item" href="/guide"><span class="dot" style="--c:#22d3ee">📘</span>Interview Guide (253)</a><a class="item" href="/exercises"><span class="dot" style="--c:#a3e635">⌨</span>Warm-up Exercises (55)</a><a class="item" href="/patterns"><span class="dot" style="--c:#f97316">🧩</span>Interview Patterns (28)</a><a class="item" href="/blind-75"><span class="dot" style="--c:#fb7185">✅</span>Blind 75 Tracker</a>${LISTS.map((l) => `<a class="item" href="/${l.id}"><span class="dot" style="--c:${l.color}">${l.icon}</span>${l.name}</a>`).join('')}<a class="item" href="/progress"><span class="dot" style="--c:#34d399">📈</span>My Progress</a></div><div><h4>Foundations</h4><a class="item" href="/big-o"><span class="dot" style="--c:#fbbf24">⏱</span>Big-O Explorer</a></div></div></nav></header>
  <main id="view" class="wrap"></main>
  <footer><div class="wrap">Built to be explored: click, step, break things. Every animation is generated from the same logic as the code you see beside it.</div></footer>`;
  const menu = $('#menu'), mb = $('#menuBtn');
  const toggle = (open) => { menu.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); };
  mb.onclick = (e) => { e.stopPropagation(); toggle(!menu.classList.contains('open')); };
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) toggle(false); });
  menu.addEventListener('click', () => toggle(false));
  $('#themeBtn').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'light' ? 'dark' : 'light'; store.set('algolab-theme', d.dataset.theme); };
}

/* ---------- home ---------- */
function home() {
  const view = $('#view');
  const solved = loadSolved(), lessonsDone = loadLessons();
  view.innerHTML = `
  <section class="hero">
    <div>
      <h1>See algorithms <span class="grad">think.</span></h1>
      <p class="lead">Interactive, step-by-step animations of the data structures and algorithms every developer should know — with the matching <b>JavaScript</b> and <b>Python</b> code lighting up line by line as it runs.</p>
      <div class="cta"><a class="btn" href="/lessons/array">Start with Arrays →</a><a class="btn ghost" href="/guide">Crack the coding interview</a></div>
      <div class="chips"><span class="chip"><b>${TOPICS.length}</b> interactive lessons</span><span class="chip"><b>JS</b> + <b>Python</b></span><span class="chip">Run code in your browser</span><span class="chip">Quizzes</span></div>
      <p class="free"><b>100% free.</b> No sign-up, no paywall, no ads, nothing to install: lessons, 253 interview questions with hints and 2 to 3 solutions each, and 55 exercises you run in the browser. Your progress stays in your browser.</p>
    </div>
    <div class="herovis"><svg id="heroSvg" viewBox="0 0 860 320"></svg><div class="cap"><span id="heroCap">Insertion sort, live</span><a href="/lessons/sorting">Try it yourself →</a></div></div>
  </section>
  ${GROUPS.map((g) => `<div class="section-title"><h2>${g}</h2><span>${g === 'Data Structures' ? 'How data is organised' : g === 'Patterns' ? 'Reusable interview techniques' : 'How problems get solved'}</span></div><div class="cards">${TOPICS.filter((t) => t.group === g).map((t) => `<a class="card" href="/lessons/${t.id}" style="--c:${t.color}"><span class="dot" style="--c:${t.color}">${t.icon}</span><h3>${t.title}</h3><p>${t.tagline}</p><div class="meta"><span>${t.ops.length} operations</span><span>${t.complexity[0][1]}</span>${lessonsDone.has(t.id) ? '<span class="tagok">✓ done</span>' : ''}</div></a>`).join('')}</div>`).join('')}
  <div class="section-title"><h2>Interview prep</h2><span>Crack the coding interview</span></div>
  <div class="cards"><a class="card" href="/prepare" style="--c:#fbbf24"><span class="dot" style="--c:#fbbf24">🧭</span><h3>Prepare First</h3><p>New, or stuck too often? The 20 topics every question takes for granted: the idea in plain words, code to know by heart, quick checks, and which questions to solve next.</p><div class="meta"><span>20 topics</span><span>self-checks</span></div></a><a class="card" href="/exercises" style="--c:#a3e635"><span class="dot" style="--c:#a3e635">⌨</span><h3>Warm-up Exercises</h3><p>55 problems, from reversing a string and building a BST to real interview questions on strings, arrays and objects. Write code in the browser and run the real tests.</p><div class="meta"><span>55 exercises</span><span>tests run here</span></div></a><a class="card" href="/guide" style="--c:#22d3ee"><span class="dot" style="--c:#22d3ee">📘</span><h3>Interview Guide</h3><p>253 most-asked questions, from basics to hard, including all of the Blind 75, the NeetCode 150 and the Top Interview 150. Write your answer and test it here, take 💡 hints one at a time, then compare 2 to 3 solutions and learn how to choose the best one.</p><div class="meta"><span>253 questions</span><span>tests run here</span><span>Basics → Hard</span></div></a><a class="card" href="/patterns" style="--c:#f97316"><span class="dot" style="--c:#f97316">🧩</span><h3>Interview Patterns</h3><p>The 20 patterns every interviewer expects — plus 8 important ones most checklists miss. Signals, templates, examples.</p><div class="meta"><span>28 patterns</span><span>JS + Python</span></div></a><a class="card" href="/blind-75" style="--c:#fb7185"><span class="dot" style="--c:#fb7185">✅</span><h3>Blind 75 Tracker</h3><p>The classic 75-question list, each tagged with its pattern and a hint. Tick them off and track progress.</p><div class="meta"><span>75 problems</span><span>saves progress</span></div></a>${LISTS.map((l) => `<a class="card" href="/${l.id}" style="--c:${l.color}"><span class="dot" style="--c:${l.color}">${l.icon}</span><h3>${l.name}</h3><p>${l.about} Every question is solved and explained here.</p><div class="meta"><span>150 questions</span><span>saves progress</span></div></a>`).join('')}<a class="card" href="/progress" style="--c:#34d399"><span class="dot" style="--c:#34d399">📈</span><h3>My Progress</h3><p>One place for every question, exercise and lesson: what is done, what is next, and your weakest topics. Back it up or move it to another device.</p><div class="meta"><span>${CATALOG.filter((c) => solved.has(c.slug)).length} / ${CATALOG.length} questions done</span></div></a></div>
  <div class="section-title"><h2>Foundations</h2><span>The idea behind every chart above</span></div>
  <div class="cards"><a class="card" href="/big-o" style="--c:#fbbf24"><span class="dot" style="--c:#fbbf24">⏱</span><h3>Big-O Explorer</h3><p>Plot growth curves, hover to compare, and see how long n² really takes at a million items.</p><div class="meta"><span>interactive chart</span></div></a></div>
  <section class="features">
    <div class="feat"><h4>▶ Step through anything</h4><p>Play, pause, scrub, or step one frame at a time — forwards <i>and</i> backwards.</p></div>
    <div class="feat"><h4>{ } Code in sync</h4><p>The exact line being executed is highlighted in both JavaScript and Python.</p></div>
    <div class="feat"><h4>⌨ Playground</h4><p>Edit and run full implementations right in the page — JS instantly, Python via WebAssembly.</p></div>
    <div class="feat"><h4>✓ Check yourself</h4><p>Short quizzes explain <i>why</i> an answer is right, not just whether it is.</p></div>
  </section>`;
  // live hero animation: loop a sort using the real sorting module
  const sc = new Scene($('#heroSvg'));
  const inst = sorting.create(); let frames = [], i = 0, timer, alive = true;
  const algos = ['insertion', 'bubble', 'selection', 'quick', 'merge'], names = { insertion: 'Insertion', bubble: 'Bubble', selection: 'Selection', quick: 'Quick', merge: 'Merge' };
  let ai = 0;
  const next = () => { inst.action('shuffle'); const op = algos[ai++ % algos.length]; frames = inst.run(op); i = 0; $('#heroCap').textContent = names[op] + ' sort, live'; };
  next(); sc.set(inst.scene ? frames[0].scene : frames[0].scene, { dur: 0 });
  const tick = () => { if (!alive) return; const f = frames[i++]; if (f) sc.set(f.scene, { dur: 150 }); if (i >= frames.length) { i = 0; timer = setTimeout(() => { next(); tick(); }, 1400); return; } timer = setTimeout(tick, 170); };
  tick();
  cleanup = () => { alive = false; clearTimeout(timer); sc.destroy(); };
}

/* ---------- topic ---------- */
function topicView(T, ti) {
  const view = $('#view');
  const prev = TOPICS[ti - 1], nxt = TOPICS[ti + 1];
  view.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › ${T.group}</div><h1><span class="dot" style="--c:${T.color}">${T.icon}</span>${T.title}</h1><p>${T.tagline}</p>
    <div class="qmeta"><span class="tog"><button class="chk" id="ldone" aria-label="Mark this lesson as done">✓</button><span id="ldl"></span></span></div></div>
  <section class="lab">
    <div class="panel" id="labL">
      <div class="ctl">
        <div class="seg" id="ops" role="tablist" aria-label="Operations"></div>
        <div class="row" id="args"></div>
      </div>
      <div class="stage" id="stageBox"><svg id="stage" viewBox="0 0 860 300" role="img" aria-label="${T.title} animation"></svg></div>
      <div class="narr" id="narr"><span class="step" id="stepLbl">ready</span><div id="msg"></div></div>
      <div class="player">
        <button id="bFirst" title="Back to start" aria-label="Back to start">⏮</button>
        <button id="bPrev" title="Step back (←)" aria-label="Step back">◀</button>
        <button id="bPlay" class="play" title="Play / pause (space)" aria-label="Play or pause">▶</button>
        <button id="bNext" title="Step forward (→)" aria-label="Step forward">▶|</button>
        <input class="scrub" id="scrub" type="range" min="0" max="0" value="0" aria-label="Animation progress">
        <div class="spd"><label>speed</label><input id="speed" type="range" min="1" max="10" value="5" aria-label="Animation speed"></div>
      </div>
    </div>
    <div class="panel">
      <div class="codeh"><div class="tabs"><button class="tab on" data-l="js"><i style="background:#facc15"></i>JavaScript</button><button class="tab" data-l="py"><i style="background:#60a5fa"></i>Python</button></div><span class="ttl" id="ttl"></span><button class="sm" id="copy" title="Copy code">⧉</button></div>
      <pre class="code" id="code" tabindex="0" aria-label="Source code"></pre>
      <div class="legend"><span class="lg"><i style="border-color:#38bdf8"></i>current</span><span class="lg"><i style="border-color:#fbbf24"></i>comparing</span><span class="lg"><i style="border-color:#fb7185"></i>changing</span><span class="lg"><i style="border-color:#34d399"></i>done / found</span><span class="lg"><i style="border-color:#a78bfa"></i>pivot / cached</span></div>
    </div>
  </section>
  <section class="cols2">
    <div class="stack">
      ${T.learn.map((s) => `<div class="block"><h3>${s.h}</h3>${s.html}</div>`).join('')}
      <div class="block"><h3>In JavaScript vs Python</h3><div class="langs">${T.lang.map(([n, h]) => `<div class="lang"><h4><i style="background:${n === 'Python' ? '#60a5fa' : '#facc15'}"></i>${n}</h4>${h}</div>`).join('')}</div></div>
      <div class="block play panelflush" style="padding:0;overflow:hidden">
        <div class="phead"><b style="padding:0 6px">Playground</b><div class="tabs" style="display:flex;gap:4px"><button class="tab on" data-p="js"><i style="background:#facc15"></i>JavaScript</button><button class="tab" data-p="py"><i style="background:#60a5fa"></i>Python</button></div><button class="run" id="pRun">▶ Run</button><button class="sm" id="pReset">Reset</button><span class="hint" id="pHint">edit the code, then Run</span></div>
        <textarea id="pCode" spellcheck="false" aria-label="Editable code"></textarea>
        <pre class="out" id="pOut"><span class="m">Output appears here…</span></pre>
      </div>
    </div>
    <div class="stack">
      <div class="block"><h3>Complexity</h3><table class="cx">${T.complexity.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>${T.note ? `<p class="note">${T.note}</p>` : ''}</div>
      <div class="block"><h3>Quick check</h3><p class="note" style="margin:0 0 12px">Answer every question correctly and the lesson is marked done. Your answers are saved.</p><div id="quiz">${T.quiz.map((q, qi) => `<div class="q" data-qi="${qi}"><p class="qq">${q.q.replace(/`([^`]+)`/g, '<code>$1</code>')}</p>${q.o.map((o, oi) => `<button class="opt" data-oi="${oi}">${o}</button>`).join('')}<div class="why"></div></div>`).join('')}</div><button class="sm" id="qagain" hidden>↺ Clear my answers and try again</button></div>
    </div>
  </section>
  <div class="pager">${prev ? `<a href="/lessons/${prev.id}"><small>← Previous</small><b>${prev.title}</b></a>` : '<span></span>'}${nxt ? `<a class="next" href="/lessons/${nxt.id}"><small>Next →</small><b>${nxt.title}</b></a>` : `<a class="next" href="/big-o"><small>Next →</small><b>Big-O Explorer</b></a>`}</div>`;

  /* --- state --- */
  const scene = new Scene($('#stage'));
  let inst = T.create();
  let op = T.ops[0].id, lang = store.get('algolab-lang', 'js');
  let frames = [{ scene: inst.scene(), msg: introMsg(), tag: null }], idx = 0, playing = false, timer = 0, tags = {};
  function introMsg() { return T.intro || `Pick an operation below, set its inputs, and press <b>Run</b>. Then play, pause or step through every move.`; }
  const snippets = {};
  for (const [k, v] of Object.entries(T.snippets)) snippets[k] = { js: parseSnippet(v.js), py: parseSnippet(v.py) };
  
  /* --- code panel --- */
  function renderCode() {
    const sn = snippets[op][lang];
    $('#code').innerHTML = sn.lines.map((l, i) => `<div class="ln" data-i="${i}"><span class="no">${i + 1}</span><span>${highlight(l, lang) || ' '}</span></div>`).join('');
    $('#ttl').textContent = (lang === 'js' ? 'JavaScript' : 'Python') + ' · ' + (T.ops.find((o) => o.id === op)?.label || op);
    markLine();
  }
  function markLine() {
    const sn = snippets[op][lang], tag = frames[idx]?.tag;
    const rows = $('#code').children; let first = -1;
    sn.tags.forEach((t, i) => { const on = !!tag && t.includes(tag); rows[i]?.classList.toggle('hl', on); if (on && first < 0) first = i; });
    if (first >= 0) { const r = rows[first], p = $('#code'); const top = r.offsetTop - p.offsetTop; if (top < p.scrollTop + 20 || top > p.scrollTop + p.clientHeight - 60) p.scrollTop = Math.max(0, top - p.clientHeight / 3); }
  }
  document.querySelectorAll('.codeh .tab').forEach((b) => (b.onclick = () => { lang = b.dataset.l; store.set('algolab-lang', lang); document.querySelectorAll('.codeh .tab').forEach((x) => x.classList.toggle('on', x === b)); renderCode(); }));
  document.querySelectorAll('.codeh .tab').forEach((x) => x.classList.toggle('on', x.dataset.l === lang));
  $('#copy').onclick = () => { navigator.clipboard?.writeText(snippets[op][lang].lines.join('\n')); $('#copy').textContent = '✓'; setTimeout(() => ($('#copy').textContent = '⧉'), 1200); };

  /* --- narration / player --- */
  function showMsg(f, i, err) {
    $('#msg').innerHTML = f.msg;
    $('#narr').classList.toggle('err', !!err);
    $('#stepLbl').textContent = err ? 'oops' : frames.length > 1 ? `step ${i} / ${frames.length - 1}` : 'ready';
    const s = $('#scrub'); s.max = Math.max(0, frames.length - 1); s.value = i;
  }
  const delay = () => 1900 - (+$('#speed').value - 1) * 190; // 1900ms … 190ms
  const box = $('#stageBox');
  const fit = (sc) => { const w = box.clientWidth || 700; box.style.height = Math.round(Math.max(250, Math.min(470, Math.max(w, 640) * sc.h / sc.w + 16))) + 'px'; };
  function go(i, { animate = true } = {}) {
    idx = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[idx]; fit(f.scene);
    scene.set(f.scene, { dur: animate ? Math.min(420, delay() * 0.8) : 0 });
    showMsg(f, idx); markLine();
    $('#bPlay').textContent = playing ? '❚❚' : '▶';
  }
  function play() {
    if (frames.length < 2) return;
    if (idx >= frames.length - 1) go(0, { animate: false });
    playing = true; $('#bPlay').textContent = '❚❚';
    clearTimeout(timer);
    const step = () => { if (!playing) return; if (idx >= frames.length - 1) return pause(); go(idx + 1); timer = setTimeout(step, delay()); };
    timer = setTimeout(step, 250);
  }
  function pause() { playing = false; clearTimeout(timer); $('#bPlay').textContent = '▶'; }
  $('#bPlay').onclick = () => (playing ? pause() : play());
  $('#bNext').onclick = () => { pause(); go(idx + 1); };
  $('#bPrev').onclick = () => { pause(); go(idx - 1); };
  $('#bFirst').onclick = () => { pause(); go(0); };
  $('#scrub').oninput = (e) => { pause(); go(+e.target.value); };
  const onKey = (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); playing ? pause() : play(); }
    else if (e.key === 'ArrowRight' && e.target.type !== 'range') { pause(); go(idx + 1); }
    else if (e.key === 'ArrowLeft' && e.target.type !== 'range') { pause(); go(idx - 1); }
  };
  document.addEventListener('keydown', onKey);

  /* --- controls --- */
  const opsEl = $('#ops'), argsEl = $('#args');
  function renderOps() {
    opsEl.innerHTML = T.ops.map((o) => `<button role="tab" class="${o.id === op ? 'on' : ''}" data-op="${o.id}" aria-selected="${o.id === op}">${o.label}</button>`).join('');
    opsEl.querySelectorAll('button').forEach((b) => (b.onclick = () => { op = b.dataset.op; pause(); renderOps(); renderCode(); }));
    const spec = T.ops.find((o) => o.id === op);
    const old = Object.fromEntries([...argsEl.querySelectorAll('input')].map((i) => [i.dataset.n, i.value]));
    argsEl.innerHTML = spec.args.map((a) => `<div class="field ${a.t === 'str' ? 'str' : ''}"><label>${a.n}</label><input data-n="${a.n}" data-t="${a.t || 'int'}" ${a.t === 'str' ? 'maxlength="12"' : 'type="number" step="1"'} value="${old[a.n] ?? (inst.defaults?.[a.n]?.() ?? a.d)}" aria-label="${a.n}"></div>`).join('') +
      `<button class="run" id="run">▶ Run ${spec.label.replace(/<[^>]+>/g, '')}</button>` +
      (T.actions || []).map((a) => `<button class="sm" data-act="${a.id}">${a.label}</button>`).join('') + `<button class="sm" id="reset" title="Reset to the starting data">↺ Reset</button>`;
    $('#run').onclick = run;
    argsEl.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); }));
    argsEl.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => { pause(); load(inst.action(b.dataset.act), false); renderOps(); }));
    $('#reset').onclick = () => { pause(); inst.reset(); load([{ scene: inst.scene(), msg: 'Reset to the starting data.', tag: null }], false); renderOps(); };
  }
  function load(fs, autoplay = true, before) {
    frames = before ? [{ scene: before, msg: `Before: the structure as it is now.`, tag: null }, ...fs] : fs; idx = -1;
    go(0, { animate: true });
    if (autoplay && frames.length > 1) { idx = 0; play(); }
  }
  function run() {
    pause();
    const spec = T.ops.find((o) => o.id === op), a = {};
    for (const i of argsEl.querySelectorAll('input')) {
      const v = i.value.trim();
      a[i.dataset.n] = i.dataset.t === 'str' ? v : parseInt(v, 10);
      if (i.dataset.t !== 'str' && Number.isNaN(a[i.dataset.n])) { const f = { msg: `“${i.dataset.n}” needs a whole number.`, scene: frames[idx].scene, tag: null }; showMsg(f, idx, true); return; }
    }
    const before = inst.scene();
    try { load(inst.run(op, a), true, before); }
    catch (e) { if (e.name === 'Error' && !(e.constructor.name === 'UserError')) console.error(e); showMsg({ msg: e.message }, idx, true); }
  }
  fit(frames[0].scene); scene.set(frames[0].scene, { dur: 0 }); showMsg(frames[0], 0);
  renderOps(); renderCode();

  /* --- playground --- */
  let pl = 'js', code = { js: T.full.js, py: T.full.py }, stopJS = null;
  const ta = $('#pCode'), out = $('#pOut');
  ta.value = code.js;
  document.querySelectorAll('.phead .tab').forEach((b) => (b.onclick = () => { code[pl] = ta.value; pl = b.dataset.p; ta.value = code[pl]; document.querySelectorAll('.phead .tab').forEach((x) => x.classList.toggle('on', x === b)); out.innerHTML = '<span class="m">Output appears here…</span>'; }));
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('#pRun').click(); }
  });
  $('#pReset').onclick = () => { ta.value = code[pl] = T.full[pl]; };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const print = (s, c) => { if (out.dataset.empty !== '0') { out.innerHTML = ''; out.dataset.empty = '0'; } out.insertAdjacentHTML('beforeend', `<span class="${c || ''}">${esc(s)}</span>\n`); out.scrollTop = out.scrollHeight; };
  $('#pRun').onclick = () => {
    code[pl] = ta.value; out.innerHTML = ''; out.dataset.empty = '1';
    const btn = $('#pRun'); btn.disabled = true; btn.textContent = '… running';
    const done = () => { btn.disabled = false; btn.textContent = '▶ Run'; if (out.dataset.empty === '1') out.innerHTML = '<span class="m">(no output — use console.log / print)</span>'; };
    if (pl === 'js') stopJS = runJS(ta.value, print, done);
    else runPy(ta.value, print, done, (s) => { $('#pHint').textContent = s || 'Ctrl/⌘ + Enter to run'; if (s) { out.innerHTML = `<span class="m">${s}</span>`; out.dataset.empty = '1'; } });
  };

  /* --- quiz --- */
  const showDone = () => { const on = loadLessons().has(T.id), b = $('#ldone'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('#ldl').textContent = on ? 'Lesson done' : 'Mark lesson as done'; };
  $('#ldone').onclick = () => { setLesson(T.id, !$('#ldone').classList.contains('on')); showDone(); };
  showDone();
  const qEls = [...document.querySelectorAll('.q')];
  const answers = loadQuiz(T.id); // question index -> chosen option index
  function drawQuiz() {
    qEls.forEach((q, qi) => {
      const data = T.quiz[qi], k = answers[qi], answered = k >= 0 && k < data.o.length, w = q.querySelector('.why');
      q.querySelectorAll('.opt').forEach((x, xi) => { x.disabled = answered; x.classList.toggle('good', answered && xi === data.a); x.classList.toggle('bad', answered && xi === k && k !== data.a); });
      w.textContent = answered ? (k === data.a ? '✓ Correct. ' : '✗ Not quite. ') + data.why : ''; w.classList.toggle('show', answered);
    });
    $('#qagain').hidden = !Object.keys(answers).length;
  }
  qEls.forEach((q, qi) => q.querySelectorAll('.opt').forEach((b, oi) => (b.onclick = () => {
    answers[qi] = oi; setQuizAnswer(T.id, qi, oi); drawQuiz();
    if (T.quiz.every((x, i) => answers[i] === x.a)) { setLesson(T.id); showDone(); }
  })));
  $('#qagain').onclick = () => { for (const k of Object.keys(answers)) delete answers[k]; clearQuiz(T.id); drawQuiz(); qEls[0]?.querySelector('.opt').focus(); };
  drawQuiz();

  cleanup = () => { pause(); document.removeEventListener('keydown', onKey); scene.destroy(); stopJS?.(); };
}

/* ---------- router ---------- */
// Every page has a real address (see routes.js) and its own pre-built HTML file, so the first
// page shows its text before any script runs. After that, links are handled here without a reload.
let routeId = 0, firstPage = true;
const lessons = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
// Pages that need the guide's content load on first visit. mount may return a cleanup function.
function lazy(module, mount, y) {
  const me = routeId;
  if (!firstPage) $('#view').innerHTML = '<p class="note" style="padding:40px 0">Loading…</p>';
  module.then((M) => { if (me === routeId) { cleanup = mount(M) || (() => {}); if (y) scrollTo({ top: y, behavior: 'instant' }); } })
    .catch((e) => { console.error(e); if (me === routeId) $('#view').innerHTML = '<div class="block" style="margin-top:30px"><h3>Could not load this page</h3><p>Check your connection and reload.</p></div>'; });
}
function missing() {
  document.title = TITLE.missing;
  $('#view').innerHTML = `<div class="thead"><h1>Page not found</h1><p>There is nothing at <code></code>.</p></div><div class="cta"><a class="btn" href="/guide">Interview questions</a><a class="btn ghost" href="/">Home</a></div>`;
  $('#view code').textContent = location.pathname;
}
function mount(path, y) {
  const view = $('#view'), [kind, id, arg, ...rest] = path.slice(1).split('/');
  if (rest.length || (arg && kind !== 'guide')) return missing();
  const practice = (fn) => lazy(import('./practice.js'), fn, y);
  if (!kind) { document.title = TITLE.home; return home(); }
  if (kind === 'lessons' && Object.hasOwn(lessons, id ?? '')) { document.title = TITLE.lesson(lessons[id]); return topicView(lessons[id], TOPICS.indexOf(lessons[id])); }
  if (kind === 'patterns' && !id) { document.title = TITLE.patterns; return mountPatterns(view, lessons); }
  if (kind === 'patterns' && Object.hasOwn(PBY, id)) { document.title = TITLE.pattern(PBY[id]); return mountPattern(view, id, lessons); }
  if (kind === 'blind-75' && !id) { document.title = TITLE.blind75; return mountBlind75(view); }
  if (Object.hasOwn(listById, kind) && !id) return practice((P) => P.mountList(view, listById[kind]));
  if (kind === 'big-o' && !id) { document.title = TITLE.bigo; return mountBigO(view); }
  if (kind === 'progress' && !id) return lazy(import('./dashboard.js'), (D) => D.mountProgress(view, TOPICS), y);
  if (kind === 'prepare' && !id) return practice((P) => P.mountPrepare(view));
  if (kind === 'prepare' && prepareNumber(id)) return practice((P) => P.mountPrepare(view, prepareNumber(id)));
  if (kind === 'guide' && !id) return practice((P) => P.mountGuide(view));
  if (kind === 'guide' && id === 'part' && arg) return practice((P) => P.mountPart(view, arg) ?? missing());
  if (kind === 'questions' && questionNumber(id)) return practice((P) => P.mountQuestion(view, questionNumber(id)));
  if (kind === 'exercises' && !id) return practice((P) => P.mountExercises(view));
  if (kind === 'exercises') return practice((P) => (P.EXERCISES.some((e) => e.id === id) ? P.mountExercise(view, id) : missing()));
  missing();
}
function route(y = 0) {
  cleanup(); cleanup = () => {};
  routeId++;
  const path = cleanPath(location.pathname);
  document.querySelector('link[rel=canonical]')?.setAttribute('href', SITE + path);
  mount(path, y);
  firstPage = false;
  scrollTo({ top: y, behavior: 'instant' });
}
function go(url) {
  history.replaceState({ y: scrollY }, ''); // so Back returns to the same place on this page
  history.pushState(null, '', url);
  route();
}
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="/"]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  e.preventDefault(); go(a.getAttribute('href'));
});
const oldAddress = () => { if (!location.hash.startsWith('#/')) return false; history.replaceState(null, '', fromHash(location.hash)); return true; };
addEventListener('popstate', (e) => { oldAddress(); route(e.state?.y ?? 0); });
history.scrollRestoration = 'manual';
const prebuilt = $('#view')?.innerHTML ?? '';
shell();
if (oldAddress()) firstPage = false; else $('#view').innerHTML = prebuilt;
route();
