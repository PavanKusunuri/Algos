// Browser test of the built site: every lesson's operations, the player controls, the answer
// editors (JavaScript and Python), search, progress and navigation.
//
//   node scripts/build-pages.mjs && node scripts/e2e.mjs
//
// Needs Playwright with Chromium (npm install --no-save playwright). Python runs on Pyodide, which
// the site loads from a CDN: set PYODIDE_DIR to an unpacked `pyodide` npm package to test offline,
// otherwise the Python checks are reported as skipped when the CDN cannot be reached.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { console.error('Playwright is not installed: npm install --no-save playwright'); process.exit(2); }

const server = await serve(path.join(ROOT, 'dist'), 0);
const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const failures = [], skipped = [];
let passed = 0, current = '';
const check = (ok, what) => { if (ok) passed++; else failures.push(`${current}: ${what}`); };

async function open(url, { width = 1280, height = 900, storage } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  if (storage) await context.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, storage);
  const dir = process.env.PYODIDE_DIR;
  if (dir) {
    await context.route('https://cdn.jsdelivr.net/pyodide/**', (route) => {
      const file = path.join(dir, new URL(route.request().url()).pathname.split('/').pop());
      const type = file.endsWith('.mjs') || file.endsWith('.js') ? 'text/javascript' : file.endsWith('.wasm') ? 'application/wasm' : file.endsWith('.json') ? 'application/json' : 'application/octet-stream';
      return fs.existsSync(file) ? route.fulfill({ body: fs.readFileSync(file), contentType: type, headers: { 'access-control-allow-origin': '*' } }) : route.abort();
    });
  }
  const page = await context.newPage();
  page.on('pageerror', (e) => failures.push(`${current}: page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) failures.push(`${current}: console: ${m.text()}`); });
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  return page;
}
const done = (page) => page.context().close();
// The app has drawn the page for this address (the address itself changes a moment earlier).
const arrived = (page, at) => page.waitForFunction((p) => document.querySelector('#view')?.dataset.page === p, at);
const stepText = (page, id) => page.locator(`#${id} .narr .step`).textContent();

async function section(name, fn) {
  current = name;
  try { await fn(); } catch (e) { failures.push(`${name}: ${e.message.split('\n')[0]}`); }
}

await section('lessons', async () => {
  const topics = (await import(path.join(ROOT, 'web/js/data/topics.js'))).default;
  const page = await open('/');
  for (const t of topics) {
    current = `lesson ${t.id}`;
    await page.goto(`${BASE}/lessons/${t.id}`, { waitUntil: 'networkidle' });
    check(await page.locator('#lesson .stage g.n').count() > 0, 'nothing is drawn on load');
    const ops = await page.locator('#ops button').count();
    for (let i = 0; i < ops; i++) {
      const op = page.locator('#ops button').nth(i);
      const label = await op.textContent();
      await op.click();
      check(await page.locator('#lesson .pcode .ln').count() > 1, `${label}: no code is shown`);
      await page.locator('#args button[type=submit]').click();
      await page.locator('#lesson [data-act=play]').click(); // pause
      const text = await stepText(page, 'lesson');
      const total = +text.match(/of (\d+)/)?.[1];
      check(total > 1, `${label}: running it gives no steps (${text})`);
      const seen = new Set(); let highlighted = false, shows = false;
      await page.locator('#lesson [data-act=first]').click();
      for (let k = 0; k < Math.min(total || 0, 6); k++) {
        await page.locator('#lesson [data-act=next]').click();
        seen.add(await stepText(page, 'lesson'));
        highlighted ||= (await page.locator('#lesson .ln.hl').count()) > 0;
        shows ||= (await page.locator('#lesson .var:not(.none)').count()) > 0;
      }
      check(seen.size >= Math.min(total - 1, 5), `${label}: stepping forward does not move`);
      check(highlighted, `${label}: no line is highlighted`);
      check(shows, `${label}: no variables are shown`);
      const before = await stepText(page, 'lesson');
      await page.locator('#lesson [data-act=prev]').click();
      check(before !== await stepText(page, 'lesson'), `${label}: stepping back does not move`);
    }
    if (await page.locator('#data').count()) {
      current = `lesson ${t.id} own data`;
      // Using your own data works from any tab, including ones that ignore it.
      const typed = await page.locator('#data input').inputValue();
      await page.locator('#data button[type=submit]').click();
      check(await page.locator('#lesson .narr.err').count() === 0, `the data shown (${typed}) is rejected`);
      check(/step 1 of|step \d+ of/.test(await stepText(page, 'lesson')), 'using your own data does not run anything');
      await page.locator('#data [data-random]').click();
      check(await page.locator('#lesson .narr.err').count() === 0, 'random data is rejected by the lesson that made it');
      await page.locator('#data input').fill('%%%');
      await page.locator('#data button[type=submit]').click();
      check(await page.locator('#lesson .narr.err').count() === 1, 'junk input is not reported');
    }
  }
  await done(page);
});

await section('home', async () => {
  const page = await open('/');
  check(await page.locator('h1').textContent() === "Understand algorithms. Don't just memorize them.", 'headline');
  await page.locator('#heroviz [data-act=next]').click();
  check(/step \d/.test(await stepText(page, 'heroviz')), 'the hero animation has no steps');
  await page.locator('.demotabs button', { hasText: 'Merge sort' }).click();
  await page.waitForFunction(() => document.querySelector('#demolink')?.getAttribute('href') === '/lessons/sorting');
  check(await page.locator('#demo .stage g.n').count() > 3, 'the demo draws nothing');
  await page.locator('#samplehint').click();
  check(await page.locator('#samplehints li').count() === 1, 'the sample hint does not appear');
  await done(page);
});

const SOLUTION = { js: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];\n    seen.set(nums[i], i);\n  }\n}\nmodule.exports = twoSum;', py: 'def twoSum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i' };

