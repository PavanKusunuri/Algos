// Another way: sort, then count neighbours that go up by one.
// Time: O(n log n).
// Space: O(n) for the copy.
// How to choose: sorting is easier to find and is a safe first answer. The
// Set is the O(n) answer that the interviewer is hoping for. In both, watch
// out for repeated numbers: here the inner Set removes them.
function longestconsecutive(nums) {
  const sorted = [...new Set(nums)].sort((a, b) => a - b);
  let best = 0, run = 0;
  sorted.forEach((x, i) => {
    run = x === sorted[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

module.exports = longestconsecutive;
