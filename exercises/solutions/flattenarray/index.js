// Reference solution: Flatten a Nested Array
// Method: Recursion: for each item, if it is an array flatten it and add the
//   pieces, otherwise add it. An explicit stack also works.
// Brute force: Repeatedly concat-spread one level until no arrays remain:
//   correct but re-copies the data on each pass.
// Time: O(n) where n is the total number of values including nested ones.
// Space: O(n) for the output plus O(d) recursion depth (d = nesting depth).

function flattenarray(arr) {
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item)) out.push(...flattenarray(item));   // recurse into nested arrays
    else out.push(item);
  }
  return out;
}

// Iterative version with a stack (avoids deep recursion limits):
//   const stack = [...arr]; const out = [];
//   while (stack.length) { const x = stack.pop(); Array.isArray(x) ? stack.push(...x) : out.push(x); }
//   return out.reverse();

module.exports = flattenarray;
