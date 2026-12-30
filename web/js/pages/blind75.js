// The Blind 75 tracker: grouped by topic or by pattern, with filters and one-line hints.
import { $, $$, esc, store } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { badge } from '../ui/common.js';
import { TITLE, questionPath } from '../routes.js';
import { PROBLEMS, TOPICS as BTOPICS } from '../blind75-data.js';
import patternData from '../data/patterns.js';
import { loadSolved, setSolved, bySlug } from '../progress.js';

const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
const PBY = Object.fromEntries(patternData.patterns.map((p) => [p.id, p]));
const STUDY = ['hashing', 'two-pointers', 'sliding-window', 'prefix-sum', 'binary-search', 'stack-matching', 'fast-slow', 'll-reversal', 'k-way-merge', 'top-k', 'two-heaps', 'merge-intervals', 'bit-manipulation', 'tree-dfs', 'tree-bfs', 'trie', 'grid', 'graph-traversal', 'topological-sort', 'union-find', 'backtracking', 'greedy', 'dp'];
const rank = (id) => (STUDY.indexOf(id) < 0 ? 99 : STUDY.indexOf(id));
const lc = (slug) => `https://leetcode.com/problems/${slug}/`;

export const load = async () => ({});

const row = (p) => `<li class="b75" data-slug="${p.slug}">
  <button type="button" class="chk" data-s="${p.slug}" aria-pressed="false" aria-label="Mark ${esc(p.title)} as solved">✓</button>
  <span class="bn">${p.n}</span>
  <div class="bt">${bySlug[p.slug]?.n ? `<a href="${questionPath(bySlug[p.slug].n)}">${p.title}</a>` : `<a href="${lc(p.slug)}" target="_blank" rel="noopener noreferrer">${p.title} ↗</a>`}${p.premium ? ' <small>(LeetCode Premium)</small>' : ''}
    <div class="bpats">${p.patterns.map((id) => `<a class="pchip" href="/patterns/${id}">${PBY[id].name}</a>`).join('')}</div>
    <details class="bhint"><summary>Hint</summary><p>${p.hint}</p></details></div>
  ${badge(DIFF[p.d])}</li>`;

function grouped(list, mode) {
  if (mode === 'none') return [['', list]];
  if (mode === 'topic') return BTOPICS.map((t) => [t, list.filter((p) => p.topic === t)]);
  const ids = [...new Set(list.map((p) => p.patterns[0] ?? 'other'))].sort((a, b) => rank(a) - rank(b));
  return ids.map((id, k) => [`Step ${k + 1}: ${PBY[id]?.name ?? 'Design'}`, list.filter((p) => (p.patterns[0] ?? 'other') === id).sort((a, b) => 'EMH'.indexOf(a.d) - 'EMH'.indexOf(b.d))]);
}
const groupsHTML = (list, mode) => grouped(list, mode).filter(([, ps]) => ps.length).map(([name, ps]) => `<section class="stagegroup">${name ? `<h2 class="cathead">${name}</h2>` : '<h2 class="vh">Questions</h2>'}<ul class="b75list">${ps.map(row).join('')}</ul></section>`).join('') || '<p class="note">No problems match these filters.</p>';

