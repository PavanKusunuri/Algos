// Turns a recorded run (run/trace.js) into player frames: a drawing of the data, one sentence on
// what the line did, and the variables. It works for any solution, because it only looks at what
// the values are: arrays, grids, strings, maps, sets, linked lists and trees.
import { esc } from '../ui/dom.js';

const W = 860;
const POINTERS = new Set(['i', 'j', 'k', 'l', 'r', 'p', 'q', 'lo', 'hi', 'mid', 'low', 'high', 'left', 'right', 'start', 'end', 'slow', 'fast', 'read', 'write', 'idx', 'index', 'pos', 'w', 's', 't', 'a', 'b', 'first', 'last', 'insert', 'top', 'bottom', 'cur', 'curr', 'm', 'n1', 'p1', 'p2', 'x', 'y']);
const TAG_CLASSES = ['c1', 'c2', 'c3', 'c4'];

const prim = (v) => v === null || typeof v !== 'object' || v.t === 'num' || v.t === 'undef';

/** A value as a learner would write it. */
export function text(v, heap = {}, seen = new Set()) {
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v);
  if (typeof v !== 'object') return String(v);
  if (v.t === 'num') return v.s;
  if (v.t === 'undef') return 'undefined';
  if (v.t === 'fn') return 'function';
  if (v.t === 'more') return '…';
  const more = (shown, total) => (total > shown ? ', …' : '');
  if (v.t === 'arr' || v.t === 'set') {
    const body = v.items.slice(0, 14).map((x) => text(x, heap, seen)).join(', ') + more(Math.min(v.items.length, 14), v.length);
    return v.t === 'arr' ? `[${body}]` : `{${body}}`;
  }
  if (v.t === 'map') return `{${v.entries.slice(0, 10).map(([k, x]) => `${text(k, heap, seen)} → ${text(x, heap, seen)}`).join(', ')}${more(Math.min(v.entries.length, 10), v.length)}}`;
  if (v.t === 'obj') return `{${v.entries.slice(0, 8).map(([k, x]) => `${k}: ${text(x, heap, seen)}`).join(', ')}}`;
  if (v.t === 'ref') {
    const n = heap[v.id];
    if (!n) return 'node';
    if (n.kind === 'tree') return `node ${n.val}`;
    const out = [];
    for (let id = v.id; id && out.length < 9; id = heap[id]?.next) { if (out.includes(id)) { out.push('loop'); break; } out.push(id); }
    return out.map((id) => (id === 'loop' ? '…' : heap[id]?.val)).join(' → ') || 'null';
  }
  return '…';
}

const isGrid = (v) => v?.t === 'arr' && v.items.length > 0 && v.items.every((r) => r?.t === 'arr' && r.items.every(prim)) && v.items.every((r) => r.items.length === v.items[0].items.length) && v.items[0].items.length > 0;
const isRow = (v) => v?.t === 'arr' && v.items.every(prim);
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

