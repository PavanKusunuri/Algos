// Reference solution: Longest Consecutive Sequence
// Method: Put all numbers in a Set. Only start counting at a number n where n
//   - 1 is NOT in the Set (the start of a run), then walk n + 1, n + 2 ...
//   while they exist.
// Brute force: Sort the array and scan for runs: O(n log n). Or for every
//   number walk upward with includes: O(n²).
// Time: O(n): every number is visited at most twice (once in the loop, once
//   while walking a run from its start).
// Space: O(n) for the Set.

function longestconsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (set.has(n - 1)) continue;         // not the start of a run: skip it
    let length = 1;
    while (set.has(n + length)) length++;  // walk up the run
    if (length > best) best = length;
  }
  return best;
}

// Why O(n)? The while loop only runs from run starts, so each value is walked once in total.

module.exports = longestconsecutive;
