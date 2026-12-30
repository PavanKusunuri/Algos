// What patterns-data.js does not say about each pattern: what it is, when it fits and when it does
// not, what its cost depends on, and which guide questions show it. `example` is the question whose
// tested solutions are shown on the page. scripts/validate.mjs checks every number.
export const GUIDES = {
  'two-pointers': {
    what: 'Keep two positions in an array or string and move them according to what they see. Each move throws away a set of pairs that cannot be the answer, which turns a double loop into a single pass.',
    use: ['The array is sorted, or sorting it loses nothing you need.', 'You are looking for a pair, a triple or two ends that satisfy a condition.', 'You must rewrite an array in place: one pointer reads, another writes.'],
    avoid: ['The data is unsorted and you need the original positions: a hash map is usually simpler.', 'Moving a pointer does not tell you anything about the answers you skip.', 'You need every subarray with a property, not a pair: look at sliding window or prefix sums.'],
    cost: 'Each pointer only moves forward, so there are at most about 2n moves. If you have to sort first, the sort dominates at O(n log n). For 3Sum, one loop around the two-pointer pass gives O(n²).',
    example: 18, practice: [2, 19, 57, 105, 41],
  },
  'sliding-window': {
    what: 'Keep a contiguous stretch of the data and slide it along, updating a running summary as items enter on the right and leave on the left, instead of recomputing the stretch each time.',
    use: ['The question is about a contiguous subarray or substring.', 'You want the longest, shortest or best window that satisfies a rule.', 'The summary (a sum, a count of letters) can be updated when one item enters or leaves.'],
    avoid: ['The elements need not be next to each other: that is a subsequence, usually dynamic programming.', 'Negative numbers break the rule "a longer window has a bigger sum", so shrinking is no longer safe: use prefix sums with a hash map.', 'You need the maximum of every window: a plain counter is not enough, use a monotonic deque.'],
    cost: 'Every item enters once and leaves at most once, so the time is O(n) even with a loop inside a loop. Memory is whatever the summary needs: O(1) for a sum, O(k) for the distinct letters in the window.',
    example: 7, practice: [5, 83, 109, 110, 42],
  },
  'fast-slow': {
    what: 'Two pointers move through a sequence at different speeds. If the sequence loops they must meet; if it ends, the slow one is halfway when the fast one arrives.',
    use: ['A linked list, or any sequence defined by "the next value", may contain a cycle.', 'You need the middle of a list, or the node a fixed distance from the end, in one pass.', 'You are asked for O(1) extra memory.'],
    avoid: ['Extra memory is fine and clarity matters more: a set of visited nodes is easier to explain.', 'The structure branches (a tree or general graph): use DFS or BFS.'],
    cost: 'The fast pointer covers at most a few times the length, so O(n) time, and only two references are stored.',
    example: 13, practice: [69, 81, 114, 243, 168],
  },
  'prefix-sum': {
    what: 'Store the total up to every position once. The sum of any range is then the difference of two stored numbers.',
    use: ['Many range-sum questions on data that does not change.', 'Count or find subarrays with a given sum, including with negative numbers (pair it with a hash map).', 'You need "everything to the left" and "everything to the right" of each position.'],
    avoid: ['The array changes between queries: you need a Fenwick tree or segment tree.', 'The combining operation cannot be undone by subtraction, such as a maximum.'],
    cost: 'O(n) to build, O(1) per range query, O(n) memory. When you only scan once, a single running total often replaces the whole array.',
    example: 84, practice: [67, 17, 6, 150],
  },
  'binary-search': {
    what: 'Look at the middle of a sorted range and discard the half that cannot hold the answer. Each step halves what is left.',
    use: ['The data is sorted, or sorted and then rotated.', 'You need the first or last position where a condition becomes true.', 'The required time is O(log n).'],
    avoid: ['The data is unsorted and you search only once: a linear scan is O(n), sorting first is slower.', 'The structure has no random access, such as a linked list.'],
    cost: 'O(log n) time, O(1) memory in a loop. A million items take about 20 comparisons. Decide whether your range includes its right end, and keep it that way: most bugs are off by one.',
    example: 4, practice: [156, 111, 22, 75, 76, 46],
  },
  'merge-intervals': {
    what: 'Sort ranges by where they start, then walk through them once, extending the current range while the next one overlaps it.',
    use: ['The input is meetings, bookings, or any [start, end] pairs.', 'You must merge, insert, count overlaps or find free gaps.'],
    avoid: ['Intervals arrive one at a time and you must answer between arrivals: keep a balanced structure or a sorted list.', 'The question is how many overlap at one moment: sweep start and end events, or use a heap of end times.'],
    cost: 'The sort costs O(n log n) and the sweep O(n). If the input is already sorted, as in "insert interval", the whole thing is O(n).',
    example: 8, practice: [116, 117, 118, 162, 135],
  },
  'cyclic-sort': {
    what: 'When the values are the numbers 1 to n (or 0 to n), each value says which index it belongs at. Swap items home until every slot is right; what is wrong afterwards is the answer.',
    use: ['The values are limited to a range tied to the array length.', 'You must find missing, duplicate or first-absent numbers in O(1) extra memory.', 'You are allowed to reorder or mark the input.'],
    avoid: ['The values can be anything: use a set.', 'The input must not change: use a sum, XOR, or binary search on the value range.'],
    cost: 'Every swap puts at least one value in its final place, so there are fewer than n swaps: O(n) time, O(1) memory.',
    example: 120, practice: [56, 102, 114],
  },
  'll-reversal': {
    what: 'Walk a linked list once, pointing each node back at the one before it, while remembering the next node so the rest of the list is not lost.',
    use: ['Reverse a whole list, a section of it, or groups of k nodes.', 'Compare the second half of a list with the first, or interleave them.', 'You may change the list in place.'],
    avoid: ['The list must not be modified, or others hold references into it: copy the values or use recursion with a stack.', 'You only need to read the values backwards once: an array is simpler.'],
    cost: 'O(n) time and O(1) memory with three references. The recursive version is shorter but uses O(n) stack.',
    example: 12, practice: [170, 168, 175, 172],
  },
  'monotonic-stack': {
    what: 'Keep a stack whose values only rise (or only fall). When a new value breaks the order, the items it pops have just found their answer: the next greater or smaller element.',
    use: ['For each item, find the next or previous larger or smaller one.', 'Spans, temperatures, stock prices, skylines, histogram areas.'],
    avoid: ['You need the maximum of a window that slides: use a deque, so old items can leave from the front.', 'The answer depends on all earlier items, not only the nearest larger one.'],
    cost: 'Each item is pushed once and popped at most once: O(n) time although there is a loop inside the loop. O(n) memory in the worst case.',
    example: 78, practice: [44, 160, 41, 43],
  },
  'top-k': {
    what: 'To find the k largest items, keep a min-heap of size k: anything smaller than its smallest member can be ignored, and the heap never grows past k.',
    use: ['You need the k largest, smallest, closest or most frequent.', 'The data arrives as a stream, or is too large to sort.'],
    avoid: ['k is close to n: sorting is simpler and no slower.', 'You need it once on an array in memory and average O(n) matters: quickselect or bucket counting is faster.'],
    cost: 'O(n log k) time and O(k) memory. JavaScript has no built-in heap, so be ready to write one; Python has heapq.',
    example: 24, practice: [37, 196, 194, 195],
  },
  'k-way-merge': {
    what: 'Merge several sorted lists by repeatedly taking the smallest of their front items. A heap holding one front per list finds that item quickly.',
    use: ['Two or more lists, rows or streams are already sorted.', 'You need the k-th smallest across sorted sources, or the smallest pairs.'],
    avoid: ['The inputs are not sorted: concatenate and sort instead.', 'There are only two lists: two pointers are enough, no heap needed.'],
    cost: 'For N items across k lists: O(N log k) time and O(k) memory for the heap. Merging the lists two at a time, divide and conquer, has the same bound.',
    example: 45, practice: [14, 60, 198],
  },
  'tree-bfs': {
    what: 'Visit a tree one level at a time using a queue: take the nodes of the current level out and put their children in.',
    use: ['The answer is about levels: averages, right-side view, zigzag order.', 'You want the shallowest node or the minimum depth.'],
    avoid: ['The answer combines results from subtrees (height, path sum): depth-first is more natural.', 'The tree is very wide and memory is tight.'],
    cost: 'O(n) time. The queue holds up to one level, O(w), which is about n/2 for a full tree. Use a real queue or an index: shifting an array from the front costs O(n) each time.',
    example: 20, practice: [89, 181, 186, 191],
  },
  'tree-dfs': {
    what: 'Go down one branch to the bottom before trying the next. Each call solves its subtree and returns something the parent can combine.',
    use: ['The answer for a node depends on the answers for its children.', 'Paths from root to leaf, heights, validation with bounds.', 'A binary search tree: an in-order walk visits values in sorted order.'],
    avoid: ['You want the nearest node by level: breadth-first stops sooner.', 'The tree can be so deep that recursion overflows: use an explicit stack.'],
    cost: 'O(n) time, O(h) memory for the call stack, where h is the height: O(log n) if balanced, O(n) if the tree is a chain.',
    example: 21, practice: [16, 86, 178, 49, 188],
  },
  'graph-traversal': {
    what: 'Explore everything reachable from a starting point, marking what you have seen so that cycles cannot trap you. A queue gives breadth-first order, recursion or a stack gives depth-first.',
    use: ['Things are connected by links: friends, roads, words one letter apart.', 'Count groups, check reachability, or find the fewest steps when every step costs the same.'],
    avoid: ['Edges have different costs and you want the cheapest route: use Dijkstra.', 'You need a valid order of dependencies: use topological sort.'],
    cost: 'O(V + E) time and O(V) memory. Mark a node when you add it to the queue, not when you take it out, or it can be queued many times.',
    example: 93, practice: [23, 91, 48, 217, 92],
  },
  'topological-sort': {
    what: 'Order the nodes of a directed graph so that every arrow points forward. Repeatedly take a node with nothing left to wait for and remove its arrows.',
    use: ['Courses, builds or tasks with prerequisites.', 'You must detect whether the dependencies contain a cycle.'],
    avoid: ['The graph is undirected: an ordering has no meaning, use union find or DFS.', 'Cycles are allowed and expected: group them first (strongly connected components).'],
    cost: 'O(V + E) time and memory. If fewer than V nodes come out, the rest are in a cycle.',
    example: 213, practice: [39, 222, 238],
  },
  'union-find': {
    what: 'Every item points towards a representative of its group. Finding the representative says which group an item is in; joining two groups links one representative to the other.',
    use: ['Connections are added one by one and you keep asking "are these two connected?".', 'Count groups, detect the edge that closes a cycle, or build a minimum spanning tree.'],
    avoid: ['Connections are removed: union find cannot split a group.', 'You need the actual path between two items: run BFS or DFS.'],
    cost: 'With path compression and union by size each operation is effectively constant, written O(α(n)). Memory is O(n).',
    example: 214, practice: [93, 212, 218, 71],
  },
  backtracking: {
    what: 'Build a candidate one choice at a time. When a partial candidate cannot lead to an answer, undo the last choice and try another.',
    use: ['You must list all subsets, permutations, combinations or board layouts.', 'Constraints let you reject a partial answer early.', 'The input is small, typically up to about 20 items.'],
    avoid: ['You only need the number of answers or the best value: dynamic programming avoids listing them.', 'A greedy rule provably works.'],
    cost: 'Exponential by nature: about O(2ⁿ) for subsets and O(n!) for permutations, times the work to copy each answer. Pruning improves real running time, not the worst case. Memory is O(n) for the recursion, plus the output.',
    example: 34, practice: [98, 35, 137, 47, 99],
  },
  greedy: {
    what: 'Make the choice that looks best now and never revisit it. It is correct only when you can argue that this choice is part of some optimal answer.',
    use: ['Sorting by the right key makes the next choice obvious.', 'You can show that swapping your choice into any optimal answer does not make it worse.', 'Scheduling, reach and jump problems, minimum number of arrows or rooms.'],
    avoid: ['A small example shows the local best losing: coins of 1, 3 and 4 to make 6.', 'Choices limit what is possible later in ways you cannot bound: use dynamic programming.'],
    cost: 'Usually one pass, O(n), or O(n log n) when you sort first. The hard part is the proof, not the code.',
    example: 85, practice: [151, 115, 117, 135, 154],
  },
  dp: {
    what: 'Define the answer in terms of answers to smaller versions of the same question, then solve each version once and keep the result.',
    use: ['The question asks for a count, a minimum, a maximum or "is it possible".', 'Choices at each step lead to the same sub-problems again and again.', 'You can name a state (a position, an amount left) that captures everything that matters.'],
    avoid: ['The sub-problems never repeat: that is plain divide and conquer.', 'The state would have to remember the whole history: consider backtracking with pruning.', 'A greedy rule is provably right and simpler.'],
    cost: 'Time is the number of states times the work per state. Memory is the number of states, often reducible to one or two rows when each row only needs the one before.',
    example: 25, practice: [15, 30, 31, 33, 97, 94],
  },
  'bit-manipulation': {
    what: 'Use the binary digits of numbers directly: test, set, clear and combine bits with AND, OR, XOR and shifts.',
    use: ['Everything appears twice except one item (XOR cancels pairs).', 'You need a compact set of up to about 30 small items.', 'The question is about binary representation or forbids + and -.'],
    avoid: ['A clearer arithmetic solution has the same complexity: readability wins.', 'Values exceed 32 bits in JavaScript, where bit operators truncate: use BigInt or arithmetic.'],
    cost: 'Each operation is O(1); loops over bits are O(32), a constant. In JavaScript the operators work on signed 32-bit integers, so use >>> 0 when you need an unsigned value.',
    example: 248, practice: [28, 241, 29, 247, 53],
  },
  hashing: {
    what: 'Keep what you have seen in a hash map or set, so that "have I seen this?" and "how many?" take constant time.',
    use: ['You need to find a partner, a duplicate or a count.', 'Grouping items by a key, such as sorted letters.', 'The obvious solution searches the array again for every item.'],
    avoid: ['The keys are small integers: an array is faster and simpler.', 'You need order, nearest values or ranges: a sorted array or tree does that, a hash map does not.', 'Memory is strictly O(1): sort, or use two pointers.'],
    cost: 'Average O(1) per operation and O(n) memory. Worst-case collisions make a lookup O(n), which interviewers like to hear you mention.',
    example: 1, practice: [11, 24, 71, 84, 123],
  },
  'two-heaps': {
    what: 'Split the numbers into a lower half kept in a max-heap and an upper half kept in a min-heap, balanced in size. The median is at the tops.',
    use: ['A running median of a stream.', 'You repeatedly need the boundary between the smaller and larger part of a changing set.'],
    avoid: ['The data is fixed: sort once, or use quickselect.', 'Items also leave the set (a sliding window): you need lazy deletion or a balanced tree.'],
    cost: 'O(log n) to add a number, O(1) to read the median, O(n) memory.',
    example: 100, practice: [202, 195, 194],
  },
  trie: {
    what: 'A tree with one branch per letter. Words that start the same way share their first nodes, so a prefix is found by walking down once.',
    use: ['Autocomplete, spell checking, or "is this a prefix of any word?".', 'Searching a grid or string against many words at once.'],
    avoid: ['You only check whole words: a set is simpler and uses less memory.', 'There are few words: compare them directly.'],
    cost: 'O(L) per insert or search, where L is the length of the word, however many words are stored. Memory is up to one node per character inserted.',
    example: 36, practice: [200, 203, 64],
  },
  'shortest-path': {
    what: 'Dijkstra’s algorithm settles nodes in order of distance: take the closest unsettled node from a priority queue and relax the edges leaving it.',
    use: ['Edges have different, non-negative costs and you want the cheapest route.', 'A grid where moving has a cost that depends on the cells.'],
    avoid: ['All edges cost the same: plain BFS is simpler and faster.', 'Some edges are negative: use Bellman-Ford.', 'The number of stops is limited: run Bellman-Ford for that many rounds.'],
    cost: 'O((V + E) log V) with a binary heap, O(V + E) memory. Skip a popped entry whose distance is out of date instead of trying to update it in the heap.',
    example: 40, practice: [219, 220, 218],
  },
  grid: {
    what: 'Treat a 2D grid as a graph: each cell is a node and its neighbours are the cells next to it. BFS and DFS then work unchanged.',
    use: ['Islands, regions, flood fill, mazes, spreading fire or rot.', 'Fewest moves on a board where every move costs one.'],
    avoid: ['Moves only go right and down and you want a best total: that is dynamic programming.', 'Moving costs differ between cells: use Dijkstra.'],
    cost: 'Each cell is visited a constant number of times: O(R·C) time and memory. Deep recursive DFS can overflow on a large grid; a queue avoids that.',
    example: 23, practice: [209, 38, 210, 211, 99],
  },
  'divide-conquer': {
    what: 'Split the problem into independent halves, solve each the same way, and combine the two answers.',
    use: ['The halves do not affect each other: sorting, building a balanced tree, fast powers.', 'Combining two solved halves is much cheaper than solving from scratch.'],
    avoid: ['The halves share sub-problems: cache them, which is dynamic programming.', 'A single pass already solves it.'],
    cost: 'Count levels times work per level. Two halves with linear combining give O(n log n); one half with constant work gives O(log n).',
    example: 174, practice: [45, 251, 183, 90],
  },
  'binary-search-answer': {
    what: 'When you cannot search the array, search the range of possible answers: guess a value, check whether it is good enough, and halve the range.',
    use: ['"Smallest speed, capacity or time such that ..." questions.', 'If a value works, every larger value works too (or every smaller one).', 'Checking a guess is easy.'],
    avoid: ['Feasibility is not monotonic: a larger value can fail where a smaller one worked, so halving is unsound.', 'A direct formula exists.'],
    cost: 'O(check × log range). With a linear check and a range up to a billion, that is about 30 passes over the data.',
    example: 77, practice: [244, 75, 46, 220],
  },
  'stack-matching': {
    what: 'Push what is still open. When something closes, it must match the item on top, because the latest thing opened is the first to be finished.',
    use: ['Brackets, tags, nested expressions, undo history.', 'Parsing or evaluating text with nesting.'],
    avoid: ['There is one kind of bracket and you only need to know if it balances: a counter is enough.', 'Items must be processed in arrival order: that is a queue.'],
    cost: 'O(n) time, O(n) memory in the worst case, when everything is open.',
    example: 3, practice: [133, 134, 139, 159, 79],
  },
};

