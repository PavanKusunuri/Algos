const rotatearray = require('./index');

test('rotatearray is a function', () => {
  expect(typeof rotatearray).toEqual('function');
});

test("rotate by 3", () => {
  expect(rotatearray([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([5, 6, 7, 1, 2, 3, 4]);
});

test("k larger than length", () => {
  expect(rotatearray([1, 2], 5)).toEqual([2, 1]);
});

test("k is zero", () => {
  expect(rotatearray([1, 2, 3], 0)).toEqual([1, 2, 3]);
});

test("k equals length", () => {
  expect(rotatearray([1, 2, 3], 3)).toEqual([1, 2, 3]);
});

test("empty array", () => {
  expect(rotatearray([], 4)).toEqual([]);
});

test("does not mutate the input", () => {
  expect(rotatearray(Object.freeze([1, 2, 3]), 1)).toEqual([3, 1, 2]);
});
