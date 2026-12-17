const duplicatechars = require('./index');

test('duplicatechars is a function', () => {
  expect(typeof duplicatechars).toEqual('function');
});

test("google", () => {
  expect(duplicatechars('google')).toEqual(['g', 'o']);
});

test("programming", () => {
  expect(duplicatechars('programming')).toEqual(['r', 'g', 'm']);
});

test("no repeats", () => {
  expect(duplicatechars('abc')).toEqual([]);
});

test("empty string", () => {
  expect(duplicatechars('')).toEqual([]);
});

test("listed once even if repeated many times", () => {
  expect(duplicatechars('aaaa')).toEqual(['a']);
});

test("case sensitive", () => {
  expect(duplicatechars('aA')).toEqual([]);
});
