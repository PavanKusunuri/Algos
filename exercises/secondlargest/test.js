const secondlargest = require('./index');

test('secondlargest is a function', () => {
  expect(typeof secondlargest).toEqual('function');
});

test("with a repeated maximum", () => {
  expect(secondlargest([3, 1, 4, 4, 2])).toBe(3);
});

test("all the same", () => {
  expect(secondlargest([5, 5, 5])).toBeNull();
});

test("negative numbers", () => {
  expect(secondlargest([-1, -2])).toBe(-2);
});

test("single element", () => {
  expect(secondlargest([10])).toBeNull();
});

test("empty array", () => {
  expect(secondlargest([])).toBeNull();
});

test("descending order", () => {
  expect(secondlargest([9, 8, 7, 6])).toBe(8);
});

test("ascending order", () => {
  expect(secondlargest([1, 2, 3, 4])).toBe(3);
});
