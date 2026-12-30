// "Write your answer": JavaScript or Python, run against test cases or your own input, with
// expected and actual results side by side. All of it runs in the browser.
import { $, $$, esc, store } from './dom.js';
import { editorHTML, createEditor } from './editor.js';
import { preferredLang, rememberLang, codeLines } from './common.js';
import { runJudge, runPython, runTestFiles, pythonJudge } from '../run/runner.js';

const LABEL = { js: 'JavaScript', py: 'Python' };
const FILE = { js: 'index.js', py: 'index.py' };

export const solveHTML = () => `<section class="panel solve" id="solve" aria-labelledby="h-solve" tabindex="-1">
  <div class="phead"><h2 id="h-solve" class="h4">Write your answer</h2>
    <div class="tabs" role="tablist" aria-label="Language"><button type="button" role="tab" class="tab" data-l="js">JavaScript</button><button type="button" role="tab" class="tab" data-l="py">Python</button></div>
    <span class="saved">Saved in this browser</span></div>
  ${editorHTML({ id: 'answer', label: 'Your answer' })}
  <div class="phead foot"><button type="button" class="btn sm-btn" data-act="run">Run tests</button><button type="button" class="sm" data-act="stop" hidden>Stop</button><button type="button" class="sm" data-act="reset">Reset</button><span class="status" role="status"></span></div>
  <details class="custom"><summary>Try your own input</summary><div class="custombody"></div></details>
  <div class="results" aria-live="polite"><p class="note">Any answer that works is a good start, even a slow one. Then press <b>Run tests</b>.</p></div>
  <details class="atests"><summary>See the test cases</summary><div class="testbody"></div></details>
</section>`;

const row = (name, value) => (value === undefined || value === '' ? '' : `<dt>${name}</dt><dd><pre>${esc(value)}</pre></dd>`);
// Entries come from the judge ({ err }) or from the test runner ({ level }).
const logBlock = (logs) => (logs?.length ? `<h3 class="h5">Console output</h3><pre class="out" tabindex="0">${logs.map((l) => `<span class="${l.err || (l.level && l.level !== 'log') ? 'e' : ''}">${esc(l.text)}</span>`).join('\n')}</pre>` : '');

function caseResults(r, custom) {
  if (r.fatal) return `<div class="verdict bad">✗ ${esc(r.fatal)}</div>${logBlock(r.logs)}`;
  const failed = r.results.filter((x) => !x.passed).length, total = r.results.length;
  const head = custom
    ? `<div class="verdict ${failed ? 'bad' : 'good'}">${failed ? '✗ Your answer differs from the expected one' : '✓ Your answer matches the expected one'}</div>`
    : `<div class="verdict ${failed ? 'bad' : 'good'}">${failed ? `✗ ${failed} of ${total} test cases fail` : `✓ All ${total} test cases pass`}</div>`;
  const firstFail = r.results.findIndex((x) => !x.passed);
  return `${head}<ol class="cases">${r.results.map((c, i) => `<li class="case ${c.passed ? 'pass' : 'fail'}"><details${i === firstFail || custom ? ' open' : ''}><summary><span class="ic" aria-hidden="true">${c.passed ? '✓' : '✗'}</span> ${custom ? 'Your input' : `Case ${i + 1}`}: ${c.passed ? 'passed' : 'failed'} <code>${esc(c.input.split('\n')[0].slice(0, 70))}</code></summary><dl>${row('Input', c.input)}${row('Expected', c.expected)}${row('Your result', c.actual || (c.error ? '' : 'nothing'))}${row('Error', c.error)}</dl></details></li>`).join('')}</ol>${logBlock(r.logs)}`;
}

function testResults(r) {
  if (r.fatal) return `<div class="verdict bad">✗ ${esc(r.fatal)}</div>${logBlock(r.logs)}`;
  const failed = r.tests.filter((t) => t.status === 'fail').length, total = r.tests.length;
  return `<div class="verdict ${failed || !total ? 'bad' : 'good'}">${failed ? `✗ ${failed} of ${total} tests fail` : `✓ All ${total} tests pass`}</div><ul class="tests">${r.tests.map((t) => `<li class="t ${t.status}"><span class="ic">${t.status === 'pass' ? '✓' : t.status === 'fail' ? '✗' : '○'}</span><div><span class="tn">${esc(t.name)}</span>${t.error ? `<pre class="terr">${esc(t.error)}</pre>` : ''}</div></li>`).join('')}</ul>${logBlock(r.logs)}`;
}

