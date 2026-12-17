const longestconsecutive = require('./index');

test('longestconsecutive is a function', () => {
  expect(typeof longestconsecutive).toEqual('function');
});

test("one run of four", () => {
  expect(longestconsecutive([100, 4, 200, 1, 3, 2])).toBe(4);
});

test("long run with a duplicate", () => {
  expect(longestconsecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1])).toBe(9);
});

test("empty array", () => {
  expect(longestconsecutive([])).toBe(0);
});

test("duplicates only count once", () => {
  expect(longestconsecutive([1, 2, 0, 1])).toBe(3);
});

test("no consecutive values", () => {
  expect(longestconsecutive([10, 30, 20])).toBe(1);
});

test("negative numbers", () => {
  expect(longestconsecutive([-1, -2, -3, 5])).toBe(3);
});

test("single value", () => {
  expect(longestconsecutive([7])).toBe(1);
});
