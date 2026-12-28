// Another way: return a small flat object from each level, and combine them.
// Time: O(n · d), because keys are copied again at each of the d levels.
// Space: O(n).
// How to choose: this version has no extra parameters, so it is easier to
// reason about: each call only answers for its own part. Passing one shared
// result along copies less, so it is better for deep or large objects.
function flattenobject(obj) {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      for (const [path, inner] of Object.entries(flattenobject(value))) out[key + '.' + path] = inner;
    } else out[key] = value;
  }
  return out;
}

module.exports = flattenobject;
