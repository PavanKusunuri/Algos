// Another way: pull the words out with a regular expression and count them
// with reduce.
// Time: O(n).
// Space: O(w) for w distinct words, plus the list of words.
// How to choose: the two do the same work, so choose by style. The loop is
// easier to read and to debug. Say that you would use a Map for text you do
// not control, because a word such as "constructor" can clash with a plain
// object.
function wordfrequency(str) {
  const words = str.toLowerCase().replace(/[^\w\s]/g, '').match(/\S+/g) || [];
  return words.reduce((freq, word) => {
    freq[word] = (freq[word] || 0) + 1;
    return freq;
  }, {});
}

module.exports = wordfrequency;
