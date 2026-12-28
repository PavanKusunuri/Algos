// Runnable solutions for GUIDE-5.md.  Run:  node interview-guide/solutions5.js
const assert = require('assert');
const { MinHeap } = require('./heap');

class ListNode {
  constructor(val, next = null) { this.val = val; this.next = next; }
}
class TreeNode {
  constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}

// 41. Trapping Rain Water (two pointers) ---------------------------------------
function trap(height) {
  let l = 0, r = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    // The lower side decides: its water level is capped by its own max, because
    // the other side is already known to have a bar at least this tall.
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}

// 42. Minimum Window Substring (sliding window with counts) --------------------
function minWindow(s, t) {
  if (t.length === 0 || t.length > s.length) return '';
  const need = new Map(); // char -> how many more we still need (can go negative = surplus)
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length; // characters of t not yet covered by the window
  let bestStart = 0, bestLen = Infinity;
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (need.has(ch)) {
      if (need.get(ch) > 0) missing--;
      need.set(ch, need.get(ch) - 1);
    }
    while (missing === 0) {                 // window is valid: try to shrink it
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const out = s[left++];
      if (need.has(out)) {
        need.set(out, need.get(out) + 1);
        if (need.get(out) > 0) missing++;   // removed a character we actually needed
      }
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}

// 43. Sliding Window Maximum (monotonic deque) ---------------------------------
function maxSlidingWindow(nums, k) {
  const deque = []; // indices; their values are decreasing from front to back
  let head = 0;     // front of the deque (avoids O(k) Array.shift)
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (head < deque.length && deque[head] <= i - k) {
      head++;                                  // front index slid out of the window
      if (head >= k) { deque.splice(0, head); head = 0; } // compact, keeps space O(k)
    }
    while (deque.length > head && nums[deque[deque.length - 1]] <= nums[i]) {
      deque.pop();                             // smaller values can never be a max again
    }
    deque.push(i);
    if (i >= k - 1) out.push(nums[deque[head]]);
  }
  return out;
}

// 44. Largest Rectangle in Histogram (monotonic stack) -------------------------
function largestRectangleArea(heights) {
  const stack = []; // indices of bars with increasing heights
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i]; // a final 0 flushes the stack
    while (stack.length && heights[stack[stack.length - 1]] >= h) {
      const height = heights[stack.pop()];
      // This bar extends right until i (exclusive) and left until just after
      // the new stack top, because everything in between was at least as tall.
      const leftBound = stack.length ? stack[stack.length - 1] + 1 : 0;
      best = Math.max(best, height * (i - leftBound));
    }
    stack.push(i);
  }
  return best;
}

// 45. Merge k Sorted Lists (min-heap) ------------------------------------------
function mergeKLists(lists) {
  const heap = new MinHeap((a, b) => a.val - b.val);
  for (const head of lists) if (head) heap.push(head);
  const dummy = new ListNode(0);
  let tail = dummy;
  while (heap.size()) {
    const node = heap.pop();      // smallest head among all lists
    tail.next = node;
    tail = node;
    if (node.next) heap.push(node.next);
  }
  tail.next = null;
  return dummy.next;
}

// 46. Median of Two Sorted Arrays (binary search on a partition) ---------------
function findMedianSortedArrays(a, b) {
  if (a.length > b.length) [a, b] = [b, a]; // binary search the shorter array
  const m = a.length, n = b.length;
  const half = (m + n + 1) >> 1;            // size of the left half
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1;               // take i items from a ...
    const j = half - i;                     // ... and j items from b for the left half
    const aLeft = i > 0 ? a[i - 1] : -Infinity;
    const aRight = i < m ? a[i] : Infinity;
    const bLeft = j > 0 ? b[j - 1] : -Infinity;
    const bRight = j < n ? b[j] : Infinity;
    if (aLeft <= bRight && bLeft <= aRight) {          // correct partition
      if ((m + n) % 2 === 1) return Math.max(aLeft, bLeft);
      return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
    }
    if (aLeft > bRight) hi = i - 1;                    // took too many from a
    else lo = i + 1;                                   // took too few from a
  }
  throw new Error('Inputs must be sorted and not both empty');
}

