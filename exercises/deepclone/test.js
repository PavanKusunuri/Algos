const deepclone = require('./index');

test('deepclone is a function', () => {
  expect(typeof deepclone).toEqual('function');
});

test("primitives come back as they are", () => {
  expect([deepclone(5), deepclone('a'), deepclone(null), deepclone(true)]).toEqual([5, 'a', null, true]);
});

test("nested copy equals the original", () => {
  expect(deepclone({ a: { b: [1, { c: 2 }] } })).toEqual({ a: { b: [1, { c: 2 }] } });
});

test("is a different object", () => {
  expect((() => { const o = { a: 1 }; return deepclone(o) !== o; })()).toBe(true);
});

test("nested objects are copied too", () => {
  expect((() => { const o = { a: { b: 1 } }; const c = deepclone(o); c.a.b = 2; return o.a.b; })()).toBe(1);
});

test("arrays are copied", () => {
  expect((() => { const o = { list: [1, 2] }; const c = deepclone(o); c.list.push(3); return o.list.length; })()).toBe(2);
});

test("keeps Date objects", () => {
  expect((() => { const c = deepclone({ d: new Date(0) }); return [c.d instanceof Date, c.d.getTime()]; })()).toEqual([true, 0]);
});

test("array stays an array", () => {
  expect(Array.isArray(deepclone([1, [2]]))).toBe(true);
});
