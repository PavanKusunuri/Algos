const missingnumber = require('./index');

test('missingnumber is a function', () => {
  expect(typeof missingnumber).toEqual('function');
});

test("missing in the middle", () => {
  expect(missingnumber([1, 2, 4, 5])).toBe(3);
});

test("unsorted", () => {
  expect(missingnumber([5, 1, 4, 2])).toBe(3);
});

test("missing the first", () => {
  expect(missingnumber([2, 3, 4])).toBe(1);
});

test("missing the last", () => {
  expect(missingnumber([1, 2, 3])).toBe(4);
});

test("one element", () => {
  expect(missingnumber([1])).toBe(2);
});

test("empty array", () => {
  expect(missingnumber([])).toBe(1);
});