await section('question: JavaScript', async () => {
  const page = await open('/questions/two-sum');
  check(!(await page.locator('.jssol .reveal-body').isVisible()), 'the solution is open before it is asked for');
  await page.locator('#hnext').click();
  check(await page.locator('#hints li').count() === 1, 'hints are not shown one at a time');
  await page.locator('#solve textarea').fill('function twoSum() { return []; }\nmodule.exports = twoSum;');
  await page.locator('#solve [data-act=run]').click();
  await page.locator('#solve .verdict').waitFor();
  check(await page.locator('#solve .verdict.bad').count() === 1, 'a wrong answer passes');
  await page.locator('#solve textarea').fill('function twoSum( {');
  await page.locator('#solve [data-act=run]').click();
  await page.locator('#solve .verdict.bad', { hasText: /./ }).waitFor();
  const syntax = await page.locator('#solve .results').textContent();
  check(/Syntax|Unexpected|token/i.test(syntax), `a syntax error is not explained: ${syntax.slice(0, 200)}`);
  await page.locator('#solve textarea').fill('function twoSum() { while (true) {} }\nmodule.exports = twoSum;');
  await page.locator('#solve [data-act=run]').click();
  await page.locator('#solve .verdict').waitFor({ timeout: 20000 });
  check(await page.locator('#solve .verdict.bad').count() === 1, 'an endless loop is not stopped');
  await page.locator('#solve textarea').fill(SOLUTION.js);
  await page.locator('#solve [data-act=run]').click();
  await page.locator('#solve .verdict.good').waitFor();
  check(await page.locator('#qdone').getAttribute('aria-pressed') === 'true', 'passing does not mark the question done');
  await page.locator('#solve .custom summary').click();
  await page.locator('#solve input[name=a0]').fill('[10, 20, 30]');
  await page.locator('#solve input[name=a1]').fill('50');
  await page.locator('#solve .customform button').click();
  await page.locator('#solve .results', { hasText: 'Your input' }).waitFor();
  check(/\[1,\s?2\]/.test(await page.locator('#solve .results').textContent()), 'custom input: no expected result');
  await page.reload({ waitUntil: 'networkidle' });
  check((await page.locator('#solve textarea').inputValue()).includes('seen.set'), 'the answer is not saved');

  current = 'question: walkthrough';
  await page.locator('#walkopen').click();
  await page.waitForFunction(() => /of \d+/.test(document.querySelector('#walkplayer .step')?.textContent ?? ''));
  check(await page.locator('#walkplayer .stage g.n').count() > 3, 'the walkthrough draws nothing');
  await page.locator('#walkplayer [data-act=next]').click();
  await page.locator('#walkplayer [data-act=next]').click();
  check(await page.locator('#walkplayer .ln.hl').count() === 1, 'the walkthrough highlights no line');
  await page.locator('#walkform input[name=a0]').fill('[5, 1, 4]');
  await page.locator('#walkform input[name=a1]').fill('9');
  await page.locator('#walkform button').click();
  await page.waitForFunction(() => /twoSum\(\[5,1,4\], 9\)|5/.test(document.querySelector('#walkplayer .msg')?.textContent ?? ''));
  await done(page);
});

await section('question: Python', async () => {
  const page = await open('/questions/two-sum');
  await page.locator('#solve [data-l=py]').click();
  await page.locator('#solve textarea').fill(SOLUTION.py);
  await page.locator('#solve [data-act=run]').click();
  await page.locator('#solve .verdict').waitFor({ timeout: 90000 });
  const text = await page.locator('#solve .results').textContent();
  if (/could not (be )?(download|load)/i.test(text)) { skipped.push('Python: Pyodide could not be loaded here'); return done(page); }
  check(await page.locator('#solve .verdict.good').count() === 1, `a correct Python answer fails: ${text.slice(0, 300)}`);
  await page.locator('#solve textarea').fill('def twoSum(nums, target):\n    return nums[99]');
  await page.locator('#solve [data-act=run]').click();
  await page.locator('#solve .verdict.bad').waitFor({ timeout: 90000 });
  check(/IndexError/.test(await page.locator('#solve .results').textContent()), 'a Python error is not shown');
  await page.goto(`${BASE}/lessons/twosum`, { waitUntil: 'networkidle' });
  await page.locator('#play [data-l=py]').click();
  await page.locator('#play [data-act=run]').click();
  await page.waitForFunction(() => /\[0, 1\]|Error/.test(document.querySelector('#play .out').textContent), null, { timeout: 90000 });
  check(/\[0, 1\]/.test(await page.locator('#play .out').textContent()), 'the Python playground prints nothing useful');
  await done(page);
});

