const flattenarray = require('./index');

test('flattenarray is a function', () => {
  expect(typeof flattenarray).toEqual('function');
});

test("deeply nested", () => {
  expect(flattenarray([1, [2, [3, [4]]]])).toEqual([1, 2, 3, 4]);
});

test("already flat", () => {
  expect(flattenarray([1, 2, 3])).toEqual([1, 2, 3]);
});

test("only empty arrays", () => {
  expect(flattenarray([[], [[]]])).toEqual([]);
});

test("mixed values", () => {
  expect(flattenarray([1, ['a', [true, [null]]]])).toEqual([1, 'a', true, null]);
});

test("empty array", () => {
  expect(flattenarray([])).toEqual([]);
});

test("siblings at several depths", () => {
  expect(flattenarray([[1, 2], [3, [4, 5]], 6])).toEqual([1, 2, 3, 4, 5, 6]);
});
