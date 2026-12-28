// Another way: go through the items, and start a new chunk whenever the last
// one is full.
// Time: O(n).
// Space: O(n) for the output.
// How to choose: slicing is shorter and is what most people should write.
// This version is the one you need when items arrive one at a time and you
// cannot slice.
function chunk(array, size) {
  const chunked = [];
  for (const item of array) {
    const last = chunked[chunked.length - 1];
    if (!last || last.length === size) chunked.push([item]);
    else last.push(item);
  }
  return chunked;
}

module.exports = chunk;
