// Another way: recursion that remembers its answers (memoization).
// Time: O(n).
// Space: O(n) for the saved answers and the call stack.
// How to choose: the loop with two variables is best for one value.
// Memoization is the general tool: it turns almost any slow recursion into a
// fast one, so practise the move here, where it is easy.
function fib(n, memo = new Map()) {
  if (n < 2) return n;
  if (!memo.has(n)) memo.set(n, fib(n - 1, memo) + fib(n - 2, memo));
  return memo.get(n);
}

module.exports = fib;
