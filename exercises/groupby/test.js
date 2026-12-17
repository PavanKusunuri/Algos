const groupby = require('./index');

test('groupby is a function', () => {
  expect(typeof groupby).toEqual('function');
});

test("groups by city", () => {
  expect(groupby([{ n: 'a', c: 'x' }, { n: 'b', c: 'y' }, { n: 'c', c: 'x' }], 'c')).toEqual({ x: [{ n: 'a', c: 'x' }, { n: 'c', c: 'x' }], y: [{ n: 'b', c: 'y' }] });
});

test("empty array", () => {
  expect(groupby([], 'c')).toEqual({});
});

test("single group", () => {
  expect(groupby([{ k: 1 }, { k: 1 }], 'k')).toEqual({ 1: [{ k: 1 }, { k: 1 }] });
});

test("keeps order inside a group", () => {
  expect(groupby([{ id: 1, t: 'a' }, { id: 2, t: 'a' }, { id: 3, t: 'a' }], 't').a.map((o) => o.id)).toEqual([1, 2, 3]);
});

test("missing property goes under undefined", () => {
  expect(Object.keys(groupby([{ a: 1 }], 'b'))).toEqual(['undefined']);
});
