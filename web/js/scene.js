// A tiny retained-mode SVG scene graph with tweening.
// A "scene" is plain data: {w,h,nodes:[{id,shape,x,y,w,h,text,sub,cls,fx,fy,dir,anchor,fs}],edges:[{id,a,b,cls,arrow,bend,label}]}
// Calling Scene.set(scene) morphs the previous scene into the new one: same id => it glides there.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

function boundary(shape, c, tx, ty) {
  const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy) || 1;
  if (shape === 'circle') { const r = c.w / 2; return [c.x + dx / d * r, c.y + dy / d * r]; }
  const hw = c.w / 2, hh = c.h / 2;
  const t = Math.min(hw / (Math.abs(dx) || 1e-9), hh / (Math.abs(dy) || 1e-9), 1);
  return [c.x + dx * t, c.y + dy * t];
}

export class Scene {
  constructor(svg) {
    this.svg = svg; svg.textContent = '';
    this.gE = el('g', {}, svg); this.gN = el('g', {}, svg);
    this.nodes = new Map(); this.edges = new Map();
    this.vb = { w: 860, h: 300 }; this.vbFrom = this.vb; this.vbTo = this.vb;
    this.raf = 0; this.t0 = 0; this.dur = 0;
    this.#vb();
  }
  #vb() { this.svg.setAttribute('viewBox', `0 0 ${this.vb.w} ${this.vb.h}`); }
  destroy() { cancelAnimationFrame(this.raf); }

