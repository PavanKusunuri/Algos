// The frame around every page: header, menu, footer. Pure strings, so the pre-built HTML and the
// running app are identical and nothing jumps when the script takes over.
import { LOGO, icon } from './icons.js';
import { esc } from './dom.js';
import TOPICS from '../data/topics.js';
import facts from '../data/facts.js';
import roadmap from '../data/roadmap.js';

export const GROUPS = ['Data Structures', 'Algorithms', 'Patterns'];

const MAIN = [['learn', '/learn', 'Learn'], ['visualize', '/visualizations', 'Visualize'], ['interview', '/guide', 'Interview'], ['patterns', '/patterns', 'Patterns'], ['practice', '/exercises', 'Practice']];
const PREP = [['/guide', `Interview guide (${facts.questions} questions)`], ['/prepare', 'Prepare first'], ['/patterns', `Interview patterns (${facts.patterns})`], ['/exercises', `Warm-up exercises (${facts.exercises})`], ['/blind-75', 'Blind 75'], ['/neetcode-150', 'NeetCode 150'], ['/top-interview-150', 'Top Interview 150'], ['/big-o', 'Big-O explorer'], ['/progress', 'My progress']];

const current = (id, active) => (id === active ? ' aria-current="page"' : '');
const links = (items) => items.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('');

const menu = () => `<nav class="menu" id="menu" aria-label="All topics and pages" hidden><div class="wrap menucols">
  <div><p class="menuh">Roadmap</p><ul>${roadmap.stages.map((s) => `<li><a href="/learn#${s.id}">${s.title} <span class="muted">(${roadmap.topics.filter((t) => t.stage === s.id).length})</span></a></li>`).join('')}<li><a href="/learn">All topics in order</a></li><li><a href="/visualizations">All visualizations</a></li></ul>
    <p class="menuh">Interview prep</p><ul>${links(PREP)}</ul></div>
  ${GROUPS.map((g) => `<div><p class="menuh">${g}</p><ul>${TOPICS.filter((t) => t.group === g).map((t) => `<li><a href="/lessons/${t.id}">${esc(t.title)}</a></li>`).join('')}</ul></div>`).join('')}
</div></nav>`;

export const header = (active) => `<a class="skip" href="#view">Skip to content</a>
<header class="top" id="top"><div class="wrap bar1">
  <a class="logo" href="/" aria-label="AlgoLab home">${LOGO}<span>AlgoLab</span></a>
  <nav class="mainnav" aria-label="Main">${MAIN.map(([id, href, label]) => `<a href="${href}" data-nav="${id}"${current(id, active)}>${label}</a>`).join('')}</nav>
  <div class="tools">
    <button type="button" class="searchbtn" id="searchBtn" aria-haspopup="dialog">${icon('search')}<span class="lbl">Search</span><kbd>Ctrl K</kbd></button>
    <a class="iconbtn" href="/progress" aria-label="My progress">${icon('chart')}</a>
    <button type="button" class="iconbtn" id="themeBtn" aria-label="Switch between light and dark">${icon('sun')}</button>
    <button type="button" class="iconbtn" id="menuBtn" aria-expanded="false" aria-controls="menu" aria-label="Menu">${icon('menu')}</button>
  </div>
</div>${menu()}</header>`;

export const footer = () => `<footer class="sitefoot"><div class="wrap footcols">
  <div><a class="logo" href="/">${LOGO}<span>AlgoLab</span></a><p>Understand algorithms, don't just memorize them. Free, with no sign-up. Your progress stays in your browser.</p></div>
  <nav aria-label="Learn"><p class="menuh">Learn</p><ul>${links([['/learn', 'DSA roadmap'], ['/visualizations', 'Visualizations'], ['/big-o', 'Big-O explorer'], ['/prepare', 'Prepare first']])}</ul></nav>
  <nav aria-label="Practise"><p class="menuh">Practise</p><ul>${links([['/guide', 'Interview guide'], ['/patterns', 'Patterns'], ['/exercises', 'Warm-up exercises'], ['/progress', 'My progress']])}</ul></nav>
  <nav aria-label="Question lists"><p class="menuh">Question lists</p><ul>${links([['/blind-75', 'Blind 75'], ['/neetcode-150', 'NeetCode 150'], ['/top-interview-150', 'Top Interview 150']])}</ul></nav>
</div></footer>`;

/** [[label, address], ..., [label]] -> the trail at the top of a page. The last item is the page itself. */
export const crumbs = (trail) => `<nav class="crumb" aria-label="Breadcrumb"><ol>${[['Home', '/'], ...trail].map(([label, href], i, all) => (i === all.length - 1 || !href ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${href}">${esc(label)}</a></li>`)).join('')}</ol></nav>`;

export const shell = (active, body) => `${header(active)}<main id="view" class="wrap" tabindex="-1">${body}</main>${footer()}`;
