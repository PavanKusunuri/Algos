// Another way: sort the characters, so equal ones stand together, then find
// the longest run.
// Time: O(n log n) for the sort.
// Space: O(n).
// How to choose: the frequency map is the better answer: O(n), and it works
// for a stream. Sorting is useful when you cannot use a map. On a tie, this
// version may give a different character.
function maxChar(str) {
  const chars = [...str].sort();
  let best = '', bestRun = 0, run = 0;
  chars.forEach((ch, i) => {
    run = ch === chars[i - 1] ? run + 1 : 1;
    if (run > bestRun) { bestRun = run; best = ch; }
  });
  return best;
}

module.exports = maxChar;
