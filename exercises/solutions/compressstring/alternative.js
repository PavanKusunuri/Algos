// Another way: let a regular expression find the runs.
// Time: O(n).
// Space: O(n).
// How to choose: the regex is short, but you must be able to explain (.)\1*:
// one character, then the same character again and again. If you cannot,
// write the loop. It is also the version to use when the array must be
// changed in place.
function compressstring(str) {
  const compressed = str.replace(/([\s\S])\1*/g, (run, ch) => ch + run.length);
  return compressed.length < str.length ? compressed : str;
}

module.exports = compressstring;