// 47. N-Queens (backtracking with constraint sets) -----------------------------
function solveNQueens(n) {
  const results = [];
  const queenCol = new Array(n);    // queenCol[row] = column of the queen in that row
  const cols = new Set(), diag = new Set(), anti = new Set();
  function place(row) {
    if (row === n) {
      results.push(queenCol.map(c => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      // Same "\" diagonal <=> same row - col. Same "/" diagonal <=> same row + col.
      if (cols.has(c) || diag.has(row - c) || anti.has(row + c)) continue;
      queenCol[row] = c;
      cols.add(c); diag.add(row - c); anti.add(row + c);
      place(row + 1);
      cols.delete(c); diag.delete(row - c); anti.delete(row + c);
    }
  }
  place(0);
  return results;
}

// 48. Word Ladder (BFS over implicit graph) ------------------------------------
function ladderLength(beginWord, endWord, wordList) {
  const unvisited = new Set(wordList);
  if (!unvisited.has(endWord)) return 0;
  unvisited.delete(beginWord);
  let level = [beginWord];
  let steps = 1; // number of words in the sequence so far
  while (level.length) {
    const next = [];
    for (const word of level) {
      if (word === endWord) return steps;
      for (let i = 0; i < word.length; i++) {
        for (let code = 97; code <= 122; code++) {      // 'a'..'z'
          const candidate = word.slice(0, i) + String.fromCharCode(code) + word.slice(i + 1);
          if (unvisited.has(candidate)) {
            unvisited.delete(candidate);                // mark visited when enqueued
            next.push(candidate);
          }
        }
      }
    }
    level = next;
    steps++;
  }
  return 0;
}

// 49. Binary Tree Maximum Path Sum (DFS returning "best downward gain") ---------
function maxPathSum(root) {
  let best = -Infinity;
  function gain(node) {
    if (!node) return 0;
    const left = Math.max(gain(node.left), 0);   // a negative branch is better skipped
    const right = Math.max(gain(node.right), 0);
    best = Math.max(best, node.val + left + right); // path that bends at this node
    return node.val + Math.max(left, right);        // a parent can extend only one side
  }
  gain(root);
  return best;
}

// 50. Serialize and Deserialize Binary Tree (pre-order with null markers) ------
function serialize(root) {
  const out = [];
  (function walk(node) {
    if (!node) { out.push('#'); return; }
    out.push(String(node.val));
    walk(node.left);
    walk(node.right);
  })(root);
  return out.join(',');
}

function deserialize(data) {
  const tokens = data.split(',');
  let i = 0;
  function build() {
    const token = tokens[i++];
    if (token === '#') return null;
    const node = new TreeNode(Number(token));
    node.left = build();   // pre-order: the left subtree's tokens come next
    node.right = build();
    return node;
  }
  return build();
}

// Tests -------------------------------------------------------------------------
assert.strictEqual(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), 6);
assert.strictEqual(trap([4, 2, 0, 3, 2, 5]), 9);
assert.strictEqual(trap([]), 0);
assert.strictEqual(trap([3, 2, 1]), 0); // nothing on the right to hold water

assert.strictEqual(minWindow('ADOBECODEBANC', 'ABC'), 'BANC');
assert.strictEqual(minWindow('a', 'a'), 'a');
assert.strictEqual(minWindow('a', 'aa'), '');
assert.strictEqual(minWindow('aa', 'aa'), 'aa'); // duplicates in t must all be covered
assert.strictEqual(minWindow('ab', 'c'), '');

assert.deepStrictEqual(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3), [3, 3, 5, 5, 6, 7]);
assert.deepStrictEqual(maxSlidingWindow([1], 1), [1]);
assert.deepStrictEqual(maxSlidingWindow([9, 8, 7, 6, 5], 2), [9, 8, 7, 6]);

assert.strictEqual(largestRectangleArea([2, 1, 5, 6, 2, 3]), 10);
assert.strictEqual(largestRectangleArea([2, 4]), 4);
assert.strictEqual(largestRectangleArea([2, 2, 2]), 6);
assert.strictEqual(largestRectangleArea([]), 0);

const toList = arr => arr.reduceRight((next, v) => new ListNode(v, next), null);
const fromList = node => { const out = []; for (; node; node = node.next) out.push(node.val); return out; };
assert.deepStrictEqual(fromList(mergeKLists([toList([1, 4, 5]), toList([1, 3, 4]), toList([2, 6])])), [1, 1, 2, 3, 4, 4, 5, 6]);
assert.deepStrictEqual(fromList(mergeKLists([])), []);
assert.deepStrictEqual(fromList(mergeKLists([null, toList([1])])), [1]);

assert.strictEqual(findMedianSortedArrays([1, 3], [2]), 2);
assert.strictEqual(findMedianSortedArrays([1, 2], [3, 4]), 2.5);
assert.strictEqual(findMedianSortedArrays([], [1]), 1);
assert.strictEqual(findMedianSortedArrays([2], []), 2);
assert.strictEqual(findMedianSortedArrays([1, 1, 1], [1, 1]), 1);

assert.deepStrictEqual(solveNQueens(4), [['.Q..', '...Q', 'Q...', '..Q.'], ['..Q.', 'Q...', '...Q', '.Q..']]);
assert.deepStrictEqual(solveNQueens(1), [['Q']]);
assert.strictEqual(solveNQueens(2).length, 0);
assert.strictEqual(solveNQueens(8).length, 92);

