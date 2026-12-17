const longestcommonprefix = require('./index');

test('longestcommonprefix is a function', () => {
  expect(typeof longestcommonprefix).toEqual('function');
});

test("shared prefix", () => {
  expect(longestcommonprefix(['flower', 'flow', 'flight'])).toEqual('fl');
});

test("no shared prefix", () => {
  expect(longestcommonprefix(['dog', 'car'])).toEqual('');
});

test("empty array", () => {
  expect(longestcommonprefix([])).toEqual('');
});

test("single string", () => {
  expect(longestcommonprefix(['alone'])).toEqual('alone');
});

test("one string is the prefix", () => {
  expect(longestcommonprefix(['ab', 'abc', 'abcd'])).toEqual('ab');
});

test("identical strings", () => {
  expect(longestcommonprefix(['same', 'same'])).toEqual('same');
});

test("contains an empty string", () => {
  expect(longestcommonprefix(['abc', ''])).toEqual('');
});
