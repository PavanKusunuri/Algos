// Reference solution: reverse the digits of an integer, keeping its sign.
// Time: O(d)  Space: O(d), where d is the number of digits.
function reverseInt(n) {
  const reversedDigits = Math.abs(n).toString().split('').reverse().join('');
  // parseInt drops leading zeros ("09" -> 9); Math.sign restores the sign.
  return parseInt(reversedDigits, 10) * Math.sign(n);
}

// Arithmetic alternative with O(1) space:
//   let r = 0, m = Math.abs(n);
//   while (m > 0) { r = r * 10 + (m % 10); m = Math.floor(m / 10); }
//   return r * Math.sign(n);

module.exports = reverseInt;
