const longestword = require('./index');

test('longestword is a function', () => {
  expect(typeof longestword).toEqual('function');
});

test("one clear winner", () => {
  expect(longestword('I love programming!')).toEqual('programming');
});

test("tie returns the first", () => {
  expect(longestword('The quick brown fox')).toEqual('quick');
});

test("empty string", () => {
  expect(longestword('')).toEqual('');
});

test("ignores punctuation", () => {
  expect(longestword('Hi, there...')).toEqual('there');
});

test("one word", () => {
  expect(longestword('hello')).toEqual('hello');
});
