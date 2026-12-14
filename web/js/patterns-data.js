// The patterns guide. `reel` = number in the 20-pattern checklist; `extra` = important pattern the checklist misses.
export const CATEGORIES = [
  ['arrays', 'Arrays & Strings', '#38bdf8'],
  ['lists', 'Linked Lists', '#a78bfa'],
  ['stacks', 'Stacks & Heaps', '#fbbf24'],
  ['graphs', 'Trees & Graphs', '#34d399'],
  ['strategy', 'Problem-solving strategies', '#fb7185'],
];
export const CAT = Object.fromEntries(CATEGORIES.map(([id, name, color]) => [id, { name, color }]));

export const PATTERNS = [
{ id: 'two-pointers', reel: 1, cat: 'arrays', icon: '⇄', name: 'Two Pointers', lesson: 'twopointers',
  tagline: 'Two fingers walking through the data — each step rules something out.',
  signals: ['The array or string is <b>sorted</b> (or you may sort it)', 'Find a <b>pair / triplet</b> with a target sum', 'Check a <b>palindrome</b>, or merge two sorted lists', 'Remove / partition <b>in place</b> with O(1) extra memory'],
  idea: 'Put one pointer at each end (or both at the start). Compare, then move <b>one</b> of them so that you never revisit a pair that cannot work. It turns an O(n²) “try every pair” into one O(n) sweep.',
  js: `function twoSumSorted(a, target) {
  let l = 0, r = a.length - 1;
  while (l < r) {
    const sum = a[l] + a[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;   // need a bigger sum
    else r--;                // need a smaller sum
  }
  return null;
}`, py: `def two_sum_sorted(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return [l, r]
        if s < target:
            l += 1           # need a bigger sum
        else:
            r -= 1           # need a smaller sum
    return None`,
  example: ['a = [1, 3, 4, 6, 9], target = 7', 'l=0, r=4 → 1 + 9 = 10 > 7 → the 9 is too big for <i>anyone</i> → r--', 'l=0, r=3 → 1 + 6 = 7 ✓ found'],
  time: 'O(n)', space: 'O(1)', pitfalls: ['Only valid when the data is sorted (or sort first: O(n log n)).', 'For 3Sum: fix one element, two-pointer the rest, and skip duplicate values.'] },

{ id: 'sliding-window', reel: 2, cat: 'arrays', icon: '▭', name: 'Sliding Window', lesson: 'slidingwindow',
  tagline: 'A caterpillar: stretch the right end, squeeze the left end.',
  signals: ['A <b>contiguous</b> subarray or substring', '“<b>Longest / shortest / maximum</b> … such that …”', 'Fixed size <code>k</code>, or “at most K distinct”', 'A running count or sum you can update in O(1)'],
  idea: 'Keep a window <code>[left, right]</code>. <b>Expand</b> right to take in a new element. While the window breaks the rule, <b>shrink</b> from the left. Each element enters and leaves once → O(n) instead of re-scanning every subarray.',
  js: `function longestUnique(s) {          // longest substring without repeats
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;  // shrink
    last.set(ch, right);
    best = Math.max(best, right - left + 1);                           // record
  }
  return best;
}`, py: `def longest_unique(s):               # longest substring without repeats
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1                  # shrink
        last[ch] = right
        best = max(best, right - left + 1)       # record
    return best`,
  example: ['s = "abcabcbb"', 'Grow: a, ab, abc → length 3', 'Next “a” repeats → move left past the old “a” → window “bca”', 'Best stays 3. Each character was added once and removed at most once.'],
  time: 'O(n)', space: 'O(k)', pitfalls: ['Decide <b>when</b> the window is invalid before coding the shrink step.', 'Windows with negative numbers can break “shrink when sum too big” — use prefix sums + hash map instead.'] },

{ id: 'fast-slow', reel: 3, cat: 'lists', icon: '🐢', name: 'Fast & Slow Pointers', lesson: 'fastslow',
  tagline: 'A tortoise and a hare — if the track loops, the hare laps the tortoise.',
  signals: ['Linked list: <b>cycle</b> detection, find the <b>middle</b>', 'Find the <b>n-th node from the end</b> (keep a gap)', '“Happy number”, find the duplicate (a hidden cycle)'],
  idea: '<code>slow</code> moves 1 step, <code>fast</code> moves 2. If there is a cycle they must meet; if <code>fast</code> hits the end there is none. When <code>fast</code> reaches the end, <code>slow</code> is exactly at the <b>middle</b>.',
  js: `function hasCycle(head) {
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;   // lapped!
  }
  return false;
}`, py: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:             # lapped!
            return True
    return False`,
  example: ['List 1→2→3→4→5', 'slow: 1,2,3   fast: 1,3,5 — fast hits the end', 'slow is on 3 = the middle ✓'],
  time: 'O(n)', space: 'O(1)', pitfalls: ['Check <code>fast &amp;&amp; fast.next</code> before <code>fast.next.next</code> (null crash).', 'Compare nodes (identity), not values.'] },

{ id: 'prefix-sum', reel: 4, cat: 'arrays', icon: 'Σ', name: 'Prefix Sum', lesson: 'prefixsum',
  tagline: 'Pre-compute running totals; any range sum becomes one subtraction.',
  signals: ['Many <b>range sum</b> queries on a fixed array', '“Number of subarrays with sum = k”', '“Product of array except self” (prefix × suffix)', '2-D region sums'],
  idea: '<code>prefix[i]</code> = sum of the first i items. Then <code>sum(i..j) = prefix[j+1] − prefix[i]</code>. For “subarray sum equals k”, remember how many times each prefix value has occurred in a hash map: you need an earlier prefix equal to <code>current − k</code>.',
  js: `function subarraySumK(a, k) {
  const seen = new Map([[0, 1]]);     // prefix value -> how many times
  let sum = 0, count = 0;
  for (const x of a) {
    sum += x;
    count += seen.get(sum - k) || 0;  // earlier prefix that makes a sum of k
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}`, py: `def subarray_sum_k(a, k):
    seen = {0: 1}                     # prefix value -> how many times
    total = count = 0
    for x in a:
        total += x
        count += seen.get(total - k, 0)   # earlier prefix that makes a sum of k
        seen[total] = seen.get(total, 0) + 1
    return count`,
  example: ['a = [1, 2, 3], k = 3', 'prefix sums: 0, 1, 3, 6', 'sum 3: need earlier 0 ✓ ([1,2]) ; sum 6: need earlier 3 ✓ ([3])  → 2 subarrays'],
  time: 'O(n)', space: 'O(n)', pitfalls: ['Seed the map with <code>{0: 1}</code> so subarrays starting at index 0 count.', 'Works with negatives (unlike a plain sliding window).'] },

{ id: 'binary-search', reel: 5, cat: 'arrays', icon: '⌕', name: 'Binary Search', lesson: 'binarysearch',
  tagline: 'Halve the search space every step.',
  signals: ['Sorted array, or <b>rotated</b> sorted array', 'You are asked for <b>O(log n)</b>', 'Find first / last position, insertion point', 'A yes/no condition that flips only once'],
  idea: 'Look at the middle. The answer is on exactly one side, so throw the other half away. Careful loop invariants (<code>lo ≤ hi</code>, move to <code>mid ± 1</code>) prevent infinite loops.',
  js: `function lowerBound(a, x) {          // first index with a[i] >= x
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`, py: `def lower_bound(a, x):                # first index with a[i] >= x
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
  example: ['a = [1, 3, 3, 5, 8], x = 3', 'lo=0,hi=5 → mid=2 (3 ≥ 3) → hi=2', 'lo=0,hi=2 → mid=1 (3 ≥ 3) → hi=1; lo=0,hi=1 → mid=0 (1 < 3) → lo=1 → answer 1'],
  time: 'O(log n)', space: 'O(1)', pitfalls: ['Off-by-one on <code>hi</code>: pick one convention (half-open <code>[lo, hi)</code> is easiest).', 'Rotated arrays: decide which half is sorted first, then check if the target lies in it.'] },

{ id: 'merge-intervals', reel: 6, cat: 'arrays', icon: '▬', name: 'Merge Intervals', lesson: 'mergeintervals',
  tagline: 'Sort by start, then sweep and glue overlapping ranges.',
  signals: ['Ranges <code>[start, end]</code>: meetings, bookings, calendars', '“Merge / insert / remove overlapping”', '“Minimum rooms needed”, “can attend all”'],
  idea: 'After <b>sorting by start</b>, an interval can only overlap the one right before it. If <code>next.start ≤ current.end</code> they overlap → extend <code>current.end</code>. Otherwise start a new group.',
  js: `function mergeIntervals(iv) {
  iv.sort((a, b) => a[0] - b[0]);
  const out = [iv[0].slice()];
  for (const [s, e] of iv.slice(1)) {
    const last = out[out.length - 1];
    if (s <= last[1]) last[1] = Math.max(last[1], e);  // overlap: extend
    else out.push([s, e]);                              // gap: new group
  }
  return out;
}`, py: `def merge_intervals(iv):
    iv.sort(key=lambda x: x[0])
    out = [iv[0][:]]
    for s, e in iv[1:]:
        if s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)   # overlap: extend
        else:
            out.append([s, e])                # gap: new group
    return out`,
  example: ['[[1,3],[8,10],[2,6]] → sorted [[1,3],[2,6],[8,10]]', '2 ≤ 3 → merge → [1,6]', '8 > 6 → new group → [[1,6],[8,10]]'],
  time: 'O(n log n)', space: 'O(n)', pitfalls: ['Use <code>max</code> for the end — a long interval can swallow the next one.', 'Touching intervals (end = next start): read whether they count as overlap.'] },

{ id: 'cyclic-sort', reel: 7, cat: 'arrays', icon: '↻', name: 'Cyclic Sort', lesson: 'cyclicsort',
  tagline: 'Numbers 1…n each have a “home” index — send them there.',
  signals: ['Array holds numbers in range <b>1…n</b> (or 0…n)', 'Find the <b>missing</b> or <b>duplicate</b> number(s)', 'You must use <b>O(1)</b> extra space'],
  idea: 'The value <code>x</code> belongs at index <code>x − 1</code>. Look at <code>a[i]</code>: if it is not at home, <b>swap</b> it into its home; otherwise move on. Afterwards, any index whose value is wrong reveals the missing / duplicate number.',
  js: `function cyclicSort(a) {            // values are 1..n
  let i = 0;
  while (i < a.length) {
    const home = a[i] - 1;
    if (a[i] !== a[home]) [a[i], a[home]] = [a[home], a[i]];  // send to its home
    else i++;                                                 // already home (or duplicate)
  }
  return a;
}`, py: `def cyclic_sort(a):                 # values are 1..n
    i = 0
    while i < len(a):
        home = a[i] - 1
        if a[i] != a[home]:
            a[i], a[home] = a[home], a[i]     # send to its home
        else:
            i += 1                            # already home (or duplicate)
    return a`,
  example: ['[3, 1, 5, 4, 2]', 'swap 3 into index 2 → [5,1,3,4,2]; swap 5 into index 4 → [2,1,3,4,5]; swap 2 → [1,2,3,4,5]', 'Missing number? Scan: first index i with a[i] ≠ i+1 → answer i+1.'],
  time: 'O(n)', space: 'O(1)', pitfalls: ['Compare with the <b>target slot’s value</b> (<code>a[home]</code>), not the index — otherwise duplicates cause an infinite loop.', 'Ignore values outside 1…n.'] },

{ id: 'll-reversal', reel: 8, cat: 'lists', icon: '↶', name: 'Linked List Reversal', lesson: 'linkedlist',
  tagline: 'Flip the arrows one node at a time, in place.',
  signals: ['Reverse a list, a <b>sub-list</b>, or every <b>k nodes</b>', 'Palindrome linked list, reorder list', 'Must be done <b>in place</b>'],
  idea: 'Walk once with three pointers: <code>prev</code>, <code>curr</code>, <code>next</code>. Save <code>next</code>, point <code>curr.next</code> backwards, then step forward. For harder variants (reorder, palindrome): find the middle with fast/slow, reverse the second half, then compare or interleave.',
  js: `function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const next = curr.next;   // 1. remember the rest
    curr.next = prev;         // 2. flip the arrow
    prev = curr;              // 3. advance
    curr = next;
  }
  return prev;                // new head
}`, py: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next       # 1. remember the rest
        curr.next = prev      # 2. flip the arrow
        prev, curr = curr, nxt   # 3. advance
    return prev               # new head`,
  example: ['1→2→3', 'curr=1: next=2, 1→null, prev=1', 'curr=2: next=3, 2→1, prev=2; curr=3: 3→2 → head = 3→2→1'],
  time: 'O(n)', space: 'O(1)', pitfalls: ['Save <code>next</code> <i>before</i> overwriting <code>curr.next</code>.', 'Return <code>prev</code>, not <code>curr</code> (which is null at the end).'] },

{ id: 'monotonic-stack', reel: 9, cat: 'stacks', icon: '▟', name: 'Monotonic Stack', lesson: 'monostack',
  tagline: 'A stack kept in sorted order — pops reveal “next greater” answers.',
  signals: ['<b>Next greater / smaller</b> element', 'Daily temperatures, stock span', 'Largest rectangle in a histogram, trapping rain water'],
  idea: 'Keep a stack whose values are always increasing (or decreasing). When a new element breaks the order, <b>pop</b> — each popped element has just found its “next greater”. Every element is pushed and popped once → O(n).',
  js: `function nextGreater(a) {
  const res = Array(a.length).fill(-1), stack = [];   // stack of indices
  for (let i = 0; i < a.length; i++) {
    while (stack.length && a[stack[stack.length - 1]] < a[i]) {
      res[stack.pop()] = a[i];       // a[i] is the next greater for the popped one
    }
    stack.push(i);
  }
  return res;
}`, py: `def next_greater(a):
    res, stack = [-1] * len(a), []      # stack of indices
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            res[stack.pop()] = x         # x is the next greater for the popped one
        stack.append(i)
    return res`,
  example: ['a = [2, 1, 3]', 'push 0 (2); push 1 (1); see 3 → pop 1 (answer 3), pop 0 (answer 3)', 'result [3, 3, -1]'],
  time: 'O(n)', space: 'O(n)', pitfalls: ['Store <b>indices</b>, not values, when you need distances.', 'Decide strict (&lt;) or non-strict (≤) for equal values.'] },

{ id: 'top-k', reel: 10, cat: 'stacks', icon: '🏆', name: 'Top K Elements (Heap)', lesson: 'heap',
  tagline: 'Keep a small heap of the k best so far.',
  signals: ['“<b>K</b> largest / smallest / most frequent / closest”', 'Kth largest in an array or stream', 'You don’t need everything sorted — just the top k'],
  idea: 'For the k <b>largest</b>, keep a <b>min-heap of size k</b>: push each element; if the heap grows beyond k, pop the smallest. The heap’s root is always the k-th largest. Cost O(n log k) — better than sorting everything.',
  js: `// uses a MinHeap class (see the Min-Heap lesson): push, pop, peek, size
function kthLargest(nums, k) {
  const heap = new MinHeap();
  for (const x of nums) {
    heap.push(x);
    if (heap.size() > k) heap.pop();   // drop the smallest
  }
  return heap.peek();
}`, py: `import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)        # drop the smallest
    return heap[0]`,
  example: ['nums = [3, 2, 1, 5, 6, 4], k = 2', 'heap keeps the two biggest: {5,6}', 'root = 5 → 2nd largest ✓'],
  time: 'O(n log k)', space: 'O(k)', pitfalls: ['Largest → <b>min</b>-heap (and vice versa).', 'JS has no built-in heap — write one or use a library.'] },

{ id: 'k-way-merge', reel: 11, cat: 'stacks', icon: '⋔', name: 'K-way Merge', lesson: 'heap',
  tagline: 'Merge many sorted lists by always taking the smallest front.',
  signals: ['<b>K sorted</b> lists / arrays to merge', 'Smallest range covering K lists', 'K-th smallest in a sorted matrix'],
  idea: 'Put the <b>first element of every list</b> into a min-heap. Pop the smallest → append it to the output → push the next element from the same list. The heap always holds one candidate per list.',
  js: `function mergeK(lists) {             // lists: arrays of numbers, each sorted
  const heap = new MinHeap();         // entries: [value, listIndex, indexInList]
  lists.forEach((l, i) => l.length && heap.push([l[0], i, 0]));
  const out = [];
  while (heap.size()) {
    const [val, li, idx] = heap.pop();
    out.push(val);
    if (idx + 1 < lists[li].length) heap.push([lists[li][idx + 1], li, idx + 1]);
  }
  return out;
}`, py: `import heapq

def merge_k(lists):
    heap = [(l[0], i, 0) for i, l in enumerate(lists) if l]
    heapq.heapify(heap)
    out = []
    while heap:
        val, li, idx = heapq.heappop(heap)
        out.append(val)
        if idx + 1 < len(lists[li]):
            heapq.heappush(heap, (lists[li][idx + 1], li, idx + 1))
    return out`,
  example: ['[[1,4],[2,5],[3]]', 'heap {1,2,3} → pop 1, push 4 → pop 2, push 5 → pop 3 → pop 4 → pop 5', 'output 1,2,3,4,5'],
  time: 'O(N log k)', space: 'O(k)', pitfalls: ['Remember which list a value came from (store its list index).', 'Two lists only? Plain two pointers is simpler.'] },

{ id: 'tree-bfs', reel: 12, cat: 'graphs', icon: '≋', name: 'Tree BFS (Level Order)', lesson: 'bst',
  tagline: 'Visit a tree level by level with a queue.',
  signals: ['<b>Level order</b>, zig-zag, right-side view', 'Minimum depth, connect nodes on the same level', 'Anything that mentions “level” or “closest to the root”'],
  idea: 'Queue the root. For each level, take a snapshot of the queue’s <b>size</b> — those are exactly the nodes on this level. Process them and enqueue their children for the next level.',
  js: `function levelOrder(root) {
  if (!root) return [];
  const out = [], queue = [root];
  while (queue.length) {
    const size = queue.length, level = [];
    for (let i = 0; i < size; i++) {        // exactly one level
      const node = queue.shift();
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    out.push(level);
  }
  return out;
}`, py: `from collections import deque

def level_order(root):
    if not root:
        return []
    out, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):          # exactly one level
            node = queue.popleft()
            level.append(node.val)
            if node.left:  queue.append(node.left)
            if node.right: queue.append(node.right)
        out.append(level)
    return out`,
  example: ['Tree 3 → (9, 20) → (15, 7)', 'level 0: [3]; level 1: [9, 20]; level 2: [15, 7]'],
  time: 'O(n)', space: 'O(w)', pitfalls: ['Take <code>queue.length</code> <b>before</b> the inner loop.', 'Use a deque in Python (list.pop(0) is O(n)).'] },

{ id: 'tree-dfs', reel: 13, cat: 'graphs', icon: '🌲', name: 'Tree DFS', lesson: 'bst',
  tagline: 'Dive down a branch, then come back and combine the answers.',
  signals: ['Depth, diameter, path sum, same / symmetric tree', 'Validate a BST, lowest common ancestor', '“For every node …” or anything that combines left + right results'],
  idea: 'Write the function as: “what do I need from my <b>left</b> and <b>right</b> children, and how do I combine them?” Trust the recursion to solve the smaller trees (base case: <code>null</code>). Pre-order = act before children, in-order = between (sorted for a BST), post-order = after.',
  js: `function maxDepth(node) {
  if (!node) return 0;                       // base case
  const left = maxDepth(node.left);          // trust the recursion
  const right = maxDepth(node.right);
  return 1 + Math.max(left, right);          // combine
}`, py: `def max_depth(node):
    if not node:
        return 0                              # base case
    left = max_depth(node.left)               # trust the recursion
    right = max_depth(node.right)
    return 1 + max(left, right)               # combine`,
  example: ['Tree 3 → (9, 20 → (15, 7))', 'depth(9)=1, depth(15)=1, depth(7)=1 → depth(20)=2 → depth(3)=1+max(1,2)=3'],
  time: 'O(n)', space: 'O(h)', pitfalls: ['Always handle <code>null</code> first.', 'Pass <b>bounds</b> down (not just compare with the parent) when validating a BST.'] },

{ id: 'graph-traversal', reel: 14, cat: 'graphs', icon: '◎', name: 'Graph BFS & DFS', lesson: 'graph',
  tagline: 'Explore a network without going in circles.',
  signals: ['Connected components, “is there a path?”', 'Clone a graph, detect a cycle', '<b>Shortest path with equal weights</b> (BFS)', 'Islands / flood fill on a grid'],
  idea: 'Same as tree traversal, plus a <b>visited set</b> (graphs have cycles). <b>BFS</b> (queue) explores in rings → shortest path by edge count. <b>DFS</b> (recursion / stack) dives deep → good for components and cycle detection.',
  js: `function bfs(graph, start) {
  const seen = new Set([start]), queue = [start], order = [];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const next of graph[node]) {
      if (!seen.has(next)) { seen.add(next); queue.push(next); }  // mark on enqueue
    }
  }
  return order;
}`, py: `from collections import deque

def bfs(graph, start):
    seen, queue, order = {start}, deque([start]), []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)             # mark on enqueue
                queue.append(nxt)
    return order`,
  example: ['A–B, A–C, B–D, C–D, start A', 'queue [A] → visit A, add B,C → visit B, add D → visit C (D already seen) → visit D', 'order A B C D'],
  time: 'O(V + E)', space: 'O(V)', pitfalls: ['Mark nodes visited when <b>adding</b> to the queue, or you enqueue duplicates.', 'Disconnected graph? Loop over every node as a start.'] },

{ id: 'topological-sort', reel: 15, cat: 'graphs', icon: '⇉', name: 'Topological Sort', lesson: 'toposort',
  tagline: 'Order tasks so every prerequisite comes first.',
  signals: ['<b>Prerequisites / dependencies</b>: courses, build steps', '“Can all tasks be finished?” (= no cycle)', 'Alien dictionary, task scheduling'],
  idea: 'Count each node’s <b>in-degree</b> (how many prerequisites it still waits for). Queue everything with in-degree 0, take one, “complete” it (decrease its neighbours’ in-degree), queue newly-free nodes. If you could not process all nodes there is a <b>cycle</b> — impossible.',
  js: `function topoSort(n, edges) {               // edge [a, b]: a must come before b
  const adj = Array.from({ length: n }, () => []), indeg = Array(n).fill(0);
  for (const [a, b] of edges) { adj[a].push(b); indeg[b]++; }
  const queue = [], order = [];
  indeg.forEach((d, i) => d === 0 && queue.push(i));
  while (queue.length) {
    const u = queue.shift(); order.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) queue.push(v);
  }
  return order.length === n ? order : [];   // [] means a cycle
}`, py: `from collections import deque

def topo_sort(n, edges):                     # edge (a, b): a must come before b
    adj, indeg = [[] for _ in range(n)], [0] * n
    for a, b in edges:
        adj[a].append(b); indeg[b] += 1
    queue = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while queue:
        u = queue.popleft(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                queue.append(v)
    return order if len(order) == n else []   # [] means a cycle`,
  example: ['Courses: 0 before 1, 0 before 2, 1 before 3, 2 before 3', 'in-degree: 0→0, 1→1, 2→1, 3→2', 'process 0 → frees 1,2 → process them → frees 3 → order 0,1,2,3'],
  time: 'O(V + E)', space: 'O(V + E)', pitfalls: ['Only works on <b>directed</b> graphs; a cycle means no valid order.', 'Check <code>order.length === n</code> to detect cycles.'] },

{ id: 'union-find', reel: 16, cat: 'graphs', icon: '⊕', name: 'Union Find (DSU)', lesson: 'unionfind',
  tagline: 'Track which items belong to the same group — merge groups fast.',
  signals: ['“Are x and y connected?” while edges keep arriving', 'Number of connected components', 'Redundant connection / is this graph a tree?', 'Kruskal’s minimum spanning tree'],
  idea: 'Every group has a <b>representative</b> (root). <code>find(x)</code> follows parents up to the root (and flattens the path — <i>path compression</i>). <code>union(a, b)</code> links two roots. Both run in nearly O(1).',
  js: `class DSU {
  constructor(n) { this.p = Array.from({ length: n }, (_, i) => i); this.size = Array(n).fill(1); this.count = n; }
  find(x) { return this.p[x] === x ? x : (this.p[x] = this.find(this.p[x])); }  // path compression
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;                       // already connected
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.p[rb] = ra; this.size[ra] += this.size[rb]; this.count--;
    return true;
  }
}`, py: `class DSU:
    def __init__(self, n):
        self.p = list(range(n)); self.size = [1] * n; self.count = n

    def find(self, x):
        if self.p[x] != x:
            self.p[x] = self.find(self.p[x])      # path compression
        return self.p[x]

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                           # already connected
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.p[rb] = ra; self.size[ra] += self.size[rb]; self.count -= 1
        return True`,
  example: ['5 nodes, edges (0,1), (1,2), (3,4)', 'unions → groups {0,1,2} and {3,4} → count = 2', 'Adding (0,2): find(0) = find(2) → already connected → that edge makes a cycle'],
  time: '≈ O(α(n)) per op', space: 'O(n)', pitfalls: ['Union the <b>roots</b>, not the raw nodes.', 'For a “tree?” check: exactly n−1 edges and no union returns false.'] },

{ id: 'backtracking', reel: 17, cat: 'strategy', icon: '⎌', name: 'Backtracking', lesson: 'backtracking',
  tagline: 'Try a choice, explore, undo it — like exploring a maze.',
  signals: ['Generate <b>all</b> subsets / permutations / combinations', 'N-Queens, Sudoku, word search', '“Find all valid ways to …”'],
  idea: 'Build the answer one decision at a time: <b>choose</b> an option, <b>explore</b> deeper (recursion), then <b>un-choose</b> (pop it) to try the next option. Prune early when a partial answer can’t possibly work.',
  js: `function subsets(nums) {
  const out = [], path = [];
  function go(start) {
    out.push([...path]);                    // record current choice list
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);                   // choose
      go(i + 1);                            // explore
      path.pop();                           // un-choose
    }
  }
  go(0);
  return out;
}`, py: `def subsets(nums):
    out, path = [], []
    def go(start):
        out.append(path[:])                 # record current choice list
        for i in range(start, len(nums)):
            path.append(nums[i])            # choose
            go(i + 1)                       # explore
            path.pop()                      # un-choose
    go(0)
    return out`,
  example: ['nums = [1, 2]', 'go(0): record [] → choose 1 → go(1): record [1] → choose 2 → record [1,2] → undo… → choose 2 → record [2]', 'result [], [1], [1,2], [2]'],
  time: 'O(2ⁿ) or O(n!)', space: 'O(n)', pitfalls: ['Copy the path when recording (<code>[...path]</code>), or later edits corrupt it.', 'Skip duplicates by sorting and checking <code>nums[i] == nums[i-1]</code>.'] },

{ id: 'greedy', reel: 18, cat: 'strategy', icon: '🍯', name: 'Greedy', lesson: 'greedy',
  tagline: 'Take the best-looking choice now — and be able to prove it is safe.',
  signals: ['“Minimum number of …” / “maximum number of …” with a clear ordering', 'Interval scheduling, jump game, gas station', 'Sorting makes the right choice obvious'],
  idea: 'At each step pick the locally best option and never reconsider. It only works when a local choice can be <b>proven</b> not to hurt the global answer. If you can build a counter-example (coins 1,5,6 → amount 10) it is a DP problem, not greedy.',
  js: `function canJump(nums) {                   // can we reach the last index?
  let farthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;         // stuck: cannot even reach i
    farthest = Math.max(farthest, i + nums[i]);   // best reach so far
  }
  return true;
}`, py: `def can_jump(nums):                          # can we reach the last index?
    farthest = 0
    for i, x in enumerate(nums):
        if i > farthest:
            return False                     # stuck: cannot even reach i
        farthest = max(farthest, i + x)      # best reach so far
    return True`,
  example: ['nums = [2, 3, 1, 1, 4]', 'i=0 reach 2; i=1 reach 4 (≥ last index) → true', 'nums = [3, 2, 1, 0, 4] → farthest stalls at 3; i=4 > 3 → false'],
  time: 'O(n) – O(n log n)', space: 'O(1)', pitfalls: ['“Looks greedy” ≠ is greedy — test small counter-examples.', 'Sort first (by end time, by ratio…) — the sort key <i>is</i> the strategy.'] },

{ id: 'dp', reel: 19, cat: 'strategy', icon: '▦', name: 'Dynamic Programming', lesson: 'dp',
  tagline: 'Recursion that remembers: solve each sub-problem once.',
  signals: ['“Count the number of ways”, “minimum cost”, “longest …”', 'Choices at each step + overlapping sub-problems', 'Brute-force recursion repeats the same calls'],
  idea: '1) Say what <code>dp[state]</code> means. 2) Write the <b>recurrence</b> (how it depends on smaller states). 3) Base cases. 4) Fill order. Top-down (recursion + cache) or bottom-up (table). Kadane’s algorithm, knapsack, LCS and coin change are all this pattern.',
  js: `function climbStairs(n) {            // ways to climb n steps taking 1 or 2 at a time
  if (n <= 2) return n;
  let a = 1, b = 2;                   // dp[i-2], dp[i-1]
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];   // dp[i] = dp[i-1] + dp[i-2]
  return b;
}`, py: `def climb_stairs(n):                 # ways to climb n steps taking 1 or 2 at a time
    if n <= 2:
        return n
    a, b = 1, 2                      # dp[i-2], dp[i-1]
    for _ in range(3, n + 1):
        a, b = b, a + b              # dp[i] = dp[i-1] + dp[i-2]
    return b`,
  example: ['n = 4', 'dp1=1, dp2=2, dp3=3, dp4=5', 'You reach step 4 from step 3 or step 2 → ways = dp3 + dp2 = 5'],
  time: 'states × transitions', space: 'O(states) (often reducible)', pitfalls: ['Define the state precisely before the recurrence.', 'If a row only needs the previous row, keep two rows instead of the whole table.'] },

{ id: 'bit-manipulation', reel: 20, cat: 'strategy', icon: '01', name: 'Bit Manipulation', lesson: 'bitmanip',
  tagline: 'Work directly with the binary digits for O(1) magic.',
  signals: ['“Single number”, missing number, power of two', 'Count set bits, reverse bits', 'Add without <code>+</code>, subsets via bitmasks'],
  idea: 'Cheat-sheet: <code>x ^ x = 0</code> and <code>x ^ 0 = x</code> (duplicates cancel out), <code>x &amp; (x-1)</code> clears the lowest 1-bit, <code>x &amp; 1</code> is the last bit, <code>x &gt;&gt; 1</code> halves, <code>1 &lt;&lt; k</code> is bit k.',
  js: `function singleNumber(nums) {         // every number appears twice except one
  let x = 0;
  for (const n of nums) x ^= n;      // pairs cancel out
  return x;
}
function countBits(x) {               // number of 1-bits
  let c = 0;
  while (x) { x &= x - 1; c++; }     // clear the lowest 1-bit each time
  return c;
}`, py: `def single_number(nums):               # every number appears twice except one
    x = 0
    for n in nums:
        x ^= n                          # pairs cancel out
    return x

def count_bits(x):                      # number of 1-bits
    c = 0
    while x:
        x &= x - 1                      # clear the lowest 1-bit each time
        c += 1
    return c`,
  example: ['[4, 1, 2, 1, 2]', '4 ^ 1 ^ 2 ^ 1 ^ 2 → the 1s and 2s cancel → 4'],
  time: 'O(n) or O(1)', space: 'O(1)', pitfalls: ['JS bit-ops work on <b>32-bit signed</b> ints (use <code>&gt;&gt;&gt; 0</code> for unsigned).', 'Python ints are unbounded: mask with <code>&amp; 0xFFFFFFFF</code> for 32-bit tasks.'] },

/* ---------- important patterns the checklist is missing ---------- */
{ id: 'hashing', extra: true, cat: 'arrays', icon: '#', name: 'Hash Map / Frequency Counting', lesson: 'hashtable',
  tagline: 'Trade memory for speed: remember what you have seen.',
  signals: ['“Have I seen this before?” / duplicates', 'Find a <b>complement</b> (Two Sum), count frequencies', 'Group items by a key (anagrams)'],
  idea: 'A hash map answers “have I seen X?” in O(1). Typical moves: store <code>value → index</code> and look for <code>target − x</code>; count with <code>freq[x]++</code>; group by a canonical key (sorted letters).',
  js: `function twoSum(nums, target) {
  const seen = new Map();                 // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}`, py: `def two_sum(nums, target):
    seen = {}                             # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return None`,
  example: ['nums = [2, 7, 11, 15], target = 9', 'x=2: need 7 → not seen; store 2', 'x=7: need 2 → seen at 0 → answer [0, 1]'],
  time: 'O(n)', space: 'O(n)', pitfalls: ['Insert <b>after</b> checking so an element does not pair with itself.', 'Keys must be hashable (Python: no lists as keys — use tuples).'] },

{ id: 'two-heaps', extra: true, cat: 'stacks', icon: '⚖', name: 'Two Heaps', lesson: 'heap',
  tagline: 'A max-heap for the small half, a min-heap for the big half — the median sits between.',
  signals: ['<b>Median</b> of a data stream', 'Sliding-window median', 'Split numbers into a lower and upper half'],
  idea: 'Keep the <b>smaller half</b> in a max-heap and the <b>larger half</b> in a min-heap, with sizes differing by at most 1. The median is the top of the bigger heap (or the average of both tops).',
  js: `// MaxHeap / MinHeap helper classes assumed (push, pop, peek, size)
class MedianFinder {
  constructor() { this.lo = new MaxHeap(); this.hi = new MinHeap(); }
  add(x) {
    this.lo.push(x);
    this.hi.push(this.lo.pop());                           // balance: biggest of lo moves up
    if (this.hi.size() > this.lo.size()) this.lo.push(this.hi.pop());
  }
  median() {
    return this.lo.size() > this.hi.size() ? this.lo.peek() : (this.lo.peek() + this.hi.peek()) / 2;
  }
}`, py: `import heapq

class MedianFinder:
    def __init__(self):
        self.lo, self.hi = [], []            # lo = max-heap (negated), hi = min-heap

    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # biggest of lo moves up
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2`,
  example: ['stream 5, 2, 8', 'after 5: lo={5} → median 5', 'after 2: lo={2}, hi={5} → median 3.5', 'after 8: lo={2,5}, hi={8} → median 5'],
  time: 'O(log n) add, O(1) median', space: 'O(n)', pitfalls: ['Python has only a min-heap: negate values for the max-heap.', 'Re-balance after <b>every</b> insert.'] },

{ id: 'trie', extra: true, cat: 'graphs', icon: '🔤', name: 'Trie (Prefix Tree)', lesson: 'trie',
  tagline: 'A tree of letters — words that share a prefix share a path.',
  signals: ['<b>Prefix</b> search, autocomplete, spell-check', 'Dictionary with wildcard (<code>b.d</code>) search', 'Word Search II (many words on a board)'],
  idea: 'Each node is a letter; a path from the root spells a prefix; a flag marks “a word ends here”. Looking up a word costs O(length) — independent of how many words are stored.',
  js: `class Trie {
  constructor() { this.root = {}; }
  insert(word) {
    let node = this.root;
    for (const ch of word) node = node[ch] ??= {};   // walk / create
    node.end = true;                                  // a word ends here
  }
  startsWith(prefix) {
    let node = this.root;
    for (const ch of prefix) { node = node[ch]; if (!node) return false; }
    return true;
  }
}`, py: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})   # walk / create
        node["end"] = True                   # a word ends here

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return False
            node = node[ch]
        return True`,
  example: ['insert "car", "cat"', 'c → a → (r ✓ end) and (t ✓ end) — “ca” is shared', 'startsWith("ca") → true; startsWith("cu") → false'],
  time: 'O(L) per op', space: 'O(total letters)', pitfalls: ['Mark word ends separately from prefixes (“car” ⊂ “card”).', 'Prune the trie while backtracking in Word Search II to avoid TLE.'] },

{ id: 'shortest-path', extra: true, cat: 'graphs', icon: '⇢', name: 'Shortest Path (Dijkstra)', lesson: 'dijkstra',
  tagline: 'Weighted graphs: always settle the closest node next.',
  signals: ['Edges have <b>costs</b> (distance, time, price)', '“Cheapest route”, network delay, minimum effort path', 'Unweighted? plain BFS is enough'],
  idea: 'Keep the best-known distance to every node. Use a min-heap to pull the unsettled node with the smallest distance, then <b>relax</b> its edges. Needs non-negative weights (negative → Bellman-Ford).',
  js: `// uses MinHeap with entries [dist, node]
function dijkstra(graph, start) {
  const dist = {}; for (const n in graph) dist[n] = Infinity;
  dist[start] = 0;
  const heap = new MinHeap(); heap.push([0, start]);
  while (heap.size()) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue;                 // stale entry
    for (const [v, w] of graph[u]) {
      if (d + w < dist[v]) { dist[v] = d + w; heap.push([dist[v], v]); }   // relax
    }
  }
  return dist;
}`, py: `import heapq

def dijkstra(graph, start):
    dist = {n: float("inf") for n in graph}
    dist[start] = 0
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                            # stale entry
        for v, w in graph[u]:
            if d + w < dist[v]:
                dist[v] = d + w                 # relax
                heapq.heappush(heap, (dist[v], v))
    return dist`,
  example: ['Open the Dijkstra lesson: node B first gets 9, then improves to 8 via C → E.'],
  time: 'O((V+E) log V)', space: 'O(V)', pitfalls: ['Never use with negative edges.', 'Skip stale heap entries (<code>d &gt; dist[u]</code>).'] },

{ id: 'grid', extra: true, cat: 'graphs', icon: '▦', name: 'Matrix / Grid Traversal', lesson: 'grid',
  tagline: 'A grid is just a graph where each cell touches 4 (or 8) neighbours.',
  signals: ['Number of <b>islands</b>, flood fill, rotten oranges', 'Spiral order, rotate image, set zeroes', 'Word search on a board, shortest path in a maze'],
  idea: 'Treat each cell <code>(r, c)</code> as a node. Use a <b>directions array</b> <code>[[1,0],[-1,0],[0,1],[0,-1]]</code>, check bounds, and run DFS/BFS with a visited set (or mark cells in place). Spiral/rotate problems are about careful index bookkeeping instead.',
  js: `function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function sink(r, c) {
    if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== '1') return;
    grid[r][c] = '0';                               // mark visited
    for (const [dr, dc] of dirs) sink(r + dr, c + dc);
  }
  let count = 0;
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (grid[r][c] === '1') { count++; sink(r, c); }
  return count;
}`, py: `def num_islands(grid):
    R, C = len(grid), len(grid[0])
    def sink(r, c):
        if r < 0 or c < 0 or r >= R or c >= C or grid[r][c] != "1":
            return
        grid[r][c] = "0"                             # mark visited
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sink(r + dr, c + dc)
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count`,
  example: ['Grid with two separate blobs of 1s', 'Scan: first 1 → count=1, DFS sinks the whole blob; next unsunk 1 → count=2'],
  time: 'O(R·C)', space: 'O(R·C)', pitfalls: ['Bounds check <b>before</b> indexing.', 'Deep recursion on big grids → use an explicit stack/queue.'] },

{ id: 'divide-conquer', extra: true, cat: 'strategy', icon: '✂', name: 'Divide & Conquer', lesson: 'sorting',
  tagline: 'Split the problem, solve the halves, combine.',
  signals: ['The problem splits into <b>independent</b> halves', 'Merge sort, quick select, closest pair', 'Build a tree from traversals, max subarray (D&amp;C version)'],
  idea: '<b>Divide</b> into smaller copies of the same problem, <b>conquer</b> each recursively, <b>combine</b> the results. Unlike DP the sub-problems <i>don’t overlap</i>, so no table is needed. Cost follows a recurrence like T(n) = 2T(n/2) + O(n) → O(n log n).',
  js: `function mergeSort(a) {
  if (a.length <= 1) return a;                       // base case
  const mid = a.length >> 1;
  const L = mergeSort(a.slice(0, mid)), R = mergeSort(a.slice(mid));   // divide + conquer
  const out = []; let i = 0, j = 0;
  while (i < L.length && j < R.length) out.push(L[i] <= R[j] ? L[i++] : R[j++]);  // combine
  return out.concat(L.slice(i), R.slice(j));
}`, py: `def merge_sort(a):
    if len(a) <= 1:
        return a                                     # base case
    mid = len(a) // 2
    L, R = merge_sort(a[:mid]), merge_sort(a[mid:])  # divide + conquer
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):                 # combine
        if L[i] <= R[j]: out.append(L[i]); i += 1
        else:            out.append(R[j]); j += 1
    return out + L[i:] + R[j:]`,
  example: ['[4, 1, 3, 2] → [4,1] and [3,2] → sort each → [1,4] and [2,3] → merge → [1,2,3,4]'],
  time: 'O(n log n) typical', space: 'O(n) / O(log n)', pitfalls: ['Slicing copies — pass indices in performance-sensitive code.', 'Make sure sub-problems really are independent.'] },

{ id: 'binary-search-answer', extra: true, cat: 'arrays', icon: '🎯', name: 'Binary Search on the Answer', lesson: 'binarysearch',
  tagline: 'Can’t search the array? Search the <i>answer</i> and test if it is feasible.',
  signals: ['“<b>Minimum</b> X such that …” / “<b>maximum</b> of the minimum …”', 'Capacity to ship in D days, Koko eating bananas, split array largest sum', 'A <code>feasible(x)</code> check that is false…false…true…true'],
  idea: 'The answer lies in a range <code>[lo, hi]</code> and feasibility is <b>monotonic</b> (if x works, bigger x works too). Binary-search the range; each step runs a simple O(n) check. Total O(n log range).',
  js: `function minEatingSpeed(piles, h) {            // smallest speed that finishes in h hours
  const feasible = (k) => piles.reduce((t, p) => t + Math.ceil(p / k), 0) <= h;
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (feasible(mid)) hi = mid;               // mid works → try smaller
    else lo = mid + 1;                         // too slow
  }
  return lo;
}`, py: `import math

