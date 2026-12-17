// Reference solution: Intersection of Two Arrays
// Method: Put the second array in a Set for O(1) lookups, then walk the first
//   array and keep values found there (removing each once used so it is not
//   repeated).
// Brute force: For each item in a, scan b with includes: O(n·m).
// Time: O(n + m): build the Set from b, one pass over a.
// Space: O(m) for the Set of b (plus the result).

function intersection(a, b) {
  const inB = new Set(b);
  const out = [];
  for (const x of a) {
    if (inB.has(x)) {
      out.push(x);
      inB.delete(x);          // so a repeated value in a is added only once
    }
  }
  return out;
}

// Tip: put the SMALLER array in the Set to save space.

module.exports = intersection;
