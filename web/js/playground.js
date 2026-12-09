// Run user code: JavaScript in a throwaway Web Worker (killable), Python via Pyodide (lazy-loaded from CDN).
const fmt = `
const fmt=(x,d=0)=>{
  if(typeof x==='string')return d?JSON.stringify(x):x;
  if(x===undefined)return 'undefined'; if(x===null)return 'null';
  if(typeof x==='function')return '[Function '+(x.name||'anonymous')+']';
  if(typeof x==='bigint')return x+'n';
  if(x instanceof Map)return 'Map('+x.size+') {'+[...x].map(([k,v])=>fmt(k,1)+' => '+fmt(v,1)).join(', ')+'}';
  if(x instanceof Set)return 'Set('+x.size+') {'+[...x].map(v=>fmt(v,1)).join(', ')+'}';
  if(Array.isArray(x))return '['+x.map(v=>fmt(v,1)).join(', ')+']';
  if(typeof x==='object'){ if(d>4)return '[Object]'; const n=x.constructor&&x.constructor.name&&x.constructor.name!=='Object'?x.constructor.name+' ':''; const ks=Object.keys(x); return n+'{ '+ks.map(k=>k+': '+fmt(x[k],d+1)).join(', ')+(ks.length?' ':'')+'}'; }
  return String(x);
};`;

export function runJS(code, onOut, onDone, timeout = 6000) {
  const src = `${fmt}
const out=(...a)=>postMessage({t:'log',s:a.map((v)=>fmt(v)).join(' ')});
console.log=console.info=console.debug=out; console.warn=console.error=(...a)=>postMessage({t:'err',s:a.map((v)=>fmt(v)).join(' ')});
try{ (0,eval)(${JSON.stringify(code)}); }catch(e){ postMessage({t:'err',s:String(e&&e.stack?e.name+': '+e.message:e)}); }
postMessage({t:'done'});`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const w = new Worker(url);
  const end = () => { clearTimeout(tm); w.terminate(); URL.revokeObjectURL(url); onDone(); };
  const tm = setTimeout(() => { onOut('⏱ Stopped: code ran longer than ' + timeout / 1000 + 's (infinite loop?)', 'e'); end(); }, timeout);
  w.onmessage = (e) => { if (e.data.t === 'done') end(); else onOut(e.data.s, e.data.t === 'err' ? 'e' : ''); };
  w.onerror = (e) => { onOut(e.message, 'e'); end(); };
  return () => { onOut('Stopped.', 'm'); end(); };
}

let pyP = null;
function loadPy(onStatus) {
  if (pyP) return pyP;
  pyP = new Promise((res, rej) => {
    onStatus('Loading Python runtime (first time only, ~10 MB)…');
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    s.onload = async () => { try { res(await window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' })); } catch (e) { rej(e); } };
    s.onerror = () => rej(new Error('Could not download the Python runtime (are you offline?)'));
    document.head.appendChild(s);
  }).catch((e) => { pyP = null; throw e; });
  return pyP;
}
export async function runPy(code, onOut, onDone, onStatus) {
  try {
    const py = await loadPy(onStatus);
    onStatus('');
    py.setStdout({ batched: (s) => onOut(s, '') });
    py.setStderr({ batched: (s) => onOut(s, 'e') });
    await py.runPythonAsync(code);
  } catch (e) {
    onStatus('');
    onOut(String(e.message || e).split('\n').filter((l) => !/pyodide|_pyodide|File "<exec>"/.test(l) || /Error/.test(l)).join('\n'), 'e');
  }
  onDone();
}
