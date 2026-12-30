// NeetCode 150 and Top Interview 150: the published order, with our own explanations.
import { $, $$, esc } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { qrow, wireChecks, progressBar, diffSummary } from '../ui/common.js';
import { TITLE } from '../routes.js';
import { LISTS } from '../lists.js';
import { bySlug, loadGuideDone } from '../progress.js';
import guide from '../data/guide.js';

const QBY = Object.fromEntries(guide.questions.map((q) => [q.n, q]));
const questionsOf = (l) => l.sections.flatMap((s) => s.slugs.map((x) => QBY[bySlug[x].n]));

export async function load({ id }) {
  const list = LISTS.find((l) => l.id === id);
  return list ? { list } : null;
}

export function view({ list: l }) {
  const all = questionsOf(l);
  return {
    title: TITLE.list(l),
    description: `All ${all.length} questions of the ${l.name}, free: hints, brute force and better approaches, JavaScript and Python solutions, and tests you run in the browser.`,
    active: 'interview',
    crumbs: [[l.name, `/${l.id}`]],
    html: `${crumbs([['Interview guide', '/guide'], [l.name]])}
    <header class="thead"><h1>${l.name}</h1>
      <p>${esc(l.about)} ${all.length} questions (${diffSummary(all)}), all solved here. Ticks are shared with the interview guide and the other lists.</p></header>
    <div class="filters"><div class="seg" id="lf" role="group" aria-label="Difficulty">${['all', 'Easy', 'Medium', 'Hard'].map((d, i) => `<button type="button" data-v="${d}" aria-pressed="${!i}" class="${i ? '' : 'on'}">${d === 'all' ? 'All' : d}</button>`).join('')}</div>
      <label class="tog"><input type="checkbox" id="lhide"> hide solved</label><div class="prog grow" id="lprog">${progressBar(0, all.length)}</div></div>
    <div id="llist">${l.sections.map((s) => `<section class="stagegroup"><h2 class="cathead">${esc(s.name)}<span class="sub" data-count></span></h2><div class="qlist">${s.slugs.map((x) => qrow(QBY[bySlug[x].n], new Set())).join('')}</div></section>`).join('')}
      <p class="note" id="lempty" hidden>No questions match these filters.</p></div>
    <p class="note">AlgoLab is not connected to NeetCode or LeetCode. The order follows the published list; the explanations and code are our own.</p>`,
  };
}

export function mount(root, { list: l }) {
  const done = loadGuideDone(), all = questionsOf(l), st = { d: 'all', hide: false };
  const draw = () => {
    let shown = 0;
    $$('#llist .stagegroup', root).forEach((group) => {
      const rows = $$('.qrow', group);
      let solved = 0, visible = 0;
      rows.forEach((row) => {
        const q = QBY[+$('.chk', row).dataset.q], on = done.has(q.n);
        row.classList.toggle('done', on); $('.chk', row).classList.toggle('on', on); $('.chk', row).setAttribute('aria-pressed', on);
        row.hidden = !((st.d === 'all' || q.difficulty === st.d) && !(st.hide && on));
        solved += on; visible += !row.hidden;
      });
      $('[data-count]', group).textContent = `${solved} / ${rows.length} done`;
      group.hidden = !visible; shown += visible;
    });
    $('#lempty', root).hidden = shown > 0;
    $('#lprog', root).innerHTML = progressBar(all.filter((q) => done.has(q.n)).length, all.length);
  };
  wireChecks($('#llist', root), done, draw);
  $('#lf', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.d = b.dataset.v; $$('#lf button', root).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); draw(); };
  $('#lhide', root).onchange = (e) => { st.hide = e.target.checked; draw(); };
  draw();
}
