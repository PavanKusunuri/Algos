// The visualization player, used by lessons, the home page and question walk-throughs.
// It knows nothing about any algorithm: an algorithm produces frames, the player shows them.
//
//   frame = { scene, msg, tag?, line?, vars? }
//     scene  what to draw (see scene.js)
//     msg    the explanation of this step (authored HTML)
//     tag    which tagged lines of the code to highlight, or
//     line   a 1-based line number
//     vars   { name: value } shown beside the picture
import { Scene } from '../scene.js';
import { $, $$, esc, store, reducedMotion, copyText } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { preferredLang, rememberLang, codeLines } from '../ui/common.js';

const SPEEDS = [1900, 1500, 1200, 950, 750, 580, 440, 320, 230, 160];

/** A value as a learner would write it. Long collections are cut short. */
export function formatValue(v, depth = 0) {
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v.length > 40 ? v.slice(0, 40) + '…' : v);
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (typeof v === 'bigint') return `${v}n`;
  const cut = (items) => (items.length > 16 ? [...items.slice(0, 16), '…'] : items);
  if (depth > 2) return Array.isArray(v) ? '[…]' : '{…}';
  if (v instanceof Map) return v.size ? `{${cut([...v]).map((e) => (e === '…' ? e : `${formatValue(e[0], depth + 1)} → ${formatValue(e[1], depth + 1)}`)).join(', ')}}` : '{} (empty)';
  if (v instanceof Set) return v.size ? `{${cut([...v]).map((x) => (x === '…' ? x : formatValue(x, depth + 1))).join(', ')}}` : '{} (empty)';
  if (Array.isArray(v)) return `[${cut(v).map((x) => (x === '…' ? x : formatValue(x, depth + 1))).join(', ')}]`;
  return `{${cut(Object.entries(v)).map((e) => (e === '…' ? e : `${e[0]}: ${formatValue(e[1], depth + 1)}`)).join(', ')}}`;
}

export const varsHTML = (vars, prev) => Object.entries(vars).map(([k, v]) => {
  const now = formatValue(v), changed = prev && formatValue(prev[k]) !== now;
  return `<div class="var${changed ? ' changed' : ''}"><dt>${esc(k)}</dt><dd>${esc(now)}</dd></div>`;
}).join('');

/**
 * The player's markup. `code` adds the source panel, `vars` the variables panel, `compact` is the
 * small version used on the home page. Extra controls (operations, inputs) go in `top`.
 */
export function playerHTML({ label, code = true, vars = true, compact = false, top = '', legend = !compact, id = 'viz' }) {
  return `<div class="player${compact ? ' compact' : ''}${code ? '' : ' nocode'}" id="${id}" data-player>
  <div class="panel pstage">
    ${top}
    <div class="stage" tabindex="0" role="group" aria-label="${esc(label)}: drawing. Use the left and right arrow keys to step."><svg viewBox="0 0 860 300" role="img" aria-label="${esc(label)} animation"></svg></div>
    <div class="narr"><span class="step">ready</span><p class="msg" aria-live="off"></p></div>
    <div class="transport" role="group" aria-label="Playback controls">
      <button type="button" class="tbtn" data-act="first" aria-label="Restart from the first step">${icon('restart')}</button>
      <button type="button" class="tbtn" data-act="prev" aria-label="Step back">${icon('back')}</button>
      <button type="button" class="tbtn play" data-act="play" aria-label="Play">${icon('play')}</button>
      <button type="button" class="tbtn" data-act="next" aria-label="Step forward">${icon('forward')}</button>
      <input class="scrub" type="range" min="0" max="0" value="0" aria-label="Step">
      <label class="spd"><span>Speed</span><input class="speed" type="range" min="1" max="10" value="5" aria-label="Animation speed"></label>
    </div>
    ${vars ? '<div class="varbox" hidden><span class="varh">Variables</span><dl class="vars"></dl></div>' : ''}
    ${legend ? '<ul class="legend" aria-label="Colour key"><li class="lg-active">current</li><li class="lg-compare">comparing</li><li class="lg-swap">changing</li><li class="lg-found">done or found</li><li class="lg-pivot">pivot or cached</li></ul>' : ''}
  </div>
  ${code ? `<div class="panel pcode">
    <div class="codeh"><div class="tabs" role="tablist" aria-label="Language"><button type="button" role="tab" class="tab" data-l="js">JavaScript</button><button type="button" role="tab" class="tab" data-l="py">Python</button></div><span class="ttl"></span><button type="button" class="sm" data-act="copy" aria-label="Copy code">${icon('copy')}</button></div>
    <pre class="code" tabindex="0" role="group" aria-label="Source code; the line being run is highlighted"></pre>
  </div>` : ''}
</div>`;
}

