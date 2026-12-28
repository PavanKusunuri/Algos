// "My Progress": every question, warm-up exercise and lesson counted once, with what to do
// next, progress by topic and difficulty, one list to tick off, and backup / restore.
import { QUESTIONS, EXERCISES, EXERCISE_STAGES, TOPICS_FIRST } from './practice.js';
import { PROBLEMS } from './blind75-data.js';
import { TITLE, questionPath } from './routes.js';
import { CATALOG, QTOPICS, bySlug, loadSolved, setSolved, loadExercises, loadLessons, exportProgress, importProgress, canSave } from './progress.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DIFF = { Easy: '#34d399', Medium: '#fbbf24', Hard: '#fb7185' };
const DN = { E: 'Easy', M: 'Medium', H: 'Hard' }, RANK = ['Easy', 'Medium', 'Hard'];
const badge = (d) => `<span class="diff" style="--c:${DIFF[d]}">${d}</span>`;

const guideBy = Object.fromEntries(QUESTIONS.map((q) => [q.n, q]));
const blindBy = Object.fromEntries(PROBLEMS.map((p) => [p.slug, p]));
const ALL = CATALOG.map((c) => {
  const g = guideBy[c.n], b = blindBy[c.slug];
  return { ...c, title: b?.title ?? g.title, difficulty: g?.difficulty ?? DN[b.d], blind: !!b, premium: !!b?.premium, lc: `https://leetcode.com/problems/${c.slug}/` };
});
const itemBy = Object.fromEntries(ALL.map((q) => [q.slug, q]));
// Guide questions in the order of the learning path, then the Blind 75 ones the guide does not cover.
const STUDY = [...QUESTIONS.map((q) => ALL.find((x) => x.n === q.n)), ...ALL.filter((q) => !q.n)];
const target = (q) => (q.n ? `href="${questionPath(q.n)}"` : `href="${q.lc}" target="_blank" rel="noopener noreferrer"`);
const bar = (done, total, color) => `<span class="pbar"><i style="width:${(100 * done) / total}%;background:${color}"></i></span>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function mountProgress(root, topics) {
  document.title = TITLE.progress;
  const known = { exercises: Object.fromEntries(EXERCISES.map((e) => [e.id, e.editable])), lessons: Object.fromEntries(topics.map((t) => [t.id, t.quiz.map((q) => q.o.length)])),
    answers: Object.fromEntries(QUESTIONS.filter((q) => q.test).map((q) => [`q-${q.n}`, ['index.js']])), prep: TOPICS_FIRST.map((t) => t.n) };
  const st = { q: '', topic: 'all', d: 'all', show: 'all' };
  let solved, exDone, leDone;

  root.innerHTML = `
  <div class="thead"><div class="crumb"><a href="/">Home</a> › Interview prep</div>
    <h1><span class="dot" style="--c:#34d399">📈</span>My Progress</h1>
    <p>Everything you have finished on AlgoLab. A question that is in both the Interview Guide and the Blind 75 counts once, and ticking it off here ticks it off there too.</p></div>
  ${canSave() ? '' : '<p class="block dwarn"><b>Your browser is blocking storage,</b> so progress will be lost when you close this page. Private windows often do this.</p>'}
  <div class="block prog"><div class="ring" id="dring"></div><div class="pstats wide" id="dtotals"></div></div>
  <div class="section-title"><h2>Next up</h2><span>First unfinished on each track</span></div>
  <div class="cards next3" id="dnext"></div>
  <div class="cols2">
    <div class="block"><h3>Questions by topic</h3><p class="note" style="margin:0 0 8px">Pick a topic to list its questions below.</p><div class="topicbars" id="dtopics"></div></div>
    <div class="stack">
      <div class="block"><h3>Questions by difficulty</h3><div class="pstats" id="ddiff"></div></div>
      <div class="block"><h3>Back up your progress</h3>
        <p style="margin:0 0 12px">Progress is saved only in this browser. Clearing its data deletes it, so save a backup file, or use one to move to another device.</p>
        <div class="bar"><button class="sm" id="dexport">Download backup</button><button class="sm" id="dimport">Restore from file</button><input type="file" id="dfile" accept="application/json,.json" hidden></div>
        <p class="note" id="dmsg" role="status">Restoring adds to what is here. It never clears a tick or replaces your code.</p></div>
    </div>
  </div>
  <div class="cols2">
    <div class="block"><h3>Lessons</h3><p class="note" style="margin:0 0 10px">A lesson is done when you answer its whole quiz correctly, or tick it off yourself.</p><div class="lchips" id="dlessons"></div></div>
    <div class="block"><h3>Warm-up exercises</h3><p class="note" style="margin:0 0 6px">An exercise is done when all its tests pass.</p><div id="dstages"></div></div>
  </div>
  <div class="section-title" id="dlisttop"><h2>All questions</h2><span id="dcount"></span></div>
  <div class="block"><div class="bar">
    <div class="field wide"><label for="dq">🔎</label><input id="dq" type="search" placeholder="Search questions…" aria-label="Search questions"></div>
    <div class="seg" id="dshow" role="group" aria-label="Filter by status">${[['all', 'All'], ['todo', 'To do'], ['done', 'Done']].map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>
    <div class="seg" id="ddseg" role="group" aria-label="Filter by difficulty">${['all', ...RANK].map((d) => `<button data-v="${d}">${d === 'all' ? 'Any level' : d}</button>`).join('')}</div>
    <label class="sel">Topic <select id="dtopic"><option value="all">All topics</option>${QTOPICS.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label></div></div>
  <div id="dlist"></div>`;

  function load() { solved = loadSolved(); exDone = loadExercises(); leDone = loadLessons(); }
  const nDone = (qs) => qs.filter((q) => solved.has(q.slug)).length;

  function stats() {
    const rows = [
      ['Interview questions', nDone(ALL), ALL.length, '#22d3ee'],
      ['Warm-up exercises', EXERCISES.filter((e) => exDone.has(e.id)).length, EXERCISES.length, '#a3e635'],
      ['Lessons', topics.filter((t) => leDone.has(t.id)).length, topics.length, '#a78bfa'],
    ];
    const done = rows.reduce((a, r) => a + r[1], 0), total = rows.reduce((a, r) => a + r[2], 0);
    $('#dring').innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="var(--line)" stroke-width="9"/>${done ? `<circle cx="40" cy="40" r="34" fill="none" stroke="var(--good)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${((done / total) * 213.6).toFixed(1)} 213.6" transform="rotate(-90 40 40)"/>` : ''}</svg><b><span>${done}<small>/${total}</small></span></b>`;
    $('#dtotals').innerHTML = rows.map(([name, a, b, c]) => `<div class="ps"><span>${name}</span>${bar(a, b, c)}<b>${a}/${b}</b></div>`).join('') +
      `<p class="note" style="margin:6px 0 0">${done === 0 ? 'Nothing ticked off yet. Start with the first card below.' : done === total ? '🎉 You finished everything on AlgoLab.' : `${Math.floor((100 * done) / total)}% done, ${total - done} to go.`}</p>`;
    $('#ddiff').innerHTML = RANK.map((d) => { const qs = ALL.filter((q) => q.difficulty === d), a = nDone(qs); return `<div class="ps"><span>${d}</span>${bar(a, qs.length, DIFF[d])}<b>${a}/${qs.length}</b></div>`; }).join('');
    $('#dtopics').innerHTML = QTOPICS.map((t) => { const qs = ALL.filter((q) => q.topic === t), a = nDone(qs); return `<button data-t="${esc(t)}" aria-pressed="${st.topic === t}" class="${st.topic === t ? 'on' : ''}"><span>${esc(t)}</span>${bar(a, qs.length, 'var(--accent)')}<b>${a === qs.length ? '✓ ' : ''}${a}/${qs.length}</b></button>`; }).join('');

    const t = topics.find((x) => !leDone.has(x.id)), e = EXERCISES.find((x) => !exDone.has(x.id)), q = STUDY.find((x) => !solved.has(x.slug));
    const card = (kind, color, link, title, sub) => `<a class="pcard" ${link} style="--c:${color}"><div class="ptop"><span class="pnum">${kind}</span></div><h3>${title}</h3><p>${sub}</p></a>`;
    const finished = (kind, color) => `<div class="pcard" style="--c:${color}"><div class="ptop"><span class="pnum">${kind}</span></div><h3>All done</h3><p>You have finished every one.</p></div>`;
    $('#dnext').innerHTML =
      (t ? card('Lesson', '#a78bfa', `href="/lessons/${t.id}"`, t.title, t.tagline) : finished('Lesson', '#a78bfa')) +
      (e ? card('Warm-up exercise', '#a3e635', `href="/exercises/${e.id}"`, esc(e.title), esc(e.stage.title)) : finished('Warm-up exercise', '#a3e635')) +
      (q ? card('Interview question', '#22d3ee', target(q), esc(q.title), `${esc(q.topic)} · ${q.difficulty}${q.n ? '' : ' · opens LeetCode'}`) : finished('Interview question', '#22d3ee'));

    $('#dlessons').innerHTML = topics.map((x) => `<a class="lchip${leDone.has(x.id) ? ' on' : ''}" href="/lessons/${x.id}">${leDone.has(x.id) ? '✓ ' : ''}${x.title}${leDone.has(x.id) ? '<span class="vh"> (done)</span>' : ''}</a>`).join('');
    $('#dstages').innerHTML = EXERCISE_STAGES.map((s) => { const a = s.items.filter((x) => exDone.has(x.id)).length; return `<div class="ps exrow"><a href="/exercises">${esc(s.title)}</a>${bar(a, s.items.length, '#a3e635')}<b>${a}/${s.items.length}</b></div>`; }).join('');
  }

  const row = (q) => { const on = solved.has(q.slug); return `<div class="qrow${on ? ' done' : ''}">
    <button class="chk${on ? ' on' : ''}" data-s="${q.slug}" aria-pressed="${on}" aria-label="Mark ${esc(q.title)} as solved">✓</button>
    <div class="qt"><a ${target(q)}>${esc(q.title)}</a><small>${[q.n ? `Guide question ${q.n}` : '', q.blind ? 'Blind 75' : ''].filter(Boolean).join(' · ')}</small></div>
    ${q.n ? `<a class="lcl" href="${q.lc}" target="_blank" rel="noopener noreferrer" aria-label="${esc(q.title)} on LeetCode">LeetCode ↗</a>` : `<span class="lcl">${q.premium ? '<span title="LeetCode Premium">🔒</span> ' : ''}LeetCode only</span>`}${badge(q.difficulty)}</div>`; };

  function list() {
    const shown = ALL.filter((q) => (st.topic === 'all' || q.topic === st.topic) && (st.d === 'all' || q.difficulty === st.d) && (st.show === 'all' || solved.has(q.slug) === (st.show === 'done')) && (!st.q || q.title.toLowerCase().includes(st.q)));
    $('#dcount').textContent = plural(shown.length, 'question');
    $('#dlist').innerHTML = QTOPICS.map((t) => {
      const qs = shown.filter((q) => q.topic === t).sort((a, b) => RANK.indexOf(a.difficulty) - RANK.indexOf(b.difficulty));
      const all = ALL.filter((q) => q.topic === t);
      return qs.length ? `<h3 class="cathead"><i></i>${esc(t)}<span>${nDone(all)} / ${all.length} done</span></h3><div class="qlist">${qs.map(row).join('')}</div>` : '';
    }).join('') || '<p class="note">No questions match these filters.</p>';
    for (const [id, v] of [['#dshow', st.show], ['#ddseg', st.d]]) $(id).querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); });
    $('#dtopic').value = st.topic;
  }
  const render = () => { load(); stats(); list(); };

  $('#dlist').onclick = (e) => {
    const b = e.target.closest('.chk'); if (!b) return;
    const { slug } = itemBy[b.dataset.s];
    const at = [...$('#dlist').querySelectorAll('.chk')].indexOf(b);
    setSolved(slug, !solved.has(slug)); render();
    // The list was redrawn: keep keyboard focus on this row, or its neighbour if it was filtered out.
    const boxes = [...$('#dlist').querySelectorAll('.chk')];
    (boxes.find((x) => x.dataset.s === slug) || boxes[Math.min(at, boxes.length - 1)])?.focus({ preventScroll: true });
  };
  $('#dq').oninput = (e) => { st.q = e.target.value.trim().toLowerCase(); list(); };
  $('#dshow').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.show = b.dataset.v; list(); } };
  $('#ddseg').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.d = b.dataset.v; list(); } };
  $('#dtopic').onchange = (e) => { st.topic = e.target.value; stats(); list(); };
  $('#dtopics').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    st.topic = st.topic === b.dataset.t ? 'all' : b.dataset.t; stats(); list();
    if (st.topic !== 'all') $('#dlisttop').scrollIntoView({ block: 'start' });
    else $('#dtopics').querySelector(`[data-t="${CSS.escape(b.dataset.t)}"]`)?.focus({ preventScroll: true });
  };

  const say = (text, bad) => { const m = $('#dmsg'); m.textContent = text; m.classList.toggle('good', !bad); m.classList.toggle('badmsg', !!bad); };
  $('#dexport').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportProgress([...Object.keys(known.exercises), ...Object.keys(known.answers)]), null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `algolab-progress-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Backup downloaded. It includes the code you wrote.');
  };
  $('#dimport').onclick = () => $('#dfile').click();
  $('#dfile').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const r = importProgress(await f.text(), known);
      if (!root.contains($('#dmsg'))) return;
      render();
      const added = [[r.solved, 'question'], [r.exercises, 'exercise'], [r.lessons, 'lesson'], [r.prep, 'topic']].filter(([n]) => n).map(([n, w]) => plural(n, w));
      say(`${added.length ? `Restored ${added.join(', ')}.` : 'Nothing new to tick off: everything in the backup is already here.'}${r.code ? ` Added your code for ${plural(r.code, 'answer')}.` : ''}${r.keptCode ? ` Kept the code already here for ${plural(r.keptCode, 'answer')} where the backup differed.` : ''}`);
    } catch (err) { if ($('#dmsg')) { render(); say(err.message, true); } }
  };

  render();
  // Another tab changed something: show it.
  const onStorage = (e) => { if (!e.key || e.key.startsWith('algolab-')) render(); };
  addEventListener('storage', onStorage);
  return () => removeEventListener('storage', onStorage);
}
