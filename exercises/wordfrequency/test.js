const wordfrequency = require('./index');

test('wordfrequency is a function', () => {
  expect(typeof wordfrequency).toEqual('function');
});

test("mixed case", () => {
  expect(wordfrequency('the cat and The dog')).toEqual({ the: 2, cat: 1, and: 1, dog: 1 });
});

test("punctuation", () => {
  expect(wordfrequency('Hello, hello!')).toEqual({ hello: 2 });
});

test("empty string", () => {
  expect(wordfrequency('')).toEqual({});
});

test("extra spaces", () => {
  expect(wordfrequency('a  b   a')).toEqual({ a: 2, b: 1 });
});

test("single word", () => {
  expect(wordfrequency('hi')).toEqual({ hi: 1 });
});
