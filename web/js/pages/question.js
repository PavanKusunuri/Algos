// One interview question, in the order you would work through it: the problem, help in layers,
// your own attempt, the approaches, a walk-through, and only then the code.
import { $, $$, esc, clip, plain } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { crumbs } from '../ui/layout.js';
import { badge, codeBlock, wireCopy, hintsHTML, wireHints, pager } from '../ui/common.js';
import { solveHTML, mountSolve } from '../ui/solve.js';
import { walkthroughHTML, mountWalkthrough } from '../ui/walkthrough.js';
import { TITLE, SITE, questionPath, preparePath, questionNumber } from '../routes.js';
import { STAGE_NAMES, studyOrder } from '../stages.js';
import { loadGuideDone, setGuideDone, loadPrep, CATALOG } from '../progress.js';
import guide from '../data/guide.js';

const QUESTIONS = studyOrder(guide);
const QBY = Object.fromEntries(QUESTIONS.map((q) => [q.n, q]));
const SLUG = Object.fromEntries(CATALOG.filter((c) => c.n).map((c) => [c.n, c.slug]));

export async function load({ slug }) {
  const n = questionNumber(slug);
  return n ? { q: (await import(`../data/q/${n}.js`)).default } : null;
}

const json = (v) => JSON.stringify(v).replace(/,(?=[^"]*(?:"[^"]*"[^"]*)*$)/g, ', ');
const short = (s, n = 160) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/** The first test cases, written the way a problem statement shows examples. */
function examples(q) {
  const { spec } = q;
  if (!spec || spec.mode === 'custom') return '';
  const params = spec.params.split(',').map((p) => p.trim());
  const items = spec.cases.slice(0, 3).map((c) => {
    if (spec.mode === 'class') {
      const [name, ctor, ops] = c;
      return { note: name, input: [`${spec.fn}(${ctor.map(json).join(', ')})`, ...ops.slice(0, 7).map(([m, a, ...w]) => `${m}(${a.map(json).join(', ')})${w.length ? `  → ${json(w[0])}` : ''}`), ...(ops.length > 7 ? ['…'] : [])].join('\n') };
    }
    if (spec.mode === 'pair') return { input: `value = ${json(c[0][0])}`, output: 'decode(encode(value)) gives the same value back' };
    const [args, expected] = c;
    const input = args.map((a, i) => `${params[i]} = ${short(json(a))}`).join('\n');
    const after = spec.mode === 'inplace' ? `${params[0]} becomes ${short(json(expected))}` : spec.mode === 'prefix' ? `length ${expected.length}, and ${params[0]} starts with ${short(json(expected))}` : short(json(expected));
    return { input, output: after + (spec.mode === 'valid' ? '  (other answers are also accepted)' : spec.mode === 'any' || spec.mode === 'sets' ? '  (in any order)' : '') };
  });
  return `<section class="block" id="examples" tabindex="-1" aria-labelledby="h-ex"><h2 class="h3" id="h-ex">Examples</h2>
    <ol class="examples">${items.map((x) => `<li>${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}<dl><dt>Input</dt><dd><pre>${esc(x.input)}</pre></dd>${x.output ? `<dt>Output</dt><dd><pre>${esc(x.output)}</pre></dd>` : ''}</dl></li>`).join('')}</ol></section>`;
}

const reveal = (label, body, cls = '') => `<details class="reveal ${cls}"><summary>${label}</summary><div class="reveal-body">${body}</div></details>`;
const cost = (time, space) => `<dl class="cost"><div><dt>Time</dt><dd><code>${time}</code></dd></div><div><dt>Space</dt><dd><code>${space}</code></dd></div></dl>`;

function approaches(q) {
  const [bName, bIdea, bTime, bSpace] = q.approaches[0];
  const best = q.approaches[q.approaches.length - 1];
  const middle = q.approaches.slice(1, -1);
  // "Brute force: Brute force" says nothing twice: show a name only when it adds something.
  const titled = (kind, name) => (/^(brute force|optimal|optimised|better|recommended)$/i.test(name) ? kind : `${kind}: ${name}`);
  return `<section class="block" id="approaches" tabindex="-1" aria-labelledby="h-ap"><h2 class="h3" id="h-ap">From brute force to the best approach</h2>
    ${reveal(titled('1. Brute force', bName), `<p>${bIdea}</p>${cost(bTime, bSpace)}`)}
    ${middle.map(([name, idea, time, space], i) => reveal(titled(`${i + 2}. Better`, name), `<p>${idea}</p>${cost(time, space)}`)).join('')}
    ${q.approaches.length > 1 ? reveal(titled(`${q.approaches.length}. Optimised`, best[0]), `<p>${best[1]}</p>${cost(best[2], best[3])}<h3 class="h5">How to choose</h3><p>${q.choose}</p>`) : reveal('How to choose', `<p>${q.choose}</p>`)}
  </section>`;
}

const SECTIONS = (q) => [['problem', 'Problem'], q.spec && q.spec.mode !== 'custom' && ['examples', 'Examples'], q.constraints.length && ['constraints', 'Constraints'], ['learn', 'Objectives'], q.observations.length && ['observations', 'Observations'], ['hintsec', 'Hints'], ['solve', 'Your answer'], ['approaches', 'Approaches'], q.walk && ['walkthrough', 'Walkthrough'], ['solution', 'Solutions'], ['complexity', 'Complexity'], q.edges.length && ['edges', 'Edge cases'], q.related.length && ['related', 'Related']].filter(Boolean);

export function view({ q }) {
  const at = QUESTIONS.findIndex((x) => x.n === q.n), prev = QUESTIONS[at - 1], next = QUESTIONS[at + 1];
  const best = q.approaches[q.approaches.length - 1];
  const trail = [['Interview guide', '/guide'], [STAGE_NAMES[q.part], `/guide/part/${q.part}`], [q.title, questionPath(q.n)]];
  return {
    title: TITLE.question(q),
    description: clip(`${q.title} (${q.difficulty}): ${plain(q.statement).replace(/^Problem:\s*/, '')}`),
    active: 'interview',
    crumbs: trail,
    html: `${crumbs([...trail.slice(0, 2), [q.title]])}
    <header class="thead qhead">
      <div><p class="eyebrow">Question ${q.n}</p><h1>${esc(q.title)}</h1>
        <ul class="meta"><li>${badge(q.difficulty)}</li><li>${esc(q.pattern)}</li><li><a href="https://leetcode.com/problems/${SLUG[q.n]}/" target="_blank" rel="noopener noreferrer">LeetCode ↗</a></li></ul></div>
      <button type="button" class="donebtn" id="qdone" aria-pressed="false"><span class="tick" aria-hidden="true">✓</span> <span class="lbl">Mark as done</span></button>
    </header>
    <div class="qlayout">
      <nav class="toc" aria-label="On this page"><p class="menuh">On this page</p><ol>${SECTIONS(q).map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join('')}</ol></nav>
      <div class="qmain">
        <section class="block md qstatement" id="problem" tabindex="-1" aria-label="Problem statement">${q.statement}</section>
        ${examples(q)}
        ${q.constraints.length ? `<section class="block" id="constraints" tabindex="-1" aria-labelledby="h-con"><h2 class="h3" id="h-con">Constraints</h2><ul>${q.constraints.map((c) => `<li>${c}</li>`).join('')}</ul><p class="note">Typical interview limits. Confirm them with your interviewer before you design.</p></section>` : ''}
        <section class="block" id="learn" tabindex="-1" aria-labelledby="h-learn"><h2 class="h3" id="h-learn">What you will learn</h2><p>${q.learn}</p>
          <h3 class="h5">Worth knowing first</h3><ul class="chiplist">${q.topics.map((n) => `<li><a class="lchip" data-prep="${n}" href="${preparePath(n)}">${esc(guide.topics[n - 1].title)}</a></li>`).join('')}</ul></section>
        ${q.observations.length ? `<section class="block" id="observations" tabindex="-1" aria-labelledby="h-obs"><h2 class="h3" id="h-obs">Important observations</h2><p class="note">Spend a minute on your own first.</p>${reveal('Show the observations', `<ul>${q.observations.map((o) => `<li>${o}</li>`).join('')}</ul>`)}</section>` : ''}
        <div id="hintsec" tabindex="-1">${hintsHTML()}<noscript>${q.hints.map((h, i) => reveal(`Hint ${i + 1}`, `<p>${h}</p>`)).join('')}</noscript></div>
        <div id="solve-wrap">${solveHTML()}</div>
        ${approaches(q)}
        ${q.walk ? `<section class="block" id="walkthrough" tabindex="-1" aria-labelledby="h-walk"><h2 class="h3" id="h-walk">Interactive walkthrough</h2>${walkthroughHTML()}</section>` : ''}
        <section class="block" id="solution" tabindex="-1" aria-labelledby="h-sol"><h2 class="h3" id="h-sol">Solutions</h2><p class="note">Open these when you have tried it, or when you are properly stuck.</p>
          ${reveal('Show the JavaScript solution', `<div class="md">${q.html}</div>`, 'jssol')}
          ${q.py ? reveal('Show the Python solution', `<p>The optimised approach in Python.</p>${codeBlock(q.py, 'py')}`, 'pysol') : ''}</section>
        <section class="block" id="complexity" tabindex="-1" aria-labelledby="h-cx"><h2 class="h3" id="h-cx">Complexity</h2>
          ${reveal('Show time and space complexity', `<div class="tablewrap" tabindex="0" role="region" aria-label="Complexity of each approach"><table class="mdtable"><thead><tr><th scope="col">Approach</th><th scope="col">Time</th><th scope="col">Space</th></tr></thead><tbody>${q.approaches.map(([name, , time, space], k) => `<tr class="${k === q.approaches.length - 1 ? 'best' : ''}"><th scope="row">${name}${k === q.approaches.length - 1 ? ' <span class="tagok">best</span>' : ''}</th><td><code>${time}</code></td><td><code>${space}</code></td></tr>`).join('')}</tbody></table></div>`)}</section>
        ${q.edges.length ? `<section class="block" id="edges" tabindex="-1" aria-labelledby="h-edge"><h2 class="h3" id="h-edge">Edge cases</h2>${reveal('Show the edge cases to test', `<ul>${q.edges.map((e) => `<li>${e}</li>`).join('')}</ul>`)}</section>` : ''}
        ${q.related.length ? `<section class="block" id="related" tabindex="-1" aria-labelledby="h-rel"><h2 class="h3" id="h-rel">Related questions</h2><ul class="related">${q.related.map((n) => `<li><a href="${questionPath(n)}">${esc(QBY[n].title)}</a> <small>${esc(QBY[n].pattern)}</small> ${badge(QBY[n].difficulty)}</li>`).join('')}</ul></section>` : ''}
      </div>
    </div>
    ${pager(prev ? [questionPath(prev.n), `Question ${prev.n}`, prev.title] : ['/exercises', 'Before this', 'Warm-up exercises'], next ? [questionPath(next.n), `Next: question ${next.n}`, next.title] : ['/guide', 'Finished', 'Back to the guide'])}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: q.title, description: clip(plain(q.statement).replace(/^Problem:\s*/, '')), url: SITE + questionPath(q.n), learningResourceType: 'Practice problem', educationalLevel: q.difficulty, teaches: plain(q.learn), inLanguage: 'en', isAccessibleForFree: true }],
  };
}

export function mount(root, { q }) {
  const done = loadGuideDone(), prep = loadPrep();
  const btn = $('#qdone', root);
  const showDone = () => {
    const on = done.has(q.n);
    btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on);
    $('.lbl', btn).textContent = on ? 'Done' : 'Mark as done';
  };
  btn.onclick = () => { if (done.has(q.n)) done.delete(q.n); else done.add(q.n); setGuideDone(q.n, done.has(q.n)); showDone(); };
  showDone();
  $$('[data-prep]', root).forEach((a) => { if (prep.has(+a.dataset.prep)) { a.classList.add('on'); a.insertAdjacentHTML('beforeend', ' <span aria-label="you marked this ready">✓</span>'); } });
  wireHints(root, q.hints);
  const stopSolve = mountSolve($('#solve', root), q, { onPass: () => { if (!done.has(q.n)) btn.click(); } });
  const stopWalk = q.walk ? mountWalkthrough($('#walkthrough', root), q) : () => {};
  wireCopy(root);

  // Mark the section being read in "On this page".
  const links = $$('.toc a', root);
  let io = null;
  if (typeof IntersectionObserver === 'function') {
    const visible = new Set();
    io = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id);
      const current = links.find((a) => visible.has(a.hash.slice(1)));
      if (current) links.forEach((a) => a.classList.toggle('on', a === current));
    }, { rootMargin: '-80px 0px -60% 0px' });
    links.forEach((a) => { const el = document.getElementById(a.hash.slice(1)); if (el) io.observe(el); });
  }
  return () => { stopSolve(); stopWalk(); io?.disconnect(); };
}
