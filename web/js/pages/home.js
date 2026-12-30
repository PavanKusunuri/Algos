// The home page. Everything shown here is the product itself: the visualizer, the roadmap,
// real lessons, a real question's hints and a real exercise.
import { $, $$, esc, reducedMotion } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { playerHTML, Player } from '../viz/player.js';
import { codeFor, loadTopic, opLabel, defaultArgs } from '../viz/run.js';
import { sceneToSVG } from '../viz/thumbnail.js';
import { TITLE, SITE, questionPath } from '../routes.js';
import { badge } from '../ui/common.js';
import twosum from '../topics/twosum.js';
import facts from '../data/facts.js';
import TOPICS from '../data/topics.js';
import thumbs from '../data/thumbs.js';
import sample from '../data/q/1.js';
import roadmapData from '../data/roadmap.js';
import patternData from '../data/patterns.js';

const DEMOS = [
  { id: 'binarysearch', op: 'search', label: 'Binary search' },
  { id: 'sorting', op: 'merge', label: 'Merge sort' },
  { id: 'graph', op: 'bfs', label: 'Breadth-first search' },
  { id: 'stack', op: 'balanced', label: 'Stack: matching brackets' },
  { id: 'dp', op: 'coin', label: 'Dynamic programming' },
];
const POPULAR = ['sorting', 'binarysearch', 'graph', 'bst', 'dp', 'linkedlist'];

export const load = async () => ({});

const hero = () => `<section class="hero" aria-labelledby="h-hero">
  <div class="herocopy">
    <p class="eyebrow">Data structures and algorithms, made visible</p>
    <h1 id="h-hero">Understand algorithms. Don't just memorize them.</h1>
    <p class="lead">Learn Data Structures and Algorithms through interactive visualizations, step-by-step explanations and hands-on coding exercises.</p>
    <div class="actions"><a class="btn" href="/learn">Start Learning</a><a class="btn ghost" href="/visualizations">Explore Visualizations</a></div>
    <ul class="facts"><li><b>${facts.lessons}</b> animated lessons</li><li><b>${facts.questions}</b> interview questions</li><li><b>JavaScript</b> and <b>Python</b></li><li>Free, no sign-up</li></ul>
  </div>
  <div class="heroviz">
    <div class="vizhead"><h2 class="h4">Two Sum, one step at a time</h2><a href="/lessons/twosum">Open the lesson ${icon('arrow')}</a></div>
    ${playerHTML({ id: 'heroviz', label: 'Two Sum with a hash map', compact: true, code: false })
    .replace(/<svg viewBox="0 0 860 300"[^>]*><\/svg>/, () => sceneToSVG(twosum.create().scene(), { label: 'Two Sum: the array, the target and an empty hash map', fit: false, cls: 'first' }))}
  </div>
</section>`;

const demo = () => `<section class="sec" aria-labelledby="h-demo">
  <div class="sechead"><h2 id="h-demo">Watch the code and the picture move together</h2><p>Each step highlights the line being run, shows the variables, and says in plain words what just happened.</p></div>
  <div class="seg demotabs" role="tablist" aria-label="Pick an algorithm">${DEMOS.map((d, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${!i}" class="${i ? '' : 'on'}">${d.label}</button>`).join('')}</div>
  <div id="demobox">${playerHTML({ id: 'demo', label: DEMOS[0].label, legend: true })}</div>
  <p class="more"><a id="demolink" href="/lessons/${DEMOS[0].id}">Try it with your own input ${icon('arrow')}</a></p>
</section>`;

const roadmap = () => `<section class="sec" aria-labelledby="h-road">
  <div class="sechead"><h2 id="h-road">A structured path, not a pile of problems</h2><p>${facts.roadmap} topics in three stages. Each one has an explanation, a visualization, JavaScript and Python code, complexity and practice.</p></div>
  <div class="stages">${roadmapData.stages.map((s, i) => `<div class="stagecol"><h3><span class="stagenum">${i + 1}</span>${s.title}</h3><p>${s.blurb}</p>
    <ol>${roadmapData.topics.filter((t) => t.stage === s.id).map((t) => `<li><a href="/learn/${t.slug}">${esc(t.name)}</a></li>`).join('')}</ol></div>`).join('')}</div>
  <p class="more"><a href="/learn">See the whole roadmap, with time estimates and prerequisites ${icon('arrow')}</a></p>
