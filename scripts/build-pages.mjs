// Builds the site that Vercel publishes: copies web/ to dist/ and writes one HTML file for every
// address in web/js/routes.js, plus sitemap.xml, robots.txt and 404.html.
//
//   node scripts/build-pages.mjs            write dist/
//   python3 -m http.server -d dist 8000     then open http://localhost:8000
//
// Each file already holds the page's own title, description and text, so search engines and link
// previews see the lesson or question itself. When the script loads, the app takes over the same
// page and makes it interactive. Nothing here is hidden from visitors: solutions are in closed
// <details>, as they are in the app. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web'), DIST = path.join(ROOT, 'dist');
const js = (p) => import(pathToFileURL(path.join(WEB, 'js', p)).href);
const { SITE, TITLE, questionPath, preparePath } = await js('routes.js');
const { highlight } = await js('highlight.js');
const { parseSnippet } = await js('kit.js');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim();
/** At most `max` characters, cut between words: search engines show about this much. */
const clip = (s, max = 158) => { const t = text(s); return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.(]+$/, '') + '…'; };
const link = (href, label) => `<a href="${href}">${label}</a>`;
const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const block = (title, html) => `<div class="block md"><h3>${title}</h3>${html}</div>`;
const code = (src, lang) => `<div class="panel mdcode"><pre class="code" tabindex="0">${src.replace(/^\n+|\s+$/g, '').split('\n').map((ln, k) => `<div class="ln"><span class="no">${k + 1}</span><span>${highlight(ln, lang) || ' '}</span></div>`).join('')}</pre></div>`;
const table = (head, rows) => `<div class="tablewrap"><table class="mdtable"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/** Every page: { path, title, description, crumbs: [[label, path]], body, index }. */
export async function buildPages() {
  const topics = [];
  for (const f of fs.readdirSync(path.join(WEB, 'js/topics')).filter((x) => x.endsWith('.js')).sort()) topics.push((await js('topics/' + f)).default);
  const { PATTERNS } = await js('patterns-data.js');
  const { PROBLEMS } = await js('blind75-data.js');
  const { LISTS } = await js('lists.js');
  const { bySlug } = await js('progress.js');
  const { GUIDE, EXERCISE_STAGES } = await js('content-data.js');
  const parts = GUIDE.path.map((n) => GUIDE.parts.find((p) => p.n === n));
  const qsOf = (p) => p.items.filter((x) => x.type === 'question');
  const questions = parts.flatMap((p) => qsOf(p).map((q) => ({ ...q, part: p })));
  const byN = Object.fromEntries(questions.map((q) => [q.n, q]));
  const exercises = EXERCISE_STAGES.flatMap((s) => s.items);
  const lessonLinks = list(topics.map((t) => `${link(`/lessons/${t.id}`, t.title)}: ${t.tagline}`));
  const qLink = (q) => `${link(questionPath(q.n), esc(q.title))} (${q.difficulty}): ${esc(q.pattern)}`;

  const pages = [];
  const page = (p, title, description, crumbs, h1, body, index = true) => pages.push({ path: p, title, description: clip(description), crumbs, index,
    body: `<div class="thead">${crumbs.length ? `<div class="crumb">${[['Home', '/'], ...crumbs].map(([l, h]) => link(h, esc(l))).join(' › ')}</div>` : ''}<h1>${h1}</h1></div><div class="stack">${body}</div>` });

  page('/', TITLE.home, `Free, with no sign-up: ${topics.length} animated lessons in JavaScript and Python, ${questions.length} interview questions with hints and tested solutions, and ${exercises.length} exercises.`, [], 'See algorithms think.',
    `<p class="lead">Interactive, step-by-step animations of the data structures and algorithms every developer should know, with the matching JavaScript and Python code. Free, with no sign-up.</p>
    ${block('Interview prep', list([`${link('/prepare', 'Prepare first')}: ${GUIDE.topics.length} topics the questions take for granted`, `${link('/guide', 'Interview guide')}: ${questions.length} questions with hints, tests and solutions`, `${link('/exercises', 'Warm-up exercises')}: ${exercises.length} exercises with tests`, `${link('/patterns', 'Interview patterns')}: ${PATTERNS.length} patterns with templates`, link('/blind-75', 'Blind 75 tracker'), ...LISTS.map((l) => `${link(`/${l.id}`, l.name)}: every question solved and explained`), link('/big-o', 'Big-O explorer')]))}
    ${block('Lessons', lessonLinks)}`);

  for (const t of topics) {
    page(`/lessons/${t.id}`, TITLE.lesson(t), `${t.title}, step by step with animations. ${text(t.tagline)}. JavaScript and Python code, complexity and a quiz.`, [['Lessons', '/']], esc(t.title),
      `<p>${t.tagline}</p>${t.learn.map((l) => block(l.h, l.html)).join('')}
      ${block('Complexity', table(['Operation', 'Time'], t.complexity.map(([a, b]) => [a, b])))}
      ${block('Code, operation by operation', t.ops.map((o) => `<h4>${esc(o.label ?? o.id)}</h4>${code(parseSnippet(t.snippets[o.id].js).lines.join('\n'), 'js')}`).join(''))}`);
  }

  page('/patterns', TITLE.patterns, `The ${PATTERNS.length} patterns behind most coding interview questions: how to recognise each one, a JavaScript and Python template, a worked example and pitfalls.`, [], 'Interview Patterns',
    block('All patterns', list(PATTERNS.map((p) => `${link(`/patterns/${p.id}`, p.name)}: ${p.tagline}`))));
  for (const p of PATTERNS) {
    page(`/patterns/${p.id}`, TITLE.pattern(p), `${p.name}: ${text(p.tagline)}. How to recognise it, a template in JavaScript and Python, a worked example and common mistakes.`, [['Patterns', '/patterns']], p.name,
      `<p>${p.tagline}</p><p>Time ${p.time}, space ${p.space}</p>${block('Recognise it', list(p.signals))}${block('The idea', `<p>${p.idea}</p>`)}${block('JavaScript template', code(p.js, 'js'))}${block('Python template', code(p.py, 'py'))}${block('Worked example', `<ol>${p.example.map((x) => `<li>${x}</li>`).join('')}</ol>`)}${block('Watch out', list(p.pitfalls))}${p.lesson ? `<p>${link(`/lessons/${p.lesson}`, 'Watch it animated')}</p>` : ''}`);
  }

  page('/blind-75', TITLE.blind75, 'Track the Blind 75: every question with its pattern, difficulty and a one-line hint. Your progress is saved in your browser, with no sign-up.', [], 'Blind 75 Tracker',
    block('The 75 questions', table(['Question', 'Topic', 'Hint'], PROBLEMS.map((p) => { const q = questions.find((x) => questionPath(x.n) === `/questions/${p.slug}`); return [q ? link(questionPath(q.n), esc(p.title)) : esc(p.title), p.topic, p.hint]; }))));
  for (const l of LISTS) {
    const total = l.sections.flatMap((s) => s.slugs).length;
    page(`/${l.id}`, TITLE.list(l), `All ${total} questions of the ${l.name}, free: hints and 2 to 3 explained JavaScript solutions for each, and tests you run in the browser for most.`, [], l.name,
      `<p>${l.about}</p>${l.sections.map((s) => block(esc(s.name), list(s.slugs.map((x) => qLink(byN[bySlug[x].n]))))).join('')}`);
  }
  page('/big-o', TITLE.bigo, 'Plot O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ) side by side, hover to compare, and see how long each takes as the input grows.', [], 'Big-O Explorer', '<p>Plot growth curves, hover to compare them, and see how long n² really takes at a million items.</p>');
  page('/progress', TITLE.progress, 'Your progress on AlgoLab, saved in this browser.', [], 'My Progress', '<p>Loading…</p>', false);

  page('/prepare', TITLE.prepare, `${GUIDE.topics.length} short topics that coding interview questions take for granted, each with the idea in plain words, code to know by heart and quick checks.`, [], 'Prepare First',
    `${GUIDE.prepIntro.map((s) => block(esc(s.title), s.html)).join('')}${block('The topics', `<ol>${GUIDE.topics.map((t) => `<li>${link(preparePath(t.n), esc(t.title))}</li>`).join('')}</ol>`)}`);
  for (const t of GUIDE.topics) {
    page(preparePath(t.n), TITLE.prepareTopic(t), `${t.title}: ${text(t.html)}`, [['Prepare first', '/prepare']], esc(t.title),
      `<div class="block md">${t.html}</div>${block('Check yourself', t.checks.map((c) => `<details class="check"><summary>${c.q}</summary><p>${c.a}</p></details>`).join(''))}${block('You are ready when', `<p>${t.ready}</p>`)}${block('See it move', `<p>${t.see}</p>`)}${block('Now solve these, in order', list(t.practise.map((n) => qLink(byN[n]))))}`);
  }

  page('/guide', TITLE.guide, `${questions.length} of the most-asked coding interview questions, from basics to hard. Hints one at a time, tests you run in the browser, and 2 to 3 solutions each. Free.`, [], 'Interview Guide',
    parts.map((p) => block(link(`/guide/part/${p.n}`, `Part ${p.n}: ${esc(p.subtitle)}`), list(qsOf(p).map(qLink)))).join(''));
  for (const p of parts) {
    page(`/guide/part/${p.n}`, TITLE.part(p), `${p.subtitle}. ${text(p.intro)}`, [['Interview guide', '/guide']], `Part ${p.n}: ${esc(p.subtitle)}`,
      `<div class="block md">${p.intro}</div>${block('Questions in this part', list(qsOf(p).map(qLink)))}${p.items.filter((x) => x.type === 'section').map((s) => block(esc(s.title), s.html)).join('')}`);
  }
  questions.forEach((q, k) => {
    const next = questions[k + 1];
    page(questionPath(q.n), TITLE.question(q), `${q.title} (${q.difficulty}): ${text(q.statement).replace(/^Problem:\s*/, '')}`, [['Interview guide', '/guide'], [`Part ${q.part.n}`, `/guide/part/${q.part.n}`]], esc(q.title),
      `<p>${q.difficulty} · ${esc(q.pattern)}</p><article class="block md qbody qstatement">${q.statement}</article>
      ${block("What you'll learn", `<p>${q.learn}</p>`)}${block('Prepare first', list(q.topics.map((n) => link(preparePath(n), esc(GUIDE.topics[n - 1].title)))))}
      ${block('Hints', q.hints.map((h, i) => `<details class="check"><summary>Hint ${i + 1}</summary><p>${h}</p></details>`).join(''))}
      <details class="block compare md"><summary><h3>Compare ${q.approaches.length} approaches</h3></summary>${table(['Approach', 'Idea', 'Time', 'Space'], q.approaches.map(([a, b, c, d]) => [`<b>${a}</b>`, b, c, d]))}<h4>How to choose</h4><p>${q.choose}</p></details>
      <details class="block md qbody"><summary><h3>Full solution</h3></summary>${q.html}</details>
      ${next ? `<p>Next: ${qLink(next)}</p>` : ''}`);
  });

  page('/exercises', TITLE.exercises, `${exercises.length} JavaScript exercises, from reversing a string to deep merging objects. Write your answer in the browser and run the real tests. Free.`, [], 'Warm-up Exercises',
    EXERCISE_STAGES.map((s) => block(esc(s.title), `<p>${esc(s.learn)}</p>${list(s.items.map((e) => link(`/exercises/${e.id}`, esc(e.title))))}`)).join(''));
  for (const s of EXERCISE_STAGES) for (const e of s.items) {
    page(`/exercises/${e.id}`, TITLE.exercise(e), `${e.title}: ${e.directions.replace(/^-+ Directions\s*/, '')}`, [['Warm-up exercises', '/exercises']], esc(e.title),
      `${block('Directions', `<pre class="code">${esc(e.directions)}</pre>`)}${block('Hints', e.hints.map((h, i) => `<details class="check"><summary>Hint ${i + 1}</summary><p>${h}</p></details>`).join(''))}`);
  }
  return pages;
}

const shell = (body) => `<header class="top"><div class="wrap"><a class="logo" href="/"><span>AlgoLab</span></a><span class="spacer"></span><a class="navbtn" href="/guide">Questions</a><a class="navbtn" href="/patterns">Patterns</a><a class="navbtn" href="/exercises">Exercises</a></div></header><main id="view" class="wrap">${body}</main>`;

export function renderPage(template, p) {
  const url = SITE + p.path;
  const crumbs = p.crumbs.length ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...p.crumbs, [p.title.replace(/[:|].*/, '').trim(), p.path]].map(([name, at], k) => ({ '@type': 'ListItem', position: k + 1, name, item: SITE + at })) } : null;
  const head = [`<title>${esc(p.title)}</title>`, `<meta name="description" content="${esc(p.description)}">`,
    ...(p.index ? [`<link rel="canonical" href="${url}">`] : ['<meta name="robots" content="noindex">']),
    `<meta property="og:site_name" content="AlgoLab">`, `<meta property="og:type" content="website">`, `<meta property="og:title" content="${esc(p.title)}">`, `<meta property="og:description" content="${esc(p.description)}">`, `<meta property="og:url" content="${url}">`, `<meta name="twitter:card" content="summary">`,
    ...(crumbs ? [`<script type="application/ld+json">${JSON.stringify(crumbs).replace(/</g, '\\u003c')}</script>`] : [])].join('\n  ');
  // Functions, so that "$&" in a page's code is not read as a replacement pattern.
  return template.replace('<!--head-->', () => head).replace('<!--page-->', () => shell(p.body));
}

export const sitemap = (pages) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p.index).map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pages = await buildPages();
  const template = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.cpSync(WEB, DIST, { recursive: true });
  for (const p of pages) {
    const dir = path.join(DIST, p.path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), renderPage(template, p));
  }
  fs.writeFileSync(path.join(DIST, '404.html'), renderPage(template, { path: '/404', title: TITLE.missing, description: 'This page does not exist.', crumbs: [], index: false, body: `<div class="thead"><h1>Page not found</h1></div><p>${link('/guide', 'Interview questions')} · ${link('/', 'Home')}</p>` }));
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap(pages));
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`Wrote dist/: ${pages.length} pages, ${pages.filter((p) => p.index).length} in sitemap.xml`);
}