assert.strictEqual(ladderLength('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']), 5);
assert.strictEqual(ladderLength('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']), 0); // endWord missing
assert.strictEqual(ladderLength('a', 'c', ['a', 'b', 'c']), 2);

assert.strictEqual(maxPathSum(new TreeNode(1, new TreeNode(2), new TreeNode(3))), 6);
assert.strictEqual(maxPathSum(new TreeNode(-10, new TreeNode(9), new TreeNode(20, new TreeNode(15), new TreeNode(7)))), 42);
assert.strictEqual(maxPathSum(new TreeNode(-3)), -3); // all negative: best is the single largest node
assert.strictEqual(maxPathSum(new TreeNode(2, new TreeNode(-1))), 2);

const sample = new TreeNode(1, new TreeNode(2), new TreeNode(3, new TreeNode(4), new TreeNode(5)));
assert.strictEqual(serialize(sample), '1,2,#,#,3,4,#,#,5,#,#');
assert.deepStrictEqual(deserialize(serialize(sample)), sample);
assert.strictEqual(deserialize(serialize(null)), null);
assert.deepStrictEqual(deserialize(serialize(new TreeNode(-7, null, new TreeNode(0)))), new TreeNode(-7, null, new TreeNode(0)));

// ---------------------------------------------------------------------------
// Other ways to solve the questions above, as shown in the guide
// ---------------------------------------------------------------------------

// 41. Trapping Rain Water
function trapBrute(height) {
  let water = 0;
  for (let i = 0; i < height.length; i++) {
    const left = Math.max(...height.slice(0, i + 1)), right = Math.max(...height.slice(i));
    water += Math.min(left, right) - height[i];
  }
  return water;
}
function trapArrays(height) {
  const n = height.length, leftMax = [...height], rightMax = [...height];
  for (let i = 1; i < n; i++) leftMax[i] = Math.max(leftMax[i - 1], height[i]);
  for (let i = n - 2; i >= 0; i--) rightMax[i] = Math.max(rightMax[i + 1], height[i]);
  return height.reduce((water, h, i) => water + Math.min(leftMax[i], rightMax[i]) - h, 0);
}

// 42. Minimum Window Substring
function minWindowBrute(s, t) {
  let best = '';
  if (!t) return best;
  for (let i = 0; i < s.length; i++) {
    const missing = [...t];
    for (let j = i; j < s.length; j++) {
      const at = missing.indexOf(s[j]);
      if (at >= 0) missing.splice(at, 1);
      if (!missing.length) { if (!best || j - i + 1 < best.length) best = s.slice(i, j + 1); break; }
    }
  }
  return best;
}

// 43. Sliding Window Maximum
function maxSlidingWindowBrute(nums, k) {
  const out = [];
  for (let i = 0; i + k <= nums.length; i++) out.push(Math.max(...nums.slice(i, i + k)));
  return out;
}
function maxSlidingWindowHeap(nums, k) {
  const heap = new MinHeap((a, b) => nums[b] - nums[a]), out = [];   // indices, largest value on top
  for (let i = 0; i < nums.length; i++) {
    heap.push(i);
    if (i < k - 1) continue;
    while (heap.peek() <= i - k) heap.pop();    // the top is too old: throw it away
    out.push(nums[heap.peek()]);
  }
  return out;
}

// 44. Largest Rectangle in Histogram
function largestRectangleBrute(heights) {
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    let low = Infinity;
    for (let j = i; j < heights.length; j++) {
      low = Math.min(low, heights[j]);
      best = Math.max(best, low * (j - i + 1));
    }
  }
  return best;
}

// 45. Merge k Sorted Lists
function mergeKListsSort(lists) {
  const vals = [];
  for (const head of lists) for (let n = head; n; n = n.next) vals.push(n.val);
  return vals.sort((a, b) => a - b).reduceRight((next, val) => new ListNode(val, next), null);
}
function mergeKListsPairs(lists) {
  const merge = (a, b) => {
    const dummy = new ListNode(0);
    let tail = dummy;
    while (a && b) { if (a.val <= b.val) { tail.next = a; a = a.next; } else { tail.next = b; b = b.next; } tail = tail.next; }
    tail.next = a || b;
    return dummy.next;
  };
  if (!lists.length) return null;
  while (lists.length > 1) {                    // k lists become k / 2, then k / 4 ...
    const next = [];
    for (let i = 0; i < lists.length; i += 2) next.push(merge(lists[i], lists[i + 1] ?? null));
    lists = next;
  }
  return lists[0];
}

// 46. Median of Two Sorted Arrays
function medianMerge(a, b) {
  const all = [...a, ...b].sort((x, y) => x - y), mid = all.length >> 1;
  return all.length % 2 ? all[mid] : (all[mid - 1] + all[mid]) / 2;
}
function medianWalk(a, b) {
  const total = a.length + b.length;
  let i = 0, j = 0, prev = 0, cur = 0;
  for (let step = 0; step <= total >> 1; step++) {
    prev = cur;
    cur = j >= b.length || (i < a.length && a[i] <= b[j]) ? a[i++] : b[j++];
  }
  return total % 2 ? cur : (prev + cur) / 2;
}

