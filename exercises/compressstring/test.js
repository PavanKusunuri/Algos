const compressstring = require('./index');

test('compressstring is a function', () => {
  expect(typeof compressstring).toEqual('function');
});

test("compresses runs", () => {
  expect(compressstring('aabcccccaaa')).toEqual('a2b1c5a3');
});

test("not shorter returns the original", () => {
  expect(compressstring('abc')).toEqual('abc');
});

test("same length returns the original", () => {
  expect(compressstring('aabb')).toEqual('aabb');
});

test("empty string", () => {
  expect(compressstring('')).toEqual('');
});

test("one long run", () => {
  expect(compressstring('aaaaaaaaaa')).toEqual('a10');
});

test("case sensitive", () => {
  expect(compressstring('aaAA')).toEqual('aaAA');
});
