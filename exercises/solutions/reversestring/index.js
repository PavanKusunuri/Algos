// Reference solution: reverse a string.
// Time: O(n)  Space: O(n) for the new string.
// Walk the string once and build the result from the back.
function reverse(str) {
  let reversed = '';
  for (const character of str) {
    reversed = character + reversed;
  }
  return reversed;
}

// One-liner alternative (same complexity):
//   return str.split('').reverse().join('');

module.exports = reverse;
