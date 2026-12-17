const deepmerge = require('./index');

test('deepmerge is a function', () => {
  expect(typeof deepmerge).toEqual('function');
});

test("nested merge", () => {
  expect(deepmerge({ a: 1, b: { c: 2 } }, { b: { d: 3 }, e: 4 })).toEqual({ a: 1, b: { c: 2, d: 3 }, e: 4 });
});

test("b wins on a clash", () => {
  expect(deepmerge({ a: 1 }, { a: 2 })).toEqual({ a: 2 });
});

test("arrays are replaced", () => {
  expect(deepmerge({ a: [1] }, { a: [2] })).toEqual({ a: [2] });
});

test("does not mutate a", () => {
  expect((() => { const a = { x: { y: 1 } }; deepmerge(a, { x: { z: 2 } }); return a; })()).toEqual({ x: { y: 1 } });
});

test("empty objects", () => {
  expect(deepmerge({}, {})).toEqual({});
});

test("object replaced by a primitive", () => {
  expect(deepmerge({ a: { b: 1 } }, { a: 5 })).toEqual({ a: 5 });
});
