// Study notes for guide questions 51-100 (same format as meta-1.mjs):
//   learn       what this question teaches
//   hints       three hints, from a gentle nudge to almost the answer
//   approaches  [name, idea, time, space] from the slowest to the one to give in an interview (the last row)
export default {
  51: {
    learn: 'The two-pointer swap, the simplest in-place algorithm and the base of many array questions.',
    hints: ['The first character must end up last. Which pairs of positions swap?', 'Position i swaps with position n − 1 − i.', 'l = 0, r = n − 1; while l < r swap s[l] and s[r], then l++ and r−−.'],
    approaches: [['Brute force', 'Build a reversed copy, then copy it back', 'O(n)', 'O(n)'], ['Optimal', 'Swap from both ends', 'O(n)', 'O(1)']],
  },
  52: {
    learn: 'The three stages of DP on one problem: plain recursion, memoization, then iteration with O(1) memory.',
    hints: ['Write the recursion straight from the definition. Why is it slow?', 'fib(n − 2) is computed again inside fib(n − 1). Cache results, or compute from the bottom up.', 'Keep a = F(i − 1), b = F(i); each step [a, b] = [b, a + b].'],
    approaches: [['Brute force', 'Plain recursion', 'O(2ⁿ)', 'O(n)'], ['Better', 'Memoization (top-down DP)', 'O(n)', 'O(n)'], ['Optimal', 'Loop keeping the last two values', 'O(n)', 'O(1)']],
  },
  53: {
    learn: 'The bit trick n & (n − 1), which clears the lowest set bit. A power of two has exactly one bit set.',
    hints: ['Write 1, 2, 4, 8 in binary. What do they have in common?', 'They have exactly one 1 bit. What does subtracting 1 do to that bit and the zeros after it?', 'n > 0 && (n & (n − 1)) === 0.'],
    approaches: [['Brute force', 'Keep dividing by 2 while even', 'O(log n)', 'O(1)'], ['Optimal', 'n > 0 && (n & (n − 1)) === 0', 'O(1)', 'O(1)']],
  },
  54: {
    learn: 'Digit manipulation with % 10 and Math.floor(x / 10), and stopping half way to avoid overflow.',
    hints: ['Which numbers can never be palindromes? Think about negatives and numbers ending in 0.', 'Pop the last digit with x % 10 and build a reversed number from the back.', 'Only reverse until reversed >= x. Then x === reversed (even length) or x === Math.floor(reversed / 10) (odd length).'],
    approaches: [['Brute force', 'Convert to a string and compare with its reverse', 'O(d)', 'O(d)'], ['Optimal', 'Reverse only the second half of the digits', 'O(d)', 'O(1)']],
  },
  55: {
    learn: 'Writing clean conditions: test the most specific case first, or build the answer from a list of rules.',
    hints: ['A multiple of 15 is a multiple of both 3 and 5. What goes wrong if you test 3 first?', 'Check i % 15 before i % 3 and i % 5, or append "Fizz" and "Buzz" to an empty string.', 'If the string is still empty, output the number itself.'],
    approaches: [['Simple', 'if/else with the combined case first', 'O(n)', 'O(1) extra'], ['Cleaner', 'Build the word from a list of rules', 'O(n · r)', 'O(1) extra']],
  },
  56: {
    learn: 'Using math to replace a data structure: the sum formula (or XOR) finds what is missing in O(1) memory.',
    hints: ['What should the numbers 0..n add up to?', 'Expected sum is n(n + 1) / 2. What is the difference between that and the actual sum?', 'Return n(n + 1) / 2 − sum(nums). XOR of all indices and values also works and cannot overflow.'],
    approaches: [['Brute force', 'Check each candidate with includes', 'O(n²)', 'O(1)'], ['Better', 'Put every number in a set, find the gap', 'O(n)', 'O(n)'], ['Optimal', 'Expected sum minus actual sum', 'O(n)', 'O(1)']],
  },
  57: {
    learn: 'Read/write pointers on sorted data: duplicates are next to each other, so compare with the last value written.',
    hints: ['In a sorted array, where are all copies of a value?', 'They are next to each other. Keep a write pointer k for the next unique slot.', 'For each i, if nums[i] !== nums[k − 1], write nums[k] = nums[i] and k++. Return k.'],
    approaches: [['Brute force', 'Copy unique values out, then back', 'O(n)', 'O(n)'], ['Optimal', 'Slow write pointer, fast read pointer', 'O(n)', 'O(1)']],
  },
  58: {
    learn: 'Boyer-Moore voting: a clever O(1)-memory idea where different values cancel each other out.',
    hints: ['A frequency map solves it in O(n) time and O(n) space. Can you avoid the map?', 'The majority value appears more often than all the others put together. What if each other value "cancels" one copy of it?', 'Keep candidate and count. If count is 0, take the current value as candidate; add 1 if equal, subtract 1 if not.'],
    approaches: [['Brute force', 'Count each value', 'O(n²)', 'O(n)'], ['Better', 'Frequency map', 'O(n)', 'O(n)'], ['Optimal', 'Boyer-Moore voting', 'O(n)', 'O(1)']],
  },
  59: {
    learn: 'Carry propagation, the grade-school addition every "big number" question uses.',
    hints: ['Why not convert to a number, add 1 and convert back?', 'Digits can be longer than a number holds. Add from the last digit. When does the carry continue?', 'Walk from the right: if a digit is < 9, increment it and return; else set it to 0. If every digit was 9, put a 1 in front.'],
    approaches: [['Brute force', 'Convert to a BigInt and back', 'O(d)', 'O(d)'], ['Optimal', 'Add from the right and carry', 'O(d)', 'O(1) extra']],
  },
  60: {
    learn: 'Filling from the back so you never overwrite values you still need.',
    hints: ['If you merge from the front, what happens to nums1\'s values?', 'The free space is at the end of nums1. Which value goes into the very last slot?', 'Three pointers: i = m − 1, j = n − 1, k = m + n − 1. Place the larger of nums1[i] and nums2[j] at k. Stop when nums2 is used up.'],
    approaches: [['Brute force', 'Copy nums2 in and sort', 'O((m + n) log(m + n))', 'O(log(m + n))'], ['Optimal', 'Two pointers from the back', 'O(m + n)', 'O(1)']],
  },
  61: {
    learn: 'Counting one collection and consuming the counts with another, a pattern for multiset matching.',
    hints: ['A value can appear several times. How many times should it be in the answer?', 'min(count in a, count in b). Count one array first.', 'Count a in a map. For each x in b with a count > 0, push x and decrement its count.'],
    approaches: [['Brute force', 'Find and remove each match from a copy', 'O(n · m)', 'O(m)'], ['Optimal', 'Count one array, consume with the other', 'O(n + m)', 'O(min(n, m))']],
  },
  62: {
    learn: 'Two passes: count everything first, then answer questions about order using the counts.',
    hints: ['For a character to be unique, you need to know the whole string. Can one left-to-right check decide it?', 'First count every character. Then look at the characters again in order.', 'Return the first index whose count is 1, or −1.'],
    approaches: [['Brute force', 'For each character, scan for a duplicate', 'O(n²)', 'O(1)'], ['Optimal', 'Count, then find the first count of 1', 'O(n)', 'O(1)']],
  },
  63: {
    learn: 'Frequency count as a budget: count what you have, then spend it.',
    hints: ['Each magazine letter can be used once. What do you need to know about the magazine?', 'How many of each letter it has. A 26-slot array is enough.', 'Count the magazine; for each note letter decrement its count; if a count goes below 0 return false.'],
    approaches: [['Brute force', 'Find and remove each letter from a copy', 'O(n · m)', 'O(m)'], ['Optimal', 'Count magazine letters in 26 counters', 'O(n + m)', 'O(1)']],
  },
  64: {
    learn: 'Vertical scanning: compare column by column and stop at the first mismatch.',
    hints: ['The answer cannot be longer than the shortest word. What do you compare first?', 'Check character 0 of every word, then character 1, and so on.', 'For each index i of the first word, if any word is too short or has a different character, return the first word up to i.'],
    approaches: [['Brute force', 'Try every prefix of the first word, check all words', 'O(S · L)', 'O(L)'], ['Optimal', 'Compare column by column', 'O(S)', 'O(1) extra']],
  },
  65: {
    learn: 'Looking one character ahead to decide what to do with the current one.',
    hints: ['When is a symbol subtracted instead of added (IV, IX, XL...)?', 'When a smaller symbol comes right before a larger one.', 'For each i: if value(s[i]) < value(s[i + 1]) subtract it, else add it.'],
    approaches: [['Simple', 'Replace the six subtractive pairs, then add', 'O(n²)', 'O(n)'], ['Optimal', 'One pass, subtract when the next symbol is bigger', 'O(n)', 'O(1)']],
  },
  66: {
    learn: 'The sieve of Eratosthenes: cross out multiples instead of testing each number.',
    hints: ['Testing every number with trial division is slow. Could you mark the non-primes instead?', 'Each prime p crosses out its multiples. Where can you start crossing out?', 'Start at p · p (smaller multiples were crossed out already) and only for p with p · p < n.'],
    approaches: [['Brute force', 'Trial division up to √x for every x', 'O(n√n)', 'O(1)'], ['Optimal', 'Sieve of Eratosthenes', 'O(n log log n)', 'O(n)']],
  },
  67: {
    learn: 'Prefix sums: right sum = total − left sum − current, so one running total is enough.',
    hints: ['Recomputing the left and right sums for each index is slow. What stays the same?', 'The total. If you know the left sum and the total, what is the right sum?', 'right = total − left − nums[i]. Check left === right, then add nums[i] to left.'],
    approaches: [['Brute force', 'Sum both sides for every index', 'O(n²)', 'O(n)'], ['Optimal', 'Total sum and a running left sum', 'O(n)', 'O(1)']],
  },
  68: {
    learn: 'Two pointers from both ends when the extremes hold the largest values.',
    hints: ['Negative numbers make the squares unsorted. Where is the largest square?', 'At one of the two ends: the most negative or the most positive number.', 'Compare the squares at l and r, write the larger at the end of the output and move that pointer inward.'],
    approaches: [['Brute force', 'Square everything, then sort', 'O(n log n)', 'O(n)'], ['Optimal', 'Two pointers, fill the output from the back', 'O(n)', 'O(n) output']],
  },
  69: {
    learn: 'Fast and slow pointers to find a middle in one pass.',
    hints: ['You don\'t know the length. Could you count it first?', 'If one pointer moves twice as fast as another, where is the slow one when the fast one finishes?', 'While fast && fast.next: slow = slow.next; fast = fast.next.next. Return slow (it gives the second middle).'],
    approaches: [['Simple', 'Count the nodes, then walk half way', 'O(n)', 'O(1)'], ['Optimal', 'Fast and slow pointers, one pass', 'O(n)', 'O(1)']],
  },
  70: {
    learn: 'Applying the same operation to every node, either recursively (DFS) or with a queue (BFS).',
    hints: ['Mirroring the whole tree means mirroring at every node. What do you do at one node?', 'Swap its left and right children.', 'Then invert both subtrees recursively (or push children into a queue). Return the root.'],
    approaches: [['Option', 'Iterative BFS with a queue', 'O(n)', 'O(w)'], ['Optimal', 'Recursive DFS: swap, then recurse', 'O(n)', 'O(h)']],
  },
  71: {
    learn: 'Using a set and only starting work at "the beginning of something", which makes nested loops O(n) overall.',
    hints: ['Sorting gives O(n log n). How can a set help you find neighbours like x + 1 quickly?', 'If x − 1 is in the set, x is not the start of a run, so skip it.', 'For each x without x − 1, count up x + 1, x + 2... while they are in the set. Each number is counted once.'],
    approaches: [['Brute force', 'From every number, count upward with a linear search', 'O(n³)', 'O(1)'], ['Better', 'Sort and scan', 'O(n log n)', 'O(n)'], ['Optimal', 'Set; count only from run starts', 'O(n)', 'O(n)']],
  },
  72: {
    learn: 'Shrinking boundaries: four walls that move inward after you finish each side.',
    hints: ['You walk right, down, left, up, and repeat. When do you turn?', 'Keep top, bottom, left and right bounds. After finishing a row or column, move that bound inward.', 'Loop while top <= bottom && left <= right; check the bounds again before the bottom row and the left column.'],
    approaches: [['Simple', 'Simulate with a visited grid and a direction', 'O(m · n)', 'O(m · n)'], ['Optimal', 'Four boundaries that move inward', 'O(m · n)', 'O(1) extra']],
  },
  73: {
    learn: 'Composing simple transformations: a rotation is a transpose followed by reversing each row.',
    hints: ['Where does cell (r, c) go after a 90° clockwise rotation?', 'It goes to (c, n − 1 − r). That can be split into two steps you can do in place.', 'Transpose (swap (r, c) with (c, r) for c > r), then reverse each row.'],
    approaches: [['Brute force', 'Build a rotated copy', 'O(n²)', 'O(n²)'], ['Optimal', 'Transpose, then reverse every row', 'O(n²)', 'O(1)']],
  },
  74: {
    learn: 'Storing bookkeeping inside the input itself to reach O(1) extra space.',
    hints: ['If you zero cells as you scan, what goes wrong?', 'You only need to know which rows and columns contain a zero. Sets work with O(m + n) space.', 'Use the first row and column as those markers, and remember separately whether the first row/column had a zero.'],
    approaches: [['Brute force', 'Copy the matrix and read from the copy', 'O(m · n · (m + n))', 'O(m · n)'], ['Better', 'Sets of rows and columns to clear', 'O(m · n)', 'O(m + n)'], ['Optimal', 'Markers in the first row and column', 'O(m · n)', 'O(1)']],
  },
  75: {
    learn: 'Binary search on a property (which side of the rotation point) instead of on a target value.',
    hints: ['Compare nums[mid] with nums[right]. What does nums[mid] > nums[right] tell you?', 'The drop (the minimum) must be to the right of mid. Otherwise it is at mid or to its left.', 'If nums[mid] > nums[hi], lo = mid + 1; else hi = mid. When lo === hi, that is the minimum.'],
    approaches: [['Brute force', 'Scan for the minimum', 'O(n)', 'O(1)'], ['Optimal', 'Binary search against the right end', 'O(log n)', 'O(1)']],
  },
  76: {
    learn: 'Index mapping: treat a 2-D grid as one flat sorted array with row = i / n and col = i % n.',
    hints: ['Read the rows one after another. What do you get?', 'One fully sorted list of m · n numbers.', 'Binary search i in 0..m·n − 1 and read matrix[Math.floor(i / n)][i % n].'],
    approaches: [['Brute force', 'Check every cell', 'O(m · n)', 'O(1)'], ['Better', 'Binary search each row', 'O(m log n)', 'O(1)'], ['Optimal', 'Binary search the flattened index', 'O(log(m · n))', 'O(1)']],
  },
  77: {
    learn: 'Binary search on the answer: when "does speed k work?" is yes for every k above some value, search for that value.',
    hints: ['If speed k lets Koko finish, does speed k + 1 also work?', 'Yes, so the answers look like no, no, no, yes, yes. Find the first yes.', 'Search k in 1..max(piles). hours(k) = sum of Math.ceil(p / k). If hours <= h, hi = mid, else lo = mid + 1.'],
    approaches: [['Brute force', 'Try every speed from 1 upward', 'O(n · M)', 'O(1)'], ['Optimal', 'Binary search the speed', 'O(n log M)', 'O(1)']],
  },
  78: {
    learn: 'The monotonic stack for "next greater element" questions.',
    hints: ['For each day you look ahead for a warmer day. Can the work be shared between days?', 'Keep the days that are still waiting for a warmer day. Their temperatures are decreasing.', 'Stack of indices. When today is warmer than the top, pop it and set answer[top] = today − top.'],
    approaches: [['Brute force', 'Look ahead from every day', 'O(n²)', 'O(1)'], ['Optimal', 'Monotonic stack of waiting days', 'O(n)', 'O(n)']],
  },
  79: {
    learn: 'A stack evaluates postfix expressions: operands wait until their operator arrives.',
    hints: ['When you meet an operator, which two numbers does it use?', 'The two most recent numbers that have not been used yet, so a stack.', 'Push numbers. On an operator pop b, then a, push a op b. Use Math.trunc for division.'],
    approaches: [['Slow', 'Repeatedly find and reduce the first operator', 'O(n²)', 'O(n)'], ['Optimal', 'One pass with a stack', 'O(n)', 'O(n)']],
  },
  80: {
    learn: 'Saving an extra value at every level so a query never needs a scan.',
    hints: ['After a pop, the minimum might change. How would you know the new one without scanning?', 'Remember what the minimum was at each stack height.', 'Push [value, min(value, current min)] (or use a second stack). getMin reads the top\'s min.'],
    approaches: [['Brute force', 'Scan the stack in getMin', 'O(n) getMin', 'O(n)'], ['Optimal', 'Store the minimum at every level', 'O(1) every op', 'O(n)']],
  },
  81: {
    learn: 'A fixed gap between two pointers, plus a dummy head for removing the first node.',
    hints: ['Counting the length first works in two passes. Can you do it in one?', 'If one pointer is n nodes ahead of another, where is the slow one when the fast one reaches the end?', 'Start both at a dummy node. Move fast n + 1 steps, then both until fast is null. slow.next is the node to remove.'],
    approaches: [['Simple', 'Two passes: count, then remove', 'O(L)', 'O(1)'], ['Optimal', 'One pass with an n-node gap and a dummy', 'O(L)', 'O(1)']],
  },
  82: {
    learn: 'A sliding window whose condition is "length − most common count ≤ k".',
    hints: ['In a window, which letters should you replace?', 'Every letter except the most common one. That costs length − maxCount replacements.', 'Grow the window; if length − maxCount > k, move left by one. maxCount never needs to decrease.'],
    approaches: [['Brute force', 'Check every substring', 'O(n²)', 'O(1)'], ['Optimal', 'Sliding window with the max count', 'O(n)', 'O(1)']],
  },
  83: {
    learn: 'A fixed-size sliding window that updates counts in O(1) per step instead of recounting.',
    hints: ['An anagram of s1 has the same letter counts as s1. How long is that window in s2?', 'Exactly s1.length. Slide a window of that size over s2.', 'Add the new letter, remove the one that left, and compare the two 26-count arrays (or track how many counts match).'],
    approaches: [['Brute force', 'Sort every window of s2', 'O(n · m log m)', 'O(m)'], ['Optimal', 'Slide a window and update 26 counts', 'O(n + m)', 'O(1)']],
  },
  84: {
    learn: 'Prefix sum + hash map: a subarray sum is the difference of two prefix sums.',
    hints: ['The sum of nums[i..j] equals prefix[j + 1] − prefix[i]. What are you looking for?', 'For the current prefix p, you want earlier prefixes equal to p − k.', 'Map prefix → how often it has appeared (start with {0: 1}). Add count[p − k] to the answer, then record p.'],
    approaches: [['Brute force', 'Every start, every end with a running sum', 'O(n²)', 'O(1)'], ['Optimal', 'Count earlier prefix sums in a map', 'O(n)', 'O(n)']],
  },
  85: {
    learn: 'Greedy reach: one number (how far you can get) replaces a whole DP table.',
    hints: ['A DP over "is index i reachable?" works in O(n²). What single number summarizes progress?', 'The farthest index you can reach so far.', 'For each i: if i > reach, return false; reach = max(reach, i + nums[i]). Return true.'],
    approaches: [['Brute force', 'DP: mark reachable indices', 'O(n²)', 'O(n)'], ['Optimal', 'Track the farthest reachable index', 'O(n)', 'O(1)']],
  },
  86: {
    learn: 'A DFS that returns height but records the best path, so heights are not recomputed.',
    hints: ['The longest path bends at some node. How long is it, given that node\'s subtrees?', 'height(left) + height(right) edges. Computing heights again at every node repeats work.', 'One DFS returns 1 + max(l, r) and updates best = max(best, l + r) at each node.'],
    approaches: [['Brute force', 'Compute heights again at every node', 'O(n²)', 'O(h)'], ['Optimal', 'One DFS returning height, recording l + r', 'O(n)', 'O(h)']],
  },
  87: {
    learn: 'Using the BST ordering to walk straight to the answer without searching both sides.',
    hints: ['If p and q are both smaller than the current node, where is their common ancestor?', 'In the left subtree. Both larger: right subtree. What if they are on different sides?', 'Then the current node is the split point. Walk down from the root until that happens.'],
    approaches: [['Brute force', 'Find both root-to-node paths, compare them', 'O(n)', 'O(n)'], ['Optimal', 'Walk down using the BST order', 'O(h)', 'O(1)']],
  },
  88: {
    learn: 'In-order traversal of a BST visits the values in sorted order. Stop early when you have enough.',
    hints: ['In which traversal order does a BST give sorted values?', 'In-order: left, node, right. The k-th node you visit is the answer.', 'Iterative in-order with a stack: go left as far as possible, pop, decrement k, return when k hits 0, then go right.'],
    approaches: [['Brute force', 'Collect every value and sort', 'O(n log n)', 'O(n)'], ['Optimal', 'In-order traversal, stop at the k-th node', 'O(h + k)', 'O(h)']],
  },
  89: {
    learn: 'Level-order BFS: the last node of each level is what you see from the right.',
    hints: ['From the right side you see one node per level. Which one?', 'The rightmost node of each level.', 'Run a BFS level by level and record the last node of each level (or DFS right-first and record the first node at each new depth).'],
    approaches: [['Simple', 'Collect every level, take the last of each', 'O(n)', 'O(n)'], ['Optimal', 'BFS, record the last node per level', 'O(n)', 'O(w)']],
  },
  90: {
    learn: 'How traversal orders encode a tree: pre-order gives the root, in-order splits left from right.',
    hints: ['What is the first value of the pre-order list?', 'The root. Where is the root in the in-order list, and what lies on each side of it?', 'Map each value to its in-order index. Recurse on index ranges, taking the next pre-order value as each subtree\'s root.'],
    approaches: [['Simple', 'Recursion with slices and indexOf', 'O(n²)', 'O(n²)'], ['Optimal', 'Value → index map and index ranges', 'O(n)', 'O(n)']],
  },
  91: {
    learn: 'Copying graphs with cycles: an old → new map acts as both the visited set and the lookup.',
    hints: ['Graphs have cycles. What goes wrong if you copy neighbours recursively without remembering anything?', 'You loop forever, or create two copies of the same node. Remember each copy you make.', 'Map original → clone. Create the clone and store it BEFORE cloning its neighbours.'],
    approaches: [['Wrong', 'Copy recursively without a map (loops forever on cycles)', 'Never ends', 'n/a'], ['Optimal', 'DFS/BFS with an old → new map', 'O(V + E)', 'O(V)']],
  },
  92: {
    learn: 'Reversing the direction of a search: start from the targets (the oceans) instead of every source cell.',
    hints: ['Searching from every cell is slow. Which cells are known to reach the Pacific?', 'The top row and the left column. Water flowing down from X is the same as climbing up from the ocean to X.', 'Run a search from each ocean\'s border cells, moving to neighbours of equal or greater height. Return cells reached by both.'],
    approaches: [['Brute force', 'Search from every cell', 'O((m · n)²)', 'O(m · n)'], ['Optimal', 'Flow uphill from each ocean, intersect', 'O(m · n)', 'O(m · n)']],
  },
  93: {
    learn: 'Union-Find (disjoint sets): start with n groups and merge on each edge.',
    hints: ['Each component is a group of nodes. What happens to the number of groups when an edge joins two groups?', 'It goes down by one, unless both ends are already in the same group.', 'Union-Find with path compression: count = n; for each edge, if find(a) !== find(b), union them and count−−.'],
    approaches: [['Option', 'DFS from every unvisited node', 'O(V + E)', 'O(V + E)'], ['Optimal', 'Union-Find, merge on every edge', 'O(E · α(n))', 'O(n)']],
  },
  94: {
    learn: '2-D grid DP: each cell\'s answer comes from the cell above and the cell to the left.',
    hints: ['To reach cell (r, c), where did the robot come from?', 'From (r − 1, c) or (r, c − 1). So paths(r, c) = paths(r − 1, c) + paths(r, c − 1).', 'The first row and column are all 1. One row is enough: row[c] += row[c − 1].'],
    approaches: [['Brute force', 'Recursion', 'O(2^(m+n))', 'O(m + n)'], ['Better', 'DP table', 'O(m · n)', 'O(m · n)'], ['Optimal', 'One rolling row', 'O(m · n)', 'O(n)']],
  },
  95: {
    learn: 'A Fibonacci-like DP with conditions: what to add depends on whether one or two digits form a valid letter.',
    hints: ['The last letter used either one digit or two. When is each choice valid?', 'One digit: it is not "0". Two digits: they form 10 to 26.', 'ways[i] = (s[i−1] !== "0" ? ways[i−1] : 0) + (10 ≤ two digits ≤ 26 ? ways[i−2] : 0). Keep two variables.'],
    approaches: [['Brute force', 'Try one and two digits at each position', 'O(2ⁿ)', 'O(n)'], ['Optimal', 'DP over prefixes with two variables', 'O(n)', 'O(1)']],
  },
  96: {
    learn: 'Expanding around a centre: every palindrome is mirrored around a middle character or a middle gap.',
    hints: ['Checking every substring is O(n³). What does every palindrome have in common?', 'A centre. There are 2n − 1 centres: each character and each gap between two characters.', 'From each centre, expand while s[l] === s[r]; keep the longest span.'],
    approaches: [['Brute force', 'Check every substring', 'O(n³)', 'O(1)'], ['Optimal', 'Expand around each of the 2n − 1 centres', 'O(n²)', 'O(1)']],
  },
  97: {
    learn: 'The classic 2-D string DP with three choices per cell: insert, delete, replace.',
    hints: ['If the last characters match, what does the answer depend on?', 'Only on the two shorter prefixes. If they don\'t match, you insert, delete or replace, and each costs 1.', 'dp[i][j] = a[i−1] === b[j−1] ? dp[i−1][j−1] : 1 + min(dp[i−1][j], dp[i][j−1], dp[i−1][j−1]). Two rows are enough.'],
    approaches: [['Brute force', 'Recursion over the three choices', 'O(3^(m+n))', 'O(m + n)'], ['Optimal', 'DP table kept to two rows', 'O(m · n)', 'O(n)']],
  },
  98: {
    learn: 'Backtracking with a used set: build each ordering one choice at a time and undo it.',
    hints: ['How many choices do you have for the first position? For the second?', 'Pick any unused number for each position. Keep track of which numbers are used.', 'backtrack(): if path is full, save a copy; else for each unused i: mark, push, recurse, pop, unmark.'],
    approaches: [['Option', 'Build by inserting each number at every position', 'O(n · n!)', 'O(n · n!)'], ['Optimal', 'Backtracking with a used array', 'O(n · n!)', 'O(n) extra']],
  },
  99: {
    learn: 'Grid backtracking: mark a cell as used, explore, then restore it on the way back.',
    hints: ['From each cell that matches the first letter, where can the next letter be?', 'In one of the 4 neighbours, as long as that cell is not already on the current path.', 'DFS(r, c, k): check bounds and letter, temporarily set the cell to "#", try 4 directions, then restore the letter.'],
    approaches: [['Simple', 'DFS copying a visited set at each step', 'O(m · n · 4^L · L)', 'O(L²)'], ['Optimal', 'Mark in place and undo', 'O(m · n · 3^L)', 'O(L)']],
  },
  100: {
    learn: 'Two heaps that split the data into a smaller half and a larger half, giving the median at the tops.',
    hints: ['The median only depends on the middle. Do you need everything fully sorted?', 'Keep the smaller half in a max-heap and the larger half in a min-heap. The median is at their tops.', 'Add to low, move low\'s top to high, and if high is bigger move its top back. Median = low.top or the average of both tops.'],
    approaches: [['Brute force', 'Keep a sorted array (insert shifts)', 'O(n) add, O(1) median', 'O(n)'], ['Optimal', 'Max-heap for the low half, min-heap for the high half', 'O(log n) add, O(1) median', 'O(n)']],
  },
};
