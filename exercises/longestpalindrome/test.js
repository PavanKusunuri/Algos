const longestpalindrome = require('./index');

test('longestpalindrome is a function', () => {
  expect(typeof longestpalindrome).toEqual('function');
});

test("babad", () => {
  expect(longestpalindrome('babad')).toEqual('bab');
});

test("even length", () => {
  expect(longestpalindrome('cbbd')).toEqual('bb');
});

test("long palindrome inside", () => {
  expect(longestpalindrome('forgeeksskeegfor')).toEqual('geeksskeeg');
});

test("single character", () => {
  expect(longestpalindrome('a')).toEqual('a');
});

test("empty string", () => {
  expect(longestpalindrome('')).toEqual('');
});

test("no repeats, first character", () => {
  expect(longestpalindrome('abcd')).toEqual('a');
});

test("whole string", () => {
  expect(longestpalindrome('racecar')).toEqual('racecar');
});
