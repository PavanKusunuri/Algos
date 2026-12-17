const uniquechars = require('./index');

test('uniquechars is a function', () => {
  expect(typeof uniquechars).toEqual('function');
});

test("google", () => {
  expect(uniquechars('google')).toEqual('gole');
});

test("all the same", () => {
  expect(uniquechars('aaaa')).toEqual('a');
});

test("repeating pattern", () => {
  expect(uniquechars('abcabc')).toEqual('abc');
});

test("empty string", () => {
  expect(uniquechars('')).toEqual('');
});

test("case sensitive (G and g differ)", () => {
  expect(uniquechars('Google')).toEqual('Gogle');
});

test("keeps spaces", () => {
  expect(uniquechars('hello world')).toEqual('helo wrd');
});

test("keeps emoji whole", () => {
  expect(uniquechars('a😀b😀')).toEqual('a😀b');
});
