// Small pieces several pages share: difficulty badges, progress bars, question rows, code blocks
// and the one-at-a-time hints.
import { $, $$, esc, copyText } from './dom.js';
import { icon } from './icons.js';
import { highlight } from '../highlight.js';
import { questionPath } from '../routes.js';
import { setGuideDone } from '../progress.js';

export const DIFF = { Easy: 'var(--good)', Medium: 'var(--warn)', Hard: 'var(--bad)' };
export const badge = (d) => `<span class="diff diff-${d.toLowerCase()}">${d}</span>`;

export const countByDifficulty = (qs) => ['Easy', 'Medium', 'Hard'].map((d) => [d, qs.filter((q) => q.difficulty === d).length]).filter(([, n]) => n);
export const diffSummary = (qs) => countByDifficulty(qs).map(([d, n]) => `${n} ${d}`).join(', ');

export const progressBar = (done, total, label = 'done') => `<div class="pbar big" role="progressbar" aria-label="${done} of ${total} ${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${total ? (100 * done) / total : 0}%"></i></div><span class="pcount"><b>${done}</b> / ${total} ${label}</span>`;

export const qrow = (q, done) => `<div class="qrow${done.has(q.n) ? ' done' : ''}">
  <button type="button" class="chk${done.has(q.n) ? ' on' : ''}" data-q="${q.n}" aria-pressed="${done.has(q.n)}" aria-label="Mark question ${q.n}, ${esc(q.title)}, as done">✓</button>
  <span class="bn">${q.n}</span>
  <div class="qt"><a href="${questionPath(q.n)}">${esc(q.title)}</a><small>${esc(q.pattern)}</small></div>
  ${badge(q.difficulty)}</div>`;

export function wireChecks(scope, done, after) {
  $$('.chk[data-q]', scope).forEach((b) => (b.onclick = () => {
    const n = +b.dataset.q;
    if (done.has(n)) done.delete(n); else done.add(n);
    setGuideDone(n, done.has(n));
    after?.(n);
    if (!b.isConnected) $(`.chk[data-q="${n}"]`, scope)?.focus({ preventScroll: true });
    else { b.classList.toggle('on', done.has(n)); b.setAttribute('aria-pressed', done.has(n)); b.closest('.qrow')?.classList.toggle('done', done.has(n)); }
  }));
}

/** A read-only, highlighted listing. */
export const codeLines = (src, lang) => String(src).replace(/^\n+|\s+$/g, '').split('\n').map((l, i) => `<div class="ln" data-i="${i}"><span class="no" aria-hidden="true">${i + 1}</span><span class="tx">${highlight(l, lang) || ' '}</span></div>`).join('');
export const codeBlock = (src, lang, label = lang === 'py' ? 'Python' : 'JavaScript') => `<div class="panel mdcode"><div class="codeh"><span class="ttl">${label}</span><button type="button" class="sm" data-copy aria-label="Copy ${label} code">${icon('copy')}</button></div><pre class="code" tabindex="0" role="group" aria-label="${label} code">${codeLines(src, lang)}</pre></div>`;

/** JavaScript and Python side by side as tabs. The choice is remembered. */
export const langTabs = (id, js, py) => `<div class="langcode" data-langcode>
  <div class="tabs" role="tablist" aria-label="Language">${[['js', 'JavaScript'], ['py', 'Python']].map(([l, name], i) => `<button type="button" role="tab" class="tab${i ? '' : ' on'}" id="${id}-t-${l}" data-l="${l}" aria-selected="${!i}" aria-controls="${id}-p-${l}">${name}</button>`).join('')}</div>
  <div role="tabpanel" id="${id}-p-js" aria-labelledby="${id}-t-js" data-p="js">${codeBlock(js, 'js')}</div>
  <div role="tabpanel" id="${id}-p-py" aria-labelledby="${id}-t-py" data-p="py" hidden>${codeBlock(py, 'py')}</div>
</div>`;

export const preferredLang = () => { try { return localStorage.getItem('algolab-lang') === 'py' ? 'py' : 'js'; } catch { return 'js'; } };
export const rememberLang = (l) => { try { localStorage.setItem('algolab-lang', l); } catch {} };

export function wireLangTabs(root) {
  const boxes = $$('[data-langcode]', root);
  const show = (l) => boxes.forEach((box) => {
    $$('[role=tab]', box).forEach((t) => { const on = t.dataset.l === l; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    $$('[data-p]', box).forEach((p) => (p.hidden = p.dataset.p !== l));
  });
  boxes.forEach((box) => $$('[role=tab]', box).forEach((t) => (t.onclick = () => { rememberLang(t.dataset.l); show(t.dataset.l); })));
  show(preferredLang());
}

/** Copy buttons on code blocks, including those inside the guide's Markdown. */
export function wireCopy(root) {
  $$('[data-copy]', root).forEach((b) => (b.onclick = () => {
    const text = $$('.ln', b.closest('.panel')).map((l) => l.lastElementChild.textContent.replace(/^ $/, '')).join('\n');
    copyText(text, b);
  }));
}

/** Hints shown one at a time, so a learner takes only as much help as they need. */
export const hintsHTML = (title = 'Hints') => `<div class="block hintbox"><h2 class="h3">${title} <small id="hcount"></small></h2>
  <ol class="hints" id="hints" aria-live="polite"></ol>
  <button type="button" class="hintbtn" id="hnext"><span id="hnl">Show hint 1</span></button></div>`;
export function wireHints(root, hints) {
  let shown = 0;
  const render = () => {
    $('#hints', root).innerHTML = hints.slice(0, shown).map((h, k) => `<li class="hint"><b>Hint ${k + 1}.</b> ${h}</li>`).join('');
    $('#hcount', root).textContent = `${shown} of ${hints.length} shown`;
    $('#hnext', root).hidden = shown >= hints.length;
    $('#hnl', root).textContent = shown === 0 ? 'Stuck? Show hint 1' : `Show hint ${shown + 1}${shown === hints.length - 1 ? ' (almost the answer)' : ''}`;
  };
  $('#hnext', root).onclick = () => { shown++; render(); };
  render();
}

export const pager = (prev, next) => `<nav class="pager" aria-label="Previous and next">${prev ? `<a href="${prev[0]}" rel="prev"><small>← ${esc(prev[1])}</small><b>${esc(prev[2])}</b></a>` : '<span></span>'}${next ? `<a class="next" href="${next[0]}" rel="next"><small>${esc(next[1])} →</small><b>${esc(next[2])}</b></a>` : '<span></span>'}</nav>`;
