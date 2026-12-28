// Runnable solutions for GUIDE-4.md.  Run:  node interview-guide/solutions4.js
const assert = require('assert');
const { MinHeap } = require('./heap');

// 28. Single Number (bit manipulation: XOR) -----------------------------------
function singleNumber(nums) {
  let result = 0;
  for (const n of nums) result ^= n; // pairs cancel out: x ^ x = 0, x ^ 0 = x
  return result;
}

// 29. Counting Bits (bit manipulation + DP) -----------------------------------
function countBits(n) {
  const bits = new Array(n + 1).fill(0);
  // i >> 1 is i with its last bit removed (already computed); i & 1 is that last bit.
  for (let i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
  return bits;
}

// 30. House Robber (1D DP) ----------------------------------------------------
function rob(nums) {
  let skipPrev = 0; // best total up to i-2 (equivalently: best that does not use house i-1)
  let best = 0;     // best total up to i-1
  for (const money of nums) {
    [skipPrev, best] = [best, Math.max(best, skipPrev + money)];
  }
  return best;
}

// 31. Longest Increasing Subsequence ------------------------------------------
// O(n^2) DP: dp[i] = length of the longest increasing subsequence ending at i.
function lengthOfLISQuadratic(nums) {
  if (!nums.length) return 0;
  const dp = new Array(nums.length).fill(1);
  for (let i = 1; i < nums.length; i++)
    for (let j = 0; j < i; j++)
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
  return Math.max(...dp);
}

// O(n log n): tails[len - 1] = smallest possible tail of an increasing
// subsequence of length len. tails stays sorted, so we can binary search it.
function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length; // first index with tails[idx] >= x
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x; // extend (lo === length) or replace with a smaller tail
  }
  return tails.length;
}

// 32. Word Break (DP over prefixes) -------------------------------------------
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  let maxLen = 0;
  for (const w of words) maxLen = Math.max(maxLen, w.length);
  const dp = new Array(s.length + 1).fill(false); // dp[i]: s.slice(0, i) can be segmented
  dp[0] = true;
  for (let i = 1; i <= s.length; i++) {
    for (let len = 1; len <= Math.min(maxLen, i); len++) {
      if (dp[i - len] && words.has(s.slice(i - len, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}

// 33. Longest Common Subsequence (2D DP) ---------------------------------------
function longestCommonSubsequence(a, b) {
  // dp[i][j] = LCS length of a.slice(0, i) and b.slice(0, j)
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

// 34. Subsets (backtracking) -----------------------------------------------------
function subsets(nums) {
  const result = [];
  const path = [];
  function backtrack(start) {
    result.push([...path]);            // every path is a valid subset
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);              // choose
      backtrack(i + 1);                // explore (only later elements, so no repeats)
      path.pop();                      // un-choose
    }
  }
  backtrack(0);
  return result;
}

// 35. Combination Sum (backtracking with reuse + pruning) ------------------------
function combinationSum(candidates, target) {
  const sorted = [...candidates].sort((x, y) => x - y);
  const result = [];
  const path = [];
  function backtrack(start, remaining) {
    if (remaining === 0) { result.push([...path]); return; }
    for (let i = start; i < sorted.length; i++) {
      if (sorted[i] > remaining) break; // sorted, so every later candidate is too big as well
      path.push(sorted[i]);
      backtrack(i, remaining - sorted[i]); // i, not i + 1: the same number may be reused
      path.pop();
    }
  }
  backtrack(0, target);
  return result;
}

// 36. Implement Trie (prefix tree) --------------------------------------------
class Trie {
  constructor() {
    this.root = { children: {}, isWord: false };
    this.size = 0; // number of insert calls, so startsWith('') is false on an empty trie
  }

  insert(word) {
    this.size++;
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) node.children[ch] = { children: {}, isWord: false };
      node = node.children[ch];
    }
    node.isWord = true;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null && node.isWord;
  }

  // Nodes are only created by insert, so reaching a node means some word passes through it.
  startsWith(prefix) {
    return this.size > 0 && this._walk(prefix) !== null;
  }

  _walk(str) {
    let node = this.root;
    for (const ch of str) {
      node = node.children[ch];
      if (!node) return null;
    }
    return node;
  }
}

// 37. Kth Largest Element in an Array (min-heap of size k) ---------------------
function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size() > k) heap.pop(); // drop the smallest, keeping the k largest
  }
  return heap.peek(); // the smallest of the k largest is the kth largest
}

