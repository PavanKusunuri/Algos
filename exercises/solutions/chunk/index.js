// Reference solution: split an array into chunks of `size`.
// Time: O(n)  Space: O(n) for the output.
function chunk(array, size) {
  const chunked = [];
  for (let i = 0; i < array.length; i += size) {
    chunked.push(array.slice(i, i + size)); // slice stops at the end automatically
  }
  return chunked;
}

module.exports = chunk;
