// Tiny syntax highlighter for the code panel (JS + Python), line by line.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const JS_KW = 'const let var function return if else for while of in new class constructor this null undefined true false break continue throw try catch typeof await async export import from default switch case do get set static extends super';
const PY_KW = 'def return if elif else for while in not and or is None True False break continue class import from as with yield lambda pass global try except raise del assert';
export function highlight(line, lang) {
  const kw = new Set((lang === 'py' ? PY_KW : JS_KW).split(' '));
  const re = lang === 'py'
    ? /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d[\d_.]*\b)|([A-Za-z_]\w*)/g
    : /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="n">${esc(m[3])}</span>`;
    else if (kw.has(m[4])) out += `<span class="k">${m[4]}</span>`;
    else if (line[last] === '(' ) out += `<span class="f">${m[4]}</span>`;
    else out += esc(m[4]);
  }
  return out + esc(line.slice(last));
}
