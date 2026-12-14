import { sc } from './kit.js';
// Shared array-style scene helpers for the pattern lessons.
export const X = (s, cw = 64, x0 = 70) => x0 + s * cw;
export function cells(items, { cls = {}, y = 120, cw = 64, size = 52, x0 = 70, idx = true, pre = 'c', fs, dimOut = null } = {}) {
  const nodes = [];
  items.forEach((it, s) => {
    const id = it.id ?? s;
    const dim = dimOut && (s < dimOut[0] || s > dimOut[1]) ? 'dim ' : '';
    nodes.push({ id: pre + id, shape: 'rect', x: X(s, cw, x0), y, w: size, h: size, text: it.v, cls: dim + (cls[s] || ''), fs });
    if (idx) nodes.push({ id: pre + 'i' + s, shape: 'text', x: X(s, cw, x0), y: y + size / 2 + 14, text: s, cls: 'idx', fs: 11 });
  });
  return nodes;
}
// pointer tags under a row: [{name, slot, cls, lane}]
export function tags(list, { y = 190, cw = 64, x0 = 70, dir = 'up', lane = 28 } = {}) {
  const used = {};
  return list.map((p) => { const k = (used[p.slot] = (used[p.slot] ?? -1) + 1); return { id: 'p' + p.name, shape: 'tag', x: X(p.slot, cw, x0), y: y + k * lane, text: p.name, dir, cls: p.cls || 'c1' }; });
}
export const label = (id, x, y, text, o = {}) => ({ id, shape: 'text', x, y, text, cls: o.cls || 'idx', anchor: o.anchor || 'start', fs: o.fs });
export const note = (text, cls = 'big found', y = 24) => ({ id: 'note', shape: 'text', x: 430, y, text, cls, fs: 16 });
export { sc };
