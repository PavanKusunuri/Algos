const intersection = require('./index');

test('intersection is a function', () => {
  expect(typeof intersection).toEqual('function');
});

test("repeated values", () => {
  expect(intersection([1, 2, 2, 1], [2, 2])).toEqual([2]);
});

test("order follows the first array", () => {
  expect(intersection([4, 9, 5], [9, 4, 9, 8, 4])).toEqual([4, 9]);
});

test("nothing in common", () => {
  expect(intersection([1, 2], [3, 4])).toEqual([]);
});

test("empty first array", () => {
  expect(intersection([], [1, 2])).toEqual([]);
});

test("empty second array", () => {
  expect(intersection([1, 2], [])).toEqual([]);
});

test("identical arrays", () => {
  expect(intersection([1, 2, 3], [1, 2, 3])).toEqual([1, 2, 3]);
});