export class Player {
  /**
   * root: the element made by playerHTML. opts.langs limits the code tabs (default both).
   * opts.keys 'global' also listens on the document, for pages with a single player.
   */
  constructor(root, opts = {}) {
    this.root = root;
    this.opts = opts;
    this.frames = [];
    this.i = 0;
    this.playing = false;
    this.timer = 0;
    this.code = null;
    this.lang = opts.langs?.length === 1 ? opts.langs[0] : preferredLang();
    this.scene = new Scene($('.stage > svg', root));
    this.stage = $('.stage', root);
    this.speed = $('.speed', root);
    this.speed.value = store.get('algolab-speed', '5');
    this.speed.oninput = () => store.set('algolab-speed', this.speed.value);
    root.addEventListener('click', (this.onClick = (e) => this.#click(e)));
    $('.scrub', root).oninput = (e) => { this.pause(); this.go(+e.target.value, { announce: true }); };
    this.onKey = (e) => this.#key(e);
    (opts.keys === 'global' ? document : root).addEventListener('keydown', this.onKey);
    this.onResize = () => this.frames.length && this.#fit(this.frames[this.i].scene);
    addEventListener('resize', this.onResize);
    if (opts.pauseOffscreen && typeof IntersectionObserver === 'function') {
      this.io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting && this.playing) { this.pause(); this.resumeOnView = true; } else if (en.isIntersecting && this.resumeOnView) { this.resumeOnView = false; this.play(); }
      });
      this.io.observe(root);
    }
  }

  /** code: { js, py } of parsed snippets ({lines, tags}); either may be missing. */
  setCode(code, title = '') {
    this.code = code; this.title = title;
    if (!$('.pcode', this.root)) return;
    if (!code[this.lang]) this.lang = code.js ? 'js' : 'py';
    this.#renderCode();
  }

  load(frames, { autoplay = false, at = 0 } = {}) {
    this.pause();
    this.frames = frames;
    this.go(at, { animate: true });
    if (autoplay && frames.length > 1 && !reducedMotion()) this.play();
  }

  go(i, { animate = true, announce = false } = {}) {
    if (!this.frames.length) return;
    this.i = Math.max(0, Math.min(this.frames.length - 1, i));
    const f = this.frames[this.i];
    if (f.scene) { this.#fit(f.scene); this.scene.set(f.scene, { dur: animate ? Math.min(420, this.#delay() * 0.8) : 0 }); this.#follow(f.scene, animate); }
    const msg = $('.msg', this.root);
    // Screen readers hear a step when the learner asked for it, not while it plays by itself.
    msg.setAttribute('aria-live', announce ? 'polite' : 'off');
    msg.innerHTML = f.msg;
    $('.narr', this.root).classList.toggle('err', false);
    $('.step', this.root).textContent = this.frames.length > 1 ? `step ${this.i + 1} of ${this.frames.length}` : 'ready';
    const s = $('.scrub', this.root);
    s.max = Math.max(0, this.frames.length - 1); s.value = this.i;
    s.setAttribute('aria-valuetext', `step ${this.i + 1} of ${this.frames.length}`);
    const box = $('.varbox', this.root);
    if (box) {
      const has = f.vars && Object.keys(f.vars).length;
      box.hidden = !this.frames.some((x) => x.vars);
      $('.vars', box).innerHTML = has ? varsHTML(f.vars, this.frames[this.i - 1]?.vars) : '<div class="var none"><dt>none yet</dt><dd></dd></div>';
    }
    this.#mark();
    this.opts.onStep?.(f, this.i);
  }

  /** Show a problem (bad input, for example) without losing the drawing. */
  error(text) {
    this.pause();
    $('.narr', this.root).classList.add('err');
    $('.step', this.root).textContent = 'check your input';
    const msg = $('.msg', this.root);
    msg.setAttribute('aria-live', 'assertive');
    msg.textContent = text;
  }

  play() {
    if (this.frames.length < 2) return;
    if (this.i >= this.frames.length - 1) this.go(0, { animate: false });
    this.playing = true;
    this.#button();
    clearTimeout(this.timer);
    const step = () => {
      if (!this.playing) return;
      if (this.i >= this.frames.length - 1) {
        if (this.opts.loop) { this.timer = setTimeout(() => { this.opts.loop(this); }, 1800); return; }
        this.pause(); return;
      }
      this.go(this.i + 1);
      this.timer = setTimeout(step, this.#delay());
    };
    this.timer = setTimeout(step, 450);
  }

  pause() { this.playing = false; clearTimeout(this.timer); this.#button(); }

  destroy() {
    this.pause();
    this.scene.destroy();
    this.io?.disconnect();
    removeEventListener('resize', this.onResize);
    document.removeEventListener('keydown', this.onKey);
    this.root.removeEventListener('keydown', this.onKey);
    this.root.removeEventListener('click', this.onClick);
  }

  #delay() { return SPEEDS[+this.speed.value - 1] ?? 750; }

  #button() {
    const b = $('[data-act=play]', this.root);
    if (!b || b.dataset.playing === String(this.playing)) return;
    b.dataset.playing = String(this.playing);
    b.innerHTML = icon(this.playing ? 'pause' : 'play');
    b.setAttribute('aria-label', this.playing ? 'Pause' : 'Play');
  }

  // Tall scenes get a taller stage. On a narrow screen a drawing shrinks until its text would get
  // hard to read, then scrolls sideways; a narrow drawing therefore fits where a wide one scrolls.
  #fit(sc) {
    const min = Math.min(this.opts.minWidth ?? 600, Math.round(sc.w * 0.72)), w = this.stage.clientWidth || min;
    if (this.stage.firstElementChild) this.stage.firstElementChild.style.minWidth = `${min}px`;
    const h = Math.round(Math.max(this.opts.minHeight ?? 240, Math.min(this.opts.maxHeight ?? 470, Math.max(w, min) * sc.h / (sc.ref ?? sc.w) + 12)));
    this.stage.style.height = `${h}px`;
  }

  // On a narrow screen the drawing scrolls sideways: keep the part that is changing in view.
  #follow(sc, animate) {
    const stage = this.stage, svg = stage.firstElementChild;
    if (stage.scrollWidth - stage.clientWidth < 8 || !svg) return;
    let busy = sc.nodes.filter((n) => /(^| )(active|compare|swap|new)( |$)/.test(n.cls || ''));
    if (!busy.length) busy = sc.nodes.filter((n) => n.shape === 'tag' || /(^| )found( |$)/.test(n.cls || ''));
    if (!busy.length) return;
    // where the middle of those parts lands, in pixels (the drawing is centred in its box)
    const scale = Math.min(svg.clientWidth / sc.w, svg.clientHeight / sc.h);
    const xs = busy.map((n) => n.x), at = (svg.clientWidth - sc.w * scale) / 2 + ((Math.min(...xs) + Math.max(...xs)) / 2) * scale;
    if (at > stage.scrollLeft + 48 && at < stage.scrollLeft + stage.clientWidth - 48) return;
    stage.scrollTo({ left: at - stage.clientWidth / 2, behavior: animate && !reducedMotion() ? 'smooth' : 'auto' });
  }

  #click(e) {
    const tab = e.target.closest('.pcode .tab');
    if (tab) { this.lang = tab.dataset.l; rememberLang(this.lang); this.#renderCode(); return; }
    const b = e.target.closest('[data-act]');
    if (!b || !this.root.contains(b) || !b.closest('.transport, .pcode')) return;
    const act = b.dataset.act;
    this.resumeOnView = false;
    if (act === 'play') this.playing ? this.pause() : this.play();
    else if (act === 'next') { this.pause(); this.go(this.i + 1, { announce: true }); }
    else if (act === 'prev') { this.pause(); this.go(this.i - 1, { announce: true }); }
    else if (act === 'first') { this.pause(); this.go(0, { announce: true }); }
    else if (act === 'copy' && this.code?.[this.lang]) copyText(this.code[this.lang].lines.join('\n'), b);
  }

  #key(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, tag = t.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && t.type !== 'range') || t.isContentEditable || t.closest?.('dialog, [role=tablist]')) return;
    if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SUMMARY') { e.preventDefault(); this.playing ? this.pause() : this.play(); }
    else if (e.key === 'ArrowRight' && tag !== 'INPUT') { e.preventDefault(); this.pause(); this.go(this.i + 1, { announce: true }); }
    else if (e.key === 'ArrowLeft' && tag !== 'INPUT') { e.preventDefault(); this.pause(); this.go(this.i - 1, { announce: true }); }
  }

  #renderCode() {
    const pre = $('.pcode pre', this.root), sn = this.code[this.lang];
    pre.innerHTML = codeLines(sn.lines.join('\n'), this.lang);
    $('.pcode .ttl', this.root).textContent = this.title;
    $$('.pcode .tab', this.root).forEach((t) => { const on = t.dataset.l === this.lang; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.hidden = !this.code[t.dataset.l]; });
    this.#mark();
  }

  // Highlight the line(s) of the current step and keep the first one in view.
  #mark() {
    const pre = $('.pcode pre', this.root), sn = this.code?.[this.lang];
    if (!pre || !sn) return;
    const f = this.frames[this.i];
    let first = null;
    [...pre.children].forEach((row, i) => {
      const on = !!f && (f.tag ? !!sn.tags?.[i]?.includes(f.tag) : f.line === i + 1);
      row.classList.toggle('hl', on);
      if (on) first ??= row;
    });
    if (first) {
      const top = first.offsetTop - pre.offsetTop;
      if (top < pre.scrollTop + 20 || top > pre.scrollTop + pre.clientHeight - 60) pre.scrollTop = Math.max(0, top - pre.clientHeight / 3);
    }
  }
}
