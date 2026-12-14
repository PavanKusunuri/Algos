// Jest resolver used only by `npm run test:solutions`.
//
// Every exercise test does `require('./index')` (and some also require a
// helper like './queue'). When the same relative path exists under
// solutions/<exercise>/, this resolver loads that file instead, so the
// original tests run unchanged against the reference solutions.
const fs = require('fs');
const path = require('path');

const EXERCISES_DIR = path.resolve(__dirname, '..');
const SOLUTIONS_DIR = __dirname;

module.exports = (request, options) => {
  const resolved = options.defaultResolver(request, options);
  if (!request.startsWith('.')) return resolved;

  const rel = path.relative(EXERCISES_DIR, resolved);
  const insideExercises = !rel.startsWith('..') && !path.isAbsolute(rel);
  const alreadySolution = rel.split(path.sep)[0] === 'solutions';
  if (!insideExercises || alreadySolution) return resolved;

  const candidate = path.join(SOLUTIONS_DIR, rel);
  return fs.existsSync(candidate) ? candidate : resolved;
};