</section>`;

const popular = () => `<section class="sec" aria-labelledby="h-pop">
  <div class="sechead"><h2 id="h-pop">Popular visualizations</h2><p>Run them on your own input, at your own speed.</p></div>
  <ul class="vizgrid">${POPULAR.map((id) => { const t = TOPICS.find((x) => x.id === id); return `<li class="vizcard"><div class="pic">${thumbs[id]}</div><h3><a href="/lessons/${id}">${esc(t.title)}</a></h3><p>${esc(t.tagline)}</p></li>`; }).join('')}</ul>
  <p class="more"><a href="/visualizations">All ${facts.lessons} visualizations ${icon('arrow')}</a></p>
</section>`;

const interview = () => `<section class="sec" aria-labelledby="h-int">
  <div class="split">
    <div><div class="sechead"><h2 id="h-int">Interview preparation that teaches the thinking</h2><p>${facts.questions} questions in study order, from warm-ups to hard. You get help in layers, so you only take as much as you need.</p></div>
      <ol class="ladder"><li><b>Read</b> the problem, examples and constraints</li><li><b>Notice</b> the key observations</li><li><b>Ask</b> for hints, one at a time</li><li><b>Compare</b> the brute force with the better approach</li><li><b>Walk through</b> the best solution line by line</li><li><b>Write</b> your own and run the tests</li></ol>
      <ul class="diffrow">${Object.entries(facts.byDifficulty).map(([d, n]) => `<li>${badge(d)} <b>${n}</b></li>`).join('')}</ul>
      <div class="actions"><a class="btn" href="/guide">Open the interview guide</a><a class="btn ghost" href="/prepare">What to learn first</a></div></div>
    <div class="block sample">
      <p class="eyebrow">A real question from the guide</p>
      <h3><a href="${questionPath(sample.n)}">${esc(sample.title)}</a> ${badge(sample.difficulty)}</h3>
      ${sample.statement}
      <ol class="hints" id="samplehints" aria-live="polite"></ol>
      <button type="button" class="hintbtn" id="samplehint">Show hint 1</button>
      <p class="more"><a href="${questionPath(sample.n)}">Solve it, with tests ${icon('arrow')}</a></p>
    </div>
  </div>
</section>`;

const patterns = () => `<section class="sec" aria-labelledby="h-pat">
  <div class="sechead"><h2 id="h-pat">Learn to recognise ${facts.patterns} patterns</h2><p>Most interview questions are a familiar idea wearing different words.</p></div>
  <ul class="clues">${patternData.clues.slice(0, 6).map(([clue, id]) => `<li><span>${clue}</span><a href="/patterns/${id}">${esc(patternData.patterns.find((p) => p.id === id).name)} ${icon('arrow')}</a></li>`).join('')}</ul>
  <ul class="patcloud">${patternData.categories.flatMap(([cat]) => patternData.patterns.filter((p) => p.cat === cat)).map((p) => `<li><a href="/patterns/${p.id}">${esc(p.name)}</a></li>`).join('')}</ul>
</section>`;

const exercises = () => `<section class="sec" aria-labelledby="h-ex">
  <div class="split">
    <div><div class="sechead"><h2 id="h-ex">Write code, run it, see what failed</h2><p>Tests run right in your browser. Answer most interview questions in JavaScript or Python, or start smaller with ${facts.exercises} JavaScript warm-ups.</p></div>
      <div class="actions"><a class="btn" href="/exercises">Start the warm-ups</a><a class="btn ghost" href="/exercises/reversestring">Try the first one</a></div></div>
    <div class="panel mockrun" aria-label="Example of a test run">
      <div class="codeh"><span class="ttl">reversestring / index.js</span></div>
      <pre class="code"><div class="ln"><span class="no">1</span><span class="tx"><span class="k">function</span> <span class="f">reverse</span>(str) {</span></div><div class="ln"><span class="no">2</span><span class="tx">  <span class="k">return</span> [...str].<span class="f">reverse</span>().<span class="f">join</span>(<span class="s">''</span>);</span></div><div class="ln"><span class="no">3</span><span class="tx">}</span></div></pre>
      <ul class="tests"><li class="t pass"><span class="ic">✓</span> reverses a string</li><li class="t pass"><span class="ic">✓</span> reverses a string with spaces</li></ul>
    </div>
  </div>
