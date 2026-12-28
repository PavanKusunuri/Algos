import { PATTERNS, CATEGORIES, CAT, byId, CLUES } from './patterns-data.js';
import { PROBLEMS, TOPICS as BTOPICS } from './blind75-data.js';
import { highlight } from './highlight.js';
import { questionPath } from './routes.js';
import { loadSolved, setSolved, bySlug } from './progress.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const store = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const DIFF = { E: ['Easy', '#34d399'], M: ['Medium', '#fbbf24'], H: ['Hard', '#fb7185'] };

// Patterns that no Blind-75 problem uses — still asked all the time.
const MORE = {
  'monotonic-stack': [['Daily Temperatures', 'daily-temperatures', 'M'], ['Next Greater Element I', 'next-greater-element-i', 'E'], ['Largest Rectangle in Histogram', 'largest-rectangle-in-histogram', 'H']],
  'shortest-path': [['Network Delay Time', 'network-delay-time', 'M'], ['Cheapest Flights Within K Stops', 'cheapest-flights-within-k-stops', 'M'], ['Path With Minimum Effort', 'path-with-minimum-effort', 'M']],
  'binary-search-answer': [['Koko Eating Bananas', 'koko-eating-bananas', 'M'], ['Capacity To Ship Packages Within D Days', 'capacity-to-ship-packages-within-d-days', 'M'], ['Split Array Largest Sum', 'split-array-largest-sum', 'H']],
};
const lc = (slug) => `https://leetcode.com/problems/${slug}/`;
// A question solved in the guide opens here, with LeetCode as a second link.
const titleLink = (slug, title) => (bySlug[slug]?.n ? `<a href="${questionPath(bySlug[slug].n)}">${title}</a>` : `<a href="${lc(slug)}" target="_blank" rel="noopener noreferrer">${title}</a>`);
const lcLink = (slug, title) => `<a class="lcl" href="${lc(slug)}" target="_blank" rel="noopener noreferrer" aria-label="${title} on LeetCode">LeetCode ↗</a>`;
const badge = (d) => `<span class="diff" style="--c:${DIFF[d][1]}">${DIFF[d][0]}</span>`;
const chip = (id) => `<a class="pchip" href="/patterns/${id}" style="--c:${CAT[byId[id].cat].color}">${byId[id].icon.length < 3 ? byId[id].icon + ' ' : ''}${byId[id].name}</a>`;

