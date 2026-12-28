// Another way: keep an item only if this is the first place it appears.
// Time: O(n²).
// Space: O(n) for the output.
// How to choose: the Set is shorter and faster, so use it. This version
// matters when "equal" means something else: replace indexOf with findIndex,
// and you can compare objects by their id.
function uniquearray(arr) {
  return arr.filter((x, i) => arr.indexOf(x) === i);
}

module.exports = uniquearray;
