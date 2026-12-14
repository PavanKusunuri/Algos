// Jest transform used only by `npm run test:solutions`.
//
// Some exercises (linkedlist, tree) ship with `describe.skip(...)` blocks so a
// learner can enable them one at a time. The reference solutions implement
// everything, so this transform turns those blocks back on in test files.
// Other files pass through unchanged. Node runs this code natively, so no
// Babel step is needed.
module.exports = {
  process(sourceText, sourcePath) {
    const isTestFile = /[\\/]test\.js$/.test(sourcePath);
    return { code: isTestFile ? sourceText.replace(/\bdescribe\.skip\(/g, 'describe(') : sourceText };
  },
};
