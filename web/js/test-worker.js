// Runs one exercise's tests off the main thread, so an infinite loop in the
// learner's code can be stopped by terminating the worker.
import { runTests } from './testrunner.js';

self.onmessage = (e) => {
  const { files, includeSkipped } = e.data;
  let result;
  try { result = runTests(files, { includeSkipped }); }
  catch (err) { result = { tests: [], logs: [], fatal: String(err && err.message || err) }; }
  self.postMessage(result);
};
