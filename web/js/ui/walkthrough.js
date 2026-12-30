// The interactive walk-through on a question page: run the best solution on an example (or your
// own input) and step through it line by line.
import { $, esc } from './dom.js';
import { playerHTML, Player } from '../viz/player.js';
import { walkFrames } from '../viz/walk-frames.js';
import { runTrace } from '../run/runner.js';

export const walkthroughHTML = () => `<div id="walk">
  <p class="note">This shows the solution code. Try the problem first, then watch how it works.</p>
  <button type="button" class="btn" id="walkopen">Show the walkthrough</button>
  <div id="walkbody" hidden>
    <form class="row" id="walkform" aria-label="Input for the walkthrough"></form>
    ${playerHTML({ id: 'walkplayer', label: 'Solution walkthrough', legend: false })}
  </div>
</div>`;

export function mountWalkthrough(box, q) {
  let player = null, stop = null, dead = false;
  const pair = q.spec.mode === 'pair', isClass = q.spec.mode === 'class';
  const params = pair ? ['value'] : q.spec.params.split(',').map((p) => p.trim()).filter(Boolean);
  const first = isClass ? q.spec.cases[0] : q.spec.cases[0][0];
  const lines = q.walk.replace(/^const \{?.*require\(.*$/gm, '').replace(/^\n+|\s+$/g, '').split('\n');
  const source = lines.join('\n');

  function drawForm() {
    $('#walkform', box).innerHTML = isClass
      ? `<label class="sel"><span>Example</span> <select name="c">${q.spec.cases.map((c, i) => `<option value="${i}">${esc(c[0])}</option>`).join('')}</select></label><button type="submit" class="sm">Run</button>`
      : `${params.map((p, i) => `<label class="field grow"><span>${esc(p)}</span><input name="a${i}" type="text" spellcheck="false" autocomplete="off" value="${esc(JSON.stringify(first[i]))}"></label>`).join('')}<button type="submit" class="sm">Run</button>`;
  }
  function record(args, autoplay) {
    stop?.();
    const call = isClass ? `${q.spec.fn}: ${args[0]}` : `${q.spec.fn.split('+')[0]}(${args.map((a) => JSON.stringify(a)).join(', ')})`;
    stop = runTrace({ source, names: q.ref, spec: q.spec, args }, (r) => {
      stop = null;
      if (dead) return;
      if (r.fatal || !r.steps?.length) { player.error(r.fatal || r.error || 'Nothing ran for that input.'); return; }
      player.load(walkFrames(r, { lines, params, call }), { autoplay });
    });
  }
  $('#walkopen', box).onclick = () => {
    $('#walkopen', box).hidden = true;
    $('#walkbody', box).hidden = false;
    player = new Player($('#walkplayer', box), { langs: ['js'], minWidth: 620, minHeight: 200, maxHeight: 520 });
    player.setCode({ js: { lines, tags: lines.map(() => []) } }, 'Best approach');
    drawForm();
    record(first, false);
    $('#walkplayer [data-act=next]', box).focus({ preventScroll: true });
  };
  $('#walkform', box).onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (isClass) return record(q.spec.cases[+f.elements.c.value], true);
    const args = [];
    for (let i = 0; i < params.length; i++) {
      try { args.push(JSON.parse(f.elements[`a${i}`].value)); }
      catch { player.error(`“${params[i]}” is not valid JSON. Text needs double quotes, for example "abc".`); return; }
    }
    if (JSON.stringify(args).length > 600) return player.error('That input is too long to draw. Try a smaller one.');
    record(args, true);
  };
  return () => { dead = true; stop?.(); player?.destroy(); };
}
