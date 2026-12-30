// A scratch playground: edit a JavaScript or Python sample, run it, read the output.
import { $, $$ } from './dom.js';
import { editorHTML, createEditor } from './editor.js';
import { runJS, runPython } from '../run/runner.js';
import { preferredLang, rememberLang } from './common.js';

export const sandboxHTML = ({ id, title = 'Playground' }) => `<section class="panel sandbox" id="${id}" aria-label="${title}">
  <div class="phead"><h2 class="h4">${title}</h2>
    <div class="tabs" role="tablist" aria-label="Language">${[['js', 'JavaScript'], ['py', 'Python']].map(([l, n]) => `<button type="button" role="tab" class="tab" data-l="${l}">${n}</button>`).join('')}</div></div>
  ${editorHTML({ id: `${id}-ed`, label: 'Editable code' })}
  <div class="phead foot"><button type="button" class="btn sm-btn" data-act="run">Run</button><button type="button" class="sm" data-act="stop" hidden>Stop</button><button type="button" class="sm" data-act="reset">Reset</button><span class="status" role="status"></span></div>
  <div class="outwrap"><h3 class="h5">Output</h3><pre class="out" tabindex="0" aria-live="polite"><span class="m">Press Run to see the output.</span></pre></div>
</section>`;

/** samples: { js, py }. Edits are kept while the page is open. */
export function mountSandbox(box, samples) {
  const code = { ...samples };
  let lang = preferredLang(), stop = null;
  const out = $('.out', box), status = $('.status', box), runBtn = $('[data-act=run]', box), stopBtn = $('[data-act=stop]', box);
  const editor = createEditor($('.editor', box), { lang, value: code[lang], onInput: (v) => (code[lang] = v), onRun: () => run() });
  let wrote = false;
  const print = (text, err) => {
    if (!wrote) { out.textContent = ''; wrote = true; }
    const span = document.createElement('span');
    if (err) span.className = 'e';
    span.textContent = text + '\n';
    out.append(span);
    out.scrollTop = out.scrollHeight;
  };
  const finished = () => {
    stop = null;
    runBtn.disabled = false; stopBtn.hidden = true; status.textContent = '';
    if (!wrote) out.innerHTML = '<span class="m">The code ran and printed nothing. Use console.log or print.</span>';
  };
  function run() {
    if (stop) return;
    wrote = false; out.textContent = '';
    runBtn.disabled = true; stopBtn.hidden = false; status.textContent = 'Running…';
    stop = lang === 'js'
      ? runJS(editor.value, print, finished)
      : runPython({ kind: 'run', code: editor.value }, { status: (s) => (status.textContent = s), out: print, done: finished });
  }
  const tabs = $$('[role=tab]', box);
  const show = () => tabs.forEach((t) => { const on = t.dataset.l === lang; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
  tabs.forEach((t) => (t.onclick = () => {
    lang = t.dataset.l; rememberLang(lang);
    editor.setLanguage(lang, `Editable ${lang === 'py' ? 'Python' : 'JavaScript'} code`);
    editor.value = code[lang];
    out.innerHTML = '<span class="m">Press Run to see the output.</span>';
    show();
  }));
  runBtn.onclick = run;
  stopBtn.onclick = () => stop?.();
  $('[data-act=reset]', box).onclick = () => { code[lang] = samples[lang]; editor.value = samples[lang]; };
  editor.setLanguage(lang);
  show();
  return () => stop?.();
}