// 38. Rotting Oranges (multi-source BFS on a grid) ----------------------------
function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  const g = grid.map(row => [...row]); // don't mutate the caller's grid
  let queue = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  let minutes = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length && fresh > 0) {
    const next = [];
    for (const [r, c] of queue) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          next.push([nr, nc]);
        }
      }
    }
    queue = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}

// 39. Course Schedule (topological sort, Kahn's algorithm) ---------------------
function canFinish(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    graph[pre].push(course); // edge pre -> course
    indegree[course]++;
  }
  const queue = [];
  for (let i = 0; i < numCourses; i++) if (indegree[i] === 0) queue.push(i);
  let taken = 0;
  for (let head = 0; head < queue.length; head++) {
    const pre = queue[head];
    taken++;
    for (const course of graph[pre]) {
      if (--indegree[course] === 0) queue.push(course);
    }
  }
  return taken === numCourses; // courses never reaching indegree 0 are stuck in a cycle
}

// 40. Network Delay Time (Dijkstra's shortest paths) ---------------------------
function networkDelayTime(times, n, k) {
  const graph = Array.from({ length: n + 1 }, () => []); // nodes are 1..n
  for (const [u, v, w] of times) graph[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const heap = new MinHeap((a, b) => a[0] - b[0]); // [distance, node]
  heap.push([0, k]);
  while (heap.size()) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue; // stale entry: u was already reached by a shorter path
    for (const [v, w] of graph[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        heap.push([dist[v], v]);
      }
    }
  }
  let longest = 0;
  for (let i = 1; i <= n; i++) longest = Math.max(longest, dist[i]);
  return longest === Infinity ? -1 : longest;
}

// Tests -------------------------------------------------------------------------
assert.strictEqual(singleNumber([2, 2, 1]), 1);
assert.strictEqual(singleNumber([4, 1, 2, 1, 2]), 4);
assert.strictEqual(singleNumber([1]), 1);
assert.strictEqual(singleNumber([-3, 7, 7]), -3);

assert.deepStrictEqual(countBits(2), [0, 1, 1]);
assert.deepStrictEqual(countBits(5), [0, 1, 1, 2, 1, 2]);
assert.deepStrictEqual(countBits(0), [0]);

assert.strictEqual(rob([1, 2, 3, 1]), 4);
assert.strictEqual(rob([2, 7, 9, 3, 1]), 12);
assert.strictEqual(rob([2, 1, 1, 2]), 4); // skipping two houses in a row can be optimal
assert.strictEqual(rob([]), 0);
assert.strictEqual(rob([5]), 5);

assert.strictEqual(lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]), 4);
assert.strictEqual(lengthOfLIS([0, 1, 0, 3, 2, 3]), 4);
assert.strictEqual(lengthOfLIS([7, 7, 7, 7]), 1); // strictly increasing
assert.strictEqual(lengthOfLIS([]), 0);
assert.strictEqual(lengthOfLISQuadratic([10, 9, 2, 5, 3, 7, 101, 18]), 4);
assert.strictEqual(lengthOfLISQuadratic([7, 7, 7, 7]), 1);

