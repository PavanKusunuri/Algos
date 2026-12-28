// Another way: keep a character only if this is the first place it appears.
// Time: O(n²), because indexOf searches from the start each time.
// Space: O(n) for the output.
// How to choose: this is one readable line and fine for short strings. The
// Set is the answer for long ones. When you see indexOf inside a loop, ask
// if a Set could replace it.
function uniquechars(str) {
  const chars = [...str];
  return chars.filter((ch, i) => chars.indexOf(ch) === i).join('');
}

module.exports = uniquechars;