/* ------------------------------------------------------------------ patterns hub */
export function mountPatterns(root, lessons) {
  const solved = loadSolved();
  let filter = 'all';
  const steps = [
    ['1', 'Clarify', 'Restate the problem. Ask about input size, duplicates, negatives, empty input.'],
    ['2', 'Brute force', 'Say the simplest solution out loud and its Big-O. It is your safety net.'],
    ['3', 'Spot the pattern', 'Match the clues in the table below. The pattern tells you the data structure.'],
    ['4', 'Code & narrate', 'Start from the pattern’s template. Explain each line as you write it.'],
    ['5', 'Test & analyse', 'Dry-run an example plus edge cases (empty, one item, duplicates). State time & space.'],
  ];
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:#f97316">🧩</span>Interview Patterns</h1>
    <p>Almost every coding-interview question is a <b>disguised version of ~28 patterns</b>. Learn to recognise the pattern and the solution almost writes itself.</p></div>

  <div class="block"><h3>Your 5-step game plan for any problem</h3><div class="steps5">${steps.map(([n, t, d]) => `<div class="s5"><b>${n}</b><h4>${t}</h4><p>${d}</p></div>`).join('')}</div></div>

  <div class="block" style="margin-top:16px"><h3>If you see … think …</h3><p class="note" style="margin:0 0 10px">The fastest interview skill: match the wording of the problem to a pattern.</p>
    <div class="clues">${CLUES.map(([c, id]) => `<div class="clue"><span>${c}</span><span class="arrow">→</span>${chip(id)}</div>`).join('')}</div></div>

  <div class="section-title"><h2>All patterns</h2><span id="pcount"></span></div>
  <div class="seg" id="pf" style="margin-bottom:16px">
    <button class="on" data-f="all">All 28</button><button data-f="reel">From the 20-pattern checklist</button><button data-f="extra">Extras you also need (8)</button></div>
  <div id="pgrid"></div>
  <p class="note">“Blind 75” is a famous curated list of 75 interview questions. <a href="/blind-75">Open the tracker →</a></p>`;

  const pc = (p) => {
    const ps = PROBLEMS.filter((x) => x.patterns.includes(p.id)), done = ps.filter((x) => solved.has(x.slug)).length;
    const l = p.lesson && lessons[p.lesson];
    return `<a class="pcard" href="/patterns/${p.id}" style="--c:${CAT[p.cat].color}">
      <div class="ptop"><span class="dot" style="--c:${CAT[p.cat].color}">${p.icon}</span><span class="pnum">${p.reel ? '#' + p.reel : 'extra'}</span></div>
      <h3>${p.name}</h3><p>${p.tagline}</p>
      <div class="pmeta">${l ? '<span class="tagok">▶ animated</span>' : ''}<span>${ps.length ? `${done}/${ps.length} Blind 75` : 'extra practice'}</span><span>${p.time}</span></div></a>`;
  };
  function render() {
    const list = PATTERNS.filter((p) => filter === 'all' || (filter === 'reel' ? p.reel : p.extra));
    $('#pgrid').innerHTML = CATEGORIES.map(([cid, name, color]) => {
      const ps = list.filter((p) => p.cat === cid); if (!ps.length) return '';
      return `<h4 class="cathead" style="--c:${color}"><i></i>${name}<span>${ps.length}</span></h4><div class="cards">${ps.map(pc).join('')}</div>`;
    }).join('');
    $('#pcount').textContent = `${list.length} patterns`;
  }
  $('#pf').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; document.querySelectorAll('#pf button').forEach((x) => x.classList.toggle('on', x === b)); render(); };
  render();
}

/* ------------------------------------------------------------------ one pattern */
export function mountPattern(root, id, lessons) {
  const p = byId[id], i = PATTERNS.indexOf(p), prev = PATTERNS[i - 1], next = PATTERNS[i + 1];
  const solved = loadSolved(), ps = PROBLEMS.filter((x) => x.patterns.includes(id));
  const l = p.lesson && lessons[p.lesson];
  let lang = store.get('algolab-lang', 'js');
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › <a href="/patterns">Patterns</a> › ${CAT[p.cat].name}</div>
    <h1><span class="dot" style="--c:${CAT[p.cat].color}">${p.icon}</span>${p.name}</h1><p>${p.tagline}</p>
    <div class="chips"><span class="chip">${p.reel ? `<b>Checklist #${p.reel}</b> of 20` : '<b>Extra</b> — missing from the checklist, but important'}</span><span class="chip">⏱ time <b>${p.time}</b></span><span class="chip">💾 space <b>${p.space}</b></span></div></div>
  ${l ? `<a class="watch" href="/lessons/${p.lesson}" style="--c:${l.color}"><span class="dot" style="--c:${l.color}">${l.icon}</span><span><b>Watch it animated</b><small>${l.title} — step through it with JS &amp; Python code side by side</small></span><span class="go">▶</span></a>` : ''}
  <div class="cols2">
    <div class="stack">
      <div class="block"><h3>🎯 Recognise it</h3><p class="note" style="margin-top:0">The problem probably uses this pattern when you see …</p><ul class="sig">${p.signals.map((s) => `<li>${s}</li>`).join('')}</ul></div>
      <div class="block"><h3>💡 The idea</h3><p>${p.idea}</p></div>
      <div class="panel"><div class="codeh"><div class="tabs"><button class="tab ${lang === 'js' ? 'on' : ''}" data-l="js"><i style="background:#facc15"></i>JavaScript</button><button class="tab ${lang === 'py' ? 'on' : ''}" data-l="py"><i style="background:#60a5fa"></i>Python</button></div><span class="ttl">template</span><button class="sm" id="cp" title="Copy">⧉</button></div><pre class="code" id="tpl" tabindex="0"></pre></div>
      <div class="block"><h3>🔍 Worked example</h3><ol class="ex">${p.example.map((s) => `<li>${s}</li>`).join('')}</ol></div>
    </div>
    <div class="stack">
      <div class="block"><h3>⚠ Watch out</h3><ul>${p.pitfalls.map((s) => `<li>${s}</li>`).join('')}</ul></div>
      <div class="block"><h3>📝 Practice</h3><div id="practice"></div></div>
    </div>
  </div>
  <div class="pager">${prev ? `<a href="/patterns/${prev.id}"><small>← Previous pattern</small><b>${prev.name}</b></a>` : '<span></span>'}${next ? `<a class="next" href="/patterns/${next.id}"><small>Next pattern →</small><b>${next.name}</b></a>` : `<a class="next" href="/blind-75"><small>Next →</small><b>Blind 75 tracker</b></a>`}</div>`;

  const code = () => { $('#tpl').innerHTML = p[lang].split('\n').map((ln, k) => `<div class="ln"><span class="no">${k + 1}</span><span>${highlight(ln, lang) || ' '}</span></div>`).join(''); };
  code();
  root.querySelectorAll('.codeh .tab').forEach((b) => (b.onclick = () => { lang = b.dataset.l; store.set('algolab-lang', lang); root.querySelectorAll('.codeh .tab').forEach((x) => x.classList.toggle('on', x === b)); code(); }));
  $('#cp').onclick = () => { navigator.clipboard?.writeText(p[lang]); $('#cp').textContent = '✓'; setTimeout(() => ($('#cp').textContent = '⧉'), 1200); };

  const pr = $('#practice');
  const row = (x) => `<div class="prow"><button class="chk ${solved.has(x.slug) ? 'on' : ''}" data-s="${x.slug}" aria-label="Mark solved" aria-pressed="${solved.has(x.slug)}">✓</button>${titleLink(x.slug, x.title)}${bySlug[x.slug]?.n ? lcLink(x.slug, x.title) : '<span class="lcl">LeetCode only ↗</span>'}${badge(x.d)}</div>`;
  pr.innerHTML = (ps.length ? `<p class="note" style="margin-top:0">From the Blind 75 (${ps.filter((x) => solved.has(x.slug)).length}/${ps.length} done)</p>` + ps.map(row).join('') : '') +
    (MORE[id] ? `<p class="note">${ps.length ? 'More practice' : 'Not in the Blind 75, but a very common interview topic — try'}:</p>` + MORE[id].map(([t, s, d]) => { const h = row({ title: t, slug: s, d }); return bySlug[s] ? h : h.replace('<button class="chk', '<button disabled class="chk dis'); }).join('') : '') +
    (!ps.length && !MORE[id] ? '<p class="note">No Blind 75 problem is tagged with this pattern.</p>' : '');
  pr.onclick = (e) => { const b = e.target.closest('.chk'); if (!b || b.disabled) return; setSolved(b.dataset.s, !b.classList.contains('on')); b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); };
}

/* ------------------------------------------------------------------ Blind 75 tracker */
const STUDY = ['hashing', 'two-pointers', 'sliding-window', 'prefix-sum', 'binary-search', 'stack-matching', 'fast-slow', 'll-reversal', 'k-way-merge', 'top-k', 'two-heaps', 'merge-intervals', 'bit-manipulation', 'tree-dfs', 'tree-bfs', 'trie', 'grid', 'graph-traversal', 'topological-sort', 'union-find', 'backtracking', 'greedy', 'dp'];
export function mountBlind75(root) {
  let solved = loadSolved();
  const st = { q: '', d: 'all', topic: 'all', pat: 'all', group: store.get('algolab-b75-group', 'topic'), hide: false };
  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:#fb7185">✅</span>Blind 75 Tracker</h1>
    <p>The famous curated list of 75 questions covering every major pattern. Tick problems off as you solve them. Your progress is saved in this browser and shared with the Interview Guide. Want more? Try the <a href="/neetcode-150">NeetCode 150</a> or the <a href="/top-interview-150">Top Interview 150</a>. <a href="/progress">See all your progress →</a></p></div>
  <div class="block prog"><div class="ring" id="ring"></div><div class="pstats" id="pstats"></div></div>
  <div class="block" style="margin-top:16px"><div class="bar">
    <div class="field wide"><label>🔎</label><input id="q" type="search" placeholder="Search problems…" aria-label="Search problems"></div>
    <div class="seg" id="dseg"><button class="on" data-d="all">All</button><button data-d="E">Easy</button><button data-d="M">Medium</button><button data-d="H">Hard</button></div>
    <label class="sel">Topic <select id="topic"><option value="all">All topics</option>${BTOPICS.map((t) => `<option>${t}</option>`).join('')}</select></label>
    <label class="sel">Pattern <select id="pat"><option value="all">All patterns</option>${PATTERNS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select></label>
    <label class="sel">Group by <select id="group"><option value="topic">Topic</option><option value="pattern">Recommended study order</option><option value="none">Just the list</option></select></label>
    <label class="tog"><input type="checkbox" id="hide"> hide solved</label></div></div>
  <div id="list"></div>
  <p class="note" style="margin-top:14px">Every question opens its page here, with hints, tests and solutions. 🔒 = needs LeetCode Premium on LeetCode. <button class="sm" id="reset">Reset progress</button></p>`;
  $('#group').value = st.group;

  const match = (p) => (st.d === 'all' || p.d === st.d) && (st.topic === 'all' || p.topic === st.topic) && (st.pat === 'all' || p.patterns.includes(st.pat)) &&
    (!st.q || p.title.toLowerCase().includes(st.q) || p.patterns.some((x) => byId[x].name.toLowerCase().includes(st.q))) && !(st.hide && solved.has(p.slug));
  const row = (p) => `<div class="b75 ${solved.has(p.slug) ? 'done' : ''}" data-slug="${p.slug}">
    <button class="chk ${solved.has(p.slug) ? 'on' : ''}" data-s="${p.slug}" aria-label="Mark ${esc(p.title)} as solved" aria-pressed="${solved.has(p.slug)}">✓</button>
    <span class="bn">${p.n}</span>
    <div class="bt">${titleLink(p.slug, p.title)}${p.premium ? ' <span title="LeetCode Premium">🔒</span>' : ''}
      <div class="bpats">${p.patterns.map(chip).join('') || '<span class="note" style="margin:0">careful design / string parsing</span>'}</div>
      <div class="hint" hidden>💡 ${p.hint}</div></div>
    ${lcLink(p.slug, p.title)}${badge(p.d)}<span class="btopic">${p.topic}</span><button class="sm hb" aria-label="Show hint">💡</button></div>`;
  function stats() {
    const tot = PROBLEMS.length, s = PROBLEMS.filter((p) => solved.has(p.slug)).length, pct = s / tot;
    $('#ring').innerHTML = `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="40" cy="40" r="34" fill="none" stroke="url(#rg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(pct * 213.6).toFixed(1)} 213.6" transform="rotate(-90 40 40)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs></svg><b><span>${s}<small>/${tot}</small></span></b>`;
    $('#pstats').innerHTML = ['E', 'M', 'H'].map((d) => { const a = PROBLEMS.filter((p) => p.d === d), c = a.filter((p) => solved.has(p.slug)).length; return `<div class="ps"><span>${DIFF[d][0]}</span><div class="pbar"><i style="width:${(c / a.length) * 100}%;background:${DIFF[d][1]}"></i></div><b>${c}/${a.length}</b></div>`; }).join('') +
      `<p class="note" style="margin:6px 0 0">${s === 0 ? 'Start with the “Recommended study order” grouping — it builds patterns up gradually.' : s === tot ? '🎉 You finished the Blind 75!' : `${tot - s} to go. Revisit unsolved topics from the pattern pages.`}</p>`;
  }
  function render() {
    const list = PROBLEMS.filter(match); let html = '';
    if (st.group === 'topic') html = BTOPICS.map((t) => { const ps = list.filter((p) => p.topic === t); return ps.length ? `<h4 class="cathead"><i></i>${t}<span>${ps.filter((p) => solved.has(p.slug)).length}/${PROBLEMS.filter((p) => p.topic === t).length}</span></h4>${ps.map(row).join('')}` : ''; }).join('');
    else if (st.group === 'pattern') {
      const prim = (p) => (p.patterns[0] ? STUDY.indexOf(p.patterns[0]) : 99), order = [...new Set(list.map((p) => (p.patterns[0] && STUDY.includes(p.patterns[0]) ? p.patterns[0] : p.patterns[0] || 'other')))].sort((a, b) => (STUDY.indexOf(a) < 0 ? 99 : STUDY.indexOf(a)) - (STUDY.indexOf(b) < 0 ? 99 : STUDY.indexOf(b)));
      void prim;
      html = order.map((pid, k) => { const ps = list.filter((p) => (p.patterns[0] || 'other') === pid).sort((a, b) => 'EMH'.indexOf(a.d) - 'EMH'.indexOf(b.d)); const pat = byId[pid]; return `<h4 class="cathead" style="--c:${pat ? CAT[pat.cat].color : '#94a3b8'}"><i></i>Step ${k + 1} · ${pat ? `<a href="/patterns/${pid}">${pat.name}</a>` : 'Design'}<span>${ps.filter((p) => solved.has(p.slug)).length}/${ps.length}</span></h4>${ps.map(row).join('')}`; }).join('');
    } else html = list.map(row).join('');
    $('#list').innerHTML = html || '<p class="note">No problems match these filters.</p>';
    stats();
  }
  $('#list').onclick = (e) => {
    const c = e.target.closest('.chk'), h = e.target.closest('.hb');
    if (c) { solved.has(c.dataset.s) ? solved.delete(c.dataset.s) : solved.add(c.dataset.s); setSolved(c.dataset.s, solved.has(c.dataset.s)); st.hide ? render() : (c.classList.toggle('on'), c.setAttribute('aria-pressed', c.classList.contains('on')), c.closest('.b75').classList.toggle('done'), stats()); }
    if (h) { const x = h.closest('.b75').querySelector('.hint'); x.hidden = !x.hidden; }
  };
  $('#q').oninput = (e) => { st.q = e.target.value.trim().toLowerCase(); render(); };
  $('#dseg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.d = b.dataset.d; document.querySelectorAll('#dseg button').forEach((x) => x.classList.toggle('on', x === b)); render(); };
  $('#topic').onchange = (e) => { st.topic = e.target.value; render(); };
  $('#pat').onchange = (e) => { st.pat = e.target.value; render(); };
  $('#group').onchange = (e) => { st.group = e.target.value; store.set('algolab-b75-group', st.group); render(); };
  $('#hide').onchange = (e) => { st.hide = e.target.checked; render(); };
  $('#reset').onclick = () => { if (confirm('Clear the solved marks for all 75 questions? They will be cleared in the Interview Guide and the other lists too.')) { setSolved(PROBLEMS.map((p) => p.slug), false); solved = loadSolved(); render(); } };
  render();
}
