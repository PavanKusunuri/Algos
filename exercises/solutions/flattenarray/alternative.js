// Another way: a stack in place of recursion.
// Time: O(n).
// Space: O(n).
// How to choose: recursion is easier to read and is the answer to start
// with. Use the stack when the nesting can be thousands of levels deep,
// because recursion would run out of call stack. In real code,
// arr.flat(Infinity) does this.
function flattenarray(arr) {
  const stack = [...arr].reverse(), out = []; // reversed, so the first item is on top
  while (stack.length) {
    const item = stack.pop();
    if (Array.isArray(item)) for (let i = item.length - 1; i >= 0; i--) stack.push(item[i]);
    else out.push(item);
  }
  return out;
}

module.exports = flattenarray;