export function view() {
  return {
    title: TITLE.blind75,
    description: 'Track the Blind 75: every question with its pattern, difficulty and a one-line hint. Your progress is saved in your browser, with no sign-up.',
    active: 'interview',
    crumbs: [['Blind 75', '/blind-75']],
    html: `${crumbs([['Interview guide', '/guide'], ['Blind 75']])}
    <header class="thead"><h1>Blind 75 tracker</h1>
      <p>The well-known list of 75 questions covering every major pattern. Tick them off as you go. Want more? Try the <a href="/neetcode-150">NeetCode 150</a> or the <a href="/top-interview-150">Top Interview 150</a>.</p></header>
    <section class="block" aria-label="Your progress"><div class="bars" id="pstats">${['E', 'M', 'H'].map((d) => `<div class="ps" data-d="${d}"><span>${DIFF[d]}</span><div class="pbar" role="progressbar" aria-label="${DIFF[d]} solved" aria-valuemin="0" aria-valuenow="0" aria-valuemax="${PROBLEMS.filter((p) => p.d === d).length}"><i></i></div><b></b></div>`).join('')}</div></section>
    <div class="filters" role="search" aria-label="Filter the list">
      <label class="field grow"><span class="vh">Search problems</span><input id="q" type="search" placeholder="Search problems…" autocomplete="off"></label>
      <div class="seg" id="dseg" role="group" aria-label="Difficulty">${['all', 'E', 'M', 'H'].map((d, i) => `<button type="button" data-v="${d}" aria-pressed="${!i}" class="${i ? '' : 'on'}">${d === 'all' ? 'All' : DIFF[d]}</button>`).join('')}</div>
      <label class="sel"><span>Topic</span> <select id="topic"><option value="all">All topics</option>${BTOPICS.map((t) => `<option>${t}</option>`).join('')}</select></label>
      <label class="sel"><span>Pattern</span> <select id="pat"><option value="all">All patterns</option>${patternData.patterns.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select></label>
      <label class="sel"><span>Group by</span> <select id="group"><option value="topic">Topic</option><option value="pattern">Recommended study order</option><option value="none">No grouping</option></select></label>
      <label class="tog"><input type="checkbox" id="hide"> hide solved</label></div>
    <div id="list">${groupsHTML(PROBLEMS, 'topic')}</div>
    <p><button type="button" class="sm" id="reset">Reset Blind 75 progress</button></p>`,
  };
}

export function mount(root) {
  let solved = loadSolved();
  const st = { q: '', d: 'all', topic: 'all', pat: 'all', group: store.get('algolab-b75-group', 'topic'), hide: false };
  $('#group', root).value = st.group;
  const match = (p) => (st.d === 'all' || p.d === st.d) && (st.topic === 'all' || p.topic === st.topic) && (st.pat === 'all' || p.patterns.includes(st.pat)) &&
    (!st.q || p.title.toLowerCase().includes(st.q) || p.patterns.some((x) => PBY[x].name.toLowerCase().includes(st.q))) && !(st.hide && solved.has(p.slug));
  const marks = () => {
    $$('#list .b75', root).forEach((li) => { const on = solved.has(li.dataset.slug); li.classList.toggle('done', on); const b = $('.chk', li); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('#pstats .ps', root).forEach((el) => {
      const all = PROBLEMS.filter((p) => p.d === el.dataset.d), n = all.filter((p) => solved.has(p.slug)).length;
      $('i', el).style.width = `${(100 * n) / all.length}%`; $('.pbar', el).setAttribute('aria-valuenow', n); $('b', el).textContent = `${n}/${all.length}`;
    });
  };
  const draw = () => { $('#list', root).innerHTML = groupsHTML(PROBLEMS.filter(match), st.group); marks(); };
  $('#list', root).onclick = (e) => {
    const b = e.target.closest('.chk');
    if (!b) return;
    const slug = b.dataset.s;
    if (solved.has(slug)) solved.delete(slug); else solved.add(slug);
    setSolved(slug, solved.has(slug));
    if (st.hide) draw(); else marks();
  };
  $('#q', root).oninput = (e) => { st.q = e.target.value.trim().toLowerCase(); draw(); };
  $('#dseg', root).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.d = b.dataset.v; $$('#dseg button', root).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); draw(); };
  $('#topic', root).onchange = (e) => { st.topic = e.target.value; draw(); };
  $('#pat', root).onchange = (e) => { st.pat = e.target.value; draw(); };
  $('#group', root).onchange = (e) => { st.group = e.target.value; store.set('algolab-b75-group', st.group); draw(); };
  $('#hide', root).onchange = (e) => { st.hide = e.target.checked; draw(); };
  $('#reset', root).onclick = () => {
    if (!confirm('Clear the solved marks for all 75 questions? They are cleared in the interview guide and the other lists too.')) return;
    setSolved(PROBLEMS.map((p) => p.slug), false);
    solved = loadSolved();
    draw();
  };
  draw();
}
