// Another way: read from the back and copy out one word at a time.
// Time: O(n).
// Space: O(n) for the output.
// How to choose: split, reverse and join is the best everyday answer. Write
// this one when the interviewer says "without split or reverse". It also
// never creates the empty pieces that you have to filter out.
function reversewords(str) {
  const words = [];
  let end = str.length - 1;
  while (end >= 0) {
    while (end >= 0 && /\s/.test(str[end])) end--;       // skip spaces
    let start = end;
    while (start >= 0 && !/\s/.test(str[start])) start--; // walk to the front of the word
    if (end >= 0) words.push(str.slice(start + 1, end + 1));
    end = start;
  }
  return words.join(' ');
}

module.exports = reversewords;
