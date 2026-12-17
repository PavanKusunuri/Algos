const isunique = require('./index');

test('isunique is a function', () => {
  expect(typeof isunique).toEqual('function');
});

test("all different", () => {
  expect(isunique('abc')).toBe(true);
});

test("has a repeat", () => {
  expect(isunique('google')).toBe(false);
});

test("empty string", () => {
  expect(isunique('')).toBe(true);
});

test("one character", () => {
  expect(isunique('a')).toBe(true);
});

test("case sensitive", () => {
  expect(isunique('aA')).toBe(true);
});

test("repeat at the end", () => {
  expect(isunique('abcda')).toBe(false);
});