// 47. N-Queens
function solveNQueensCheck(n) {
  const results = [], queenCol = [];
  const safe = (row, c) => queenCol.every((qc, r) => qc !== c && Math.abs(qc - c) !== row - r);
  (function place(row) {
    if (row === n) { results.push(queenCol.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1))); return; }
    for (let c = 0; c < n; c++) if (safe(row, c)) { queenCol.push(c); place(row + 1); queenCol.pop(); }
  })(0);
  return results;
}

// 48. Word Ladder
function ladderLengthCompare(beginWord, endWord, wordList) {
  if (!wordList.includes(endWord)) return 0;
  const oneApart = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length === 1;
  let unused = wordList.filter((w) => w !== beginWord), level = [beginWord];
  for (let steps = 1; level.length; steps++) {
    if (level.includes(endWord)) return steps;
    const next = unused.filter((w) => level.some((x) => oneApart(x, w)));
    unused = unused.filter((w) => !next.includes(w));
    level = next;
  }
  return 0;
}

// 49. Binary Tree Maximum Path Sum
function maxPathSumBrute(root) {
  const down = (n) => (n ? Math.max(0, n.val + Math.max(down(n.left), down(n.right))) : 0);   // best way down, or nothing
  if (!root) return -Infinity;
  return Math.max(root.val + down(root.left) + down(root.right), maxPathSumBrute(root.left), maxPathSumBrute(root.right));
}

// 50. Serialize and Deserialize Binary Tree
function serializeLevels(root) {
  const out = [], queue = [root];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    out.push(node ? String(node.val) : '#');
    if (node) queue.push(node.left, node.right);
  }
  return out.join(',');
}

function deserializeLevels(data) {
  const make = (token) => (token === '#' ? null : new TreeNode(Number(token)));
  const tokens = data.split(','), root = make(tokens[0]);
  const queue = root ? [root] : [];
  for (let i = 0, t = 1; i < queue.length; i++) {
    for (const side of ['left', 'right']) {
      const child = make(tokens[t++]);
      queue[i][side] = child;
      if (child) queue.push(child);
    }
  }
  return root;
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

const treeOf = (n) => (n <= 0 ? null : ((l) => new TreeNode(ri(-9, 9), treeOf(l), treeOf(n - 1 - l)))(ri(0, n - 1)));
const listOf = (a) => a.reduceRight((next, v) => new ListNode(v, next), null);
const valuesOf = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.val); return out; };
agree([trap, trapBrute, trapArrays], () => [arr(ri(0, 10), 0, 6)]);
agree([minWindow, minWindowBrute], () => [word(ri(1, 12), 'abc'), word(ri(1, 4), 'abc')], (s) => s.length);
agree([maxSlidingWindow, maxSlidingWindowBrute, maxSlidingWindowHeap], () => { const a = arr(ri(1, 10), -9, 9); return [a, ri(1, a.length)]; });
agree([largestRectangleArea, largestRectangleBrute], () => [arr(ri(0, 10), 0, 8)]);
agree([mergeKLists, mergeKListsSort, mergeKListsPairs].map((f) => (ls) => valuesOf(f(ls.map(listOf)))), () => [Array.from({ length: ri(0, 5) }, () => arr(ri(0, 5), -9, 20).sort((a, b) => a - b))]);
agree([findMedianSortedArrays, medianMerge, medianWalk], () => [arr(ri(0, 6), -9, 9).sort((a, b) => a - b), arr(ri(1, 6), -9, 9).sort((a, b) => a - b)], (x) => x || 0);
for (let n = 1; n <= 7; n++) assert.deepStrictEqual(solveNQueensCheck(n), solveNQueens(n));
agree([ladderLength, ladderLengthCompare], () => ['aa', word(2, 'abc'), [...new Set(Array.from({ length: ri(1, 7) }, () => word(2, 'abc')))]].map((x) => x));
for (let t = 0; t < 200; t++) {
  const tree = treeOf(ri(1, 9));
  assert.strictEqual(maxPathSumBrute(tree), maxPathSum(tree));
  assert.deepStrictEqual(deserializeLevels(serializeLevels(tree)), tree);
}
assert.strictEqual(deserializeLevels(serializeLevels(null)), null);

console.log('All part-5 solutions pass.');
module.exports = {
  ListNode, TreeNode, trap, minWindow, maxSlidingWindow, largestRectangleArea, mergeKLists,
  findMedianSortedArrays, solveNQueens, ladderLength, maxPathSum, serialize, deserialize,
};
