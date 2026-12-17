const stringrotation = require('./index');

test('stringrotation is a function', () => {
  expect(typeof stringrotation).toEqual('function');
});

test("a rotation", () => {
  expect(stringrotation('waterbottle', 'erbottlewat')).toBe(true);
});

test("not a rotation", () => {
  expect(stringrotation('abc', 'acb')).toBe(false);
});

test("different lengths", () => {
  expect(stringrotation('a', 'ab')).toBe(false);
});

test("both empty", () => {
  expect(stringrotation('', '')).toBe(true);
});

test("same string", () => {
  expect(stringrotation('abc', 'abc')).toBe(true);
});

test("rotation by one", () => {
  expect(stringrotation('abcd', 'bcda')).toBe(true);
});
