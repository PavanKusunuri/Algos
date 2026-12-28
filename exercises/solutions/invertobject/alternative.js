// Another way: turn it into pairs, swap each pair, and build an object
// again.
// Time: O(n).
// Space: O(n).
// How to choose: they cost the same. This one is short and clear if you know
// Object.fromEntries. The loop is easier to change, for example to collect
// all the keys that share a value.
function invertobject(obj) {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [value, key]));
}

module.exports = invertobject;