def min_eating_speed(piles, h):                 # smallest speed that finishes in h hours
    feasible = lambda k: sum(math.ceil(p / k) for p in piles) <= h
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if feasible(mid):
            hi = mid                            # mid works → try smaller
        else:
            lo = mid + 1                        # too slow
    return lo`,
  example: ['piles [3, 6, 7, 11], h = 8', 'k=6 → 1+1+2+2 = 6 hours ✓ (smaller?) k=4 → 1+2+2+3 = 8 ✓, k=3 → 1+2+3+4 = 10 ✗ → answer 4'],
  time: 'O(n log range)', space: 'O(1)', pitfalls: ['Pick tight <code>lo</code>/<code>hi</code> bounds.', 'Make sure the feasibility is truly monotonic.'] },

{ id: 'stack-matching', extra: true, cat: 'stacks', icon: '▤', name: 'Stack (Matching & Nesting)', lesson: 'stack',
  tagline: 'The most recent unfinished thing must be finished first.',
  signals: ['<b>Parentheses</b> / brackets, nested tags', 'Evaluate expressions, decode strings (“3[a2[c]]”)', 'Undo / backtrack to the “most recent” state'],
  idea: 'Push openers (or pending work). When a closer arrives it must match the <b>top</b> of the stack — that is LIFO. Anything left on the stack at the end is unmatched.',
  js: `function isValid(s) {
  const pair = { ')': '(', ']': '[', '}': '{' }, st = [];
  for (const ch of s) {
    if (ch in pair) { if (st.pop() !== pair[ch]) return false; }
    else st.push(ch);
  }
  return st.length === 0;
}`, py: `def is_valid(s):
    pair, st = {")": "(", "]": "[", "}": "{"}, []
    for ch in s:
        if ch in pair:
            if not st or st.pop() != pair[ch]:
                return False
        else:
            st.append(ch)
    return not st`,
  example: ['"{[()]}" → push { [ ( → ) matches ( → ] matches [ → } matches { → empty ✓', '"([)]" → ) meets [ on top → ✗'],
  time: 'O(n)', space: 'O(n)', pitfalls: ['Popping from an empty stack — check first (JS returns undefined, Python raises).', 'Stack must be empty at the end.'] },
];

export const byId = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));

// "If you see X, think Y" cheat-table
export const CLUES = [
  ['Sorted array, find a pair / triplet', 'two-pointers'], ['Longest / shortest <i>contiguous</i> substring or subarray', 'sliding-window'],
  ['Linked list cycle or middle', 'fast-slow'], ['Many range-sum queries; subarray sum = k', 'prefix-sum'],
  ['Sorted / rotated array, O(log n)', 'binary-search'], ['Minimum X that makes feasible(X) true', 'binary-search-answer'],
  ['Overlapping ranges, meetings', 'merge-intervals'], ['Values 1…n, find missing / duplicate, O(1) space', 'cyclic-sort'],
  ['Reverse a list in place', 'll-reversal'], ['Next greater / smaller element', 'monotonic-stack'],
  ['Brackets, nesting, undo', 'stack-matching'], ['K largest / most frequent', 'top-k'],
  ['Merge K sorted lists', 'k-way-merge'], ['Running median', 'two-heaps'],
  ['Level order / levels of a tree', 'tree-bfs'], ['Tree depth, path, validate BST', 'tree-dfs'],
  ['Network, components, shortest path (no weights)', 'graph-traversal'], ['Weighted shortest path', 'shortest-path'],
  ['Prerequisites / ordering with dependencies', 'topological-sort'], ['Connectivity while edges arrive', 'union-find'],
  ['Grid / islands / maze', 'grid'], ['Prefix search, dictionary of words', 'trie'],
  ['Seen before? count? group by key?', 'hashing'], ['Generate all subsets / permutations', 'backtracking'],
  ['Local best choice is provably global best', 'greedy'], ['Count ways / min cost with repeated sub-problems', 'dp'],
  ['Split into independent halves', 'divide-conquer'], ['XOR tricks, bit counts, powers of two', 'bit-manipulation'],
];
