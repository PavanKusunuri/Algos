const charfrequency = require('./index');

test('charfrequency is a function', () => {
  expect(typeof charfrequency).toEqual('function');
});

test("google", () => {
  expect(charfrequency('google')).toEqual({ g: 2, o: 2, l: 1, e: 1 });
});

test("hello", () => {
  expect(charfrequency('hello')).toEqual({ h: 1, e: 1, l: 2, o: 1 });
});

test("counts spaces", () => {
  expect(charfrequency('a a')).toEqual({ a: 2, ' ': 1 });
});

test("empty string", () => {
  expect(charfrequency('')).toEqual({});
});

test("case sensitive", () => {
  expect(charfrequency('aA')).toEqual({ a: 1, A: 1 });
});
