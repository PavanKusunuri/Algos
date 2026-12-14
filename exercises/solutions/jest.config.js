// Runs every exercise's test.js against the reference solutions in this folder.
// Usage (from the exercises folder):  npm run test:solutions
module.exports = {
  rootDir: '..',
  testEnvironment: 'node',
  silent: true, // the fizzbuzz/steps/pyramid tests spy on console.log; keep output readable
  testMatch: ['<rootDir>/*/test.js'],
  resolver: '<rootDir>/solutions/resolver.js',
  transform: { '\\.js$': '<rootDir>/solutions/unskip-transform.js' },
};
