// All the patterns: how to recognise them, and a page for each.
import { $, $$ } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { crumbs } from '../ui/layout.js';
import { TITLE, SITE } from '../routes.js';
import { PATTERNS, CATEGORIES, CLUES, byId } from '../patterns-data.js';
import { loadSolved } from '../progress.js';
import { PROBLEMS } from '../blind75-data.js';

export const load = async () => ({});

const STEPS = [
  ['Clarify', 'Restate the problem. Ask about input size, duplicates, negatives and empty input.'],
  ['Brute force', 'Say the simplest solution and its cost. It is your safety net.'],
  ['Spot the pattern', 'Match the clues in the problem to a pattern. It tells you the data structure.'],
  ['Code and narrate', 'Start from the pattern’s template and explain each line as you write it.'],
  ['Test and analyse', 'Trace an example and the edge cases by hand. State time and space.'],
];

export function view() {
  const card = (p) => `<li class="pcard" data-id="${p.id}"><h3><a href="/patterns/${p.id}">${p.name}</a></h3><p>${p.tagline}</p><ul class="meta"><li><code>${p.time}</code></li><li class="pdone" hidden></li></ul></li>`;
  return {
    title: TITLE.patterns,
    description: `The ${PATTERNS.length} patterns behind most coding interview questions: how to recognise each one, when not to use it, a JavaScript and Python template, a visualization and practice.`,
    active: 'patterns',
    crumbs: [['Patterns', '/patterns']],
    html: `${crumbs([['Patterns']])}
    <header class="thead"><h1>${PATTERNS.length} coding interview patterns</h1>
      <p>Most interview questions are a familiar idea wearing different words. Learn to recognise the idea and the solution is half written.</p>
      <nav class="jump" aria-label="Families">${CATEGORIES.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('')}<a href="#clues">Clue table</a></nav></header>
    ${CATEGORIES.map(([id, name]) => `<section class="sec tight" id="${id}" tabindex="-1" aria-labelledby="h-${id}"><h2 id="h-${id}">${name}</h2><ul class="pgrid">${PATTERNS.filter((p) => p.cat === id).map(card).join('')}</ul></section>`).join('')}
    <section class="block" id="clues" tabindex="-1" aria-labelledby="h-clues"><h2 class="h3" id="h-clues">If you see this, think of that</h2>
      <ul class="clues">${CLUES.map(([clue, id]) => `<li><span>${clue}</span><a href="/patterns/${id}">${byId[id].name} ${icon('arrow')}</a></li>`).join('')}</ul></section>
    <section class="block"><h2 class="h3">A plan for any problem</h2><ol class="steps">${STEPS.map(([t, d]) => `<li><b>${t}.</b> ${d}</li>`).join('')}</ol></section>`,
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Coding interview patterns', numberOfItems: PATTERNS.length, itemListElement: PATTERNS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}/patterns/${p.id}` })) }],
  };
}

export function mount(root) {
  const solved = loadSolved();
  $$('.pcard[data-id]', root).forEach((li) => {
    const problems = PROBLEMS.filter((x) => x.patterns.includes(li.dataset.id));
    if (!problems.length) return;
    const n = problems.filter((x) => solved.has(x.slug)).length, tag = $('.pdone', li);
    tag.hidden = false; tag.textContent = `${n}/${problems.length} Blind 75 solved`;
    li.classList.toggle('done', n === problems.length);
  });
}