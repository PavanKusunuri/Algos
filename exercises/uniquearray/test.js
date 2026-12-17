const uniquearray = require('./index');

test('uniquearray is a function', () => {
  expect(typeof uniquearray).toEqual('function');
});

test("removes repeats", () => {
  expect(uniquearray([1, 2, 2, 3, 1])).toEqual([1, 2, 3]);
});

test("already unique", () => {
  expect(uniquearray([3, 1, 2])).toEqual([3, 1, 2]);
});

test("empty array", () => {
  expect(uniquearray([])).toEqual([]);
});

test("number and string are different", () => {
  expect(uniquearray([1, '1', 1])).toEqual([1, '1']);
});

test("does not mutate the input", () => {
  expect(uniquearray(Object.freeze([1, 1, 2]))).toEqual([1, 2]);
});

test("all the same", () => {
  expect(uniquearray([7, 7, 7])).toEqual([7]);
});
