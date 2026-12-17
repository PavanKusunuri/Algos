const firstunique = require('./index');

test('firstunique is a function', () => {
  expect(typeof firstunique).toEqual('function');
});

test("google", () => {
  expect(firstunique('google')).toBe('l');
});

test("swiss", () => {
  expect(firstunique('swiss')).toBe('w');
});

test("no unique character", () => {
  expect(firstunique('aabb')).toBeNull();
});

test("empty string", () => {
  expect(firstunique('')).toBeNull();
});

test("single character", () => {
  expect(firstunique('a')).toBe('a');
});

test("unique one is last", () => {
  expect(firstunique('aabbc')).toBe('c');
});