assert.strictEqual(wordBreak('leetcode', ['leet', 'code']), true);
assert.strictEqual(wordBreak('applepenapple', ['apple', 'pen']), true);
assert.strictEqual(wordBreak('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), false);
assert.strictEqual(wordBreak('', ['a']), true);

assert.strictEqual(longestCommonSubsequence('abcde', 'ace'), 3);
assert.strictEqual(longestCommonSubsequence('abc', 'abc'), 3);
assert.strictEqual(longestCommonSubsequence('abc', 'def'), 0);
assert.strictEqual(longestCommonSubsequence('', 'abc'), 0);

const sortSets = sets => sets.map(s => [...s].sort((a, b) => a - b)).sort((a, b) => a.join() < b.join() ? -1 : a.join() > b.join() ? 1 : 0);
assert.deepStrictEqual(sortSets(subsets([1, 2, 3])), sortSets([[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]));
assert.deepStrictEqual(subsets([]), [[]]);
assert.strictEqual(subsets([1, 2, 3, 4, 5]).length, 32);

assert.deepStrictEqual(sortSets(combinationSum([2, 3, 6, 7], 7)), sortSets([[2, 2, 3], [7]]));
assert.deepStrictEqual(sortSets(combinationSum([2, 3, 5], 8)), sortSets([[2, 2, 2, 2], [2, 3, 3], [3, 5]]));
assert.deepStrictEqual(combinationSum([2], 1), []);

const trie = new Trie();
assert.strictEqual(trie.startsWith(''), false); // nothing inserted yet
trie.insert('apple');
assert.strictEqual(trie.search('apple'), true);
assert.strictEqual(trie.search('app'), false);   // a prefix, not an inserted word
assert.strictEqual(trie.startsWith('app'), true);
trie.insert('app');
assert.strictEqual(trie.search('app'), true);
assert.strictEqual(trie.startsWith('b'), false);

assert.strictEqual(findKthLargest([3, 2, 1, 5, 6, 4], 2), 5);
assert.strictEqual(findKthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4); // duplicates count separately
assert.strictEqual(findKthLargest([1], 1), 1);

assert.strictEqual(orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]), 4);
assert.strictEqual(orangesRotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]), -1);
assert.strictEqual(orangesRotting([[0, 2]]), 0);
assert.strictEqual(orangesRotting([[0]]), 0);

assert.strictEqual(canFinish(2, [[1, 0]]), true);
assert.strictEqual(canFinish(2, [[1, 0], [0, 1]]), false);
assert.strictEqual(canFinish(4, [[1, 0], [2, 1], [3, 2], [1, 3]]), false); // cycle 1 -> 2 -> 3 -> 1
assert.strictEqual(canFinish(3, []), true);

assert.strictEqual(networkDelayTime([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2), 2);
assert.strictEqual(networkDelayTime([[1, 2, 1]], 2, 1), 1);
assert.strictEqual(networkDelayTime([[1, 2, 1]], 2, 2), -1);
assert.strictEqual(networkDelayTime([[1, 2, 5], [1, 3, 1], [3, 2, 1]], 3, 1), 2); // shorter path via 3

// ---------------------------------------------------------------------------
// Other ways to solve the questions above, as shown in the guide
// ---------------------------------------------------------------------------

// 28. Single Number
function singleNumberMap(nums) {
  const count = new Map();
  for (const n of nums) count.set(n, (count.get(n) || 0) + 1);
  for (const [n, c] of count) if (c === 1) return n;
}
function singleNumberSort(nums) {
  const a = [...nums].sort((x, y) => x - y);
  let i = 0;
  while (a[i] === a[i + 1]) i += 2;             // pairs line up until the single one
  return a[i];
}

// 29. Counting Bits
function countBitsEach(n) {
  const ones = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };   // clears one 1 bit per step
  return Array.from({ length: n + 1 }, (_, i) => ones(i));
}

// 30. House Robber
function robBrute(nums, i = 0) {
  if (i >= nums.length) return 0;
  return Math.max(robBrute(nums, i + 1), nums[i] + robBrute(nums, i + 2));
}
function robTable(nums) {
  const dp = [0, nums[0] ?? 0];                 // dp[i] = best total from the first i houses
  for (let i = 2; i <= nums.length; i++) dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i - 1]);
  return dp[nums.length];
}

