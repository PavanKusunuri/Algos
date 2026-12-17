const findduplicates = require('./index');

test('findduplicates is a function', () => {
  expect(typeof findduplicates).toEqual('function');
});

test("two repeats", () => {
  expect(findduplicates([1, 2, 3, 2, 1, 4])).toEqual([1, 2]);
});

test("order of first appearance", () => {
  expect(findduplicates([4, 3, 2, 7, 8, 2, 3, 1])).toEqual([3, 2]);
});

test("no repeats", () => {
  expect(findduplicates([1, 2, 3])).toEqual([]);
});

test("empty array", () => {
  expect(findduplicates([])).toEqual([]);
});

test("listed once", () => {
  expect(findduplicates([5, 5, 5, 5])).toEqual([5]);
});

test("strings", () => {
  expect(findduplicates(['a', 'b', 'a'])).toEqual(['a']);
});
