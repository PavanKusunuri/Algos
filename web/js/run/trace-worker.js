// Records a solution's run off the page (see trace.js).
import { trace } from './trace.js';
import { errorText } from './judge.js';

self.onmessage = (e) => {
  try { self.postMessage(trace(e.data)); }
  catch (err) { self.postMessage({ steps: [], error: errorText(err) }); }
};