await section('exercise', async () => {
  const page = await open('/exercises/reversestring');
  await page.locator('#eRun').click();
  await page.locator('#results .verdict').waitFor();
  check(await page.locator('#results .verdict.bad').count() === 1, 'the empty answer passes');
  await page.locator('#excode textarea').fill("function reverse(str) { return [...str].reverse().join(''); }\nmodule.exports = reverse;");
  await page.locator('#eRun').click();
  await page.locator('#results .verdict.good').waitFor();
  check(await page.locator('#edone').isVisible(), 'passing is not recorded');
  await page.locator('#ftabs button', { hasText: 'test.js' }).click();
  check(await page.locator('#robox pre').isVisible(), 'the test file cannot be read');
  await done(page);
});

await section('search', async () => {
  const page = await open('/');
  await page.keyboard.press('Control+k');
  await page.locator('dialog.search input').waitFor();
  await page.keyboard.type('sliding window');
  check(await page.locator('#sresults [role=option]').count() > 2, 'no results');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  const first = await page.locator('#sresults [aria-selected=true] b').textContent();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('#view').dataset.page !== '/');
  check(/sliding window/i.test(await page.locator('h1').textContent()), `Enter on "${first}" did not open it`);
  await page.keyboard.press('/');
  await page.keyboard.type('zzzzqq');
  check(await page.locator('.snone').isVisible(), 'no empty state');
  await page.keyboard.press('Escape');
  check(!(await page.locator('dialog.search').isVisible()), 'Escape does not close search');
  await done(page);
});

await section('navigation and progress', async () => {
  const page = await open('/');
  await page.locator('.mainnav a', { hasText: 'Learn' }).click();
  await arrived(page, '/learn');
  await page.locator('.topic h3 a', { hasText: /^Arrays$/ }).click();
  await arrived(page, '/learn/arrays');
  check(await page.locator('.crumb li').count() >= 3, 'no breadcrumb');
  await page.goBack();
  await arrived(page, '/learn');
  check((await page.title()).includes('roadmap'), 'Back does not restore the page');
  await page.goto(`${BASE}/guide`, { waitUntil: 'networkidle' });
  await page.locator('#glist .chk').first().click();
  check(await page.locator('#d-done').textContent() === '1', 'the guide does not count a tick');
  await page.locator('#gf button', { hasText: 'Hard' }).click();
  check(await page.locator('#glist .qrow:visible .diff-easy').count() === 0, 'the difficulty filter lets easy questions through');
  await page.locator('#gf button', { hasText: 'All' }).click();
  await page.goto(`${BASE}/progress`, { waitUntil: 'networkidle' });
  check(/\b1\b/.test(await page.locator('#dtotals .bignum b').textContent()), 'progress does not show the tick');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#dexport').click()]);
  check(JSON.parse(fs.readFileSync(await download.path(), 'utf8')).solved.length === 1, 'the backup is wrong');
  await page.locator('#themeBtn').click();
  check(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'the theme does not switch');
  await page.reload({ waitUntil: 'networkidle' });
  check(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'the theme is forgotten');
  await page.goto(`${BASE}/#/guide/q/1`, { waitUntil: 'networkidle' });
  check(new URL(page.url()).pathname === '/questions/two-sum', 'an old address does not redirect');
  await done(page);
});

await section('mobile', async () => {
  const page = await open('/', { width: 360, height: 780 });
  await page.locator('#menuBtn').click();
  check(await page.locator('#menu').isVisible(), 'the menu does not open');
  await page.keyboard.press('Escape');
  check(!(await page.locator('#menu').isVisible()), 'Escape does not close the menu');
  for (const url of ['/', '/learn', '/learn/trees', '/visualizations', '/lessons/bst', '/questions/lru-cache', '/guide', '/patterns/dp', '/exercises/linkedlist', '/progress', '/big-o', '/blind-75', '/neetcode-150', '/prepare/graphs', '/guide/part/1']) {
    current = `mobile ${url}`;
    await page.goto(BASE + url, { waitUntil: 'networkidle' });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(over <= 0, `scrolls sideways by ${over}px`);
  }
  await done(page);
});

await browser.close();
server.close();
console.log(`${passed} checks passed, ${failures.length} failed${skipped.length ? `, skipped: ${skipped.join('; ')}` : ''}`);
for (const f of failures.slice(0, 60)) console.log(`  ✗ ${f}`);
process.exit(failures.length ? 1 : 0);
