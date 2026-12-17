const reversewords = require('./index');

test('reversewords is a function', () => {
  expect(typeof reversewords).toEqual('function');
});

test("simple sentence", () => {
  expect(reversewords('the sky is blue')).toEqual('blue is sky the');
});

test("extra spaces", () => {
  expect(reversewords('  hello   world  ')).toEqual('world hello');
});

test("one word", () => {
  expect(reversewords('hello')).toEqual('hello');
});

test("empty string", () => {
  expect(reversewords('')).toEqual('');
});

test("only spaces", () => {
  expect(reversewords('   ')).toEqual('');
});
