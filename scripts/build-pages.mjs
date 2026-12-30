// Builds the site that Vercel publishes: generates web/js/data/, copies web/ to dist/ and writes one
// HTML file for every address, plus sitemap.xml, robots.txt and 404.html.
//
//   node scripts/build-pages.mjs     write dist/
//   node scripts/serve.mjs           then open http://localhost:8000
//
// Each file is drawn by the same view() the app uses (see web/js/router-table.js), so search engines
// and link previews see the lesson or question itself, and nothing moves when the script takes over.
// No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeData } from './build-data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web'), DIST = path.join(ROOT, 'dist');
const js = (p) => import(pathToFileURL(path.join(WEB, 'js', p)).href);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Every address that has a page. */
export async function allPaths() {
  const { questionPath, preparePath } = await js('routes.js');
  const { PATTERNS } = await js('patterns-data.js');
  const { ROADMAP, hubPath } = await js('roadmap-data.js');
  const { LISTS } = await js('lists.js');
  const guide = (await js('data/guide.js')).default;
  const topics = (await js('data/topics.js')).default;
  const exercises = (await js('data/exercises.js')).default.flatMap((s) => s.items);
  return ['/', '/learn', ...ROADMAP.map((t) => hubPath(t.slug)), '/visualizations', ...topics.map((t) => `/lessons/${t.id}`),
    '/patterns', ...PATTERNS.map((p) => `/patterns/${p.id}`), '/blind-75', ...LISTS.map((l) => `/${l.id}`), '/big-o', '/progress',
    '/prepare', ...guide.topics.map((t) => preparePath(t.n)), '/guide', ...guide.parts.map((p) => `/guide/part/${p.n}`),
    ...guide.parts.flatMap((p) => p.questions).map(questionPath), '/exercises', ...exercises.map((e) => `/exercises/${e.id}`)];
}

/** Every page: { path, title, description, active, html, crumbs, ld, index }. Run writeData() first. */
export async function buildPages() {
  const { resolve } = await js('router-table.js');
  const pages = [];
  for (const at of await allPaths()) {
    const found = await resolve(at);
    if (!found) throw new Error(`build-pages: no page for ${at}`);
    // "My progress" is different for everyone and empty for a search engine.
    pages.push({ path: at, ...found.page, index: at !== '/progress' });
  }
  return pages;
}

/* ---------- module preloads: fetch a page's scripts together instead of one import at a time ---------- */
const imports = new Map();
function importsOf(file) {
  if (!imports.has(file)) {
    const source = fs.readFileSync(file, 'utf8');
    imports.set(file, [...source.matchAll(/^(?:import|export)\s[^'"\n]*?from\s*'(\.[^']+)'|^import\s*'(\.[^']+)'/gm)].map((m) => path.resolve(path.dirname(file), m[1] ?? m[2])));
  }
  return imports.get(file);
}
function graph(files) {
  const seen = new Set();
  const walk = (f) => { if (seen.has(f)) return; seen.add(f); importsOf(f).forEach(walk); };
  files.forEach(walk);
  return [...seen];
}

/** The modules the app will import for an address. */
async function modulesFor(at) {
  const { match } = await js('router-table.js');
  const hit = match(at);
  const file = (p) => path.join(WEB, 'js', p);
  const roots = [file('app.js')];
  if (hit) {
    roots.push(file(hit.importPage.toString().match(/import\(['"]\.\/([^'"]+)['"]\)/)[1]));
    const [, kind, id] = at.split('/');
    if (kind === 'lessons') roots.push(file(`topics/${id}.js`));
    if (kind === 'exercises' && id) roots.push(file(`data/ex/${id}.js`));
    if (kind === 'questions') roots.push(file(`data/q/${(await js('routes.js')).questionNumber(id)}.js`));
    if (kind === 'guide' && id === 'part') roots.push(file(`data/parts/${at.split('/')[3]}.js`));
    if (kind === 'patterns' && id) roots.push(file(`data/q/${(await js('pattern-guides.js')).GUIDES[id].example}.js`));
  }
  return graph(roots).filter((f) => f !== file('app.js')).map((f) => '/' + path.relative(WEB, f).split(path.sep).join('/'));
}

export async function renderPage(template, p, { SITE, shell, structuredData, ldJSON }) {
  const url = SITE + p.path;
  const image = `${SITE}/og.png`;
  const head = [`<title>${esc(p.title)}</title>`, `<meta name="description" content="${esc(p.description)}">`,
    ...(p.index ? [`<link rel="canonical" href="${url}">`] : ['<meta name="robots" content="noindex">']),
    '<meta property="og:site_name" content="AlgoLab">', `<meta property="og:type" content="${p.path === '/' ? 'website' : 'article'}">`,
    `<meta property="og:title" content="${esc(p.title)}">`, `<meta property="og:description" content="${esc(p.description)}">`, `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="AlgoLab: understand algorithms, don\'t just memorize them">',
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:title" content="${esc(p.title)}">`, `<meta name="twitter:description" content="${esc(p.description)}">`, `<meta name="twitter:image" content="${image}">`,
    // The page is already drawn from HTML and CSS, so its scripts should not compete with them.
    ...(await modulesFor(p.path)).map((m) => `<link rel="modulepreload" href="${m}" fetchpriority="low">`),
    ...structuredData(p).map((d) => `<script type="application/ld+json">${ldJSON(d)}</script>`)].join('\n  ');
  const kind = p.path.split('/')[1] || 'home';
  const body = shell(p.active, p.html).replace('<main id="view" class="wrap" tabindex="-1">', `<main id="view" class="wrap" tabindex="-1" data-page="${p.path}" data-kind="${kind}">`);
  // Functions, so that "$&" in a page's code is not read as a replacement pattern.
  return template.replace('<!--head-->', () => head).replace('<!--page-->', () => body);
}

export const sitemap = (pages, SITE) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p.index).map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`;

export async function build() {
  await writeData();
  const tools = { SITE: (await js('routes.js')).SITE, shell: (await js('ui/layout.js')).shell, ...(await js('seo.js')) };
  const { notFound } = await js('router-table.js');
  const pages = await buildPages();
  const template = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.cpSync(WEB, DIST, { recursive: true });
  for (const p of pages) {
    const dir = path.join(DIST, p.path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), await renderPage(template, p, tools));
  }
  // The 404 page is served for any unknown address, so the app must be free to draw its own.
  const missing = await renderPage(template, { path: '/404', ...notFound(''), html: notFound('').html.replace(' at <code></code>', ' here'), index: false }, tools);
  fs.writeFileSync(path.join(DIST, '404.html'), missing.replace(' data-page="/404"', ''));
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap(pages, tools.SITE));
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${tools.SITE}/sitemap.xml\n`);
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pages = await build();
  console.log(`Wrote dist/: ${pages.length} pages, ${pages.filter((p) => p.index).length} in sitemap.xml`);
}
