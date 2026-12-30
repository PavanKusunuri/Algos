// Every animation, grouped, each with a still picture of it in action.
import { esc } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { crumbs, GROUPS } from '../ui/layout.js';
import { TITLE, SITE } from '../routes.js';
import TOPICS from '../data/topics.js';
import thumbs from '../data/thumbs.js';

export const load = async () => ({});

const BLURB = {
  'Data Structures': 'How each structure stores things, and what its operations cost.',
  Algorithms: 'Sorting, searching, recursion, graph algorithms and dynamic programming.',
  Patterns: 'The ideas behind most interview questions.',
};
const id = (g) => g.toLowerCase().replace(/\s+/g, '-');

export function view() {
  return {
    title: TITLE.visualizations,
    description: `${TOPICS.length} interactive visualizations of data structures and algorithms with play, pause, step back, custom input and synchronized JavaScript and Python code.`,
    active: 'visualize',
    crumbs: [['Visualizations', '/visualizations']],
    html: `${crumbs([['Visualizations']])}
    <header class="thead"><h1>Algorithm and data structure visualizations</h1>
      <p>${TOPICS.length} animations. Play them, step forwards and backwards, change the input, and follow the line of code being run in JavaScript or Python.</p>
      <nav class="jump" aria-label="Groups">${GROUPS.map((g) => `<a href="#${id(g)}">${g}</a>`).join('')}<a href="/big-o">Big-O explorer ${icon('arrow')}</a></nav></header>
    ${GROUPS.map((g) => `<section class="sec tight" id="${id(g)}" tabindex="-1" aria-labelledby="h-${id(g)}"><h2 id="h-${id(g)}">${g}</h2><p class="lede">${BLURB[g]}</p>
      <ul class="vizgrid">${TOPICS.filter((t) => t.group === g).map((t) => `<li class="vizcard"><div class="pic">${thumbs[t.id]}</div><h3><a href="/lessons/${t.id}">${esc(t.title)}</a></h3><p>${esc(t.tagline)}</p></li>`).join('')}</ul></section>`).join('')}`,
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Algorithm and data structure visualizations', numberOfItems: TOPICS.length, itemListElement: TOPICS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: `${SITE}/lessons/${t.id}` })) }],
  };
}

export function mount() {}
