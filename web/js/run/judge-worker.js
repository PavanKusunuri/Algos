// Runs the judge off the page, so a loop that never ends can be stopped.
import { judge, errorText } from './judge.js';

self.onmessage = (e) => {
  try { self.postMessage(judge(e.data)); }
  catch (err) { self.postMessage({ results: [], logs: [], fatal: errorText(err) }); }
};
