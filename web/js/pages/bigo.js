// The Big-O explorer: growth curves and what they mean in real time.
import { $ } from '../ui/dom.js';
import { crumbs } from '../ui/layout.js';
import { TITLE } from '../routes.js';

const CURVES = [
  { k: '1', name: 'O(1)', f: () => 1, c: 'var(--g1)' },
  { k: 'log', name: 'O(log n)', f: (n) => Math.log2(Math.max(n, 1)), c: 'var(--g2)' },
  { k: 'n', name: 'O(n)', f: (n) => n, c: 'var(--g3)' },
  { k: 'nlog', name: 'O(n log n)', f: (n) => n * Math.log2(Math.max(n, 1)), c: 'var(--g4)' },
  { k: 'n2', name: 'O(n²)', f: (n) => n * n, c: 'var(--g5)' },
  { k: '2n', name: 'O(2ⁿ)', f: (n) => Math.pow(2, n), c: 'var(--g6)' },
];
const human = (x) => (x >= 1e21 ? '∞' : x >= 1e15 ? x.toExponential(1) : x >= 1e9 ? (x / 1e9).toFixed(1) + 'B' : x >= 1e6 ? (x / 1e6).toFixed(1) + 'M' : x >= 1e4 ? (x / 1e3).toFixed(0) + 'K' : Math.round(x).toLocaleString());
const time = (ops) => { const s = ops / 1e9; return s < 1e-6 ? '< 1 µs' : s < 1e-3 ? (s * 1e6).toFixed(0) + ' µs' : s < 1 ? (s * 1e3).toFixed(1) + ' ms' : s < 60 ? s.toFixed(1) + ' s' : s < 3600 ? (s / 60).toFixed(0) + ' min' : s < 86400 * 365 ? (s / 3600).toFixed(0) + ' h' : s < 86400 * 365 * 1e6 ? (s / 86400 / 365).toFixed(0) + ' years' : 'longer than the universe'; };

export const load = async () => ({});

export function view() {
  return {
    title: TITLE.bigo,
    description: 'Plot O(1), O(log n), O(n), O(n log n), O(n²) and O(2ⁿ) side by side, hover to compare, and see how long each takes as the input grows.',
    active: 'learn',
    crumbs: [['Big-O explorer', '/big-o']],
    html: `
  ${crumbs([['Learn', '/learn'], ['Big-O explorer']])}
  <header class="thead"><h1>Big-O explorer</h1><p>How the cost of an algorithm grows as its input grows. Toggle curves, change the range, and see how long each would take in real time.</p></header>
  <div class="cols2">
    <div class="stack">
      <div class="block"><h2 class="h3">Growth curves</h2><div class="bigo-key" id="key"></div><div class="bigo-chart"><svg id="chart" viewBox="0 0 700 360" role="img" aria-label="Growth curves of O(1), O(log n), O(n), O(n log n), O(n squared) and O(2 to the n). The table below gives the values."></svg></div>
        <p class="note">Chart shows n = 1…<span id="nmax">12</span>. Hover the chart to read values. Curves are clipped at the top — the steep ones leave the picture quickly, which is the point.</p>
        <div class="row" style="margin-top:8px"><label class="field"><span>Chart n up to</span><input id="nrange" type="range" min="4" max="30" value="12"></label></div></div>
      <div class="block"><h2 class="h3">What it means in real time</h2><p>Pick an input size and see how many basic steps each growth rate needs — and how long that takes on a machine doing a billion steps per second.</p>
        <div class="row"><label class="field"><span>Input size n</span><input id="nlog" type="range" min="0" max="60" value="30"><b id="nval" class="mono"></b></label></div>
        <div class="tablewrap" tabindex="0" role="region" aria-label="Steps and time for this input size"><table class="big" id="tbl"></table></div></div>
    </div>
    <div class="stack">
      <div class="block"><h2 class="h3">Cheat-sheet</h2><table class="cx">
        <tr><td><code>O(1)</code> array index, hash lookup</td><td>constant</td></tr>
        <tr><td><code>O(log n)</code> binary search, BST, heap</td><td>halving</td></tr>
        <tr><td><code>O(n)</code> scan a list</td><td>linear</td></tr>
        <tr><td><code>O(n log n)</code> merge sort, quick sort</td><td>good sort</td></tr>
        <tr><td><code>O(n²)</code> bubble sort, nested loops</td><td>quadratic</td></tr>
        <tr><td><code>O(2ⁿ)</code> naive Fibonacci, subsets</td><td>explosive</td></tr></table></div>
      <div class="block"><h2 class="h3">How to read code</h2><ul><li>One loop over the input → <b>O(n)</b></li><li>Loop inside a loop → <b>O(n²)</b></li><li>Throw away half each step → <b>O(log n)</b></li><li>Two recursive calls on n−1 → <b>O(2ⁿ)</b></li><li>Drop constants and small terms: <code>3n + 10</code> is just <b>O(n)</b>.</li></ul></div>
    </div>
  </div>`,
  };
}