  set(s, { dur = 380 } = {}) {
    const seen = new Set();
    for (const n of s.nodes) {
      seen.add(n.id);
      let r = this.nodes.get(n.id);
      if (!r) {
        r = { id: n.id, shape: n.shape || 'rect', parts: {}, cur: { x: n.fx ?? n.x, y: n.fy ?? n.y, w: n.w || 0, h: n.h || 0, o: 0 } };
        r.g = el('g', {}, this.gN); this.#build(r);
        this.nodes.set(n.id, r);
      }
      r.spec = n; r.dead = false;
      r.from = { ...r.cur }; r.to = { x: n.x, y: n.y, w: n.w || 0, h: n.h || 0, o: n.cls && /\bghostly\b/.test(n.cls) ? .4 : 1 };
    }
    for (const r of this.nodes.values()) if (!seen.has(r.id)) { r.from = { ...r.cur }; r.to = { ...r.cur, o: 0 }; r.dead = true; }
    const eseen = new Set();
    for (const e of s.edges || []) {
      eseen.add(e.id);
      let r = this.edges.get(e.id);
      if (!r) {
        r = { id: e.id, o: 0 }; r.g = el('g', {}, this.gE);
        r.path = el('path', {}, r.g); r.head = el('polygon', {}, r.g); r.label = el('text', { class: 'elabel' }, r.g);
        this.edges.set(e.id, r);
      }
      r.spec = e; r.dead = false; r.oFrom = r.o; r.oTo = 1;
    }
    for (const r of this.edges.values()) if (!eseen.has(r.id)) { r.dead = true; r.oFrom = r.o; r.oTo = 0; }
    this.vbFrom = { ...this.vb }; this.vbTo = { w: s.w, h: s.h };
    cancelAnimationFrame(this.raf);
    if (dur <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.#frame(1); return; }
    this.t0 = performance.now(); this.dur = dur;
    const tick = (now) => {
      const t = Math.min(1, (now - this.t0) / this.dur);
      this.#frame(ease(t), t >= 1);
      if (t < 1) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  #build(r) {
    const p = r.parts, g = r.g;
    switch (r.shape) {
      case 'circle': p.s = el('circle', {}, g); p.t = el('text', { class: 't' }, g); break;
      case 'tag': p.t = el('text', { class: 't' }, g); p.a = el('polygon', {}, g); break;
      case 'text': p.t = el('text', { class: 't' }, g); break;
      case 'bar': p.s = el('rect', { rx: 4 }, g); p.t = el('text', { class: 't' }, g); break;
      default: p.s = el('rect', { rx: 9 }, g); p.t = el('text', { class: 't' }, g); p.sub = el('text', { class: 'sub' }, g);
    }
  }

  #frame(e, done) {
    this.vb = { w: lerp(this.vbFrom.w, this.vbTo.w, e), h: lerp(this.vbFrom.h, this.vbTo.h, e) }; this.#vb();
    for (const r of this.nodes.values()) {
      const c = r.cur;
      for (const k of ['x', 'y', 'w', 'h', 'o']) c[k] = lerp(r.from[k], r.to[k], e);
      this.#apply(r);
    }
    for (const r of this.edges.values()) { r.o = lerp(r.oFrom, r.oTo, e); this.#applyEdge(r); }
    if (done) {
      for (const [id, r] of this.nodes) if (r.dead) { r.g.remove(); this.nodes.delete(id); }
      for (const [id, r] of this.edges) if (r.dead) { r.g.remove(); this.edges.delete(id); }
    }
  }

  #apply(r) {
    const { spec: n, cur: c, parts: p, g } = r;
    g.setAttribute('transform', `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})`);
    g.style.opacity = c.o.toFixed(3);
    const cls = 'n s-' + r.shape + ' ' + (n.cls || '');
    if (g.getAttribute('class') !== cls) g.setAttribute('class', cls);
    const txt = n.text == null ? '' : String(n.text);
    if (p.t.textContent !== txt) p.t.textContent = txt;
    if (n.fs) p.t.style.fontSize = n.fs + 'px'; else p.t.style.fontSize = '';
    switch (r.shape) {
      case 'circle': p.s.setAttribute('r', (c.w / 2).toFixed(2)); break;
      case 'bar':
        p.s.setAttribute('x', (-c.w / 2).toFixed(2)); p.s.setAttribute('y', (-c.h / 2).toFixed(2));
        p.s.setAttribute('width', c.w.toFixed(2)); p.s.setAttribute('height', Math.max(0, c.h).toFixed(2));
        p.t.setAttribute('y', (-c.h / 2 - 12).toFixed(2)); break;
      case 'tag': {
        const d = n.dir || 'down', a = 22;
        const pts = { down: `0,${a} -6,${a - 9} 6,${a - 9}`, up: `0,${-a} -6,${-a + 9} 6,${-a + 9}`, left: `${-a - 8},0 ${-a + 1},-6 ${-a + 1},6`, right: `${a + 8},0 ${a - 1},-6 ${a - 1},6` };
        p.a.setAttribute('points', pts[d]); break;
      }
      case 'text': if (n.anchor) p.t.style.textAnchor = n.anchor; else p.t.style.textAnchor = ''; break;
      default: {
        p.s.setAttribute('x', (-c.w / 2).toFixed(2)); p.s.setAttribute('y', (-c.h / 2).toFixed(2));
        p.s.setAttribute('width', c.w.toFixed(2)); p.s.setAttribute('height', c.h.toFixed(2));
        const sub = n.sub == null ? '' : String(n.sub);
        if (p.sub.textContent !== sub) p.sub.textContent = sub;
        p.sub.setAttribute('y', (c.h / 2 + 16).toFixed(2));
      }
    }
  }

  #applyEdge(r) {
    const e = r.spec, A = this.nodes.get(e.a), B = this.nodes.get(e.b);
    if (!A || !B) { r.g.style.opacity = 0; return; }
    const ca = A.cur, cb = B.cur;
    let cx = (ca.x + cb.x) / 2, cy = (ca.y + cb.y) / 2;
    if (e.bend) { const dx = cb.x - ca.x, dy = cb.y - ca.y, d = Math.hypot(dx, dy) || 1; cx += -dy / d * e.bend; cy += dx / d * e.bend; }
    const aim = e.bend ? [cx, cy] : null;
    const s = boundary(A.shape, ca, ...(aim || [cb.x, cb.y]));
    const t = boundary(B.shape, cb, ...(aim || [ca.x, ca.y]));
    const gap = e.arrow === false ? 0 : 1;
    const ref = e.bend ? [cx, cy] : s;
    const ang = Math.atan2(t[1] - ref[1], t[0] - ref[0]);
    const end = [t[0] - Math.cos(ang) * 8 * gap, t[1] - Math.sin(ang) * 8 * gap];
    r.path.setAttribute('d', e.bend ? `M${s[0]} ${s[1]} Q${cx} ${cy} ${end[0]} ${end[1]}` : `M${s[0]} ${s[1]} L${end[0]} ${end[1]}`);
    if (e.arrow === false) r.head.setAttribute('points', '');
    else {
      const L = 10, W = 5.5, ux = Math.cos(ang), uy = Math.sin(ang);
      r.head.setAttribute('points', `${t[0]},${t[1]} ${t[0] - ux * L - uy * W},${t[1] - uy * L + ux * W} ${t[0] - ux * L + uy * W},${t[1] - uy * L - ux * W}`);
    }
    r.g.setAttribute('class', 'e ' + (e.cls || ''));
    r.g.style.opacity = r.o.toFixed(3);
    const lab = e.label == null ? '' : String(e.label);
    if (r.label.textContent !== lab) r.label.textContent = lab;
    if (lab) {
      const mx = e.bend ? .25 * s[0] + .5 * cx + .25 * end[0] : (s[0] + end[0]) / 2, my = e.bend ? .25 * s[1] + .5 * cy + .25 * end[1] : (s[1] + end[1]) / 2;
      r.label.setAttribute('x', mx); r.label.setAttribute('y', my - 8);
    }
  }
}