/** The two shapes of a sliding window, with code for each. */
export const VARIANTS = {
  'sliding-window': [
    {
      name: 'Fixed-size window',
      text: 'The width k is given. Add the item entering on the right, subtract the one leaving on the left, and record the best summary. Nothing ever "shrinks": the window just moves.',
      js: `function maxSumOfK(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];   // the first window
  let best = sum;
  for (let right = k; right < nums.length; right++) {
    sum += nums[right] - nums[right - k];       // one in, one out
    best = Math.max(best, sum);
  }
  return best;
}

console.log(maxSumOfK([2, 1, 5, 1, 3, 2], 3)); // 9`,
      py: `def max_sum_of_k(nums, k):
    total = sum(nums[:k])                        # the first window
    best = total
    for right in range(k, len(nums)):
        total += nums[right] - nums[right - k]   # one in, one out
        best = max(best, total)
    return best

print(max_sum_of_k([2, 1, 5, 1, 3, 2], 3))  # 9`,
    },
    {
      name: 'Variable-size window',
      text: 'The width is what you are looking for. Expand: move the right end and add the new item. While the window breaks the rule, contract: remove from the left. Then record it. For a "shortest window" question, record inside the contracting loop instead.',
      js: `function longestUnique(s) {
  const inWindow = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (inWindow.has(s[right])) {    // contract until valid
      inWindow.delete(s[left]);
      left++;
    }
    inWindow.add(s[right]);             // expand
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestUnique('abcabcbb')); // 3`,
      py: `def longest_unique(s):
    in_window = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in in_window:          # contract until valid
            in_window.remove(s[left])
            left += 1
        in_window.add(ch)               # expand
        best = max(best, right - left + 1)
    return best

print(longest_unique("abcabcbb"))  # 3`,
    },
  ],
};