/** q: the question data (spec, starter, pyStarter, ref, js, py, files, tests). */
export function mountSolve(box, q, { onPass } = {}) {
  const key = `algolab-exercise-code:q-${q.n}`;
  const starters = { js: q.starter ?? '', py: q.pyStarter ?? '# This question is checked with JavaScript tests.\n# You can still write and run Python here.\n' };
  let saved = {};
  try { saved = JSON.parse(store.get(key, '{}')) || {}; } catch {}
  const code = Object.fromEntries(['js', 'py'].map((l) => [l, typeof saved[FILE[l]] === 'string' ? saved[FILE[l]] : starters[l]]));
  let lang = preferredLang(), stop = null, timer = 0, dead = false;

  const save = () => {
    const changed = Object.fromEntries(['js', 'py'].filter((l) => code[l] !== starters[l]).map((l) => [FILE[l], code[l]]));
    if (Object.keys(changed).length) store.set(key, JSON.stringify(changed)); else store.del(key);
  };
  const editor = createEditor($('.editor', box), { lang, value: code[lang], onRun: () => run(), onInput: (v) => { code[lang] = v; clearTimeout(timer); timer = setTimeout(save, 300); } });
  const results = $('.results', box), status = $('.status', box), runBtn = $('[data-act=run]', box), stopBtn = $('[data-act=stop]', box);
  const byJest = () => q.spec.mode === 'custom'; // these have hand-written JavaScript tests
  const codeOnly = () => byJest() && lang === 'py';

  const params = q.spec.mode === 'pair' ? ['value'] : q.spec.params.split(',').map((p) => p.trim()).filter(Boolean);
  const canCustom = () => !byJest() && q.spec.mode !== 'class' && q.ref && (lang === 'js' || q.py);
  function drawCustom() {
    const body = $('.custombody', box);
    if (!canCustom()) {
      body.innerHTML = `<p class="note">${q.spec.mode === 'class' || byJest() ? 'This question is tested with a sequence of calls, so it has no single input to edit. Add your own calls below your code and use console.log or print.' : 'Custom input is not available for this language on this question.'}</p>`;
      return;
    }
    const first = q.spec.mode === 'pair' ? [q.spec.cases[0][0][0]] : q.spec.cases[0][0];
    body.innerHTML = `<form class="customform">${params.map((p, i) => `<label class="field grow"><span>${esc(p)}</span><input type="text" name="a${i}" spellcheck="false" autocomplete="off" value="${esc(JSON.stringify(first[i]))}"></label>`).join('')}<button type="submit" class="sm">Run my input</button><p class="hinttext">Write each value as JSON: <code>[2,7,11]</code>, <code>9</code>, <code>"abc"</code>. The expected answer comes from our own solution.</p></form>`;
    $('form', body).onsubmit = (e) => {
      e.preventDefault();
      const values = [];
      for (let i = 0; i < params.length; i++) {
        try { values.push(JSON.parse(e.target.elements[`a${i}`].value)); }
        catch { results.innerHTML = `<div class="verdict bad">“${esc(params[i])}” is not valid JSON. Text needs double quotes, for example "abc".</div>`; return; }
      }
      run(q.spec.mode === 'pair' ? values[0] : values);
    };
  }

  const busy = (on) => { runBtn.disabled = on; stopBtn.hidden = !on; if (!on) status.textContent = ''; };
  const done = (html, passed) => { if (dead) return; stop = null; busy(false); results.innerHTML = html; if (passed) onPass?.(); };

  async function run(custom) {
    if (stop) return;
    save();
    busy(true);
    status.textContent = 'Running…';
    results.innerHTML = '<p class="note">Running your code…</p>'; // old results must not pass for new ones
    const isCustom = custom !== undefined, source = code[lang];
    const passedAll = (r) => !isCustom && !r.fatal && r.results.length > 0 && r.results.every((x) => x.passed);
    if (lang === 'js') {
      if (byJest()) stop = runTestFiles({ ...q.files, 'index.js': source, 'test.js': q.tests }, false, (r) => done(testResults(r), !r.fatal && r.tests.length > 0 && r.tests.every((t) => t.status === 'pass')));
      else stop = runJudge({ spec: q.spec, code: source, reference: isCustom ? { source: q.js.join('\n'), names: q.ref } : null, custom }, (r) => done(caseResults(r, isCustom), passedAll(r)));
      return;
    }
    const printed = [];
    const out = (text, err) => printed.push({ text, err: !!err });
    const onStatus = (s) => (status.textContent = s);
    if (codeOnly()) {
      stop = runPython({ kind: 'run', code: source }, { status: onStatus, out, done: () => done(`<div class="verdict">Python ran. This question has no Python tests, so nothing was checked.</div>${logBlock(printed.length ? printed : [{ text: '(no output)', err: false }])}`) });
      return;
    }
    let judge;
    try { judge = await pythonJudge(); } catch {
      done('<div class="verdict bad">✗ The Python checker could not be downloaded, so your code was not run. Check your connection and try again.</div>');
      return;
    }
    if (dead) return;
    stop = runPython({ kind: 'judge', code: judge, payload: { n: q.n, spec: q.spec, code: source, reference: isCustom ? q.py : null, custom: isCustom ? custom : null } }, {
      status: onStatus, out,
      done: ({ ok, result, error }) => {
        if (!ok) done(`<div class="verdict bad">✗ ${esc(error)}</div>${logBlock(printed)}`);
        else done(caseResults({ ...result, logs: printed }, isCustom), passedAll(result));
      },
    });
  }

  const tabs = $$('[role=tab]', box);
  function show() {
    tabs.forEach((t) => { const on = t.dataset.l === lang; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    editor.setLanguage(lang, `Your answer in ${LABEL[lang]}`);
    editor.value = code[lang];
    runBtn.textContent = codeOnly() ? 'Run code' : 'Run tests';
    drawCustom();
    const shown = byJest() ? q.tests : q.spec.cases.map((c, i) => `// Case ${i + 1}\n${JSON.stringify(c)}`).join('\n');
    $('.testbody', box).innerHTML = `<p class="note">${byJest() ? 'The JavaScript test file.' : 'Each case is [arguments, expected result].'}</p><pre class="code" tabindex="0">${codeLines(shown, 'js')}</pre>`;
  }
  tabs.forEach((t) => (t.onclick = () => { if (stop) return; lang = t.dataset.l; rememberLang(lang); show(); results.innerHTML = '<p class="note">Press <b>Run tests</b> when you are ready.</p>'; }));
  runBtn.onclick = () => run();
  stopBtn.onclick = () => stop?.();
  $('[data-act=reset]', box).onclick = () => {
    if (code[lang] !== starters[lang] && !confirm(`Reset to the starter code? Your ${LABEL[lang]} answer will be lost.`)) return;
    code[lang] = starters[lang]; editor.value = starters[lang]; save();
  };
  show();
  return () => { dead = true; stop?.(); clearTimeout(timer); save(); };
}
