// Reference solution: Invert an Object
// Method: Loop over Object.entries and write each pair back reversed into a
//   new object.
// Brute force: There is no slower correct approach; the cost is just one
//   pass.
// Time: O(n) for n keys.
// Space: O(n) for the new object.

function invertobject(obj) {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    out[value] = key;               // a later duplicate value overwrites the earlier one
  }
  return out;
}

// Same thing: Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]))

module.exports = invertobject;
