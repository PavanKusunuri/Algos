// The search box over everything: topics, visualizations, patterns, questions, exercises.
// A native <dialog> holding an ARIA combobox: type, arrow through results, Enter to open.
import { esc } from './dom.js';
import { icon } from './icons.js';
import index from '../data/search.js';

const MAX = 24;
const POPULAR = ['/learn', '/visualizations', '/lessons/twosum', '/patterns/sliding-window', '/guide', '/big-o'];
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+()]+/g, ' ').trim();

const ROWS = index.map(([type, title, detail, url, extra]) => {
  const t = norm(title);
  return { type, title, detail, url, t, words: t.split(' '), rest: norm(`${detail} ${extra} ${type}`) };
});

/** Every word of the query must appear somewhere. Titles count most, the start of a word more. */
export function find(query) {
  const terms = norm(query).split(' ').filter(Boolean);
  if (!terms.length) return POPULAR.map((u) => ROWS.find((r) => r.url === u)).filter(Boolean);
  const full = terms.join(' ');
  const out = [];
  for (const r of ROWS) {
    let score = r.t === full ? 100 : r.t.startsWith(full) ? 40 : 0;
    let all = true;
    for (const term of terms) {
      if (r.words.includes(term)) score += 12;
      else if (r.words.some((w) => w.startsWith(term))) score += 8;
      else if (r.t.includes(term)) score += 4;
      else if (r.rest.includes(term)) score += 1;
      else { all = false; break; }
    }
    if (!all) continue;
    // Lessons and roadmap topics teach the thing; put them ahead of the many questions about it.
    score += { Topic: 3, Visualization: 3, Pattern: 2, Page: 2, Prepare: 1 }[r.type] ?? 0;
    out.push([score, r]);
  }
  return out.sort((a, b) => b[0] - a[0] || a[1].title.length - b[1].title.length).slice(0, MAX).map(([, r]) => r);
}

export function createSearch(go) {
  const dlg = document.createElement('dialog');
  dlg.className = 'search';
  dlg.setAttribute('aria-label', 'Search AlgoLab');
  dlg.innerHTML = `<div class="sbox">${icon('search')}<input type="search" role="combobox" aria-expanded="true" aria-controls="sresults" aria-autocomplete="list" aria-label="Search topics, visualizations, patterns, questions and exercises" placeholder="Search topics, patterns, questions…" autocomplete="off" spellcheck="false" enterkeyhint="go"><button type="button" class="sclose">Esc</button></div>
    <p class="vh" role="status"></p><ul id="sresults" role="listbox" aria-label="Results"></ul><p class="snone" hidden></p>
    <p class="skeys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <kbd>Esc</kbd> close</p>`;
  document.body.append(dlg);
  const input = dlg.querySelector('input'), list = dlg.querySelector('ul'), none = dlg.querySelector('.snone'), status = dlg.querySelector('[role="status"]');
  let rows = [], at = 0, opener = null;

  function select(i, scroll = true) {
    if (!rows.length) { input.removeAttribute('aria-activedescendant'); return; }
    at = (i + rows.length) % rows.length;
    [...list.children].forEach((li, k) => li.setAttribute('aria-selected', k === at));
    input.setAttribute('aria-activedescendant', `sr-${at}`);
    if (scroll) list.children[at].scrollIntoView({ block: 'nearest' });
  }
  function draw() {
    rows = find(input.value);
    list.innerHTML = rows.map((r, i) => `<li role="option" id="sr-${i}" data-i="${i}" aria-selected="false"><span class="stype">${r.type}</span><span class="stext"><b>${esc(r.title)}</b><small>${esc(r.detail)}</small></span></li>`).join('');
    none.hidden = rows.length > 0;
    none.textContent = `Nothing matches “${input.value.trim()}”. Try a data structure, a pattern or part of a question title.`;
    status.textContent = input.value.trim() ? `${rows.length} result${rows.length === 1 ? '' : 's'}` : '';
    list.scrollTop = 0;
    select(0, false);
  }
  const close = () => dlg.close();
  const open = (i) => { const r = rows[i]; if (!r) return; opener = null; close(); go(r.url); };

  input.addEventListener('input', draw);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); select(at + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(at - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); open(at); }
    // A search field would use the first Escape to clear itself: close at once, as the key cap says.
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  list.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) open(+li.dataset.i); });
  list.addEventListener('pointermove', (e) => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== at) select(+li.dataset.i, false); });
  dlg.querySelector('.sclose').onclick = close;
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => { document.documentElement.classList.remove('noscroll'); opener?.focus?.(); });

  return {
    open(from) {
      if (dlg.open) return;
      opener = from ?? document.activeElement;
      input.value = '';
      draw();
      document.documentElement.classList.add('noscroll');
      dlg.showModal();
      input.focus();
    },
  };
}
