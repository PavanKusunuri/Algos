// Study notes for guide questions 1-50, shown on each question page of the AlgoLab site:
//   learn       what this question teaches (the skill you take to other questions)
//   hints       three hints, from a gentle nudge to almost the answer. The site reveals them one at a time.
//   approaches  [name, idea, time, space] from the slowest to the one to give in an interview (the last row)
// scripts/build-content.mjs fails if a guide question has no entry here or in meta-2.mjs.
export default {
  1: {
    learn: 'Trading memory for speed with a hash map: turn "search for the partner" (O(n)) into "look up a key" (O(1)).',
    hints: ['For each number x, which exact value would complete the pair?', 'Instead of scanning the rest of the array for target − x, could you remember the numbers you have already seen?', 'Keep a map value → index. For each x, check whether target − x is already in the map before you add x.'],
    approaches: [['Brute force', 'Try every pair (i, j)', 'O(n²)', 'O(1)'], ['Optimal', 'One pass with a map of value → index; look up target − x', 'O(n)', 'O(n)']],
  },
  2: {
    learn: 'Two pointers moving inward from both ends, and skipping characters you should ignore without building copies.',
    hints: ['A palindrome reads the same from both ends. What do you compare first?', 'Put one pointer at the start and one at the end. Skip anything that is not a letter or digit.', 'Compare lowercase characters at both pointers; if they differ return false, else move both inward until they meet.'],
    approaches: [['Simple', 'Clean the string, reverse it, compare', 'O(n)', 'O(n)'], ['Optimal', 'Two pointers that skip non-alphanumerics, no copies', 'O(n)', 'O(1)']],
  },
  3: {
    learn: 'The stack as the tool for "the most recent unmatched thing", which covers nesting, undo and matching.',
    hints: ['When you see a closing bracket, which opening bracket must it match?', 'The bracket it must match is the most recent one that is still open. Which data structure gives you "most recent" in O(1)?', 'Push opening brackets. On a closing bracket, pop and check that it matches. At the end the stack must be empty.'],
    approaches: [['Brute force', 'Repeatedly delete adjacent pairs like "()" until nothing changes', 'O(n²)', 'O(n)'], ['Optimal', 'Stack of open brackets; pop and match on each closer', 'O(n)', 'O(n)']],
  },
  4: {
    learn: 'Halving a sorted search range, the loop invariant lo ≤ hi, and avoiding off-by-one errors.',
    hints: ['The array is sorted. What does comparing target with the middle element tell you?', 'If nums[mid] < target the answer cannot be at mid or to its left, so drop that half.', 'Loop while lo <= hi: mid = (lo + hi) >> 1; move lo = mid + 1 or hi = mid − 1; return −1 if the loop ends.'],
    approaches: [['Brute force', 'Scan left to right', 'O(n)', 'O(1)'], ['Recursive', 'Binary search that calls itself on one half', 'O(log n)', 'O(log n)'], ['Optimal', 'Binary search: halve the range each step', 'O(log n)', 'O(1)']],
  },
  5: {
    learn: 'Keeping a running summary (the cheapest price so far) so that one pass replaces a pair of nested loops.',
    hints: ['If you sell on day i, which buy day is the best one?', 'The best buy day for selling on day i is the cheapest day before i. Can you track that as you go?', 'Keep minPrice and best. For each price: best = max(best, price − minPrice), then minPrice = min(minPrice, price).'],
    approaches: [['Brute force', 'Try every buy/sell pair', 'O(n²)', 'O(1)'], ['Better', 'Store the best later price for every day', 'O(n)', 'O(n)'], ['Optimal', 'One pass tracking the minimum price so far', 'O(n)', 'O(1)']],
  },
  6: {
    learn: 'Kadane\'s algorithm, your first dynamic programming idea: the best answer ending at i is built from the best answer ending at i − 1.',
    hints: ['Think about the best subarray that ends exactly at index i.', 'The best subarray ending at i either extends the one ending at i − 1, or starts fresh at i. When is starting fresh better?', 'cur = max(nums[i], cur + nums[i]); best = max(best, cur). A negative running sum is never worth keeping.'],
    approaches: [['Brute force', 'Sum every subarray with a running sum', 'O(n²)', 'O(1)'], ['Better', 'Prefix sum minus the smallest earlier prefix', 'O(n)', 'O(1)'], ['Optimal', 'Kadane: extend or restart at each index', 'O(n)', 'O(1)']],
  },
  7: {
    learn: 'The sliding window: grow the right edge, shrink the left edge only when the window breaks the rule.',
    hints: ['A substring is a contiguous window. What breaks the rule when you add a new character?', 'When the new character already appears in the window, the left edge must jump past its previous position.', 'Store each character\'s last index in a map. left = max(left, last[ch] + 1); best = max(best, i − left + 1).'],
    approaches: [['Brute force', 'From every start, extend until a repeat', 'O(n · min(n, k))', 'O(min(n, k))'], ['Better', 'Window with a set, shrinking one step at a time', 'O(n)', 'O(min(n, k))'], ['Optimal', 'Sliding window with a map of last positions', 'O(n)', 'O(min(n, k))']],
  },
  8: {
    learn: '"Sort first, then sweep": sorting puts the things that can overlap next to each other.',
    hints: ['If the intervals were sorted by start, where could an overlapping interval be?', 'After sorting, an interval can only overlap the last one you kept.', 'Sort by start. If cur.start <= last.end, set last.end = max(last.end, cur.end); otherwise push cur.'],
    approaches: [['Brute force', 'Merge any overlapping pair, repeat until nothing changes', 'O(n³)', 'O(n)'], ['Optimal', 'Sort by start, then one sweep', 'O(n log n)', 'O(n)']],
  },
  9: {
    learn: 'The hash set for "have I seen this before?" in O(1).',
    hints: ['What do you need to remember about the values you have already passed?', 'A set answers "is x in here?" in O(1) on average.', 'For each value: if the set has it, return true; otherwise add it. Return false at the end.'],
    approaches: [['Brute force', 'Compare every pair', 'O(n²)', 'O(1)'], ['Better', 'Sort, then compare neighbours', 'O(n log n)', 'O(1) to O(n)'], ['Optimal', 'Hash set of values seen', 'O(n)', 'O(n)']],
  },
  10: {
    learn: 'Frequency counting with a fixed-size array, the basis of every anagram and "same letters" question.',
    hints: ['Two words are anagrams when every letter appears the same number of times in both.', 'Count the letters of s, then "un-count" the letters of t.', 'Use an array of 26 counts: +1 for s[i], −1 for t[i]. The answer is true only if every count ends at 0 (and the lengths are equal).'],
    approaches: [['Better', 'Sort both strings and compare', 'O(n log n)', 'O(n)'], ['Optimal', 'Count letters in a 26-slot array', 'O(n)', 'O(1)']],
  },
  11: {
    learn: 'Grouping with a canonical key: map every item to a key that is equal for items that belong together.',
    hints: ['Which value would be the same for "eat", "tea" and "ate"?', 'Sorting the letters gives the same string for all anagrams. Can you use it as a map key?', 'Even faster: the key is the 26 letter counts joined into a string. Push each word into map[key].'],
    approaches: [['Brute force', 'Compare every pair of words', 'O(n² · k log k)', 'O(n · k)'], ['Better', 'Key = the sorted word', 'O(n · k log k)', 'O(n · k)'], ['Optimal', 'Key = the letter-count signature', 'O(n · k)', 'O(n · k)']],
  },
  12: {
    learn: 'Re-wiring pointers safely: save next before you overwrite it. This is the core linked-list skill.',
    hints: ['Each node should end up pointing at the node before it. What do you need to remember to do that?', 'Keep prev (starts as null) and cur. Before changing cur.next, save the node after cur.', 'Loop: next = cur.next; cur.next = prev; prev = cur; cur = next. Return prev.'],
    approaches: [['Simple', 'Copy values into an array and rebuild', 'O(n)', 'O(n)'], ['Better', 'Recursion (reverse the rest, then fix one link)', 'O(n)', 'O(n) stack'], ['Optimal', 'Iterative with prev / cur / next', 'O(n)', 'O(1)']],
  },
  13: {
    learn: 'Floyd\'s fast and slow pointers: two speeds detect a cycle using O(1) memory.',
    hints: ['If there is a cycle, a walker never reaches null. How can you detect looping without storing nodes?', 'Picture two runners on a circular track, one twice as fast. Do they meet?', 'slow moves 1 step, fast moves 2. If they ever point to the same node there is a cycle; if fast hits null there is not.'],
    approaches: [['Simple', 'Store visited nodes in a Set', 'O(n)', 'O(n)'], ['Optimal', 'Fast and slow pointers', 'O(n)', 'O(1)']],
  },
  14: {
    learn: 'The dummy head node, which removes the special case of "what is the first node?" in list building.',
    hints: ['At each step, which of the two current heads goes next?', 'Building a list is easier if it already has a fake first node to attach to.', 'Create dummy; tail = dummy. Attach the smaller head, advance it and tail. At the end attach whatever list is left. Return dummy.next.'],
    approaches: [['Simple', 'Recursion: take the smaller head, merge the rest', 'O(n + m)', 'O(n + m)'], ['Optimal', 'Dummy head + two pointers, re-link nodes', 'O(n + m)', 'O(1)']],
  },
  15: {
    learn: 'Spotting overlapping subproblems and turning recursion into memoization, then into two variables.',
    hints: ['To stand on step n, which step were you on just before?', 'You arrived from step n − 1 or step n − 2, so ways(n) = ways(n − 1) + ways(n − 2).', 'This is Fibonacci. Loop from 3 to n keeping only the last two values.'],
    approaches: [['Brute force', 'Plain recursion', 'O(2ⁿ)', 'O(n)'], ['Better', 'Recursion + memoization', 'O(n)', 'O(n)'], ['Optimal', 'Loop with two variables', 'O(n)', 'O(1)']],
  },
  16: {
    learn: 'Thinking recursively about trees: trust the call on each child and combine the answers.',
    hints: ['If you knew the depth of the left and right subtrees, what is the depth of the whole tree?', 'depth(node) = 1 + max(depth(left), depth(right)).', 'Base case: an empty tree (null) has depth 0. Or do a BFS and count the levels.'],
    approaches: [['Option', 'BFS, counting levels', 'O(n)', 'O(w)'], ['Optimal', 'Recursive DFS: 1 + max of children', 'O(n)', 'O(h)']],
  },
  17: {
    learn: 'Prefix and suffix passes: "everything except me" = (everything before me) × (everything after me).',
    hints: ['Division is not allowed. What do the products to the left of i and to the right of i give you?', 'out[i] = (product of nums[0..i−1]) × (product of nums[i+1..n−1]).', 'First pass left to right writes the prefix products into out. Second pass right to left multiplies in a running suffix product.'],
    approaches: [['Brute force', 'Multiply everything else for each i', 'O(n²)', 'O(1) extra'], ['Better', 'Two arrays: products to the left and to the right', 'O(n)', 'O(n)'], ['Optimal', 'Prefix pass, then suffix pass into the output', 'O(n)', 'O(1) extra']],
  },
  18: {
    learn: 'Reducing a problem to one you know: fix one number, then solve Two Sum on a sorted array with two pointers.',
    hints: ['If you fix the first number a, what do the other two need to sum to?', 'On a sorted array, two pointers can find all pairs summing to −a in O(n).', 'Sort; for each i, run l = i + 1 and r = end inward. Skip equal values (for i and after a match) to avoid duplicate triplets.'],
    approaches: [['Brute force', 'Three nested loops', 'O(n³)', 'O(1)'], ['Better', 'Fix one, hash set for the other two', 'O(n²)', 'O(n)'], ['Optimal', 'Sort + two pointers, skipping duplicates', 'O(n²)', 'O(1) extra']],
  },
  19: {
    learn: 'Proving which pointer to move: the shorter line limits the area, so moving the taller one can never help.',
    hints: ['Start with the widest container. What limits its water level?', 'The shorter of the two lines sets the height. If you move the taller line inward, can the area grow?', 'No. So always move the shorter side inward, updating best = max(best, (r − l) × min(h[l], h[r])).'],
    approaches: [['Brute force', 'Try every pair of lines', 'O(n²)', 'O(1)'], ['Optimal', 'Two pointers, move the shorter side', 'O(n)', 'O(1)']],
  },
  20: {
    learn: 'Breadth-first search with a queue, and processing a level at a time by reading the queue\'s size first.',
    hints: ['Which data structure gives you nodes in the order "closest to the root first"?', 'A queue. But how do you know where one level ends and the next starts?', 'At the start of each round, the queue holds exactly one level: read its length, pop that many nodes, push their children.'],
    approaches: [['Option', 'DFS passing the depth, append to levels[depth]', 'O(n)', 'O(h)'], ['Optimal', 'BFS with a queue, one level per round', 'O(n)', 'O(w)']],
  },
  21: {
    learn: 'Passing constraints down a recursion. A local check (node vs its children) is not enough.',
    hints: ['Is it enough to check that left.val < node.val < right.val at every node?', 'No: a node deep in the left subtree must also be smaller than every ancestor it is left of. Each node has an allowed range.', 'validate(node, lo, hi): node.val must be strictly between lo and hi; recurse left with (lo, node.val) and right with (node.val, hi).'],
    approaches: [['Option', 'In-order traversal must be strictly increasing', 'O(n)', 'O(h)'], ['Optimal', 'Recursion with (min, max) bounds', 'O(n)', 'O(h)']],
  },
  22: {
    learn: 'Modified binary search: find which half is sorted, then decide whether the target can be in it.',
    hints: ['Split the array at mid. Is at least one half always sorted?', 'Yes. If nums[lo] <= nums[mid], the left half is sorted. Can the target be inside that range?', 'If the target lies inside the sorted half\'s range, search there; otherwise search the other half.'],
    approaches: [['Brute force', 'Linear scan', 'O(n)', 'O(1)'], ['Two searches', 'Find the smallest value, then a normal binary search', 'O(log n)', 'O(1)'], ['Optimal', 'Binary search on the sorted half', 'O(log n)', 'O(1)']],
  },
  23: {
    learn: 'Flood fill on a grid: treat cells as graph nodes and mark each connected group once.',
    hints: ['When you find a piece of land, how do you avoid counting the same island again later?', 'Visit every land cell connected to it (up, down, left, right) and mark them as seen.', 'Scan all cells; on unseen land, count++ and run a DFS/BFS that marks the whole island.'],
    approaches: [['Simple', 'Recursion that sinks each island', 'O(m · n)', 'O(m · n)'], ['Optimal', 'DFS/BFS flood fill from each new island', 'O(m · n)', 'O(m · n)']],
  },
  24: {
    learn: 'Count, then select: bucket sort by frequency beats sorting when the values are bounded by n.',
    hints: ['First you need how often each number appears. Which structure?', 'A frequency can only be between 1 and n. Could you index an array by frequency?', 'buckets[f] = numbers seen f times. Walk the buckets from n down to 1 until you have k numbers.'],
    approaches: [['Brute force', 'Count, then sort all entries by frequency', 'O(n log n)', 'O(n)'], ['Optimal', 'Count, then bucket by frequency', 'O(n)', 'O(n)']],
  },
  25: {
    learn: 'Bottom-up DP and why greedy fails: build the answer for every amount from 0 up.',
    hints: ['Does taking the largest coin first always work? Try coins [1, 3, 4] and amount 6.', 'If the last coin you use is c, the rest is the best answer for amount − c.', 'dp[0] = 0, others Infinity. For a from 1 to amount: dp[a] = min over coins of dp[a − c] + 1. Answer dp[amount] or −1.'],
    approaches: [['Better', 'Recursion + memoization', 'O(amount × coins)', 'O(amount)'], ['Optimal', 'Bottom-up DP table', 'O(amount × coins)', 'O(amount)']],
  },
  26: {
    learn: 'Designing with two structures together: a hash map for O(1) lookup plus an ordering for O(1) eviction.',
    hints: ['You need O(1) lookup by key AND to know which key was used least recently. Can one structure do both?', 'Combine a map with a list that keeps keys in order of use (a doubly linked list, or JavaScript\'s insertion-ordered Map).', 'On get/put move the key to the "most recent" end. When over capacity, delete the key at the "least recent" end.'],
    approaches: [['Classic', 'Hash map + doubly linked list', 'O(1) per operation', 'O(capacity)'], ['Optimal', 'A Map, which keeps insertion order', 'O(1) per operation', 'O(capacity)']],
  },
  27: {
    learn: 'Read/write pointers for in-place filtering: one pointer reads every element, the other marks where to write.',
    hints: ['Could you first put all the non-zero values at the front, in order?', 'Keep a write index w. Each time you read a non-zero, write it at w and advance w.', 'After the pass, fill positions w..end with zeros (or swap as you go).'],
    approaches: [['Simple', 'Build a new array: non-zeros, then zeros', 'O(n)', 'O(n)'], ['Optimal', 'Read/write pointers in place', 'O(n)', 'O(1)']],
  },
  28: {
    learn: 'XOR tricks: x ^ x = 0 and x ^ 0 = x, so pairs cancel out.',
    hints: ['A hash map of counts works. Can you do it with O(1) memory?', 'Which bit operation makes two equal numbers cancel?', 'XOR every number together; the pairs become 0 and the single number is left.'],
    approaches: [['Simple', 'Count with a hash map', 'O(n)', 'O(n)'], ['Better', 'Sort, then check neighbours', 'O(n log n)', 'O(1) to O(n)'], ['Optimal', 'XOR everything', 'O(n)', 'O(1)']],
  },
  29: {
    learn: 'Reusing smaller answers (DP) with bit shifts: i has the same bits as i >> 1, plus its last bit.',
    hints: ['How is the binary of i related to the binary of i >> 1?', 'i >> 1 drops the last bit. So bits(i) = bits(i >> 1) + (that last bit).', 'out[i] = out[i >> 1] + (i & 1), for i from 1 to n.'],
    approaches: [['Brute force', 'Count the bits of each number separately', 'O(n log n)', 'O(1) extra'], ['Optimal', 'out[i] = out[i >> 1] + (i & 1)', 'O(n)', 'O(1) extra']],
  },
  30: {
    learn: 'The "take it or skip it" DP: at each item choose the better of including it or not.',
    hints: ['At house i you either rob it or you don\'t. What does each choice allow for house i − 1?', 'best(i) = max(best(i − 1), best(i − 2) + nums[i]).', 'Only the previous two values are needed: keep prev2 and prev1 and roll them forward.'],
    approaches: [['Brute force', 'Try every valid subset', 'O(2ⁿ)', 'O(n)'], ['Better', 'DP table', 'O(n)', 'O(n)'], ['Optimal', 'DP with two variables', 'O(n)', 'O(1)']],
  },
  31: {
    learn: 'Going from an O(n²) DP to O(n log n) by keeping "smallest tails" and binary searching them.',
    hints: ['Start with the DP: what is the longest increasing subsequence ending at index i?', 'dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i]. That is O(n²). Can you do better?', 'Keep tails[len] = smallest tail of an increasing run of that length. For each x, binary search the first tail >= x and replace it (or append).'],
    approaches: [['Better', 'DP: best ending at each index', 'O(n²)', 'O(n)'], ['Optimal', 'Smallest tails + binary search', 'O(n log n)', 'O(n)']],
  },
  32: {
    learn: 'DP over prefixes: "can the first i characters be built?" depends on smaller prefixes.',
    hints: ['If s[0..i) can be split into words, what must be true about some earlier position j?', 's[0..j) must be splittable and s[j..i) must be a dictionary word.', 'dp[0] = true. For each i, dp[i] = some j with dp[j] && dict.has(s.slice(j, i)). Use a Set for the dictionary.'],
    approaches: [['Memoized', 'Recursion that remembers dead ends', 'O(n · W · L)', 'O(n)'], ['Optimal', 'DP over prefixes with a word set', 'O(n · L²)', 'O(n) plus the dictionary']],
  },
  33: {
    learn: '2-D DP on two strings: the cell (i, j) answers the question for the prefixes a[0..i) and b[0..j).',
    hints: ['Compare the last characters of the two prefixes. What happens if they match?', 'If a[i−1] === b[j−1] the answer is 1 + dp[i−1][j−1]. If not, drop one character from either string.', 'dp[i][j] = match ? dp[i−1][j−1] + 1 : max(dp[i−1][j], dp[i][j−1]). Only the previous row is needed.'],
    approaches: [['Brute force', 'Plain recursion', 'O(2^(m+n))', 'O(m + n)'], ['Least memory', 'DP with two rows', 'O(m · n)', 'O(min(m, n))'], ['Clearest', '2-D DP table', 'O(m · n)', 'O(m · n)']],
  },
  34: {
    learn: 'Backtracking: choose, explore, un-choose. Every element is either in the subset or not.',
    hints: ['For each number there are two choices. How many subsets are there in total?', 'Write a recursive function that decides for index i, then moves to i + 1.', 'backtrack(start): record a copy of path; for i from start: push nums[i], backtrack(i + 1), pop.'],
    approaches: [['Loop', 'Start with [[]] and add each number to every subset', 'O(n · 2ⁿ)', 'O(1) extra'], ['Binary', 'Count from 0 to 2ⁿ − 1; bit i says whether number i is in', 'O(n · 2ⁿ)', 'O(1) extra'], ['Optimal', 'Backtracking (choose / explore / un-choose)', 'O(n · 2ⁿ)', 'O(n) extra']],
  },
  35: {
    learn: 'Backtracking with reuse and pruning: sort the candidates so you can stop early.',
    hints: ['How do you avoid getting [2, 3] and [3, 2] as different answers?', 'Only allow picking candidates at index >= the last one you picked. Pass the same index again to reuse a number.', 'Sort first; in the loop, break as soon as candidates[i] > remaining, because every later one is bigger.'],
    approaches: [['Build up', 'All combinations for every smaller target', 'Exponential', 'Exponential'], ['Optimal', 'Backtracking from a start index, with pruning', 'Exponential', 'O(T / m) extra']],
  },
  36: {
    learn: 'The trie: a tree where each edge is a character, so all words with a prefix share one path.',
    hints: ['Storing words in a Set handles search, but how would you do startsWith fast?', 'Make each node a map from character to child node, plus a flag for "a word ends here".', 'insert walks/creates nodes for each character and sets the end flag. search needs the flag; startsWith only needs the path.'],
    approaches: [['Simple', 'Store every prefix in a set', 'O(L²) insert, O(L) lookup', 'O(total words × L²)'], ['Optimal', 'Trie of character nodes', 'O(L) per operation', 'O(total characters)']],
  },
  37: {
    learn: 'A min-heap of size k keeps the k largest items, which is useful for any "top k" or streaming question.',
    hints: ['Sorting works in O(n log n). Do you need the whole array sorted?', 'You only care about the k largest. Which structure lets you drop the smallest of them quickly?', 'Push each number into a min-heap; when its size exceeds k, pop. The heap top is the k-th largest.'],
    approaches: [['Simple', 'Sort descending, take index k − 1', 'O(n log n)', 'O(n)'], ['Fastest on average', 'Quickselect', 'O(n) average, O(n²) worst', 'O(n), or O(1) in place'], ['For streams', 'Min-heap holding the k largest', 'O(n log k)', 'O(k)']],
  },
  38: {
    learn: 'Multi-source BFS: start the queue with every source at once and count levels as minutes.',
    hints: ['Rot spreads from all rotten oranges at the same time. How does that change a normal BFS?', 'Put every rotten orange into the queue before you start. Each BFS level is one minute.', 'Count fresh oranges first. Each time one rots, decrement. If fresh > 0 at the end, return −1.'],
    approaches: [['Brute force', 'Simulate minute by minute, rescanning the grid', 'O((m · n)²)', 'O(m · n)'], ['Optimal', 'Multi-source BFS', 'O(m · n)', 'O(m · n)']],
  },
  39: {
    learn: 'Topological sort (Kahn\'s algorithm), the standard way to order dependencies and find cycles.',
    hints: ['Turn courses into a graph. What does it mean if you can never finish?', 'A cycle in the prerequisite graph makes it impossible. Which courses can you take right now?', 'Count in-degrees. Queue every course with in-degree 0; when you take one, decrement its neighbours. You can finish iff you take all n.'],
    approaches: [['Option', 'DFS with a 3-state color (detect back edges)', 'O(V + E)', 'O(V + E)'], ['Optimal', 'Kahn\'s algorithm (in-degree queue)', 'O(V + E)', 'O(V + E)']],
  },
  40: {
    learn: 'Dijkstra\'s algorithm: always settle the closest unsettled node next, using a min-heap.',
    hints: ['The signal reaches each node along its shortest path. With weights, is BFS enough?', 'Greedy works when weights are non-negative: the closest unfinished node can be finalized.', 'Min-heap of [dist, node]. Pop, skip if stale, relax neighbours. The answer is the largest final distance, or −1 if a node is unreached.'],
    approaches: [['Brute force', 'Bellman-Ford: relax every edge V − 1 times', 'O(V · E)', 'O(V)'], ['Optimal', 'Dijkstra with a min-heap', 'O((V + E) log V)', 'O(V + E)']],
  },
  41: {
    learn: 'Turning a per-position formula into two pointers: water at i depends on min(maxLeft, maxRight).',
    hints: ['How much water sits above one bar i?', 'water[i] = min(tallest on the left, tallest on the right) − height[i].', 'Two pointers: whichever side has the smaller max is the limit, so add its water and move that pointer inward.'],
    approaches: [['Brute force', 'For each bar, scan left and right for the maximums', 'O(n²)', 'O(1)'], ['Better', 'Precompute leftMax[] and rightMax[]', 'O(n)', 'O(n)'], ['Optimal', 'Two pointers with running maxes', 'O(n)', 'O(1)']],
  },
  42: {
    learn: 'A variable sliding window with counts: expand until valid, then shrink while still valid.',
    hints: ['Count what you need from t. How do you know a window contains all of it?', 'Track how many distinct characters are fully satisfied. The window is valid when that equals the number needed.', 'Move right to add characters; while valid, record the window and move left to remove characters.'],
    approaches: [['Brute force', 'Check every substring', 'O(m² · (m + n))', 'O(k)'], ['Optimal', 'Sliding window with need/have counts', 'O(m + n)', 'O(k)']],
  },
  43: {
    learn: 'The monotonic deque: keep only candidates that could still be a maximum, in decreasing order.',
    hints: ['If a newer value is bigger than an older one, can the older one ever be a window maximum again?', 'No, so throw it away. What is left is decreasing from front to back.', 'Store indices in a deque. Pop smaller values from the back, drop the front when it leaves the window, the front is the max.'],
    approaches: [['Brute force', 'Scan each window', 'O(n · k)', 'O(1)'], ['Better', 'Max-heap with lazy deletion', 'O(n log n)', 'O(n)'], ['Optimal', 'Monotonic deque of indices', 'O(n)', 'O(k)']],
  },
  44: {
    learn: 'The monotonic stack finds, for every bar, the first smaller bar on each side.',
    hints: ['Fix bar i as the shortest bar of a rectangle. How far can that rectangle stretch?', 'It stretches until the first shorter bar on the left and on the right.', 'Keep an increasing stack of indices. When a shorter bar arrives, pop: the popped bar\'s width runs from the new stack top + 1 to i − 1.'],
    approaches: [['Brute force', 'Every pair (i, j) with a running minimum', 'O(n²)', 'O(1)'], ['Optimal', 'Monotonic increasing stack', 'O(n)', 'O(n)']],
  },
  45: {
    learn: 'Merging many sorted streams with a min-heap of their heads.',
    hints: ['With two lists you compare two heads. With k lists, what do you compare?', 'You need the smallest of k heads, repeatedly. Which structure gives the minimum in O(log k)?', 'Push each head into a min-heap. Pop the smallest, attach it, push its next. Repeat until the heap is empty.'],
    approaches: [['Simple', 'Collect all values, sort, rebuild', 'O(N log N)', 'O(N)'], ['Optimal, no heap', 'Merge the lists in pairs', 'O(N log k)', 'O(1)'], ['Optimal', 'Min-heap of the k heads', 'O(N log k)', 'O(k)']],
  },
  46: {
    learn: 'Binary search on a partition instead of on values: find a split where everything left ≤ everything right.',
    hints: ['Merging gives O(m + n). The median only needs a correct left half. How many elements are in it?', 'If you take i elements from A for the left half, you must take half − i from B. Binary search i.', 'The partition is correct when A[i−1] <= B[j] and B[j−1] <= A[i]. Search over the shorter array; use ±Infinity at the edges.'],
    approaches: [['Simple', 'Merge, then pick the middle', 'O(m + n)', 'O(m + n)'], ['Better', 'Walk both arrays to the middle', 'O(m + n)', 'O(1)'], ['Optimal', 'Binary search the partition', 'O(log(min(m, n)))', 'O(1)']],
  },
  47: {
    learn: 'Backtracking with constraint sets: O(1) checks for columns and both diagonals.',
    hints: ['Each row must have exactly one queen. So what do you choose at each step?', 'Choose a column for row r. Which squares does a queen attack besides its column?', 'Diagonals are identified by r − c and r + c. Keep three sets; skip a column if any set has it, else add, recurse, remove.'],
    approaches: [['Simpler', 'Check each queen against all earlier ones', 'O(n!) placements, O(n) per check', 'O(n)'], ['Optimal', 'Row-by-row backtracking with column/diagonal sets', 'O(n!) placements, O(1) per check', 'O(n)']],
  },
  48: {
    learn: 'Seeing an implicit graph: the nodes and edges are not given, you generate neighbours on the fly.',
    hints: ['"Fewest transformations" means shortest path. What are the nodes and edges?', 'Words are nodes; an edge joins words that differ by one letter. Shortest path in an unweighted graph is BFS.', 'BFS from beginWord. For each word, try all 26 letters at each position; if the result is in the word set, enqueue it and delete it from the set.'],
    approaches: [['Brute force', 'Compare every pair of words to build the graph, then BFS', 'O(N² · L)', 'O(N²)'], ['Optimal', 'BFS generating neighbours by letter changes', 'O(N · L² · 26)', 'O(N · L)']],
  },
  49: {
    learn: 'A DFS that returns one value but records another: return the best single branch, record the best path through a node.',
    hints: ['A path through node X can use both its children. But what can X give to its parent?', 'The parent can only extend one branch of X. So return node.val + max(left, right, 0).', 'At each node update best = max(best, node.val + max(left, 0) + max(right, 0)).'],
    approaches: [['Brute force', 'Try every node as the top, recompute branches each time', 'O(n²)', 'O(h)'], ['Optimal', 'One DFS: return best branch, record best path', 'O(n)', 'O(h)']],
  },
  50: {
    learn: 'Encoding structure, not just values: null markers make a pre-order traversal reversible.',
    hints: ['Can you rebuild a tree from its values alone? What is missing?', 'You also need to know where children are missing. Write a marker for every null.', 'Serialize with pre-order (value, left, right), writing "#" for null. Deserialize by reading tokens in the same order recursively.'],
    approaches: [['Option', 'Level-order (BFS) with null markers', 'O(n)', 'O(n)'], ['Optimal', 'Pre-order DFS with null markers', 'O(n)', 'O(n)']],
  },
};
