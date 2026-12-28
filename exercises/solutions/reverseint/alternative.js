// Another way: arithmetic. Take the last digit off, and add it to the end of
// the answer.
// Time: O(d), where d is the number of digits.
// Space: O(1).
// How to choose: the string version is quicker to write. Use arithmetic when
// asked "without converting to a string", or when you must check for
// overflow while you build the number.
function reverseInt(n) {
  let rest = Math.abs(n), reversed = 0;
  while (rest > 0) {
    reversed = reversed * 10 + (rest % 10);  // rest % 10 is the last digit
    rest = Math.floor(rest / 10);            // drop it
  }
  return reversed * Math.sign(n);
}

module.exports = reverseInt;
