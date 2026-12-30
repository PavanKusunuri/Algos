// A small code editor: a real <textarea> (so selection, undo, mobile keyboards and screen readers
// all work) laid over a highlighted copy of the same text.
import { highlight } from '../highlight.js';
import { $, esc } from './dom.js';

export const editorHTML = ({ id, label }) => `<div class="editor" id="${id}">
  <pre class="ed-hl" aria-hidden="true"><code></code></pre>
  <textarea class="ed-in" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(label)}" aria-describedby="${id}-keys"></textarea>
</div>
<p class="ed-keys" id="${id}-keys">Ctrl/⌘ + Enter runs. Tab indents; press Esc, then Tab, to leave the editor.</p>`;

export function createEditor(box, { lang = 'js', value = '', onInput, onRun, label } = {}) {
  const ta = $('textarea', box), code = $('.ed-hl code', box), pre = $('.ed-hl', box);
  let language = lang, leaving = false;
  const paint = () => {
    code.innerHTML = ta.value.split('\n').map((l) => highlight(l, language)).join('\n') + '\n ';
    // Grow with the code, within the limits set in the stylesheet.
    const lines = ta.value.split('\n').length;
    box.style.setProperty('--lines', String(Math.min(26, Math.max(8, lines + 1))));
  };
  const sync = () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; };
  const changed = () => { paint(); sync(); onInput?.(ta.value); };
  ta.addEventListener('input', changed);
  ta.addEventListener('scroll', sync);
  ta.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun?.(); return; }
    if (e.key === 'Escape') { leaving = true; return; }
    if (e.key === 'Tab' && !leaving && !e.shiftKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      ta.setRangeText(language === 'py' ? '    ' : '  ', ta.selectionStart, ta.selectionEnd, 'end');
      changed();
    } else if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.isComposing) {
      // Keep the indentation of the line above, and add a level after { or :
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      const indent = line.match(/^\s*/)[0] + (/[{([]\s*$/.test(line) || (language === 'py' && /:\s*$/.test(line)) ? (language === 'py' ? '    ' : '  ') : '');
      if (indent) { e.preventDefault(); ta.setRangeText('\n' + indent, ta.selectionStart, ta.selectionEnd, 'end'); changed(); }
    }
    if (e.key !== 'Shift') leaving = false;
  });
  const api = {
    get value() { return ta.value; },
    set value(v) { ta.value = v; paint(); ta.scrollTop = 0; ta.scrollLeft = 0; sync(); },
    setLanguage(l, name) { language = l; if (name) ta.setAttribute('aria-label', name); paint(); },
    focus: () => ta.focus(),
  };
  if (label) ta.setAttribute('aria-label', label);
  api.value = value;
  return api;
}
