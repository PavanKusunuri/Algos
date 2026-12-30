// Python runs here, off the page, as WebAssembly (Pyodide, downloaded from its CDN the first time).
// Nothing is sent to a server: the learner's code runs in their own browser, in a sandbox that the
// page can terminate if it loops for ever.
const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

let ready = null;
const load = () => (ready ??= import(`${BASE}pyodide.mjs`).then((m) => m.loadPyodide({ indexURL: BASE })));

const clean = (message) => String(message).split('\n').filter((l) => !/pyodide|_pyodide|File "<exec>"/.test(l) || /Error/.test(l)).join('\n').trim();

self.onmessage = async (e) => {
  const { id, kind, code, payload } = e.data;
  const send = (m) => self.postMessage({ id, ...m });
  let py;
  try {
    py = await load();
  } catch {
    ready = null;
    send({ type: 'unavailable', message: 'The Python runtime could not be downloaded, so your code was not run. Check your connection (or a content blocker) and try again. JavaScript still works.' });
    return;
  }
  send({ type: 'started' });
  try {
    py.setStdout({ batched: (s) => send({ type: 'out', text: s }) });
    py.setStderr({ batched: (s) => send({ type: 'out', text: s, err: true }) });
    // A fresh namespace each time, so one run cannot leave names behind for the next.
    const globals = py.toPy({});
    try {
      if (kind === 'judge') {
        globals.set('PAYLOAD', JSON.stringify(payload));
        const result = await py.runPythonAsync(code, { globals });
        send({ type: 'done', result: JSON.parse(result) });
      } else {
        await py.runPythonAsync(code, { globals });
        send({ type: 'done' });
      }
    } finally { globals.destroy?.(); }
  } catch (err) {
    send({ type: 'error', message: clean(err.message || err) });
  }
};
