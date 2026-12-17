const flattenobject = require('./index');

test('flattenobject is a function', () => {
  expect(typeof flattenobject).toEqual('function');
});

test("nested keys", () => {
  expect(flattenobject({ a: { b: 1, c: { d: 2 } }, e: 3 })).toEqual({ 'a.b': 1, 'a.c.d': 2, e: 3 });
});

test("already flat", () => {
  expect(flattenobject({ a: 1, b: 2 })).toEqual({ a: 1, b: 2 });
});

test("empty object", () => {
  expect(flattenobject({})).toEqual({});
});

test("arrays stay as values", () => {
  expect(flattenobject({ a: [1, 2] })).toEqual({ a: [1, 2] });
});

test("null stays a value", () => {
  expect(flattenobject({ a: { b: null } })).toEqual({ 'a.b': null });
});

test("deep chain", () => {
  expect(flattenobject({ a: { b: { c: { d: 4 } } } })).toEqual({ 'a.b.c.d': 4 });
});
