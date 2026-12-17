const sortbyfrequency = require('./index');

test('sortbyfrequency is a function', () => {
  expect(typeof sortbyfrequency).toEqual('function');
});

test("ties keep first-appearance order", () => {
  expect(sortbyfrequency([4, 5, 6, 5, 4, 3])).toEqual([4, 4, 5, 5, 6, 3]);
});

test("most frequent first", () => {
  expect(sortbyfrequency([1, 1, 2, 2, 2, 3])).toEqual([2, 2, 2, 1, 1, 3]);
});

test("empty array", () => {
  expect(sortbyfrequency([])).toEqual([]);
});

test("strings work too", () => {
  expect(sortbyfrequency(['b', 'a', 'b'])).toEqual(['b', 'b', 'a']);
});

test("all different", () => {
  expect(sortbyfrequency([3, 1, 2])).toEqual([3, 1, 2]);
});

test("does not mutate the input", () => {
  expect(sortbyfrequency(Object.freeze([2, 1, 2]))).toEqual([2, 2, 1]);
});
