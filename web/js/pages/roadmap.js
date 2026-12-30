// The roadmap: every topic in the order to learn it.
import { $, $$, esc, plain } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { crumbs } from '../ui/layout.js';
import { TITLE, SITE } from '../routes.js';
import { STAGES, ROADMAP, BY_SLUG, hubPath } from '../roadmap-data.js';
import { loadLessons } from '../progress.js';

export const load = async () => ({});

const hours = (min) => (min >= 90 ? `${Math.round(min / 30) / 2} hours` : `${min} minutes`);
const firstSentence = (s) => plain(s).match(/^.*?[.?!](?=\s|$)/)?.[0] ?? plain(s);

const card = (t, n) => `<li class="topic" data-lesson="${t.lesson ?? ''}">
  <span class="tnum" aria-hidden="true">${n}</span>
  <div class="tbody">
    <h3><a href="${hubPath(t.slug)}">${esc(t.name)}</a></h3>
    <p>${esc(firstSentence(t.intro))}</p>
    <ul class="meta"><li><span class="level level-${t.level.toLowerCase()}">${t.level}</span></li><li>${icon('clock')} ${hours(t.minutes)}</li>${t.lesson ? '<li>Visualization</li>' : ''}${t.questions.length ? `<li>${t.questions.length} questions</li>` : ''}${t.exercises.length ? `<li>${t.exercises.length} exercise${t.exercises.length > 1 ? 's' : ''}</li>` : ''}</ul>
    ${t.prereqs.length ? `<p class="prereq">After: ${t.prereqs.map((s) => `<a href="${hubPath(s)}">${esc(BY_SLUG[s].name)}</a>`).join(', ')}</p>` : ''}
    <p class="done-note" hidden>✓ Lesson done</p>
  </div>
</li>`;

export function view() {
  let n = 0;
  const total = ROADMAP.reduce((a, t) => a + t.minutes, 0);
  return {
    title: TITLE.learn,
    description: `A structured DSA roadmap of ${ROADMAP.length} topics: foundations, data structures and algorithms, each with a visualization, JavaScript and Python code, complexity and practice.`,
    active: 'learn',
    crumbs: [['Learn', '/learn']],
    html: `${crumbs([['Learn']])}
    <header class="thead"><h1>Data structures and algorithms roadmap</h1>
      <p>${ROADMAP.length} topics in the order to learn them, about ${Math.round(total / 60)} hours in all. Each topic builds on the ones before it, so if you are new, start at the top. If you know some of it, jump to the first one that looks unfamiliar.</p>
      <nav class="jump" aria-label="Stages">${STAGES.map((s) => `<a href="#${s.id}">${s.title}</a>`).join('')}</nav>
      <p class="roadprog" id="roadprog" aria-live="polite"></p></header>
    ${STAGES.map((s, i) => `<section class="stage-sec" id="${s.id}" tabindex="-1" aria-labelledby="h-${s.id}">
      <h2 id="h-${s.id}"><span class="stagenum">${i + 1}</span>${s.title}</h2><p class="lede">${s.blurb}</p>
      <ol class="topics" start="${n + 1}">${ROADMAP.filter((t) => t.stage === s.id).map((t) => card(t, ++n)).join('')}</ol></section>`).join('')}
    <p class="more"><a href="/guide">Finished the roadmap? Practise with the interview guide ${icon('arrow')}</a></p>`,
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Data structures and algorithms roadmap', numberOfItems: ROADMAP.length, itemListElement: ROADMAP.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: SITE + hubPath(t.slug) })) }],
  };
}

export function mount(root) {
  const done = loadLessons();
  let marked = 0;
  $$('.topic', root).forEach((li) => {
    if (!li.dataset.lesson || !done.has(li.dataset.lesson)) return;
    li.classList.add('done'); $('.done-note', li).hidden = false; marked++;
  });
  if (marked) $('#roadprog', root).textContent = `You have finished the lesson for ${marked} of ${ROADMAP.length} topics.`;
}
