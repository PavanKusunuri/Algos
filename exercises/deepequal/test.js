const deepequal = require('./index');

test('deepequal is a function', () => {
  expect(typeof deepequal).toEqual('function');
});

test("equal objects, different key order", () => {
  expect(deepequal({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })).toBe(true);
});

test("array order matters", () => {
  expect(deepequal([1, 2], [2, 1])).toBe(false);
});

test("object vs array", () => {
  expect(deepequal({}, [])).toBe(false);
});

test("different value deep inside", () => {
  expect(deepequal({ a: { b: 1 } }, { a: { b: 2 } })).toBe(false);
});

test("extra key", () => {
  expect(deepequal({ a: 1 }, { a: 1, b: 2 })).toBe(false);
});

test("primitives", () => {
  expect(deepequal(3, 3)).toBe(true);
});

test("null is not an object here", () => {
  expect(deepequal(null, {})).toBe(false);
});

test("both null", () => {
  expect(deepequal(null, null)).toBe(true);
});

test("different primitives", () => {
  expect(deepequal(1, '1')).toBe(false);
});