export function mount(root) {
  const svg = $('#chart', root), key = $('#key', root);
  const on = new Set(CURVES.map((c) => c.k));
  key.innerHTML = CURVES.map((c) => `<label><input type="checkbox" data-k="${c.k}" checked><i style="background:${c.c}"></i>${c.name}</label>`).join('');
  let nmax = 12, hover = null;
  const W = 700, H = 360, L = 46, B = 34, T = 14, R = 14;
  function draw() {
    const x = (n) => L + ((n - 1) / (nmax - 1)) * (W - L - R), ymax = nmax * 4, y = (v) => H - B - Math.min(v / ymax, 1.05) * (H - B - T);
    let s = `<defs><clipPath id="cp"><rect x="${L}" y="${T - 4}" width="${W - L - R}" height="${H - B - T + 4}"/></clipPath></defs>`;
    for (let i = 0; i <= 4; i++) { const yy = H - B - (i / 4) * (H - B - T); s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="${L - 8}" y="${yy + 4}" fill="var(--faint)" font-size="11" text-anchor="end" font-family="var(--mono)">${Math.round((ymax * i) / 4)}</text>`; }
    for (let n = 1; n <= nmax; n += Math.ceil(nmax / 8)) s += `<text x="${x(n)}" y="${H - 12}" fill="var(--faint)" font-size="11" text-anchor="middle" font-family="var(--mono)">${n}</text>`;
    s += `<text x="${W / 2}" y="${H - 1}" fill="var(--mute)" font-size="11" text-anchor="middle">input size n →</text><text x="12" y="${T + 10}" fill="var(--mute)" font-size="11" transform="rotate(-90 12 ${H / 2})" text-anchor="middle">steps</text><g clip-path="url(#cp)">`;
    for (const c of CURVES) { if (!on.has(c.k)) continue; let d = ''; for (let n = 1; n <= nmax; n += .25) d += (d ? 'L' : 'M') + x(n).toFixed(1) + ' ' + y(c.f(n)).toFixed(1); s += `<path d="${d}" fill="none" stroke="${c.c}" stroke-width="3" stroke-linecap="round"/>`; }
    s += '</g>';
    if (hover) {
      const n = hover; s += `<line x1="${x(n)}" x2="${x(n)}" y1="${T}" y2="${H - B}" stroke="var(--faint)" stroke-dasharray="4 4"/>`;
      let ty = T + 16; s += `<rect x="${x(n) > W - 170 ? x(n) - 164 : x(n) + 8}" y="${T}" width="156" height="${CURVES.filter((c) => on.has(c.k)).length * 18 + 26}" rx="8" fill="var(--card)" stroke="var(--line)"/><text x="${(x(n) > W - 170 ? x(n) - 164 : x(n) + 8) + 10}" y="${ty}" fill="var(--ink)" font-size="12" font-weight="700" font-family="var(--mono)">n = ${n}</text>`;
      for (const c of CURVES) if (on.has(c.k)) { ty += 18; s += `<text x="${(x(n) > W - 170 ? x(n) - 164 : x(n) + 8) + 10}" y="${ty}" fill="${c.c}" font-size="12" font-family="var(--mono)">${c.name}: ${human(c.f(n))}</text>`; }
    }
    svg.innerHTML = s; root.querySelector('#nmax').textContent = nmax;
  }
  svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W; hover = Math.max(1, Math.min(nmax, Math.round(1 + ((px - L) / (W - L - R)) * (nmax - 1)))); draw(); });
  svg.addEventListener('pointerleave', () => { hover = null; draw(); });
  key.addEventListener('change', (e) => { e.target.checked ? on.add(e.target.dataset.k) : on.delete(e.target.dataset.k); draw(); });
  root.querySelector('#nrange').addEventListener('input', (e) => { nmax = +e.target.value; draw(); });
  const tbl = root.querySelector('#tbl'), nlog = root.querySelector('#nlog'), nval = root.querySelector('#nval');
  function table() {
    const n = Math.round(Math.pow(10, nlog.value / 10)); nval.textContent = n.toLocaleString();
    tbl.innerHTML = '<tr><th>growth</th><th>steps</th><th>@ 1 billion steps/s</th></tr>' + CURVES.map((c) => { const v = c.k === '2n' ? (n > 1000 ? Infinity : Math.pow(2, n)) : c.f(n); return `<tr><td style="color:${c.c}">${c.name}</td><td>${human(v)}</td><td>${time(v)}</td></tr>`; }).join('');
  }
  nlog.addEventListener('input', table); table(); draw();
}
