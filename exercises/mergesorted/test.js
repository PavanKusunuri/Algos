const mergesorted = require('./index');

test('mergesorted is a function', () => {
  expect(typeof mergesorted).toEqual('function');
});

test("interleaved", () => {
  expect(mergesorted([1, 3, 5], [2, 4, 6])).toEqual([1, 2, 3, 4, 5, 6]);
});

test("one empty", () => {
  expect(mergesorted([], [1, 2])).toEqual([1, 2]);
});

test("both empty", () => {
  expect(mergesorted([], [])).toEqual([]);
});

test("keeps duplicates", () => {
  expect(mergesorted([1, 2, 2], [2, 3])).toEqual([1, 2, 2, 2, 3]);
});

test("different lengths", () => {
  expect(mergesorted([1], [2, 3, 4, 5])).toEqual([1, 2, 3, 4, 5]);
});

test("does not mutate the inputs", () => {
  expect(mergesorted(Object.freeze([1, 4]), Object.freeze([2, 3]))).toEqual([1, 2, 3, 4]);
});
