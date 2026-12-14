// Reference solution: is the string a palindrome? (spaces and punctuation count)
// Time: O(n)  Space: O(1)
// Two pointers move inward and stop at the first mismatch, so each character
// is compared at most once (the `every` version compares every pair twice).
function palindrome(str) {
  let left = 0;
  let right = str.length - 1;
  while (left < right) {
    if (str[left] !== str[right]) return false;
    left++;
    right--;
  }
  return true;
}

module.exports = palindrome;
