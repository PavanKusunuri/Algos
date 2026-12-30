// The warm-up exercises, by level.
import { $, $$, esc } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { progressBar } from '../ui/common.js';
import { TITLE, SITE } from '../routes.js';
import { loadExercises } from '../progress.js';
import stages from '../data/exercises.js';

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const ALL = stages.flatMap((s) => s.items.map((e) => ({ ...e, level: e.level ?? 'Beginner', stage: s })));

export const load = async () => ({});

const BLURB = { Beginner: 'Loops, strings and arrays. Start here.', Intermediate: 'Recursion, and building stacks, queues, lists and trees.', Advanced: 'Higher-order functions and structures that need careful design.' };

export function view() {
  return {
    title: TITLE.exercises,
    description: `${ALL.length} JavaScript coding exercises, beginner to advanced. Write your answer in the browser and run the real tests, with hints, two solutions and complexity for each.`,
    active: 'practice',
    crumbs: [['Warm-up exercises', '/exercises']],
    html: `${crumbs([['Warm-up exercises']])}
    <header class="thead"><h1>Coding exercises</h1>
      <p>${ALL.length} small problems that build the basics. Each has examples, hints, tests you run here, two solutions and their cost.</p>
      <div class="prog" id="eprog">${progressBar(0, ALL.length)}</div>
      <nav class="jump" aria-label="Levels">${LEVELS.map((l) => `<a href="#${l.toLowerCase()}">${l} (${ALL.filter((e) => e.level === l).length})</a>`).join('')}</nav></header>
    ${LEVELS.map((level) => `<section class="sec tight" id="${level.toLowerCase()}" tabindex="-1" aria-labelledby="h-${level}"><h2 id="h-${level}">${level}</h2><p class="lede">${BLURB[level]}</p>
      <ul class="excards">${ALL.filter((e) => e.level === level).map((e) => `<li class="excard" data-id="${e.id}"><h3><a href="/exercises/${e.id}">${esc(e.title)}</a></h3><p>${esc(e.stage.title)}</p><span class="done-note" hidden>✓ done</span></li>`).join('')}</ul></section>`).join('')}
    <p class="more"><a href="/guide">Comfortable with these? Move on to the interview guide</a></p>`,
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'JavaScript coding exercises', numberOfItems: ALL.length, itemListElement: ALL.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.title, url: `${SITE}/exercises/${e.id}` })) }],
  };
}

export function mount(root) {
  const done = loadExercises();
  $$('.excard', root).forEach((li) => { const on = done.has(li.dataset.id); li.classList.toggle('done', on); $('.done-note', li).hidden = !on; });
  $('#eprog', root).innerHTML = progressBar(ALL.filter((e) => done.has(e.id)).length, ALL.length);
}
