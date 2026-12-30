// One exercise: the task and examples, an editor with its tests, hints, and two solutions.
import { $, $$, esc, store, clip } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { codeLines, hintsHTML, wireHints, pager } from '../ui/common.js';
import { editorHTML, createEditor } from '../ui/editor.js';
import { runTestFiles } from '../run/runner.js';
import { TITLE, SITE } from '../routes.js';
import { loadExercises, setExercise } from '../progress.js';
import stages from '../data/exercises.js';

const ALL = stages.flatMap((s) => s.items.map((e) => ({ ...e, stage: s })));
const codeKey = (id) => `algolab-exercise-code:${id}`;

export async function load({ id }) {
  const at = ALL.findIndex((e) => e.id === id);
  return at < 0 ? null : { ex: (await import(`../data/ex/${id}.js`)).default, at };
}

const DIRECTION_LABEL = /^---\s*(.+?):?$/;
function directionsHtml(ex) {
  if (ex.api) {
    const groups = [...new Set(ex.api.map((a) => a.section))];
    return `<p>Build a <code>Node</code> class and a <code>LinkedList</code> class with the methods below. The tests are grouped by method and start out skipped: turn on <b>include skipped tests</b> when you have written them all, or work through them one group at a time by reading <code>test.js</code>.</p>
      ${groups.map((g) => `<h3 class="h5">${esc(g)}</h3><div class="api">${ex.api.filter((a) => a.section === g).map((a) => `<details><summary><code>${esc(a.fn)}${/\s/.test(a.fn) ? '' : a.args && a.args !== '-' ? esc(a.args) : '()'}</code>${a.returns && a.returns !== '-' ? ` <span class="ret">returns ${esc(a.returns.replace(/^\((.*)\)$/, '$1'))}</span>` : ''}</summary><p>${esc(a.text)}</p>${a.example ? `<pre class="dirs" tabindex="0">${esc(a.example)}</pre>` : ''}</details>`).join('')}</div>`).join('')}`;
  }
  const parts = [];
  let buf = [];
  const flush = () => { const t = buf.join('\n').replace(/^\n+|\n+$/g, ''); if (t) parts.push(`<pre class="dirs" tabindex="0">${esc(t)}</pre>`); buf = []; };
  for (const line of ex.directions.split('\n')) {
    const m = line.trim().match(DIRECTION_LABEL);
    if (m) { flush(); if (!/^directions$/i.test(m[1])) parts.push(`<h3 class="h5">${esc(m[1])}</h3>`); } else buf.push(line);
  }
  flush();
  return parts.join('');
}
const listing = (src) => `<pre class="code" tabindex="0">${codeLines(src.replace(/\n$/, ''), 'js')}</pre>`;
const reveal = (label, body) => `<details class="reveal"><summary>${label}</summary><div class="reveal-body">${body}</div></details>`;

