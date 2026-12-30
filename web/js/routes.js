// Every address on the site, in one place. The pages link with these, scripts/build-content.mjs
// uses them for links inside the guide, and scripts/build-pages.mjs writes one HTML file per
// address (plus sitemap.xml), so search engines and shared links reach the right page.
import { CATALOG } from './progress.js';

export const SITE = 'https://algolab-mu.vercel.app';

// Addresses of the "Prepare first" topics, in topic order. Change a title freely, but keep its
// address: people and search engines have saved it.
export const PREP_SLUGS = ['time-and-space-complexity', 'characters-and-strings', 'arrays-in-place', 'hash-maps-and-sets', 'sorting-and-comparators', 'two-pointers', 'sliding-window', 'prefix-sums', 'binary-search', 'stacks', 'intervals-and-greedy', 'matrices', 'recursion-and-backtracking', 'linked-lists', 'trees', 'heaps', 'graphs', 'dynamic-programming', 'digits-and-bits', 'design-and-tries'];

const SLUG = Object.fromEntries(CATALOG.filter((c) => c.n).map((c) => [c.n, c.slug]));
const NUMBER = Object.fromEntries(Object.entries(SLUG).map(([n, slug]) => [slug, +n]));

export const questionPath = (n) => `/questions/${SLUG[n]}`;
export const questionNumber = (slug) => (Object.hasOwn(NUMBER, slug) ? NUMBER[slug] : null);
export const preparePath = (n) => `/prepare/${PREP_SLUGS[n - 1]}`;
export const prepareNumber = (slug) => PREP_SLUGS.indexOf(slug) + 1 || null;

/** '/lessons/array/' -> '/lessons/array' */
export const cleanPath = (p) => p.replace(/\/(index\.html)?$/, '') || '/';

/** Addresses from before the site had real ones ('#/guide/q/1'), so old bookmarks keep working. */
export function fromHash(hash) {
  const [kind, id, arg] = hash.replace(/^#\/?/, '').split('/');
  if (kind === 't' && id) return `/lessons/${id}`;
  if (kind === 'pattern' && id) return `/patterns/${id}`;
  if (kind === 'exercise' && id) return `/exercises/${id}`;
  if (kind === 'prepare' && id) return PREP_SLUGS[id - 1] ? preparePath(+id) : '/prepare';
  if (kind === 'guide' && id === 'q') return SLUG[arg] ? questionPath(+arg) : '/guide';
  if (kind === 'guide' && id === 'part') return `/guide/part/${arg}`;
  return { blind75: '/blind-75', bigo: '/big-o', patterns: '/patterns', prepare: '/prepare', guide: '/guide', exercises: '/exercises', progress: '/progress' }[kind] ?? '/';
}

// Page titles, shared by the app and the pre-built HTML so both always say the same thing.
export const TITLE = {
  home: 'AlgoLab: learn data structures and algorithms with animations',
  lesson: (t) => `${t.title}: animated lesson with code | AlgoLab`,
  patterns: '28 coding interview patterns, with templates | AlgoLab',
  pattern: (p) => `${p.name} pattern: signals, template, example | AlgoLab`,
  blind75: 'Blind 75 tracker with hints | AlgoLab',
  list: (l) => `${l.name}: every question solved and explained | AlgoLab`,
  bigo: 'Big-O explorer: compare time complexities | AlgoLab',
  progress: 'My progress | AlgoLab',
  prepare: 'What to know before coding interview questions | AlgoLab',
  prepareTopic: (t) => `${t.title}: what to know first | AlgoLab`,
  guide: 'Coding interview guide: questions, hints and solutions | AlgoLab',
  part: (p) => `Part ${p.n}: ${p.subtitle} | AlgoLab`,
  question: (q) => `${q.title}: hints, solutions and complexity | AlgoLab`,
  exercises: 'Coding exercises you run in the browser | AlgoLab',
  exercise: (e) => `${e.title}: JavaScript exercise with tests | AlgoLab`,
  learn: 'Data structures and algorithms roadmap | AlgoLab',
  topic: (t) => `${t.name}: explanation, code and practice | AlgoLab`,
  visualizations: 'Algorithm and data structure visualizations | AlgoLab',
  missing: 'Page not found | AlgoLab',
};
