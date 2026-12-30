// Every kind of page, in one table. The app and scripts/build-pages.mjs both read it, so a page is
// drawn by the same code whether it was pre-built or opened by clicking a link.
//
// Each page module in pages/ exports:
//   load(params)     -> the data the page needs, or null when there is no such page
//   view(data)       -> { title, description, active, html, crumbs?, ld? }   (no user state in here)
//   mount(root,data) -> makes it interactive and returns a cleanup function
const PAGES = [
  [/^\/$/, () => import('./pages/home.js')],
  [/^\/learn$/, () => import('./pages/roadmap.js')],
  [/^\/learn\/([\w-]+)$/, () => import('./pages/topic.js'), ['slug']],
  [/^\/visualizations$/, () => import('./pages/visualizations.js')],
  [/^\/lessons\/([\w-]+)$/, () => import('./pages/lesson.js'), ['id']],
  [/^\/patterns$/, () => import('./pages/patterns.js')],
  [/^\/patterns\/([\w-]+)$/, () => import('./pages/pattern.js'), ['id']],
  [/^\/blind-75$/, () => import('./pages/blind75.js')],
  [/^\/(neetcode-150|top-interview-150)$/, () => import('./pages/list.js'), ['id']],
  [/^\/big-o$/, () => import('./pages/bigo.js')],
  [/^\/progress$/, () => import('./pages/progress.js')],
  [/^\/prepare$/, () => import('./pages/prepare.js')],
  [/^\/prepare\/([\w-]+)$/, () => import('./pages/prepare.js'), ['slug']],
  [/^\/guide$/, () => import('./pages/guide.js')],
  [/^\/guide\/part\/(\d+)$/, () => import('./pages/part.js'), ['n']],
  [/^\/questions\/([\w-]+)$/, () => import('./pages/question.js'), ['slug']],
  [/^\/exercises$/, () => import('./pages/exercises.js')],
  [/^\/exercises\/([\w-]+)$/, () => import('./pages/exercise.js'), ['id']],
];

/** '/lessons/array' -> { importPage, params } or null. */
export function match(path) {
  for (const [re, importPage, names = []] of PAGES) {
    const m = path.match(re);
    if (m) return { importPage, params: Object.fromEntries(names.map((n, i) => [n, m[i + 1]])) };
  }
  return null;
}

/** The page for an address: { module, data, page }, or null when there is none. */
export async function resolve(path) {
  const hit = match(path);
  if (!hit) return null;
  const module = await hit.importPage();
  const data = await module.load(hit.params);
  return data ? { module, data, page: module.view(data) } : null;
}

export const notFound = (path = '') => ({
  title: 'Page not found | AlgoLab', description: 'This page does not exist.', active: '',
  html: `<div class="thead"><h1>Page not found</h1><p>There is nothing at <code>${path.replace(/[&<>"]/g, '')}</code>.</p></div><div class="actions"><a class="btn" href="/learn">Open the roadmap</a><a class="btn ghost" href="/guide">Interview questions</a><a class="btn ghost" href="/">Home</a></div>`,
});
