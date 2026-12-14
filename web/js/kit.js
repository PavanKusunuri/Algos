// Shared helpers for all topic modules (pure data — no DOM here, so topics are testable in Node).
export const sc = (nodes, edges = [], w = 860, h = 300) => ({ nodes, edges, w, h });
export const fr = (scene, msg, tag) => ({ scene, msg, tag });
export class UserError extends Error {}
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const need = (cond, msg) => { if (!cond) throw new UserError(msg); };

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