// 32. Word Break
function wordBreakMemo(s, wordDict) {
  const memo = new Map([[s.length, true]]);
  const canFrom = (i) => {
    if (!memo.has(i)) memo.set(i, wordDict.some((w) => s.startsWith(w, i) && canFrom(i + w.length)));
    return memo.get(i);
  };
  return canFrom(0);
}

// 33. Longest Common Subsequence
function lcsBrute(a, b, i = 0, j = 0) {
  if (i === a.length || j === b.length) return 0;
  if (a[i] === b[j]) return 1 + lcsBrute(a, b, i + 1, j + 1);
  return Math.max(lcsBrute(a, b, i + 1, j), lcsBrute(a, b, i, j + 1));
}
function lcsTwoRows(a, b) {
  if (b.length > a.length) [a, b] = [b, a];     // rows as long as the shorter string
  let prev = new Array(b.length + 1).fill(0);
  for (const ch of a) {
    const cur = [0];
    for (let j = 1; j <= b.length; j++) cur[j] = ch === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[b.length];
}

// 34. Subsets
function subsetsLoop(nums) {
  let result = [[]];
  for (const x of nums) result = result.concat(result.map((sub) => [...sub, x]));
  return result;
}
function subsetsBits(nums) {
  const result = [];
  for (let mask = 0; mask < 1 << nums.length; mask++) result.push(nums.filter((_, i) => mask & (1 << i)));
  return result;
}

// 35. Combination Sum
function combinationSumTable(candidates, target) {
  const ways = Array.from({ length: target + 1 }, () => []);
  ways[0].push([]);
  for (const c of candidates)                   // candidates outside, so [2,3] and [3,2] are not both built
    for (let t = c; t <= target; t++)
      for (const combo of ways[t - c]) ways[t].push([...combo, c]);
  return ways[target];
}

// 36. Implement Trie
class PrefixSets {
  constructor() { this.words = new Set(); this.prefixes = new Set(); }
  insert(word) {
    this.words.add(word);
    for (let i = 0; i <= word.length; i++) this.prefixes.add(word.slice(0, i));
  }
  search(word) { return this.words.has(word); }
  startsWith(prefix) { return this.prefixes.has(prefix); }
}

// 37. Kth Largest Element in an Array
const findKthLargestSort = (nums, k) => [...nums].sort((a, b) => b - a)[k - 1];
function findKthLargestSelect(nums, k) {
  const pivot = nums[Math.floor(Math.random() * nums.length)];
  const bigger = nums.filter((x) => x > pivot), equal = nums.filter((x) => x === pivot).length;
  if (k <= bigger.length) return findKthLargestSelect(bigger, k);
  if (k <= bigger.length + equal) return pivot;
  return findKthLargestSelect(nums.filter((x) => x < pivot), k - bigger.length - equal);
}

// 38. Rotting Oranges
function orangesRottingScan(grid) {
  let g = grid.map((row) => [...row]);
  for (let minutes = 0; ; minutes++) {
    if (!g.flat().includes(1)) return minutes;
    const rots = (r, c) => g[r]?.[c] === 2;
    const next = g.map((row, r) => row.map((v, c) => (v === 1 && (rots(r + 1, c) || rots(r - 1, c) || rots(r, c + 1) || rots(r, c - 1)) ? 2 : v)));
    if (next.flat().join() === g.flat().join()) return -1;   // nothing changed: the rest is unreachable
    g = next;
  }
}

// 39. Course Schedule
function canFinishDFS(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  for (const [course, pre] of prerequisites) graph[pre].push(course);
  const state = new Array(numCourses).fill(0);  // 0 = new, 1 = on the current path, 2 = finished
  const hasCycle = (u) => {
    if (state[u] === 1) return true;            // came back to a course still in progress
    if (state[u] === 2) return false;
    state[u] = 1;
    if (graph[u].some(hasCycle)) return true;
    state[u] = 2;
    return false;
  };
  return !graph.some((_, i) => hasCycle(i));
}

// 40. Network Delay Time
function networkDelayTimeRelax(times, n, k) {
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  for (let round = 1; round < n; round++)       // a shortest path has at most n - 1 edges
    for (const [u, v, w] of times) dist[v] = Math.min(dist[v], dist[u] + w);
  const longest = Math.max(...dist.slice(1));
  return longest === Infinity ? -1 : longest;
}

// Fixed edge cases are checked above. Here every way of solving a question must agree with the
// main answer on hundreds of small random inputs (seeded, so a failure can be repeated).
let seed = 20240611;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
const word = (n, letters) => Array.from({ length: n }, () => letters[ri(0, letters.length - 1)]).join('');
const copy = (x) => JSON.parse(JSON.stringify(x));
const agree = (fns, makeArgs, norm = (x) => x, times = 300) => {
  for (let t = 0; t < times; t++) {
    const args = makeArgs(), [first, ...rest] = fns.map((f) => norm(f(...copy(args))));
    rest.forEach((got, k) => assert.deepStrictEqual(got, first, `${fns[k + 1].name} disagrees with ${fns[0].name} on ${JSON.stringify(args)}`));
  }
};
const anyOrder = (list) => list.map((x) => JSON.stringify(x)).sort();

agree([singleNumber, singleNumberMap, singleNumberSort], () => { const v = [...new Set(arr(5, -9, 9))]; return [[...v, ...v.slice(1)].sort(() => rand() - 0.5)]; });
agree([countBits, countBitsEach], () => [ri(0, 70)]);
agree([rob, (n) => robBrute(n), robTable], () => [arr(ri(0, 10), 0, 20)]);
agree([lengthOfLIS, lengthOfLISQuadratic], () => [arr(ri(0, 10), 0, 12)]);
agree([wordBreak, wordBreakMemo], () => [word(ri(1, 9), 'ab'), Array.from({ length: ri(1, 4) }, () => word(ri(1, 3), 'ab'))]);
agree([longestCommonSubsequence, (a, b) => lcsBrute(a, b), lcsTwoRows], () => [word(ri(0, 6), 'abc'), word(ri(0, 6), 'abc')]);
agree([subsets, subsetsLoop, subsetsBits], () => [Array.from({ length: ri(0, 6) }, (_, i) => i + 1)], anyOrder);
agree([combinationSum, combinationSumTable], () => [[...new Set(arr(ri(1, 4), 2, 8))], ri(1, 16)], (cs) => cs.map((c) => [...c].sort((a, b) => a - b).join()).sort());
for (let t = 0; t < 100; t++) {
  const a = new Trie(), b = new PrefixSets();
  for (let i = 0; i < 12; i++) {
    const w = word(ri(1, 4), 'ab');
    assert.strictEqual(b.search(w), a.search(w)); assert.strictEqual(b.startsWith(w), a.startsWith(w));
    if (rand() < 0.5) { a.insert(w); b.insert(w); }
  }
}
agree([findKthLargest, findKthLargestSort, findKthLargestSelect], () => { const a = arr(ri(1, 10), -5, 9); return [a, ri(1, a.length)]; });
agree([orangesRotting, orangesRottingScan], () => { const c = ri(1, 4); return [Array.from({ length: ri(1, 4) }, () => arr(c, 0, 2))]; });
agree([canFinish, canFinishDFS], () => { const n = ri(1, 5); return [n, Array.from({ length: ri(0, 6) }, () => [ri(0, n - 1), ri(0, n - 1)])]; });
agree([networkDelayTime, networkDelayTimeRelax], () => { const n = ri(1, 5); return [Array.from({ length: ri(0, 9) }, () => [ri(1, n), ri(1, n), ri(0, 9)]), n, ri(1, n)]; });

console.log('All part-4 solutions pass.');
module.exports = {
  singleNumber, countBits, rob, lengthOfLIS, lengthOfLISQuadratic, wordBreak,
  longestCommonSubsequence, subsets, combinationSum, Trie, findKthLargest,
  orangesRotting, canFinish, networkDelayTime,
};
