// "My progress": every question, warm-up exercise and lesson counted once, with what to do next,
// progress by topic and difficulty, one list to tick off, and backup and restore.
import { $, $$, esc } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { badge, DIFF, progressBar } from '../ui/common.js';
import { PROBLEMS } from '../blind75-data.js';
import { TITLE, questionPath } from '../routes.js';
import { studyOrder } from '../stages.js';
import { CATALOG, QTOPICS, bySlug, loadSolved, setSolved, loadExercises, loadLessons, exportProgress, importProgress, canSave } from '../progress.js';
import guide from '../data/guide.js';
import stages from '../data/exercises.js';
import topics from '../data/topics.js';

const DN = { E: 'Easy', M: 'Medium', H: 'Hard' }, RANK = Object.keys(DIFF);
const QUESTIONS = studyOrder(guide);
const EXERCISES = stages.flatMap((s) => s.items.map((e) => ({ ...e, stage: s.title })));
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
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const line = (name, done, total, label = '') => `<div class="ps"><span>${name}</span><div class="pbar" role="progressbar" aria-label="${esc(label || name)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${(100 * done) / total}%"></i></div><b>${done}/${total}</b></div>`;

export const load = async () => ({});

export function view() {
  return {
    title: TITLE.progress,
    description: 'Your progress on AlgoLab: interview questions, exercises and lessons, what to do next, and a backup file you can restore on another device. Saved in your browser.',
    active: 'progress',
    crumbs: [['My progress', '/progress']],
    html: `${crumbs([['My progress']])}
    <header class="thead"><h1>My progress</h1>
      <p>Everything you have finished. A question that is in both the interview guide and the Blind 75 counts once, and ticking it here ticks it there too.</p></header>
    <div id="dwarn"></div>
    <section class="block" aria-labelledby="h-tot"><h2 class="vh" id="h-tot">Totals</h2><div id="dtotals"><p class="note">Loading your progress…</p></div></section>
    <section aria-labelledby="h-next"><h2 id="h-next">Next up</h2><p class="lede">The first unfinished item on each track.</p><ul class="pgrid" id="dnext"></ul></section>
    <div class="cols2">
      <section class="block" aria-labelledby="h-bt"><h2 class="h3" id="h-bt">Questions by topic</h2><p class="note">Pick a topic to list its questions below.</p><div class="topicbars" id="dtopics"></div></section>
      <div class="stack">
        <section class="block" aria-labelledby="h-bd"><h2 class="h3" id="h-bd">Questions by difficulty</h2><div class="bars" id="ddiff"></div></section>
        <section class="block" aria-labelledby="h-bk"><h2 class="h3" id="h-bk">Back up your progress</h2>
          <p>Progress is saved only in this browser. Clearing its data deletes it, so keep a backup file, or use one to move to another device.</p>
          <div class="row"><button type="button" class="btn sm-btn ghost" id="dexport">Download backup</button><button type="button" class="btn sm-btn ghost" id="dimport">Restore from file</button><input type="file" id="dfile" accept="application/json,.json" hidden></div>
          <p class="note" id="dmsg" role="status">Restoring adds to what is here. It never clears a tick or replaces your code.</p></section>
      </div>
    </div>
    <div class="cols2">
      <section class="block" aria-labelledby="h-le"><h2 class="h3" id="h-le">Lessons</h2><p class="note">A lesson is done when you answer its whole quiz correctly, or tick it off yourself.</p><ul class="chiplist" id="dlessons"></ul></section>
      <section class="block" aria-labelledby="h-wu"><h2 class="h3" id="h-wu">Warm-up exercises</h2><p class="note">An exercise is done when all its tests pass.</p><div class="bars" id="dstages"></div></section>
    </div>
    <section id="dlisttop" tabindex="-1" aria-labelledby="h-all"><h2 id="h-all">All questions</h2><p class="lede" id="dcount" role="status"></p>
      <div class="filters" role="search" aria-label="Filter questions">
        <label class="field grow"><span class="vh">Search questions</span><input id="dq" type="search" placeholder="Search questions…" autocomplete="off"></label>
        <div class="seg" id="dshow" role="group" aria-label="Status">${[['all', 'All'], ['todo', 'To do'], ['done', 'Done']].map(([v, t], i) => `<button type="button" data-v="${v}" aria-pressed="${!i}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
        <div class="seg" id="ddseg" role="group" aria-label="Difficulty">${['all', ...RANK].map((d, i) => `<button type="button" data-v="${d}" aria-pressed="${!i}" class="${i ? '' : 'on'}">${d === 'all' ? 'Any level' : d}</button>`).join('')}</div>
        <label class="sel"><span>Topic</span> <select id="dtopic"><option value="all">All topics</option>${QTOPICS.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label></div>
      <div id="dlist"></div></section>`,
  };
}

export function mount(root) {
  const known = {
    exercises: Object.fromEntries(EXERCISES.map((e) => [e.id, e.editable])),
    lessons: Object.fromEntries(topics.map((t) => [t.id, t.quiz])),
    answers: Object.fromEntries(QUESTIONS.map((q) => [`q-${q.n}`, ['index.js', 'index.py']])),
    prep: guide.topics.map((t) => t.n),
  };
  const st = { q: '', topic: 'all', d: 'all', show: 'all' };
  let solved, exDone, leDone;
  const load = () => { solved = loadSolved(); exDone = loadExercises(); leDone = loadLessons(); };
  const nDone = (qs) => qs.filter((q) => solved.has(q.slug)).length;
  if (!canSave()) $('#dwarn', root).innerHTML = '<p class="block warn"><b>Your browser is blocking storage,</b> so progress will be lost when you close this page. Private windows often do this.</p>';

  function stats() {
    const rows = [
      ['Interview questions', nDone(ALL), ALL.length],
      ['Warm-up exercises', EXERCISES.filter((e) => exDone.has(e.id)).length, EXERCISES.length],
      ['Lessons', topics.filter((t) => leDone.has(t.id)).length, topics.length],
    ];
    const done = rows.reduce((a, r) => a + r[1], 0), total = rows.reduce((a, r) => a + r[2], 0);
    $('#dtotals', root).innerHTML = `<p class="bignum"><b>${done}</b> of ${total} done <span>${total - done} to go</span></p>${progressBar(done, total)}<div class="bars">${rows.map(([name, a, b]) => line(name, a, b)).join('')}</div>${done === 0 ? '<p class="note">Nothing ticked off yet. Start with the first card below.</p>' : ''}`;
    $('#ddiff', root).innerHTML = RANK.map((d) => { const qs = ALL.filter((q) => q.difficulty === d); return line(d, nDone(qs), qs.length, `${d} questions done`); }).join('');
    $('#dtopics', root).innerHTML = QTOPICS.map((t) => { const qs = ALL.filter((q) => q.topic === t), a = nDone(qs); return `<button type="button" data-t="${esc(t)}" aria-pressed="${st.topic === t}" class="${st.topic === t ? 'on' : ''}"><span>${esc(t)}</span><span class="pbar" aria-hidden="true"><i style="width:${(100 * a) / qs.length}%"></i></span><b>${a}/${qs.length}</b></button>`; }).join('');

    const t = topics.find((x) => !leDone.has(x.id)), e = EXERCISES.find((x) => !exDone.has(x.id)), q = STUDY.find((x) => !solved.has(x.slug));
    const card = (kind, attrs, title, sub) => `<li class="pcard"><p class="eyebrow">${kind}</p><h3><a ${attrs}>${title}</a></h3><p>${sub}</p></li>`;
    const finished = (kind) => `<li class="pcard done"><p class="eyebrow">${kind}</p><h3>All done</h3><p>You have finished every one.</p></li>`;
    $('#dnext', root).innerHTML =
      (t ? card('Lesson', `href="/lessons/${t.id}"`, t.title, t.tagline) : finished('Lesson')) +
      (e ? card('Warm-up exercise', `href="/exercises/${e.id}"`, esc(e.title), esc(e.stage)) : finished('Warm-up exercise')) +
      (q ? card('Interview question', target(q), esc(q.title), `${esc(q.topic)} · ${q.difficulty}${q.n ? '' : ' · opens LeetCode'}`) : finished('Interview question'));

    $('#dlessons', root).innerHTML = topics.map((x) => `<li><a class="lchip${leDone.has(x.id) ? ' on' : ''}" href="/lessons/${x.id}">${x.title}${leDone.has(x.id) ? ' <span aria-label="done">✓</span>' : ''}</a></li>`).join('');
    $('#dstages', root).innerHTML = stages.map((s) => line(s.title, s.items.filter((x) => exDone.has(x.id)).length, s.items.length)).join('');
  }

  const row = (q) => { const on = solved.has(q.slug); return `<div class="qrow${on ? ' done' : ''}">
    <button type="button" class="chk${on ? ' on' : ''}" data-s="${q.slug}" aria-pressed="${on}" aria-label="Mark ${esc(q.title)} as solved">✓</button>
    <div class="qt"><a ${target(q)}>${esc(q.title)}</a><small>${[q.n ? `Guide question ${q.n}` : `${q.premium ? 'LeetCode Premium' : 'LeetCode only'}`, q.blind ? 'Blind 75' : ''].filter(Boolean).join(' · ')}</small></div>
    ${q.n ? `<a class="lcl" href="${q.lc}" target="_blank" rel="noopener noreferrer" aria-label="${esc(q.title)} on LeetCode">LeetCode ↗</a>` : ''}${badge(q.difficulty)}</div>`; };

  function list() {
    const shown = ALL.filter((q) => (st.topic === 'all' || q.topic === st.topic) && (st.d === 'all' || q.difficulty === st.d) && (st.show === 'all' || solved.has(q.slug) === (st.show === 'done')) && (!st.q || q.title.toLowerCase().includes(st.q)));
    $('#dcount', root).textContent = plural(shown.length, 'question');
    $('#dlist', root).innerHTML = QTOPICS.map((t) => {
      const qs = shown.filter((q) => q.topic === t).sort((a, b) => RANK.indexOf(a.difficulty) - RANK.indexOf(b.difficulty));
      const all = ALL.filter((q) => q.topic === t);
      return qs.length ? `<h3 class="cathead">${esc(t)}<span class="sub">${nDone(all)} / ${all.length} done</span></h3><div class="qlist">${qs.map(row).join('')}</div>` : '';
    }).join('') || '<p class="note">No questions match these filters.</p>';
    for (const [id, v] of [['#dshow', st.show], ['#ddseg', st.d]]) $$(`${id} button`, root).forEach((b) => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); });
    $('#dtopic', root).value = st.topic;
  }
  const render = () => { load(); stats(); list(); };

  $('#dlist', root).onclick = (e) => {
    const b = e.target.closest('.chk'); if (!b) return;
    const { slug } = itemBy[b.dataset.s];
    const at = $$('#dlist .chk', root).indexOf(b);
    setSolved(slug, !solved.has(slug)); render();
    // The list was redrawn: keep keyboard focus on this row, or its neighbour if it was filtered out.
    const boxes = $$('#dlist .chk', root);
    (boxes.find((x) => x.dataset.s === slug) || boxes[Math.min(at, boxes.length - 1)])?.focus({ preventScroll: true });
  };
  $('#dq', root).oninput = (e) => { st.q = e.target.value.trim().toLowerCase(); list(); };
  $('#dshow', root).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.show = b.dataset.v; list(); } };
  $('#ddseg', root).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.d = b.dataset.v; list(); } };
  $('#dtopic', root).onchange = (e) => { st.topic = e.target.value; stats(); list(); };
  $('#dtopics', root).onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    st.topic = st.topic === b.dataset.t ? 'all' : b.dataset.t; stats(); list();
    if (st.topic !== 'all') $('#dlisttop', root).scrollIntoView({ block: 'start' });
    else $(`#dtopics [data-t="${CSS.escape(b.dataset.t)}"]`, root)?.focus({ preventScroll: true });
  };

  const say = (text, bad) => { const m = $('#dmsg', root); m.textContent = text; m.classList.toggle('good', !bad); m.classList.toggle('badmsg', !!bad); };
  $('#dexport', root).onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportProgress([...Object.keys(known.exercises), ...Object.keys(known.answers)]), null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `algolab-progress-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Backup downloaded. It includes the code you wrote.');
  };
  $('#dimport', root).onclick = () => $('#dfile', root).click();
  $('#dfile', root).onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const r = importProgress(await f.text(), known);
      if (!root.isConnected || !$('#dmsg', root)) return;
      render();
      const added = [[r.solved, 'question'], [r.exercises, 'exercise'], [r.lessons, 'lesson'], [r.prep, 'topic']].filter(([n]) => n).map(([n, w]) => plural(n, w));
      say(`${added.length ? `Restored ${added.join(', ')}.` : 'Nothing new to tick off: everything in the backup is already here.'}${r.code ? ` Added your code for ${plural(r.code, 'answer')}.` : ''}${r.keptCode ? ` Kept the code already here for ${plural(r.keptCode, 'answer')} where the backup differed.` : ''}`);
    } catch (err) { if ($('#dmsg', root)) { render(); say(err.message, true); } }
  };

  render();
  // Another tab changed something: show it.
  const onStorage = (e) => { if (!e.key || e.key.startsWith('algolab-')) render(); };
  addEventListener('storage', onStorage);
  return () => removeEventListener('storage', onStorage);
}