function draw(step, prev, ctx) {
  const nodes = [], edges = [];
  const { vars, heap } = step;
  let y = 14;
  const label = (name, at) => nodes.push({ id: 'L' + name, shape: 'text', x: 12, y: at, text: short(name, 22), cls: 'idx', anchor: 'start', fs: 13 });
  const ints = Object.entries(vars).filter(([, v]) => Number.isInteger(v));

  // Arrays and indexed strings, one row each; the same array under two names is drawn once.
  const rows = new Map();
  for (const name of ctx.order) {
    const v = vars[name];
    if (v === undefined) continue;
    if (isRow(v) || isGrid(v)) {
      const key = 'a' + v.id;
      if (rows.has(key)) rows.get(key).names.push(name);
      else rows.set(key, { key, names: [name], v });
    } else if (typeof v === 'string' && ctx.strings.has(name)) rows.set('s' + name, { key: 's' + name, names: [name], v: { t: 'arr', items: [...v], length: v.length }, chars: true });
  }
  const primary = [...rows.values()].find((r) => r.names.some((n) => ctx.params.includes(n)) && !isGrid(r.v)) ?? [...rows.values()].find((r) => !isGrid(r.v));

  for (const r of rows.values()) {
    const was = r.chars ? prev?.vars[r.names[0]] : prev && Object.values(prev.vars).find((x) => x?.id === r.v.id);
    const old = typeof was === 'string' ? { items: [...was] } : was?.items ? was : null;
    label(r.names.join(', '), y + 6);
    y += 18;
    if (isGrid(r.v)) {
      const rowsN = Math.min(r.v.items.length, 12), cols = Math.min(r.v.items[0].items.length, 14);
      const size = Math.min(40, Math.floor(700 / cols)), x0 = W / 2 - ((cols - 1) * size) / 2;
      for (let i = 0; i < rowsN; i++) {
        for (let j = 0; j < cols; j++) {
          const value = r.v.items[i].items[j], before = old?.items?.[i]?.items?.[j];
          nodes.push({ id: `${r.key}:${i}:${j}`, shape: 'rect', x: x0 + j * size, y: y + size / 2 + i * size, w: size - 3, h: size - 3, text: short(String(prim(value) ? text(value).replace(/^"|"$/g, '') : '…'), 4), cls: old && text(before ?? null) !== text(value) ? 'swap' : '', fs: 14 });
        }
      }
      y += rowsN * size + 14;
      continue;
    }
    const items = r.v.items.slice(0, 32), n = Math.max(items.length, 1);
    const cw = Math.min(56, Math.floor(800 / (n + 1))), size = cw - 6, x0 = W / 2 - ((n - 1) * cw) / 2;
    const pointers = r === primary ? ints.filter(([name, v]) => POINTERS.has(name) && !ctx.params.includes(name) && v >= 0 && v <= r.v.length) : [];
    const at = new Set(pointers.map(([, v]) => v));
    items.forEach((value, i) => {
      const changed = old && i < old.items.length && text(old.items[i]) !== text(value);
      const added = old && i >= old.items.length;
      nodes.push({ id: `${r.key}:${i}`, shape: 'rect', x: x0 + i * cw, y: y + size / 2, w: size, h: size, text: short(String(text(value).replace(/^"|"$/g, '')), size > 40 ? 6 : 4), cls: changed || added ? 'swap' : at.has(i) ? 'active' : '', fs: size > 34 ? 17 : 12 });
      nodes.push({ id: `${r.key}:i${i}`, shape: 'text', x: x0 + i * cw, y: y + size + 11, text: i, cls: 'idx', fs: 10 });
    });
    if (!items.length) nodes.push({ id: r.key + ':empty', shape: 'text', x: W / 2, y: y + 20, text: 'empty', cls: 'idx', fs: 13 });
    const used = {};
    pointers.forEach(([name, v], k) => {
      const lane = (used[v] = (used[v] ?? -1) + 1);
      nodes.push({ id: 'p' + name, shape: 'tag', x: x0 + Math.min(v, n) * cw, y: y + size + 40 + lane * 17, text: name, dir: 'up', cls: TAG_CLASSES[k % 4] });
    });
    const lanes = Math.max(0, ...Object.values(used).map((v) => v + 1));
    y += size + 22 + (lanes ? lanes * 17 + 16 : 4);
  }

  // Maps and sets (and lists of lists) as rows of chips.
  const drawn = new Set();
  for (const name of ctx.order) {
    const v = vars[name];
    if (v === undefined || v === null || typeof v !== 'object' || drawn.has(v.id)) continue;
    drawn.add(v.id); // the same collection under a second name is shown once
    let chips = null;
    if (v.t === 'map') chips = v.entries.slice(0, 24).map(([k, x]) => [text(k), `${text(k, heap)} → ${text(x, heap)}`]);
    else if (v.t === 'set') chips = v.items.slice(0, 24).map((x) => [text(x), text(x, heap)]);
    else if (v.t === 'arr' && !isRow(v) && !isGrid(v) && !v.items.some((x) => x?.t === 'ref')) chips = v.items.slice(0, 16).map((x, i) => [i + ':' + text(x), text(x, heap)]);
    if (!chips) continue;
    const before = prev && Object.values(prev.vars).find((x) => x?.id === v.id);
    const known = new Set(before ? (before.t === 'map' ? before.entries.map(([k, x]) => `${text(k)}=${text(x)}`) : (before.items ?? []).map((x) => text(x))) : []);
    label(name, y + 6);
    y += 18;
    let x = 16;
    if (!chips.length) nodes.push({ id: name + ':empty', shape: 'text', x: 16, y: y + 14, text: 'empty', cls: 'idx', anchor: 'start', fs: 13 });
    chips.forEach(([key, s], i) => {
      const label2 = short(s.replace(/"/g, ''), 22), w = Math.max(34, label2.length * 8.4 + 16);
      if (x + w > W - 12) { x = 16; y += 38; }
      const fresh = before && !known.has(v.t === 'map' ? `${key}=${text(v.entries[i][1])}` : text(v.items[i]));
      nodes.push({ id: `c${v.id}:${key}`, shape: 'rect', x: x + w / 2, y: y + 15, w, h: 30, text: label2, cls: fresh ? 'found' : '', fs: 13 });
      x += w + 8;
    });
    y += 42;
  }

  // Linked lists and trees.
  const all = Object.keys(heap).map(Number).sort((a, b) => a - b);
  const lists = all.filter((id) => heap[id].kind === 'list'), trees = all.filter((id) => heap[id].kind === 'tree');
  const where = new Map();
  if (lists.length) {
    for (const id of lists) if (!ctx.slot.has(id)) ctx.slot.set(id, ctx.slot.size);
    const per = 11, top = y + 22;
    let deepest = 0;
    for (const id of lists) {
      const s = ctx.slot.get(id), row = Math.floor(s / per);
      deepest = Math.max(deepest, row);
      where.set(id, { x: 60 + (s % per) * 74, y: top + row * 86 });
    }
    for (const id of lists) {
      const n = heap[id], at = where.get(id);
      nodes.push({ id: 'n' + id, shape: 'rect', x: at.x, y: at.y, w: 46, h: 40, text: short(String(n.val), 5), cls: prev && !prev.heap[id] ? 'new' : '', fs: 15 });
      if (n.next && where.has(n.next)) {
        const back = where.get(n.next).x < at.x && where.get(n.next).y === at.y, far = Math.abs(where.get(n.next).x - at.x) > 80;
        edges.push({ id: 'e' + id, a: 'n' + id, b: 'n' + n.next, bend: back || far ? 26 : 0, cls: prev && prev.heap[id] && prev.heap[id].next !== n.next ? 'hi' : '' });
      }
    }
    y = top + deepest * 86 + 30;
  }
  if (trees.length) {
    const children = new Set(trees.flatMap((id) => [heap[id].left, heap[id].right]).filter(Boolean));
    const roots = trees.filter((id) => !children.has(id));
    let col = 0, maxDepth = 0;
    const place = new Map(), seen = new Set();
    const walk = (id, depth) => {
      if (!id || seen.has(id) || !heap[id] || depth > 7) return;
      seen.add(id);
      walk(heap[id].left, depth + 1);
      place.set(id, [col++, depth]); maxDepth = Math.max(maxDepth, depth);
      walk(heap[id].right, depth + 1);
    };
    roots.forEach((id) => { walk(id, 0); col += 0.5; });
    const step2 = Math.min(64, (W - 80) / Math.max(1, col - 1)), x0 = W / 2 - ((col - 1.5) * step2) / 2, top = y + 24;
    for (const [id, [c, d]] of place) {
      where.set(id, { x: x0 + c * step2, y: top + d * 64 });
      nodes.push({ id: 'n' + id, shape: 'circle', x: x0 + c * step2, y: top + d * 64, w: 40, h: 40, text: short(String(heap[id].val), 4), fs: 14 });
    }
    for (const [id] of place) for (const side of ['left', 'right']) { const to = heap[id][side]; if (to && place.has(to)) edges.push({ id: `t${id}${side}`, a: 'n' + id, b: 'n' + to, arrow: false }); }
    y = top + maxDepth * 64 + 34;
  }
  // Names of the variables that point at nodes.
  const tagged = {};
  let k = 0, lowest = y;
  for (const [name, v] of Object.entries(vars)) {
    if (v?.t !== 'ref' || !where.has(v.id)) continue;
    const at = where.get(v.id), lane = (tagged[v.id] = (tagged[v.id] ?? -1) + 1);
    nodes.push({ id: 'r' + name, shape: 'tag', x: at.x, y: at.y + 46 + lane * 16, text: name, dir: 'up', cls: TAG_CLASSES[k++ % 4] });
    lowest = Math.max(lowest, at.y + 56 + lane * 16);
  }
  y = Math.max(y, lowest);
  if (!nodes.length) nodes.push({ id: 'none', shape: 'text', x: W / 2, y: 60, text: 'Only simple values here: watch the variables below.', cls: 'idx', fs: 14 });
  return { nodes, edges, w: W, h: Math.max(160, Math.ceil(y + 8)) };
}

/**
 * result: what trace() returned. Returns the frames for a Player.
 * lines: the source's lines; params: the function's parameter names; call: "twoSum([2,7], 9)".
 */
export function walkFrames(result, { lines, params, call }) {
  const { steps } = result;
  const order = [], strings = new Set(), indexed = new Set();
  for (const s of steps) {
    for (const [name, v] of Object.entries(s.vars)) {
      if (!order.includes(name)) order.push(name);
      if (typeof v === 'string' && params.includes(name) && v.length <= 32) strings.add(name);
    }
  }
  order.sort((a, b) => params.includes(b) - params.includes(a));
  lines.forEach((l) => { for (const m of l.matchAll(/(\w+)\s*(?:\[|\.charAt|\.charCodeAt)/g)) indexed.add(m[1]); });
  for (const name of [...strings]) if (!indexed.has(name)) strings.delete(name);
  const ctx = { order, strings, params, slot: new Map() };

  const shown = (s) => Object.fromEntries(Object.entries(s.vars).map(([k, v]) => [k, text(v, s.heap)]));
  const code = (line) => `<code>${esc(short((lines[line - 1] ?? '').trim().replace(/\s*\/\/.*$/, ''), 90))}</code>`;
  const frames = [];
  let prevState = null;
  const push = (state, line, msg) => {
    frames.push({ scene: draw(state, prevState, ctx), msg, line, vars: shown(state) });
    prevState = state;
  };
  if (!steps.length) return frames;
  push(steps[0], steps[0].line, `Start: <code>${esc(short(call, 120))}</code>`);
  steps.forEach((s, i) => {
    const after = steps[i + 1] && steps[i + 1].depth === s.depth && s.kind !== 'return' ? steps[i + 1] : s;
    const before = shown(s), now = shown(after), notes = [];
    if (s.kind === 'cond') notes.push(`The condition is <b>${s.result ? 'true' : 'false'}</b>.`);
    const changes = Object.entries(now).filter(([k, v]) => before[k] !== v).map(([k, v]) => `<b>${esc(k)}</b> = ${esc(short(v, 60))}`);
    if (changes.length) notes.push(`Now ${changes.slice(0, 3).join(', ')}.`);
    if (s.kind === 'return') notes.push(`Returns <b>${esc(short(text(s.result, s.heap), 80))}</b>${s.depth > 1 ? ` to the caller of ${esc(s.fn)}` : ''}.`);
    const next = steps[i + 1];
    if (next && next.depth > s.depth) notes.push(`Calls <b>${esc(next.fn)}</b> (call depth ${next.depth}).`);
    push(after, s.line, `Line ${s.line}: ${code(s.line)} ${notes.join(' ')}`);
  });
  const last = steps.at(-1);
  const end = result.truncated
    ? `The recording stops after ${steps.length} steps. Try a smaller input to see it finish.`
    : result.error ? `The run stopped: ${esc(result.error)}` : `Done. The answer is <b>${esc(short(text(result.result, last.heap), 120))}</b>.`;
  push(last, last.line, end);
  return frames;
}
