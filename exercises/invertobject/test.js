const invertobject = require('./index');

test('invertobject is a function', () => {
  expect(typeof invertobject).toEqual('function');
});

test("swaps keys and values", () => {
  expect(invertobject({ a: '1', b: '2' })).toEqual({ 1: 'a', 2: 'b' });
});

test("later key wins on a clash", () => {
  expect(invertobject({ a: 'x', b: 'x' })).toEqual({ x: 'b' });
});

test("empty object", () => {
  expect(invertobject({})).toEqual({});
});

test("number values become string keys", () => {
  expect(Object.keys(invertobject({ a: 1 }))).toEqual(['1']);
});

test("does not change the input", () => {
  expect(invertobject(Object.freeze({ a: 'b' }))).toEqual({ b: 'a' });
});
