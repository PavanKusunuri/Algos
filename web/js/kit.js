// Shared helpers for all topic modules (pure data — no DOM here, so topics are testable in Node).
export const sc = (nodes, edges = [], w = 860, h = 300) => ({ nodes, edges, w, h });
// vars: what the code's variables hold at this step, shown beside the picture. They are copied, so
// that later steps do not rewrite earlier ones.
const copy = (v) => (v instanceof Map ? new Map(v) : v instanceof Set ? new Set(v) : Array.isArray(v) ? v.map(copy) : v);
export const fr = (scene, msg, tag, vars) => {
  const known = vars ? Object.entries(vars).filter(([, v]) => v !== undefined) : [];
  return known.length ? { scene, msg, tag, vars: Object.fromEntries(known.map(([k, v]) => [k, copy(v)])) } : { scene, msg, tag };
};
export class UserError extends Error {}
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const need = (cond, msg) => { if (!cond) throw new UserError(msg); };

// A learner's own numbers, typed as "5, 2, 9". The message says what to fix.
export function numberList(str, { min = 1, max = 12, lo = -999, hi = 999 } = {}) {
  const parts = String(str).split(/[\s,]+/).filter(Boolean);
  need(parts.length >= min && parts.length <= max, `Enter ${min} to ${max} whole numbers, separated by commas.`);
  return parts.map((p) => {
    const v = Number(p);
    need(Number.isInteger(v) && v >= lo && v <= hi, `“${p}” is not a whole number from ${lo} to ${hi}.`);
    return v;
  });
}
export const randomList = (n, lo = 1, hi = 99) => Array.from({ length: n }, () => rnd(lo, hi));
export const distinctList = (n, lo = 1, hi = 99) => shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);

// Intervals typed as "1-3, 8-10".
export function intervalList(str, { max = 8, hi = 40 } = {}) {
  const parts = String(str).split(/[,;]+/).map((x) => x.trim()).filter(Boolean);
  need(parts.length >= 1 && parts.length <= max, `Enter 1 to ${max} intervals like 1-3, 8-10.`);
  return parts.map((p) => {
    const m = /^(\d+)\s*[-–]\s*(\d+)$/.exec(p);
    need(m && +m[1] < +m[2] && +m[2] <= hi, `“${p}” should be start-end with 0 ≤ start < end ≤ ${hi}.`);
    return [+m[1], +m[2]];
  });
}

// Strip "//@tag" / "#@tag" markers out of a snippet; returns {lines:[text], tags:[[tag..]]}
export function parseSnippet(src) {
  const lines = [], tags = [];
  for (const raw of src.replace(/^\n/, '').replace(/\s+$/, '').split('\n')) {
    const m = raw.match(/\s*(?:\/\/|#)\s*@([\w,]+)\s*$/);
    lines.push(m ? raw.slice(0, m.index) : raw);
    tags.push(m ? m[1].split(',') : []);
  }
  return { lines, tags };
}
