// Reference solution: Flatten a Nested Object
// Method: Recursion that carries the path so far. At a plain object, recurse
//   with the extended path; otherwise store the value under that path.
// Brute force: No simpler approach; a loop with an explicit stack is
//   equivalent.
// Time: O(n) where n is the total number of keys across all nesting levels
//   (plus path-string building).
// Space: O(n) for the result plus O(d) recursion depth.

function flattenobject(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? prefix + '.' + key : key;
    const isPlainObject = value !== null && typeof value === 'object' && !Array.isArray(value);
    if (isPlainObject) flattenobject(value, path, out);   // go deeper, carrying the path
    else out[path] = value;
  }
  return out;
}

module.exports = flattenobject;