export function view({ ex, at }) {
  const e = ALL[at], prev = ALL[at - 1], next = ALL[at + 1], meta = ex.meta;
  const description = ex.api ? 'Build a linked list class, one method at a time.' : ex.directions.replace(/^-+ Directions\s*/, '').split(/\n---/)[0];
  return {
    title: TITLE.exercise(ex),
    description: clip(`${ex.title}: ${description} JavaScript exercise with tests you run in the browser.`),
    active: 'practice',
    crumbs: [['Warm-up exercises', '/exercises'], [ex.title, `/exercises/${ex.id}`]],
    html: `${crumbs([['Warm-up exercises', '/exercises'], [ex.title]])}
    <header class="thead qhead"><div><p class="eyebrow">${esc(e.stage.title)}</p><h1>${esc(ex.title)}</h1>
      <ul class="meta">${meta ? `<li><span class="level level-${meta.level.toLowerCase()}">${meta.level}</span></li>` : ''}<li>JavaScript</li><li>${esc(e.stage.learn)}</li></ul></div>
      <p class="donetag" id="edone" hidden>✓ Passed</p></header>
    <div class="exlayout">
      <div class="stack">
        <section class="block"><h2 class="h3">The task</h2>${directionsHtml(ex)}</section>
        ${meta?.examples?.length ? `<section class="block"><h2 class="h3">Examples</h2><ol class="examples">${meta.examples.map(([input, output]) => `<li><dl><dt>Input</dt><dd><pre>${esc(input)}</pre></dd><dt>Output</dt><dd><pre>${esc(output)}</pre></dd></dl></li>`).join('')}</ol></section>` : ''}
        ${hintsHTML()}
      </div>
      <div class="stack">
        <section class="panel solve" aria-label="Your answer">
          <div class="phead"><div class="tabs" id="ftabs" role="tablist" aria-label="Files"></div></div>
          <div id="editbox">${editorHTML({ id: 'excode', label: 'Your answer in JavaScript' })}</div>
          <div id="robox" hidden></div>
          <div class="phead foot"><button type="button" class="btn sm-btn" id="eRun">Run tests</button><button type="button" class="sm" id="eReset">Reset</button>
            ${ex.hasSkipped ? '<label class="tog"><input type="checkbox" id="eSkip"> include skipped tests</label>' : ''}<span class="status" role="status"></span></div>
        </section>
        <section class="block" id="results" aria-live="polite"><h2 class="h3">Test results</h2><p class="note">Press <b>Run tests</b> to check your code.</p></section>
      </div>
    </div>
    <section class="block" aria-labelledby="h-exsol"><h2 class="h3" id="h-exsol">Solutions</h2>
      ${reveal('Show the solution', `${meta?.explanation ? `<p>${meta.explanation}</p>` : ''}${Object.entries(ex.solution).map(([f, src]) => `<h3 class="h5">${esc(f)}</h3>${listing(src)}`).join('')}`)}
      ${ex.alternative ? reveal('Show another way, and how to choose', listing(ex.alternative)) : ''}
      ${meta?.time ? reveal('Show time and space complexity', `<dl class="cost"><div><dt>Time</dt><dd><code>${meta.time}</code></dd></div><div><dt>Space</dt><dd><code>${meta.space}</code></dd></div></dl>`) : ''}
    </section>
    ${pager(prev ? [`/exercises/${prev.id}`, 'Previous', prev.title] : ['/exercises', 'Back', 'All exercises'], next ? [`/exercises/${next.id}`, 'Next', next.title] : ['/guide', 'Next', 'Interview guide'])}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: ex.title, url: `${SITE}/exercises/${ex.id}`, learningResourceType: 'Practice problem', ...(meta ? { educationalLevel: meta.level } : {}), inLanguage: 'en', isAccessibleForFree: true }],
  };
}

export function mount(root, { ex }) {
  const id = ex.id;
  const helpers = Object.keys(ex.files).filter((f) => !ex.editable.includes(f));
  let saved = {};
  try { saved = JSON.parse(store.get(codeKey(id), '{}')) || {}; } catch {}
  const code = Object.fromEntries(ex.editable.map((f) => [f, typeof saved[f] === 'string' ? saved[f] : ex.files[f]]));
  let tab = ex.editable[0], stop = null, timer = 0, dead = false;
  let includeSkipped = store.get('algolab-include-skipped:' + id, '0') === '1';

  const save = () => {
    const changed = Object.fromEntries(ex.editable.filter((f) => code[f] !== ex.files[f]).map((f) => [f, code[f]]));
    if (Object.keys(changed).length) store.set(codeKey(id), JSON.stringify(changed)); else store.del(codeKey(id));
  };
  const editor = createEditor($('#excode', root), { value: code[tab], onRun: () => run(), onInput: (v) => { code[tab] = v; clearTimeout(timer); timer = setTimeout(save, 300); } });

  const tabs = [...ex.editable.map((f) => ({ id: f, edit: true })), ...helpers.map((f) => ({ id: f })), { id: 'test.js' }];
  function show() {
    $('#ftabs', root).innerHTML = tabs.map((t) => `<button type="button" role="tab" class="tab${t.id === tab ? ' on' : ''}" data-t="${esc(t.id)}" aria-selected="${t.id === tab}">${esc(t.id)}${t.edit ? '' : ' <span class="ro">read only</span>'}</button>`).join('');
    const editable = ex.editable.includes(tab);
    $('#editbox', root).hidden = !editable;
    $('#robox', root).hidden = editable;
    if (editable) { editor.setLanguage('js', `${tab}, editable`); editor.value = code[tab]; }
    else $('#robox', root).innerHTML = listing(tab === 'test.js' ? ex.tests : ex.files[tab]);
  }
  $('#ftabs', root).onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; show(); $(`#ftabs [data-t="${CSS.escape(tab)}"]`, root).focus(); } };

  const results = $('#results', root), runBtn = $('#eRun', root);
  function run() {
    if (stop) return;
    save();
    runBtn.disabled = true; $('.status', root).textContent = 'Running…';
    results.innerHTML = '<h2 class="h3">Test results</h2><p class="note">Running your code…</p>'; // old results must not pass for new ones
    stop = runTestFiles({ ...ex.files, ...code, 'test.js': ex.tests }, includeSkipped, (r) => {
      stop = null;
      if (dead) return;
      runBtn.disabled = false; $('.status', root).textContent = '';
      const failed = r.tests.filter((t) => t.status === 'fail').length, skipped = r.tests.filter((t) => t.status === 'skip').length, ran = r.tests.length - skipped;
      const passed = !r.fatal && ran > 0 && !failed && !skipped;
      if (passed) { setExercise(id); $('#edone', root).hidden = false; }
      const rows = r.tests.map((t) => `<li class="t ${t.status}"><span class="ic">${t.status === 'pass' ? '✓' : t.status === 'fail' ? '✗' : '○'}</span><div><span class="tn">${t.path.length ? `<span class="tp">${esc(t.path.join(' › '))} › </span>` : ''}${esc(t.name)}</span>${t.error ? `<pre class="terr">${esc(t.error)}</pre>` : ''}</div></li>`).join('');
      const logs = r.logs?.length ? `<h3 class="h5">Console output</h3><pre class="out" tabindex="0">${r.logs.map((l) => `<span class="${l.level === 'log' ? '' : 'e'}">${esc(l.text)}</span>`).join('\n')}</pre>` : '';
      results.innerHTML = `<h2 class="h3">Test results</h2>${r.fatal ? `<div class="verdict bad">✗ ${esc(r.fatal)}</div>` : `<div class="verdict ${failed || !ran ? 'bad' : 'good'}">${failed ? `✗ ${failed} of ${ran} tests fail` : ran ? `✓ All ${ran} tests pass${skipped ? `, ${skipped} skipped` : ''}` : 'No tests ran: turn on "include skipped tests".'}</div>`}${failed ? '<p class="note">Take the first failing test and run it by hand, line by line.</p>' : ''}<ul class="tests">${rows}</ul>${logs}`;
    });
  }
  runBtn.onclick = run;
  $('#eReset', root).onclick = () => {
    if (ex.editable.some((f) => code[f] !== ex.files[f]) && !confirm('Reset to the starter code? Your answer will be lost.')) return;
    ex.editable.forEach((f) => (code[f] = ex.files[f])); save(); show();
  };
  const skip = $('#eSkip', root);
  if (skip) { skip.checked = includeSkipped; skip.onchange = () => { includeSkipped = skip.checked; store.set('algolab-include-skipped:' + id, includeSkipped ? '1' : '0'); }; }
  $('#edone', root).hidden = !loadExercises().has(id);
  wireHints(root, ex.hints);
  show();
  return () => { dead = true; stop?.(); clearTimeout(timer); save(); };
}
