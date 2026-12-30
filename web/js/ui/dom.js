// Small DOM helpers. Safe to import in Node: nothing touches the DOM until it is called.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Plain text of a bit of HTML. */
export const plain = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim();
/** At most `max` characters, cut between words: search engines show about this much. */
export const clip = (html, max = 158) => { const t = plain(html); return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,;:.(]+$/, '') + '…'; };
export const store = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Copy text and flash a check mark on the button that asked for it. */
export function copyText(text, btn) {
  navigator.clipboard?.writeText(text);
  if (!btn) return;
  const old = btn.innerHTML;
  btn.innerHTML = '✓ Copied';
  setTimeout(() => (btn.innerHTML = old), 1200);
}