</section>`;

const why = () => `<section class="sec" aria-labelledby="h-why">
  <div class="sechead"><h2 id="h-why">Why AlgoLab</h2></div>
  <ul class="why4">
    <li><h3>Nothing is hand-waved</h3><p>Pointers move, stacks grow and maps fill in front of you, with one sentence per step saying why.</p></li>
    <li><h3>Two languages, one idea</h3><p>JavaScript and Python stay side by side, so the algorithm is what you remember, not the syntax.</p></li>
    <li><h3>Help in layers</h3><p>Hints, then observations, then approaches, then code. Solutions stay closed until you ask.</p></li>
    <li><h3>Yours, without an account</h3><p>No sign-up and no paywall. Progress and code stay in your browser, with a backup file you control.</p></li>
  </ul>
</section>
<section class="sec cta" aria-labelledby="h-cta">
  <h2 id="h-cta">Start with one topic. Watch it run.</h2>
  <p>Begin at the roadmap, or jump straight into an animation.</p>
  <div class="actions"><a class="btn" href="/learn">Start Learning</a><a class="btn ghost" href="/lessons/binarysearch">Watch binary search</a></div>
</section>`;

export function view() {
  return {
    title: TITLE.home,
    description: `Understand algorithms, don't just memorize them. ${facts.lessons} interactive visualizations, a DSA roadmap, ${facts.questions} interview questions and ${facts.exercises} exercises. Free.`,
    active: '',
    html: hero() + demo() + roadmap() + popular() + interview() + patterns() + exercises() + why(),
    ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'AlgoLab', url: SITE + '/', description: 'Interactive data structures and algorithms lessons, visualizations and interview preparation.' }],
  };
}

export function mount(root) {
  let dead = false;
  const players = [];

  // Hero: Two Sum, playing on a loop (unless the visitor prefers less motion).
  const inst = twosum.create();
  const hp = new Player($('#heroviz', root), {
    minWidth: 520, minHeight: 280, maxHeight: 280, pauseOffscreen: true, // the CSS reserves this height
    // four numbers, so the new drawing still fits a phone screen
    loop: (p) => { const args = inst.data.random('hash', 4); p.load(inst.run('hash', args), { autoplay: true }); },
  });
  players.push(hp);
  hp.load(inst.run('hash', { target: 9 }), { autoplay: !reducedMotion() });

  // Demo: the chosen algorithm, loaded when it is needed.
  let demoPlayer = null, asked = 0;
  async function show(i, autoplay) {
    const me = ++asked, d = DEMOS[i];
    const T = await loadTopic(d.id);
    if (dead || me !== asked) return;
    demoPlayer ??= new Player($('#demo', root), { pauseOffscreen: true });
    const topicInst = T.create();
    demoPlayer.setCode(codeFor(T, d.op), opLabel(T, d.op));
    demoPlayer.load(topicInst.run(d.op, defaultArgs(T, topicInst, d.op)), { autoplay });
    $('#demolink', root).setAttribute('href', `/lessons/${d.id}`);
  }
  const tabs = $$('.demotabs [role=tab]', root);
  tabs.forEach((t, i) => (t.onclick = () => {
    tabs.forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
    show(i, true);
  }));
  const box = $('#demobox', root);
  let io = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); show(0, false); } }, { rootMargin: '400px' });
    io.observe(box);
  } else show(0, false);

  let shown = 0;
  $('#samplehint', root).onclick = (e) => {
    $('#samplehints', root).insertAdjacentHTML('beforeend', `<li class="hint"><b>Hint ${shown + 1}.</b> ${sample.hints[shown]}</li>`);
    shown++;
    if (shown >= sample.hints.length) e.target.hidden = true;
    else e.target.textContent = `Show hint ${shown + 1}`;
  };

  return () => { dead = true; io?.disconnect(); players.forEach((p) => p.destroy()); demoPlayer?.destroy(); };
}
