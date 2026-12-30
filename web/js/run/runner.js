// Runs the learner's code, always in a worker that can be stopped. JavaScript gets a new worker
// each time; Python keeps one (loading it takes a few seconds) until it has to be killed.

const FORMAT = `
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

/** out(text, isError), done(). Returns a function that stops the run. */
export function runJS(code, out, done, timeout = 6000) {
  const src = `${FORMAT}
let n=0; const post=(t,a)=>{ if(++n<=400) postMessage({t,s:a.map((v)=>fmt(v)).join(' ')}); else if(n===401) postMessage({t:'log',s:'… more output hidden'}); };
console.log=console.info=console.debug=(...a)=>post('log',a); console.warn=console.error=(...a)=>post('err',a);
try{ (0,eval)(${JSON.stringify(code)}); }catch(e){ postMessage({t:'err',s:String(e&&e.name?e.name+': '+e.message:e)}); }
postMessage({t:'done'});`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const worker = new Worker(url);
  let over = false;
  const end = () => { if (over) return; over = true; clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); done(); };
  const timer = setTimeout(() => { out(`Stopped: the code ran longer than ${timeout / 1000} seconds. Is there a loop that never ends?`, true); end(); }, timeout);
  worker.onmessage = (e) => { if (e.data.t === 'done') end(); else out(e.data.s, e.data.t === 'err'); };
  worker.onerror = (e) => { e.preventDefault?.(); out(e.message || 'The code could not be run.', true); end(); };
  return () => { if (!over) out('Stopped.', true); end(); };
}

let pyWorker = null, nextId = 0;
const killPython = () => { pyWorker?.terminate(); pyWorker = null; };

/**
 * message: { kind: 'run', code } or { kind: 'judge', code, payload }.
 * on: status(text), out(text, isError), done({ ok, result, unavailable }).
 * Returns a function that stops the run.
 */
export function runPython(message, on, timeout = 8000) {
  const id = ++nextId;
  let timer = 0, over = false;
  const finish = (r) => { if (over) return; over = true; clearTimeout(timer); on.status?.(''); on.done(r); };
  const fail = (text, extra) => { on.out?.(text, true); finish({ ok: false, error: text, ...extra }); };
  try {
    pyWorker ??= new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
  } catch {
    fail('This browser cannot run Python here (module workers are not supported), so your code was not run.', { unavailable: true });
    return () => {};
  }
  on.status?.('Loading Python (the first time takes a few seconds)…');
  timer = setTimeout(() => { killPython(); fail('The Python runtime did not load in time, so your code was not run. Try again.', { unavailable: true }); }, 60000);
  const worker = pyWorker;
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.id !== id || over) return;
    if (m.type === 'started') {
      on.status?.('Running…');
      clearTimeout(timer);
      timer = setTimeout(() => { killPython(); fail(`Stopped: the code ran longer than ${timeout / 1000} seconds. Is there a loop that never ends?`, { timeout: true }); }, timeout);
    } else if (m.type === 'out') on.out?.(m.text, m.err);
    else if (m.type === 'done') finish({ ok: true, result: m.result });
    else if (m.type === 'unavailable') { killPython(); fail(m.message, { unavailable: true }); }
    else fail(m.message);
  };
  worker.onerror = (e) => { e.preventDefault?.(); killPython(); fail('The Python runner stopped unexpectedly, so the run did not finish.'); };
  worker.postMessage({ id, ...message });
  return () => { if (!over) { killPython(); fail('Stopped.'); } };
}

/** A worker that answers one message, stopped if it takes too long. Returns a stop function. */
function once(url, message, timeout, done) {
  let worker, timer = 0, over = false;
  const finish = (r) => { if (over) return; over = true; clearTimeout(timer); worker?.terminate(); done(r); };
  const failed = (text, extra) => finish({ tests: [], results: [], logs: [], fatal: text, ...extra });
  try { worker = new Worker(url, { type: 'module' }); } catch {
    setTimeout(() => failed('This browser cannot run code here (module workers are not supported), so nothing was run.'), 0);
    return () => {};
  }
  worker.onmessage = (e) => finish(e.data);
  worker.onerror = (e) => { e.preventDefault?.(); failed(`The code runner stopped unexpectedly: ${e.message || 'unknown error'}`); };
  timer = setTimeout(() => failed(`Stopped: it ran longer than ${timeout / 1000} seconds. Look for a loop that never ends, or recursion with no base case.`, { timeout: true }), timeout);
  worker.postMessage(message);
  return () => failed('Stopped.');
}

/** Runs a Jest-style test file (the warm-up exercises). */
export const runTestFiles = (files, includeSkipped, done, timeout = 5000) => once(new URL('../test-worker.js', import.meta.url), { files, includeSkipped }, timeout, done);
/** Checks a JavaScript answer case by case (see judge.js). */
export const runJudge = (message, done, timeout = 5000) => once(new URL('./judge-worker.js', import.meta.url), message, timeout, done);

let judgePy = null;
/** The Python checker's source, fetched once. */
export async function pythonJudge() {
  judgePy ??= fetch(new URL('../../py/judge.py', import.meta.url)).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); });
  try { return await judgePy; } catch (e) { judgePy = null; throw e; }
}
/** Records a solution's run, step by step (see trace.js). */
export const runTrace = (message, done, timeout = 5000) => once(new URL('./trace-worker.js', import.meta.url), message, timeout, done);
