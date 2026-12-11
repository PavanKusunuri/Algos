(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NS = 'http://www.w3.org/2000/svg';
  const LEGENDS = {
    bars: [['compare', 'being compared'], ['swap', 'just changed'], ['pivot', 'pivot'], ['active', 'current range'], ['done', 'final position']],
    grid: [['compare', 'inputs to this step'], ['active', 'current cell'], ['swap', 'just updated'], ['done', 'result / answer path']],
    graph: [['active', 'current node'], ['queued', 'discovered / waiting'], ['done', 'finished'], ['compare', 'edge being examined'], ['tree', 'edge kept'], ['skip', 'edge ignored']],
  };
  const COLORS = { compare: 'var(--c-compare)', swap: 'var(--c-swap)', pivot: 'var(--c-pivot)', active: 'var(--c-queued)', done: 'var(--c-done)', queued: 'var(--c-queued)', tree: 'var(--c-tree)', skip: 'var(--c-swap)', dim: 'var(--c-dim)' };

  let algo = null, frames = [], pos = 0, timer = null, exIndex = 0, examples = [];

  // ---------- menu ----------
  const menu = $('menu');
  let lastGroup = '';
  window.ALGOS.forEach((a) => {
    if (a.group !== lastGroup) { const h = document.createElement('h3'); h.textContent = a.group; menu.appendChild(h); lastGroup = a.group; }
    const b = document.createElement('button'); b.textContent = a.title; b.dataset.id = a.id;
    b.addEventListener('click', () => select(a.id, true));
    menu.appendChild(b);
  });

  function select(id, updateHash) {
    algo = window.ALGOS.find((a) => a.id === id) || window.ALGOS[0];
    if (updateHash) { try { history.replaceState(null, '', '#' + algo.id); } catch (e) { /* sandboxed frame: ignore */ } }
    menu.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === algo.id)));
    $('title').textContent = algo.title; $('about').textContent = algo.about;
    $('time').textContent = algo.time; $('space').textContent = algo.space;
    $('guide').href = (location.protocol === 'file:' ? '../interview-guide/' : 'https://github.com/PavanKusunuri/Algos/blob/master/interview-guide/') + algo.guide;
    $('code').innerHTML = algo.code.map((l, i) => `<li data-i="${i}">${esc(l)}</li>`).join('') || '';
    $('example').style.display = ''; exIndex = 0; examples = algo.examples();
    load(0);
  }

  function load(i) {
    stop();
    const params = examples[i % examples.length];
    frames = Array.from(algo.gen(params));
    pos = 0;
    const scrub = $('scrub'); scrub.max = frames.length - 1;
    const type = frames[0].type;
    $('legend').innerHTML = (algo.legend || LEGENDS[type]).map(([c, t]) => `<span><i style="background:${COLORS[c]}"></i>${t}</span>`).join('');
    show();
  }

  // ---------- rendering ----------
  function show() {
    const f = frames[pos];
    const stage = $('stage');
    if (f.type === 'bars') stage.innerHTML = renderBars(f);
    else if (f.type === 'grid') stage.innerHTML = renderGrid(f);
    else { stage.innerHTML = ''; stage.appendChild(renderGraph(f)); }
    $('aux').innerHTML = (f.aux || []).map((g) => `<div class="grp"><div class="nm">${esc(g.name)}</div><div class="chips">${
      g.items.length ? g.items.map((it) => { const o = typeof it === 'object' ? it : { t: it, cls: '' }; return `<span class="chip ${o.cls || ''}" ${o.cls ? `style="${chipStyle(o.cls)}"` : ''}>${esc(o.t)}</span>`; }).join('') : '<span class="chip empty">empty</span>'}</div></div>`).join('');
    $('caption').textContent = f.cap || '';
    $('scrub').value = pos; $('count').textContent = `${pos + 1} / ${frames.length}`;
    document.querySelectorAll('#code li').forEach((li) => li.classList.toggle('on', Number(li.dataset.i) === f.line));
    const on = document.querySelector('#code li.on');
    if (on) { const box = $('code'); if (box.scrollHeight > box.clientHeight) on.scrollIntoView({ block: 'nearest' }); }
  }
  function chipStyle(c) {
    const map = { done: 'background:var(--c-done);color:#fff;border-color:var(--c-done)', compare: 'background:var(--c-compare);color:#fff;border-color:var(--c-compare)', dim: 'opacity:.4;text-decoration:line-through', active: 'background:var(--c-queued);color:#fff', swap: 'background:var(--c-swap);color:#fff' };
    return map[c] || '';
  }

  function renderBars(f) {
    const max = Math.max(...f.arr, 1);
    return `<div class="bars">${f.arr.map((v, i) => `<div class="bar ${f.cls[i] || ''}" style="height:${Math.max(8, (v / max) * 100)}%">${v}</div>`).join('')}</div>`;
  }

  function renderGrid(f) {
    const cols = Math.max(...f.rows.map((r) => r.cells.length)) + 1;
    const hasLabel = f.rows.some((r) => r.label);
    let html = `<div class="grid" style="grid-template-columns:${hasLabel ? 'auto ' : ''}repeat(${cols - 1},minmax(34px,auto))">`;
    f.rows.forEach((r) => {
      if (hasLabel) html += `<div class="rl">${esc(r.label)}</div>`;
      r.cells.forEach((c) => (html += `<div class="cell ${c.cls || ''}">${esc(c.t)}</div>`));
      for (let k = r.cells.length; k < cols - 1; k++) html += '<div></div>';
    });
    return html + '</div>';
  }

  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v)); if (parent) parent.appendChild(e); return e; }
  function renderGraph(f) {
    const G = f.G, R = 20;
    const svg = el('svg', { viewBox: '0 0 640 340', class: 'graph', role: 'img', 'aria-label': 'Graph' });
    const defs = el('defs', {}, svg);
    if (G.directed) {
      const m = el('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0 0L10 5L0 10z', fill: 'context-stroke' }, m);
    }
    const pos = {}; G.nodes.forEach((n) => (pos[n.id] = n));
    G.edges.forEach((e) => {
      const a = pos[e.a], b = pos[e.b];
      const key = G.directed ? `${e.a}>${e.b}` : [e.a, e.b].sort().join('-');
      const cls = f.edges[key] || '';
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const x1 = a.x + ux * R, y1 = a.y + uy * R, x2 = b.x - ux * (R + (G.directed ? 4 : 0)), y2 = b.y - uy * (R + (G.directed ? 4 : 0));
      const line = el('line', { x1, y1, x2, y2, class: 'edge ' + cls }, svg);
      if (G.directed) line.setAttribute('marker-end', 'url(#arr)');
      if (e.w !== undefined) { const t = el('text', { x: (a.x + b.x) / 2 + (-uy * 12), y: (a.y + b.y) / 2 + (ux * 12) + 4, class: 'wt' }, svg); t.textContent = e.w; }
    });
    G.nodes.forEach((n) => {
      const g = el('g', { class: 'node ' + (f.nodes[n.id] || '') }, svg);
      el('circle', { cx: n.x, cy: n.y, r: R }, g);
      const t = el('text', { x: n.x, y: n.y, class: 'id' }, g); t.textContent = n.t !== undefined ? n.t : n.id;
      if (f.labels && f.labels[n.id] !== undefined) { const l = el('text', { x: n.x, y: n.y - R - 8, class: 'lab' }, g); l.textContent = f.labels[n.id]; }
    });
    return svg;
  }

  // ---------- playback ----------
  const delay = () => [1800, 1200, 800, 500, 300, 150][Number($('speed').value) - 1];
  function stop() { clearTimeout(timer); timer = null; const p = $('play'); p.textContent = '▶ Play'; p.setAttribute('aria-label', 'Play'); }
  function tick() { if (pos < frames.length - 1) { pos++; show(); timer = setTimeout(tick, delay()); } else stop(); }
  function play() {
    if (timer) return stop();
    if (pos >= frames.length - 1) { pos = 0; show(); }
    const p = $('play'); p.textContent = '❚❚ Pause'; p.setAttribute('aria-label', 'Pause');
    timer = setTimeout(tick, delay());
  }
  const go = (n) => { stop(); pos = Math.max(0, Math.min(frames.length - 1, n)); show(); };

  $('play').onclick = play;
  $('next').onclick = () => go(pos + 1); $('prev').onclick = () => go(pos - 1);
  $('first').onclick = () => go(0); $('last').onclick = () => go(frames.length - 1);
  $('scrub').oninput = (e) => go(Number(e.target.value));
  $('example').onclick = () => { exIndex++; if (algo.random && exIndex % (examples.length + 1) >= examples.length) examples = algo.examples(); load(exIndex); };
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
    if (e.key === 'ArrowRight') { go(pos + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(pos - 1); e.preventDefault(); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { play(); e.preventDefault(); }
  });
  window.addEventListener('hashchange', () => select(location.hash.slice(1), false));
  select(location.hash.slice(1) || window.ALGOS[0].id, false);
})();
