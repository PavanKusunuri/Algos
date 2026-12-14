// Reference solution: n-th Fibonacci number, where fib(0) = 0 and fib(1) = 1.
// Time: O(n)  Space: O(1)
// Plain recursion (fib(n-1) + fib(n-2)) is O(2^n) and is far too slow for
// fib(39) in the tests. Keeping only the last two values fixes that.
function fib(n) {
  let prev = 0;
  let cur = 1;
  if (n === 0) return 0;
  for (let i = 2; i <= n; i++) {
    [prev, cur] = [cur, prev + cur];
  }
  return cur;
}

// Memoized recursion, also O(n) time but O(n) space:
//   function fib(n, memo = {}) {
//     if (n < 2) return n;
//     if (memo[n]) return memo[n];
//     return (memo[n] = fib(n - 1, memo) + fib(n - 2, memo));
//   }

module.exports = fib;
