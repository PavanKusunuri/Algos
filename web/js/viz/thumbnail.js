// A still picture of a scene, as SVG text, with the same classes scene.js uses so the same CSS
// colours it. Pure (no DOM), so the build can draw the cards on the home page and the gallery.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (v) => +v.toFixed(1);

function boundary(shape, c, tx, ty) {
  const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy) || 1;
  if (shape === 'circle') return [c.x + (dx / d) * (c.w / 2), c.y + (dy / d) * (c.w / 2)];
  const t = Math.min(c.w / 2 / (Math.abs(dx) || 1e-9), c.h / 2 / (Math.abs(dy) || 1e-9), 1);
  return [c.x + dx * t, c.y + dy * t];
}

function node(n) {
  const shape = n.shape || 'rect', w = n.w || 0, h = n.h || 0;
  const style = n.fs ? ` style="font-size:${n.fs}px"` : '';
  const anchor = shape === 'text' && n.anchor ? ` style="text-anchor:${n.anchor}${n.fs ? `;font-size:${n.fs}px` : ''}"` : style;
  const text = n.text == null || n.text === '' ? '' : (y = 0) => `<text class="t"${y ? ` y="${num(y)}"` : ''}${anchor}>${esc(n.text)}</text>`;
  const t = (y) => (text ? text(y) : '');
  let body;
  if (shape === 'circle') body = `<circle r="${num(w / 2)}"/>${t()}`;
  else if (shape === 'text') body = t();
  else if (shape === 'bar') body = `<rect rx="4" x="${num(-w / 2)}" y="${num(-h / 2)}" width="${num(w)}" height="${num(Math.max(0, h))}"/>${t(-h / 2 - 12)}`;
  else if (shape === 'tag') {
    const a = 22, pts = { down: `0,${a} -6,${a - 9} 6,${a - 9}`, up: `0,${-a} -6,${-a + 9} 6,${-a + 9}`, left: `${-a - 8},0 ${-a + 1},-6 ${-a + 1},6`, right: `${a + 8},0 ${a - 1},-6 ${a - 1},6` };
    body = `${t()}<polygon points="${pts[n.dir || 'down']}"/>`;
  } else body = `<rect rx="9" x="${num(-w / 2)}" y="${num(-h / 2)}" width="${num(w)}" height="${num(h)}"/>${t()}${n.sub ? `<text class="sub" y="${num(h / 2 + 16)}">${esc(n.sub)}</text>` : ''}`;
  return `<g class="n s-${shape}${n.cls ? ` ${n.cls}` : ''}" transform="translate(${num(n.x)} ${num(n.y)})">${body}</g>`;
}

function edge(e, byId) {
  const A = byId.get(e.a), B = byId.get(e.b);
  if (!A || !B) return '';
  let cx = (A.x + B.x) / 2, cy = (A.y + B.y) / 2;
  if (e.bend) { const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1; cx += (-dy / d) * e.bend; cy += (dx / d) * e.bend; }
  const s = boundary(A.shape, A, e.bend ? cx : B.x, e.bend ? cy : B.y);
  const t = boundary(B.shape, B, e.bend ? cx : A.x, e.bend ? cy : A.y);
  const ref = e.bend ? [cx, cy] : s, ang = Math.atan2(t[1] - ref[1], t[0] - ref[0]), gap = e.arrow === false ? 0 : 1;
  const end = [t[0] - Math.cos(ang) * 8 * gap, t[1] - Math.sin(ang) * 8 * gap];
  const d = e.bend ? `M${num(s[0])} ${num(s[1])}Q${num(cx)} ${num(cy)} ${num(end[0])} ${num(end[1])}` : `M${num(s[0])} ${num(s[1])}L${num(end[0])} ${num(end[1])}`;
  const L = 10, W = 5.5, ux = Math.cos(ang), uy = Math.sin(ang);
  const head = e.arrow === false ? '' : `<polygon points="${num(t[0])},${num(t[1])} ${num(t[0] - ux * L - uy * W)},${num(t[1] - uy * L + ux * W)} ${num(t[0] - ux * L + uy * W)},${num(t[1] - uy * L - ux * W)}"/>`;
  const label = e.label == null || e.label === '' ? '' : `<text class="elabel" x="${num((s[0] + end[0]) / 2)}" y="${num((s[1] + end[1]) / 2 - 8)}">${esc(e.label)}</text>`;
  return `<g class="e${e.cls ? ` ${e.cls}` : ''}"><path d="${d}"/>${head}${label}</g>`;
}

/** The part of the drawing that has something in it, so small pictures are not mostly empty. */
function bounds(sc) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of sc.nodes) {
    const w = (n.w || 0) / 2, h = (n.h || 0) / 2;
    const tw = n.shape === 'text' || n.shape === 'tag' ? String(n.text ?? '').length * 4.5 : 0;
    const left = n.anchor === 'start' ? n.x : n.anchor === 'end' ? n.x - tw * 2 : n.x - Math.max(w, tw);
    const right = n.anchor === 'start' ? n.x + tw * 2 : n.anchor === 'end' ? n.x : n.x + Math.max(w, tw);
    x0 = Math.min(x0, left); x1 = Math.max(x1, right);
    y0 = Math.min(y0, n.y - Math.max(h, n.shape === 'tag' ? 24 : 10)); y1 = Math.max(y1, n.y + Math.max(h, n.shape === 'tag' ? 24 : 10));
  }
  if (!Number.isFinite(x0)) return `0 0 ${sc.w} ${sc.h}`;
  const pad = 14;
  return `${num(x0 - pad)} ${num(y0 - pad)} ${num(x1 - x0 + 2 * pad)} ${num(y1 - y0 + 2 * pad)}`;
}

export function sceneToSVG(sc, { label = '', fit = true, cls = 'thumb' } = {}) {
  const byId = new Map(sc.nodes.map((n) => [n.id, { x: n.x, y: n.y, w: n.w || 0, h: n.h || 0, shape: n.shape || 'rect' }]));
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="${cls}" viewBox="${fit ? bounds(sc) : `0 0 ${sc.w} ${sc.h}`}" preserveAspectRatio="xMidYMid meet" ${a11y}>${(sc.edges || []).map((e) => edge(e, byId)).join('')}${sc.nodes.filter((n) => !/\bghostly\b/.test(n.cls || '')).map(node).join('')}</svg>`;
}
