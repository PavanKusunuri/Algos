// Reference solution: String Rotation
// Method: Trick: every rotation of a is a substring of a + a. Check the
//   lengths match, then test whether b is inside a + a.
// Brute force: Try all n rotations of a and compare each with b: O(n²).
// Time: O(n) with a linear substring search (includes may be O(n·m) worst
//   case in simple implementations).
// Space: O(n) for the doubled string.

function stringrotation(a, b) {
  if (a.length !== b.length) return false;   // different lengths can never match
  return (a + a).includes(b);                // every rotation hides inside a + a
}

// Example: 'waterbottle' + 'waterbottle' = 'waterbottlewaterbottle'
// 'erbottlewat' appears inside it.

module.exports = stringrotation;
