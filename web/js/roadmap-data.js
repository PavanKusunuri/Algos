// The DSA roadmap: the order to learn things in, and one hub per topic. Long explanations live
// in the lessons, the "Prepare first" topics and the patterns; a hub links to them instead of
// repeating them, and adds what they don't have: prerequisites, a short core implementation in
// both languages, costs, and what to practise next. scripts/validate.mjs checks every link and
// runs every snippet.

export const STAGES = [
  { id: 'foundation', title: 'Foundation', blurb: 'The ideas every other topic is measured with.' },
  { id: 'data', title: 'Data structures', blurb: 'How to organise data so the operation you need is cheap.' },
  { id: 'algo', title: 'Algorithms', blurb: 'Techniques that turn a slow idea into a fast one.' },
];

// questions: interview guide numbers. exercises: warm-up ids. prep: "Prepare first" topic number.
export const ROADMAP = [
  {
    slug: 'programming-fundamentals', name: 'Programming fundamentals', stage: 'foundation', level: 'Beginner', minutes: 45, prereqs: [],
    intro: 'Variables, conditions, loops and functions are all an algorithm is made of. If you can trace a loop on paper and say what every variable holds after each turn, you are ready for everything that follows.',
    idea: ['Trace the loop by hand: write down the index and the accumulator after each turn.', 'Name the edge cases first: an empty array, one element, negative numbers.', 'Write the function signature and one example call before the body.'],
    lesson: 'array', prep: null, patterns: [], questions: [55, 51, 59], exercises: ['reversestring', 'fizzbuzz', 'vowels', 'capitalize'],
    js: `// Largest value and where it is: one loop, two variables to track.
function largest(nums) {
  let best = -Infinity, at = -1;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] > best) {
      best = nums[i];
      at = i;
    }
  }
  return { best, at };
}

console.log(largest([3, 9, 2]));  // { best: 9, at: 1 }`,
    py: `# Largest value and where it is: one loop, two variables to track.
def largest(nums):
    best, at = float("-inf"), -1
    for i, x in enumerate(nums):
        if x > best:
            best, at = x, i
    return best, at

print(largest([3, 9, 2]))  # (9, 1)`,
    complexity: [['One pass over n items', 'O(n)'], ['Extra memory', 'O(1)']],
  },
  {
    slug: 'time-complexity', name: 'Time complexity', stage: 'foundation', level: 'Beginner', minutes: 30, prereqs: ['programming-fundamentals'],
    intro: 'Time complexity counts how the number of steps grows as the input grows, not how many seconds a laptop takes. It is the first thing an interviewer asks about any solution.',
    idea: ['A loop over n items costs n steps; a loop inside a loop costs n × n.', 'Steps that run one after the other add up, and only the biggest term matters.', 'Cutting the remaining input in half on every step costs log n.'],
    lesson: null, prep: 1, patterns: [], questions: [52, 66, 1], exercises: ['fib'], explorer: '/big-o', see: 'binarysearch',
    js: `// Same question, two costs: does the array hold a duplicate?
function hasDuplicateSlow(a) {           // O(n²): every pair
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++)
      if (a[i] === a[j]) return true;
  return false;
}

function hasDuplicate(a) {               // O(n): one pass with a Set
  const seen = new Set();
  for (const x of a) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}`,
    py: `# Same question, two costs: does the list hold a duplicate?
def has_duplicate_slow(a):        # O(n²): every pair
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] == a[j]:
                return True
    return False

def has_duplicate(a):             # O(n): one pass with a set
    seen = set()
    for x in a:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    complexity: [['Single loop', 'O(n)'], ['Nested loops', 'O(n²)'], ['Halving each step', 'O(log n)'], ['Sorting', 'O(n log n)']],
  },
  {
    slug: 'space-complexity', name: 'Space complexity', stage: 'foundation', level: 'Beginner', minutes: 20, prereqs: ['time-complexity'],
    intro: 'Space complexity counts the extra memory an algorithm needs on top of its input. It is often what you trade to save time, so say both numbers together.',
    idea: ['A few counters are O(1), however long the input is.', 'A copy, a set or a map of the input is O(n).', 'Recursion uses the call stack: its depth counts as memory.'],
    lesson: null, prep: 1, patterns: [], questions: [51, 27, 73], exercises: ['rotatearray'], explorer: '/big-o', see: 'recursion',
    js: `// O(n) extra space: builds a new array.
const reversedCopy = (a) => a.map((_, i) => a[a.length - 1 - i]);

// O(1) extra space: swaps inside the array it was given.
function reverseInPlace(a) {
  for (let l = 0, r = a.length - 1; l < r; l++, r--) {
    [a[l], a[r]] = [a[r], a[l]];
  }
  return a;
}`,
    py: `# O(n) extra space: builds a new list.
def reversed_copy(a):
    return a[::-1]

# O(1) extra space: swaps inside the list it was given.
def reverse_in_place(a):
    l, r = 0, len(a) - 1
    while l < r:
        a[l], a[r] = a[r], a[l]
        l, r = l + 1, r - 1
    return a`,
    complexity: [['A few variables', 'O(1)'], ['Copy, set or map of the input', 'O(n)'], ['Recursion of depth d', 'O(d)'], ['A full n × n table', 'O(n²)']],
  },
  {
    slug: 'big-o', name: 'Big O notation', stage: 'foundation', level: 'Beginner', minutes: 20, prereqs: ['time-complexity'],
    intro: 'Big O is the shorthand for growth: keep the fastest growing term and drop the constants. Plot the curves in the Big-O explorer and the difference between n and n² stops being abstract.',
    idea: ['3n + 10 is O(n): constants and small terms disappear.', 'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).', 'For n = 1,000,000, n log n is about 20 million steps and n² is a trillion.'],
    lesson: null, prep: 1, patterns: [], questions: [4, 8], exercises: [], explorer: '/big-o',
    js: `// Count the steps instead of guessing.
function steps(n) {
  let linear = 0, quadratic = 0, halving = 0;
  for (let i = 0; i < n; i++) linear++;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) quadratic++;
  for (let k = n; k > 1; k = Math.floor(k / 2)) halving++;
  return { linear, quadratic, halving };
}

console.log(steps(1024)); // { linear: 1024, quadratic: 1048576, halving: 10 }`,
    py: `# Count the steps instead of guessing.
def steps(n):
    linear = quadratic = halving = 0
    for i in range(n):
        linear += 1
    for i in range(n):
        for j in range(n):
            quadratic += 1
    k = n
    while k > 1:
        k //= 2
        halving += 1
    return linear, quadratic, halving

print(steps(1024))  # (1024, 1048576, 10)`,
    complexity: [['Constant', 'O(1)'], ['Logarithmic', 'O(log n)'], ['Linear', 'O(n)'], ['Linearithmic', 'O(n log n)'], ['Quadratic', 'O(n²)'], ['Exponential', 'O(2ⁿ)']],
  },
  {
    slug: 'arrays', name: 'Arrays', stage: 'data', level: 'Beginner', minutes: 45, prereqs: ['big-o'],
    intro: 'An array keeps items side by side, so reading index i is instant and inserting in the middle means shifting everything after it. Most interview questions start here.',
    idea: ['Index access is O(1) because the address is computed, not searched.', 'Inserting or deleting in the middle shifts the tail: O(n).', 'Working in place usually means two indexes: one reads, one writes.'],
    lesson: 'array', prep: 3, patterns: ['two-pointers', 'sliding-window', 'prefix-sum'], questions: [57, 27, 60, 17], exercises: ['chunk', 'rotatearray', 'uniquearray'],
    js: `// Remove every copy of \`val\` in place: \`write\` marks where the next kept item goes.
function removeValue(nums, val) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== val) nums[write++] = nums[read];
  }
  return write; // new length
}`,
    py: `# Remove every copy of val in place: write marks where the next kept item goes.
def remove_value(nums, val):
    write = 0
    for x in nums:
        if x != val:
            nums[write] = x
            write += 1
    return write  # new length`,
    complexity: [['Read or write by index', 'O(1)'], ['Append at the end', 'O(1) amortised'], ['Insert or delete in the middle', 'O(n)'], ['Search unsorted', 'O(n)']],
  },
  {
    slug: 'strings', name: 'Strings', stage: 'data', level: 'Beginner', minutes: 40, prereqs: ['arrays'],
    intro: 'A string is an array of characters that you cannot change in place in JavaScript or Python. That one fact decides how you build answers: collect pieces, then join them once.',
    idea: ['Character counts answer "same letters?" and "first unique?" questions.', 'Two indexes from both ends handle palindromes without a copy.', 'Concatenating in a loop can cost O(n²); push to an array and join.'],
    lesson: 'twopointers', prep: 2, patterns: ['two-pointers', 'sliding-window'], questions: [2, 10, 64, 96], exercises: ['anagrams', 'palindrome', 'maxchar', 'compressstring'],
    js: `// Count characters once, then every "how many?" is instant.
function charCounts(s) {
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
  return counts;
}

function firstUnique(s) {
  const counts = charCounts(s);
  for (let i = 0; i < s.length; i++) if (counts.get(s[i]) === 1) return i;
  return -1;
}`,
    py: `# Count characters once, then every "how many?" is instant.
from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1`,
    complexity: [['Read character i', 'O(1)'], ['Count all characters', 'O(n)'], ['Slice or copy', 'O(length)'], ['Join n pieces once', 'O(total length)']],
  },
  {
    slug: 'hash-maps', name: 'Hash maps', stage: 'data', level: 'Beginner', minutes: 45, prereqs: ['arrays'],
    intro: 'A hash map finds a value by its key in about one step, however many entries it holds. It is the most useful tool for turning an O(n²) search into O(n).',
    idea: ['A hash function turns the key into a bucket number.', 'Keys that land in the same bucket are chained, so average cost stays O(1).', 'Ask "what would I have to look up to finish right now?" and store exactly that.'],
    lesson: 'hashtable', prep: 4, patterns: ['hashing'], questions: [1, 11, 24, 84], exercises: ['charfrequency', 'groupby', 'wordfrequency'], see: 'twosum',
    js: `// Two Sum: remember each value's index, look up the partner before storing.
function twoSum(nums, target) {
  const seen = new Map();             // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    py: `# Two Sum: remember each value's index, look up the partner before storing.
def two_sum(nums, target):
    seen = {}                      # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
    complexity: [['Get, set, delete (average)', 'O(1)'], ['Worst case, all keys collide', 'O(n)'], ['Space', 'O(n)']],
  },
  {
    slug: 'sets', name: 'Sets', stage: 'data', level: 'Beginner', minutes: 25, prereqs: ['hash-maps'],
    intro: 'A set is a hash map with keys only. Use it when the question is "have I seen this?" and you do not care how often or where.',
    idea: ['Membership is O(1) on average, unlike scanning an array.', 'Building a set from a list removes duplicates.', 'Intersections and differences become a loop plus lookups.'],
    lesson: 'hashtable', prep: 4, patterns: ['hashing'], questions: [9, 71, 61, 143], exercises: ['uniquearray', 'findduplicates', 'intersection', 'isunique'],
    js: `// Longest run of consecutive numbers: only start counting at a run's first number.
function longestRun(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;       // not the start of a run
    let y = x;
    while (set.has(y + 1)) y++;
    best = Math.max(best, y - x + 1);
  }
  return best;
}`,
    py: `# Longest run of consecutive numbers: only start counting at a run's first number.
def longest_run(nums):
    values = set(nums)
    best = 0
    for x in values:
        if x - 1 in values:        # not the start of a run
            continue
        y = x
        while y + 1 in values:
            y += 1
        best = max(best, y - x + 1)
    return best`,
    complexity: [['Add, has, delete (average)', 'O(1)'], ['Build from n items', 'O(n)'], ['Space', 'O(n)']],
  },
  {
    slug: 'linked-lists', name: 'Linked lists', stage: 'data', level: 'Intermediate', minutes: 50, prereqs: ['arrays'],
    intro: 'A linked list stores each item in a node that points to the next one. Inserting is just rewiring pointers, but finding the i-th item means walking there.',
    idea: ['Draw the boxes and arrows before writing any code.', 'Save the next pointer before you overwrite it.', 'A dummy head removes the special case for the first node.'],
    lesson: 'linkedlist', prep: 14, patterns: ['ll-reversal', 'fast-slow'], questions: [12, 14, 13, 81], exercises: ['linkedlist', 'midpoint', 'circular', 'fromlast'],
    js: `// Reverse a list by turning one arrow at a time.
function reverse(head) {
  let prev = null;
  while (head) {
    const next = head.next;  // save the rest first
    head.next = prev;        // turn the arrow
    prev = head;
    head = next;
  }
  return prev;
}`,
    py: `# Reverse a list by turning one arrow at a time.
def reverse(head):
    prev = None
    while head:
        nxt = head.next       # save the rest first
        head.next = prev      # turn the arrow
        prev = head
        head = nxt
    return prev`,
    complexity: [['Insert or delete at the head', 'O(1)'], ['Insert after a known node', 'O(1)'], ['Find the i-th item', 'O(n)'], ['Space per item', 'value + pointer']],
  },
  {
    slug: 'stacks', name: 'Stacks', stage: 'data', level: 'Beginner', minutes: 30, prereqs: ['arrays'],
    intro: 'A stack gives back the most recently added item first. Anything nested or undoable (brackets, function calls, back buttons) is a stack in disguise.',
    idea: ['Push when something opens; pop when it closes.', 'The top is always the most recent unfinished thing.', 'A monotonic stack keeps its items in order to answer "next greater" questions.'],
    lesson: 'stack', prep: 10, patterns: ['stack-matching', 'monotonic-stack'], questions: [3, 80, 78, 79], exercises: ['stack', 'qfroms'],
    js: `// Are the brackets balanced? Each closer must match the latest opener.
function balanced(s) {
  const open = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
    else if (ch in open && stack.pop() !== open[ch]) return false;
  }
  return stack.length === 0;
}`,
    py: `# Are the brackets balanced? Each closer must match the latest opener.
def balanced(s):
    match = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in match and (not stack or stack.pop() != match[ch]):
            return False
    return not stack`,
    complexity: [['Push, pop, peek', 'O(1)'], ['Search', 'O(n)'], ['Space', 'O(n)']],
  },
  {
    slug: 'queues', name: 'Queues', stage: 'data', level: 'Beginner', minutes: 30, prereqs: ['stacks'],
    intro: 'A queue serves items in the order they arrived. It is what makes breadth-first search visit the closest things first.',
    idea: ['Add at the back, remove from the front.', 'Array shift() is O(n); keep a head index, or use collections.deque in Python.', 'A ring buffer reuses the slots at the front.'],
    lesson: 'queue', prep: null, patterns: ['tree-bfs'], questions: [38, 20, 43], exercises: ['queue', 'weave', 'qfroms'],
    js: `// A queue with O(1) dequeue: move a head index instead of shifting the array.
class Queue {
  items = [];
  head = 0;
  enqueue(x) { this.items.push(x); }
  dequeue() {
    if (this.head === this.items.length) return undefined;
    const x = this.items[this.head];
    this.items[this.head++] = undefined;
    if (this.head * 2 > this.items.length) { this.items = this.items.slice(this.head); this.head = 0; }
    return x;
  }
  get size() { return this.items.length - this.head; }
}`,
    py: `# Python already has one: deque pops from either end in O(1).
from collections import deque

q = deque()
q.append("a")        # enqueue
q.append("b")
print(q.popleft())   # dequeue -> "a"
print(len(q))        # 1`,
    complexity: [['Enqueue', 'O(1)'], ['Dequeue', 'O(1) with a head index or deque'], ['Space', 'O(n)']],
  },
  {
    slug: 'trees', name: 'Trees', stage: 'data', level: 'Intermediate', minutes: 60, prereqs: ['linked-lists', 'recursion'],
    intro: 'A tree is a linked structure with branches and no cycles. Almost every tree question is solved by asking each child the same question and combining the answers.',
    idea: ['Depth-first (pre, in, post order) follows one branch to the bottom.', 'Breadth-first visits level by level using a queue.', 'Decide what a call returns for an empty child before anything else.'],
    lesson: 'bst', prep: 15, patterns: ['tree-bfs', 'tree-dfs'], questions: [16, 70, 20, 176], exercises: ['tree', 'levelwidth'],
    js: `// Height of a binary tree: ask both children, add one for this node.
function height(node) {
  if (!node) return 0;
  return 1 + Math.max(height(node.left), height(node.right));
}

// Values level by level.
function levels(root) {
  const out = [];
  let row = root ? [root] : [];
  while (row.length) {
    out.push(row.map((n) => n.val));
    row = row.flatMap((n) => [n.left, n.right]).filter(Boolean);
  }
  return out;
}`,
    py: `# Height of a binary tree: ask both children, add one for this node.
def height(node):
    if not node:
        return 0
    return 1 + max(height(node.left), height(node.right))

# Values level by level.
def levels(root):
    out, row = [], [root] if root else []
    while row:
        out.append([n.val for n in row])
        row = [c for n in row for c in (n.left, n.right) if c]
    return out`,
    complexity: [['Visit every node', 'O(n)'], ['Recursion stack', 'O(height)'], ['Level-order queue', 'O(width)']],
  },
  {
    slug: 'binary-search-trees', name: 'Binary search trees', stage: 'data', level: 'Intermediate', minutes: 45, prereqs: ['trees', 'binary-search'],
    intro: 'A binary search tree keeps smaller values on the left and larger ones on the right, so each comparison discards a whole branch. In-order traversal reads it back sorted.',
    idea: ['Search, insert and delete walk one path from the root.', 'A balanced tree has height log n; a skewed one degrades to a list.', 'Validate with a range passed down, not just parent against child.'],
    lesson: 'bst', prep: 15, patterns: ['tree-dfs'], questions: [21, 88, 87, 183], exercises: ['bst', 'validate'],
    js: `function search(node, target) {
  while (node && node.val !== target) {
    node = target < node.val ? node.left : node.right;
  }
  return node;
}

function isValid(node, low = -Infinity, high = Infinity) {
  if (!node) return true;
  if (node.val <= low || node.val >= high) return false;
  return isValid(node.left, low, node.val) && isValid(node.right, node.val, high);
}`,
    py: `def search(node, target):
    while node and node.val != target:
        node = node.left if target < node.val else node.right
    return node

def is_valid(node, low=float("-inf"), high=float("inf")):
    if not node:
        return True
    if not low < node.val < high:
        return False
    return (is_valid(node.left, low, node.val)
            and is_valid(node.right, node.val, high))`,
    complexity: [['Search, insert, delete (balanced)', 'O(log n)'], ['Skewed tree', 'O(n)'], ['In-order traversal', 'O(n)']],
  },
  {
    slug: 'heaps', name: 'Heaps', stage: 'data', level: 'Intermediate', minutes: 45, prereqs: ['trees', 'arrays'],
    intro: 'A heap keeps the smallest (or largest) item at the top while staying cheap to update. It is the structure behind priority queues, "top k" and shortest paths.',
    idea: ['It is a complete binary tree stored in an array: children of i are 2i + 1 and 2i + 2.', 'Each parent is no larger than its children, so the minimum is at index 0.', 'Keeping a heap of size k finds the k largest items in O(n log k).'],
    lesson: 'heap', prep: 16, patterns: ['top-k', 'two-heaps', 'k-way-merge'], questions: [37, 194, 196, 100], exercises: [],
    js: `// Min-heap on a plain array. JavaScript has no built-in one.
function push(heap, x) {
  let i = heap.push(x) - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (heap[p] <= x) break;
    heap[i] = heap[p];
    i = p;
  }
  heap[i] = x;
}

function pop(heap) {
  const top = heap[0], last = heap.pop();
  if (heap.length) {
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= heap.length) break;
      if (c + 1 < heap.length && heap[c + 1] < heap[c]) c++;
      if (heap[c] >= last) break;
      heap[i] = heap[c];
      i = c;
    }
    heap[i] = last;
  }
  return top;
}`,
    py: `# The standard library's heapq turns a list into a min-heap.
import heapq

def k_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)    # drop the smallest of the k + 1
    return sorted(heap, reverse=True)`,
    complexity: [['Peek at the minimum', 'O(1)'], ['Push or pop', 'O(log n)'], ['Build from n items', 'O(n)']],
  },
  {
    slug: 'graphs', name: 'Graphs', stage: 'data', level: 'Intermediate', minutes: 60, prereqs: ['queues', 'recursion', 'hash-maps'],
    intro: 'A graph is things (nodes) and connections (edges). Grids, friendships, prerequisites and road maps are all graphs, and two traversals answer most questions about them.',
    idea: ['Store it as an adjacency list: node → neighbours.', 'BFS with a queue finds the fewest edges; DFS with recursion explores a whole region.', 'Always record visited nodes, or a cycle will loop forever.'],
    lesson: 'graph', prep: 17, patterns: ['graph-traversal', 'union-find', 'grid'], questions: [23, 39, 91, 93], exercises: [],
    js: `function buildGraph(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj;
}

// Fewest edges from start to every reachable node.
function distances(adj, start) {
  const dist = new Map([[start, 0]]), queue = [start];
  for (const node of queue) {
    for (const next of adj[node]) {
      if (!dist.has(next)) {
        dist.set(next, dist.get(node) + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}`,
    py: `from collections import deque

def build_graph(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return adj

# Fewest edges from start to every reachable node.
def distances(adj, start):
    dist, queue = {start: 0}, deque([start])
    while queue:
        node = queue.popleft()
        for nxt in adj[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return dist`,
    complexity: [['BFS or DFS', 'O(V + E)'], ['Adjacency list space', 'O(V + E)'], ['Adjacency matrix space', 'O(V²)']],
  },
  {
    slug: 'tries', name: 'Tries', stage: 'data', level: 'Advanced', minutes: 40, prereqs: ['trees', 'strings'],
    intro: 'A trie stores words letter by letter in a tree, so words that start the same share a path. Prefix questions cost only the length of the prefix.',
    idea: ['Each node maps a letter to a child.', 'A flag marks where a complete word ends.', 'Autocomplete is a walk down the prefix, then a traversal below it.'],
    lesson: 'trie', prep: 20, patterns: ['trie'], questions: [36, 200, 203], exercises: [],
    js: `class Trie {
  root = {};
  insert(word) {
    let node = this.root;
    for (const ch of word) node = node[ch] ??= {};
    node.end = true;
  }
  find(prefix) {
    let node = this.root;
    for (const ch of prefix) if (!(node = node[ch])) return null;
    return node;
  }
  search(word) { return this.find(word)?.end === true; }
  startsWith(prefix) { return this.find(prefix) !== null; }
}`,
    py: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def find(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return None
            node = node[ch]
        return node

    def search(self, word):
        node = self.find(word)
        return node is not None and "$" in node

    def starts_with(self, prefix):
        return self.find(prefix) is not None`,
    complexity: [['Insert or search a word of length L', 'O(L)'], ['Prefix check', 'O(L)'], ['Space', 'O(total letters)']],
  },
  {
    slug: 'searching', name: 'Searching', stage: 'algo', level: 'Beginner', minutes: 25, prereqs: ['arrays'],
    intro: 'Searching unsorted data means looking at every item. The moment data is sorted, or indexed in a hash map, you can do far better, so first ask which you have.',
    idea: ['Linear search works on anything and costs O(n).', 'Sorted data allows binary search: O(log n).', 'Many lookups on the same data justify building a set or map once.'],
    lesson: 'binarysearch', prep: 9, patterns: ['binary-search'], questions: [4, 156, 76, 111], exercises: [],
    js: `function linearSearch(a, target) {
  for (let i = 0; i < a.length; i++) if (a[i] === target) return i;
  return -1;
}

// First index whose value is >= target, in a sorted array.
function lowerBound(a, target) {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    py: `def linear_search(a, target):
    for i, x in enumerate(a):
        if x == target:
            return i
    return -1

# First index whose value is >= target, in a sorted list (see also bisect).
def lower_bound(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    complexity: [['Linear search', 'O(n)'], ['Binary search (sorted)', 'O(log n)'], ['Hash lookup (after O(n) build)', 'O(1) average']],
  },
  {
    slug: 'sorting', name: 'Sorting', stage: 'algo', level: 'Intermediate', minutes: 60, prereqs: ['arrays', 'recursion'],
    intro: 'Sorting is rarely the question, but it is often the first step: once data is ordered, duplicates are neighbours and two pointers work. Know what the built-in sort costs.',
    idea: ['Bubble, selection and insertion sort are O(n²) and good for understanding.', 'Merge sort splits, sorts each half and merges: O(n log n) always.', 'JavaScript sorts numbers as text unless you pass (a, b) => a - b.'],
    lesson: 'sorting', prep: 5, patterns: ['divide-conquer'], questions: [8, 107, 174, 138], exercises: ['sorting', 'mergesorted', 'sortbyfrequency'],
    js: `function mergeSort(a) {
  if (a.length < 2) return a;
  const mid = a.length >> 1;
  const left = mergeSort(a.slice(0, mid)), right = mergeSort(a.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}`,
    py: `def merge_sort(a):
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]`,
    complexity: [['Bubble, selection, insertion', 'O(n²)'], ['Merge sort', 'O(n log n)'], ['Quicksort (average / worst)', 'O(n log n) / O(n²)'], ['Built-in sort', 'O(n log n)']],
  },
  {
    slug: 'recursion', name: 'Recursion', stage: 'algo', level: 'Beginner', minutes: 45, prereqs: ['programming-fundamentals'],
    intro: 'A recursive function solves a problem by solving a smaller copy of it. Trees, backtracking and dynamic programming all assume you are comfortable with this.',
    idea: ['Write the base case first: the input small enough to answer directly.', 'Trust the recursive call to solve the smaller problem.', 'If the same input is solved twice, cache it (memoisation).'],
    lesson: 'recursion', prep: 13, patterns: [], questions: [52, 251, 34], exercises: ['fib', 'flattenarray', 'deepclone'],
    js: `// Without the cache this repeats the same work exponentially often.
function fib(n, memo = new Map()) {
  if (n < 2) return n;
  if (!memo.has(n)) memo.set(n, fib(n - 1, memo) + fib(n - 2, memo));
  return memo.get(n);
}

console.log(fib(40)); // 102334155`,
    py: `# Without the cache this repeats the same work exponentially often.
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(40))  # 102334155`,
    complexity: [['Plain recursive Fibonacci', 'O(2ⁿ)'], ['With memoisation', 'O(n)'], ['Call stack', 'O(depth)']],
  },
  {
    slug: 'binary-search', name: 'Binary search', stage: 'algo', level: 'Intermediate', minutes: 40, prereqs: ['searching'],
    intro: 'Binary search halves the remaining range on every step. It works on any yes/no question that flips exactly once, not only on sorted arrays.',
    idea: ['Keep an invariant: the answer, if it exists, is between lo and hi.', 'Move past mid once you have ruled it out, or the loop never ends.', '"Smallest speed that works" is binary search on the answer.'],
    lesson: 'binarysearch', prep: 9, patterns: ['binary-search', 'binary-search-answer'], questions: [4, 22, 75, 77], exercises: [],
    js: `function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    py: `def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    complexity: [['Search', 'O(log n)'], ['Extra space (iterative)', 'O(1)'], ['Search on an answer range R', 'O(cost of check × log R)']],
  },
  {
    slug: 'two-pointers', name: 'Two pointers', stage: 'algo', level: 'Beginner', minutes: 35, prereqs: ['arrays'],
    intro: 'Two indexes that move with a purpose can replace a nested loop. It works when moving a pointer safely rules out many pairs at once, which is usually because the data is sorted.',
    idea: ['Opposite ends: move the side that cannot be part of a better answer.', 'Same direction: one reads, one writes.', 'Each pointer moves at most n times, so the loop is O(n).'],
    lesson: 'twopointers', prep: 6, patterns: ['two-pointers', 'fast-slow'], questions: [2, 105, 18, 19], exercises: ['mergesorted'],
    js: `// Sorted input: find two values that add up to target.
function pairWithSum(a, target) {
  let l = 0, r = a.length - 1;
  while (l < r) {
    const sum = a[l] + a[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;
    else r--;
  }
  return [];
}`,
    py: `# Sorted input: find two values that add up to target.
def pair_with_sum(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        total = a[l] + a[r]
        if total == target:
            return [l, r]
        if total < target:
            l += 1
        else:
            r -= 1
    return []`,
    complexity: [['One sweep', 'O(n)'], ['Sorting first', 'O(n log n)'], ['Extra space', 'O(1)']],
  },
  {
    slug: 'sliding-window', name: 'Sliding window', stage: 'algo', level: 'Intermediate', minutes: 40, prereqs: ['two-pointers', 'hash-maps'],
    intro: 'When a question asks about a contiguous run (subarray or substring), keep a window and update it as it slides instead of recomputing it from scratch.',
    idea: ['Fixed size: add the entering item, remove the leaving one.', 'Variable size: grow until the rule breaks, then shrink until it holds.', 'The left edge never moves back, so the total work is O(n).'],
    lesson: 'slidingwindow', prep: 7, patterns: ['sliding-window'], questions: [7, 109, 82, 42], exercises: [],
    js: `// Longest substring with no repeated character (variable window).
function longestUnique(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch)) left = Math.max(left, last.get(ch) + 1);
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    py: `# Longest substring with no repeated character (variable window).
def longest_unique(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = right
        best = max(best, right - left + 1)
    return best`,
    complexity: [['Each item enters and leaves once', 'O(n)'], ['Window bookkeeping', 'O(alphabet) or O(k)']],
  },
  {
    slug: 'backtracking', name: 'Backtracking', stage: 'algo', level: 'Advanced', minutes: 60, prereqs: ['recursion'],
    intro: 'Backtracking builds an answer one choice at a time and undoes a choice as soon as it cannot lead anywhere. It is how you list every subset, permutation or valid board.',
    idea: ['Choose, explore, un-choose.', 'Prune early: check the rule before recursing, not after.', 'The output itself can be exponential, so the cost is too.'],
    lesson: 'backtracking', prep: 13, patterns: ['backtracking'], questions: [34, 98, 35, 47], exercises: [],
    js: `function subsets(nums) {
  const out = [], path = [];
  (function choose(i) {
    if (i === nums.length) { out.push([...path]); return; }
    path.push(nums[i]);   // take it
    choose(i + 1);
    path.pop();           // undo
    choose(i + 1);        // skip it
  })(0);
  return out;
}`,
    py: `def subsets(nums):
    out, path = [], []

    def choose(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i])   # take it
        choose(i + 1)
        path.pop()             # undo
        choose(i + 1)          # skip it

    choose(0)
    return out`,
    complexity: [['All subsets', 'O(n · 2ⁿ)'], ['All permutations', 'O(n · n!)'], ['Recursion depth', 'O(n)']],
  },
  {
    slug: 'greedy', name: 'Greedy', stage: 'algo', level: 'Intermediate', minutes: 45, prereqs: ['sorting'],
    intro: 'A greedy algorithm takes the best-looking choice now and never revisits it. It is fast and short, but only correct when you can argue the local choice never hurts.',
    idea: ['Find the rule: sort by end time, track the furthest reach, keep the running best.', 'Try to break the rule with a small counter-example before trusting it.', 'If a counter-example exists, you probably need dynamic programming.'],
    lesson: 'greedy', prep: 11, patterns: ['greedy', 'merge-intervals'], questions: [6, 85, 115, 117], exercises: [],
    js: `// Can you reach the last index? Track the furthest one reachable so far.
function canJump(jumps) {
  let reach = 0;
  for (let i = 0; i < jumps.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + jumps[i]);
  }
  return true;
}`,
    py: `# Can you reach the last index? Track the furthest one reachable so far.
def can_jump(jumps):
    reach = 0
    for i, step in enumerate(jumps):
        if i > reach:
            return False
        reach = max(reach, i + step)
    return True`,
    complexity: [['One pass', 'O(n)'], ['With sorting first', 'O(n log n)']],
  },
  {
    slug: 'dynamic-programming', name: 'Dynamic programming', stage: 'algo', level: 'Advanced', minutes: 90, prereqs: ['recursion', 'arrays'],
    intro: 'Dynamic programming is recursion that remembers. When a problem breaks into overlapping smaller ones, solve each once and reuse the answer.',
    idea: ['Name the state in one sentence: "dp[i] is the best answer for the first i items".', 'Write the recurrence, then the base cases.', 'Fill bottom-up, then keep only the rows you still need.'],
    lesson: 'dp', prep: 18, patterns: ['dp'], questions: [15, 30, 25, 33], exercises: [],
    js: `// Fewest coins that make \`amount\`: dp[a] is the answer for a.
function coinChange(coins, amount) {
  const dp = [0, ...Array(amount).fill(Infinity)];
  for (let a = 1; a <= amount; a++)
    for (const c of coins)
      if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    py: `# Fewest coins that make amount: dp[a] is the answer for a.
def coin_change(coins, amount):
    dp = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] == float("inf") else dp[amount]`,
    complexity: [['Time', 'O(states × choices)'], ['Space', 'O(states), often reducible']],
  },
  {
    slug: 'graph-algorithms', name: 'Graph algorithms', stage: 'algo', level: 'Advanced', minutes: 90, prereqs: ['graphs', 'heaps', 'greedy'],
    intro: 'Beyond plain traversal, a few named algorithms answer the common harder questions: cheapest route, valid build order, and which items are connected.',
    idea: ['Dijkstra: always expand the closest unfinished node (needs non-negative weights).', 'Topological sort: repeatedly take a node with no unmet prerequisites.', 'Union-find: merge groups and ask "same group?" in near constant time.'],
    lesson: 'dijkstra', prep: 17, patterns: ['shortest-path', 'topological-sort', 'union-find'], questions: [40, 218, 213, 214], exercises: [], also: ['toposort', 'unionfind'],
    js: `// Order courses so every prerequisite comes first (Kahn's algorithm).
function topoOrder(n, edges) {            // edge [a, b]: a before b
  const next = Array.from({ length: n }, () => []), need = Array(n).fill(0);
  for (const [a, b] of edges) { next[a].push(b); need[b]++; }
  const order = [...need.keys()].filter((i) => need[i] === 0);
  for (const node of order)
    for (const m of next[node])
      if (--need[m] === 0) order.push(m);
  return order.length === n ? order : null; // null: there is a cycle
}`,
    py: `# Order courses so every prerequisite comes first (Kahn's algorithm).
def topo_order(n, edges):              # edge (a, b): a before b
    nxt = [[] for _ in range(n)]
    need = [0] * n
    for a, b in edges:
        nxt[a].append(b)
        need[b] += 1
    order = [i for i in range(n) if need[i] == 0]
    for node in order:                 # the list grows while we walk it
        for m in nxt[node]:
            need[m] -= 1
            if need[m] == 0:
                order.append(m)
    return order if len(order) == n else None  # None: there is a cycle`,
    complexity: [['Topological sort', 'O(V + E)'], ['Dijkstra with a heap', 'O((V + E) log V)'], ['Union or find', 'O(α(n)), almost constant']],
  },
];

export const BY_SLUG = Object.fromEntries(ROADMAP.map((t) => [t.slug, t]));
export const hubPath = (slug) => `/learn/${slug}`;
/** The roadmap topic that teaches a lesson, if any: used for breadcrumbs and "where am I". */
export const hubForLesson = (id) => ROADMAP.find((t) => t.slug === LESSON_HUB[id]) || null;
const LESSON_HUB = {
  array: 'arrays', linkedlist: 'linked-lists', stack: 'stacks', queue: 'queues', hashtable: 'hash-maps', twosum: 'hash-maps', bst: 'binary-search-trees', heap: 'heaps', graph: 'graphs', sorting: 'sorting',
  binarysearch: 'binary-search', recursion: 'recursion', dijkstra: 'graph-algorithms', dp: 'dynamic-programming', twopointers: 'two-pointers', slidingwindow: 'sliding-window', fastslow: 'linked-lists',
  prefixsum: 'arrays', monostack: 'stacks', mergeintervals: 'greedy', cyclicsort: 'sorting', toposort: 'graph-algorithms', unionfind: 'graph-algorithms', backtracking: 'backtracking', greedy: 'greedy',
  bitmanip: 'programming-fundamentals', trie: 'tries', grid: 'graphs',
};
