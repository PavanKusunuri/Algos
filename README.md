# Algos: learn data structures and algorithms, from warm-ups to hard interview questions

**Free for everyone.** No sign-up, no paywall, no ads. If you are preparing for a coding interview, everything here (lessons, topics to prepare first, 253 interview questions with hints and 2 to 3 tested solutions each, 55 exercises) is yours to use.

This repository has three parts that work together:

- **[AlgoLab](#algolab--see-algorithms-think)** (`web/`): an interactive site with animated lessons that show each data structure and algorithm step by step, with the matching JavaScript and Python code highlighted. It also has a patterns guide, a Blind 75 tracker, and the warm-up exercises and interview guide below: read the guide, and write and test your answers, right in the browser.
- **Warm-up exercises** (`exercises/`): 55 exercises: 27 small warm-ups (strings, recursion, stacks, queues, linked lists, trees, sorting) and 28 real interview questions on strings, arrays and objects. Each folder has the directions in `index.js` and Jest tests in `test.js`. Reference solutions are in `exercises/solutions/`: `index.js` is the one to learn first, and `alternative.js` solves the same exercise another way and says how to choose.
- **Prepare first** ([`interview-guide/PREPARE.md`](interview-guide/PREPARE.md)): 20 short topics the questions take for granted, 13 of them on arrays and strings. Each has the idea in plain words, code to know by heart, quick checks with answers, and a list of questions to practise in order.
- **Interview guide** (`interview-guide/`): 253 of the most-asked interview questions in 18 parts, from basics to hard. It covers every question in the Blind 75, the NeetCode 150 and the LeetCode Top Interview 150. Every question is solved in at least two ways in code, with time and space listed separately, *why* the pattern works, and **How to choose** the best answer. All the code is in runnable, tested `solutionsN.js` files. `meta-1.mjs` to `meta-3.mjs` hold, for every question, what it teaches, three 💡 hints and an approach table. `cases.mjs` holds the tests for the 118 questions you can answer in the browser.

Use AlgoLab to *see* how a structure or pattern works, then use the exercises and the interview guide to *practise* it, either on the site or in your editor. The [learning path](#learning-path-exercises-and-interview-guide) below gives the order.

## AlgoLab — see algorithms think

Interactive, animated lessons on data structures and algorithms, with the matching **JavaScript** and **Python** code highlighted line by line. The site lives in [`web/`](web). `node scripts/build-pages.mjs` copies it to `dist/`, which Vercel publishes, with one pre-built HTML file per address.

**Real addresses:** every lesson, pattern, topic, question and exercise has its own address (`/questions/two-sum`, `/lessons/heap`), its own title and description, and its text in the HTML, so search engines and shared links reach the right page. `web/js/routes.js` lists the addresses, and `scripts/build-pages.mjs` also writes `sitemap.xml`, `robots.txt` and `404.html`. Old `#/` links still work: they redirect to the new address.

Topics: Array, Linked List, Stack, Queue, Hash Table, BST, Min-Heap, Graph (BFS/DFS), Sorting (5 algorithms), Binary Search, Recursion & Memoization, Dijkstra, Dynamic Programming (coin change, LCS, knapsack), Big-O explorer.

**Interview prep:** a guide to 28 patterns (the 20 from the "DSA 20 patterns" checklist plus 8 extras: hashing, two heaps, trie, shortest path, grid/matrix, divide & conquer, binary search on the answer, stack matching) at `/patterns`, each with signals, a JS/Python template, a worked example and pitfalls; every pattern links to an animated lesson. 14 new pattern lessons were added (Two Pointers, Sliding Window, Fast & Slow, Prefix Sum, Monotonic Stack, Merge Intervals, Cyclic Sort, Topological Sort, Union-Find, Backtracking, Greedy, Bit Manipulation, Trie, Grid/Matrix); the rest reuse the data-structure and algorithm lessons. `/blind-75` is a Blind 75 tracker with progress saved in the browser, filters by difficulty/topic/pattern, and hints. `/neetcode-150` and `/top-interview-150` do the same for the two best-known lists of 150 questions; the lists are in `web/js/lists.js`.

**Interview guide and warm-up exercises on the site:** `/prepare` lists the topics to know first, with self-checks and an "I'm ready" tick, and `/prepare/<topic>` is one topic. `/guide` shows the learning path and all 253 guide questions (filter by difficulty, tick them off), with a page per part (`/guide/part/N`) and per question (`/questions/<name>`). A question page shows the problem, *What you'll learn*, the topics to *Prepare first*, 💡 hints revealed one at a time, and an editor with **Run tests** (the 22 questions about linked nodes or classes link to LeetCode instead). Passing every test ticks the question off. The approach table with *How to choose*, and the full solution, stay closed until you open them, so you try first. Every exercise page also has three 💡 hints (from `exercises/hints.mjs`). `/exercises` lists the 55 exercises by stage, and `/exercises/<name>` has the directions, an editor, the read-only test file and helpers, and a **Run tests** button that runs the exercise's real `test.js` in the browser. Code and progress are saved in the browser. The tests run in a Web Worker through `web/js/testrunner.js`, a small Jest-compatible runner (`describe`, `test`, `expect` matchers, `jest.fn`/`spyOn`) that gives the same pass/fail/skip result as Jest for every test in the repo; a run that takes over 5 seconds is stopped. "Include skipped tests" does what changing `describe.skip` to `describe` does in the repo, and "Show solution" shows the reference solution and a second way to do it.

**Progress on the site:** `/progress` counts every lesson, warm-up exercise and interview question once, shows progress by topic and difficulty, suggests what to do next, and lists all the questions with filters. The guide and the Blind 75 share their ticks, so a question in both is done in both. Lesson quiz answers are saved, and a lesson is done when its whole quiz is right (or you tick it off). Progress lives only in the browser (`localStorage`), so the page can download a backup file and restore it on another device; restoring only adds, it never clears a tick or replaces your code. All of this is in `web/js/progress.js` (saving, and `TOPIC_TABLE`, the list of questions) and `web/js/dashboard.js` (the page). **When you add a guide or Blind 75 question, add it to `TOPIC_TABLE`**; CI fails until you do.

**To add a guide question:** write it in a `GUIDE-N.md` with at least two coded approaches and a one-paragraph `**How to choose:**`, put the same code in `solutionsN.js`, add its entry in a `meta-*.mjs`, list it under a topic in `PREPARE.md`, add its test cases to `cases.mjs` or `cases-2.mjs`, and add it to `TOPIC_TABLE`. The build and CI name whatever is missing. In the cases, linked lists and trees are written as arrays (`{ in: ['tree'], out: 'list' }`, turned into nodes by `nodes.js`), classes use mode `class` (a list of method calls), and mode `custom` takes the body of a test. `random.js` has the helpers that the newer `solutionsN.js` files use to compare all approaches on random inputs.

The site's copy of the guide and exercises, `web/js/content-data.js`, is **generated**: after changing anything in `interview-guide/*.md` or `exercises/`, run `node scripts/build-content.mjs`. CI fails if the file is out of date.

Run locally: `node scripts/build-pages.mjs && python3 -m http.server -d dist 8000` (or any static server on `dist/`). Run the build again after a change.

How it works: each topic in `web/js/topics/` is pure logic that turns an operation into animation *frames* (`scene` + narration + code-line tag); `web/js/scene.js` tweens between frames in SVG; `web/js/app.js` is the player, code panel, playground (JS in a Web Worker, Python via Pyodide) and quizzes.


### CI/CD

- `scripts/validate.mjs` (run locally with `node scripts/validate.mjs`) checks every lesson's animation frames against its code highlighting tags, runs the JS playground samples, syntax-checks all Python snippets and pattern templates, and validates the Blind 75 data and `vercel.json`. It also checks that `web/js/content-data.js` matches the guide and exercises, that every exercise's reference solution and its alternative pass all of its tests (skipped ones included) in the site's browser test runner, and that every starter file loads. Every code block in the guide must be in the tested solutions file, and every approach must pass the same tests the site runs on your answer. It also checks that the progress page lists every question exactly once, and that saving, sharing ticks, and backup and restore work.
- `.github/workflows/ci.yml` runs it on every push to any branch (including `master`) and on every pull request.
- **Deployment is automatic.** The Vercel project `algolab` is connected to this repository with `master` as the production branch: merging to `master` deploys to https://algolab-mu.vercel.app, and other branches get preview deployments. `vercel.json` runs `scripts/build-pages.mjs` and publishes `dist/`. There is nothing to install. Vercel does not wait for CI, so merge only when the checks pass.

## Learning path: exercises and interview guide

| | Easy | Medium | Hard | Total |
|---|---|---|---|---|
| Interview guide | 67 | 155 | 31 | 253 |

Difficulty labels follow LeetCode's ratings for these problems. Platforms occasionally re-rate problems, so treat them as a guide.

### Quick start

No setup needed on the site: open **Prepare First**, **Warm-up Exercises** or **Interview Guide** from the AlgoLab menu. To work locally instead, you need Node.js 18 or newer:

```bash
# Interview guide: each file checks its own answers with assertions
node interview-guide/solutions.js       # Part 1
for f in interview-guide/solutions*.js; do node "$f" || break; done   # all 18 parts

# Warm-up exercises (Jest)
cd exercises
npm install
npm test                                # tests YOUR code in each */index.js
npx jest fib                            # test just one exercise
npm run test:solutions                  # tests the reference solutions instead
```

`npm test` runs against the `index.js` files you edit, so unsolved exercises fail until you solve them. That's expected. `npm run test:solutions` runs the **same** test files against `exercises/solutions/` (and also enables the `describe.skip` blocks in `linkedlist` and `tree`). Use it to check that the tests themselves pass, or to compare your answer with a reference.

### The learning path

**Before each stage, prepare.** Every question page on the site names the topics it uses. If one is new to you, read it in [Prepare first](interview-guide/PREPARE.md) and do its checks. If you have little time, do Stages 1 to 6: they cover arrays and strings, where most interviews start. Stages 11 to 18 are more practice, one topic at a time, so you can pick the ones you need.

Work through the stages in order. Each stage assumes the ones before it. Inside a stage, the order shown goes from easier to harder.

#### Stage 1: Warm-ups (`exercises/`)

Get comfortable with loops, recursion and building basic data structures. Write your answer in each folder's `index.js` and run `npx jest <folder>`. For `linkedlist` and `tree`, change one `describe.skip` to `describe` at a time as you implement each method.

| Step | Exercises | What you practise |
|---|---|---|
| 1a. Strings and numbers | `reversestring` → `palindrome` → `reverseint` → `maxchar` → `fizzbuzz` → `vowels` → `capitalize` → `chunk` → `anagrams` | Loops, character maps (frequency counting), array slicing |
| 1b. Printing patterns and recursion | `steps` → `pyramid` → `matrix` → `fib` | Nested loops, boundary tracking, recursion vs iteration, memoization |
| 1c. Stacks and queues | `stack` → `queue` → `weave` → `qfroms` → `events` | LIFO vs FIFO, building one structure from another, simple design |
| 1d. Linked lists | `linkedlist` → `midpoint` → `circular` → `fromlast` | Pointer handling, fast/slow pointers, fixed-gap pointers |
| 1e. Trees and sorting | `tree` → `levelwidth` → `bst` → `validate` → `sorting` | BFS vs DFS, BST insert/search, range validation, O(n²) vs O(n log n) sorts |

#### Stage 1, second half: real interview questions (`exercises/`)

Short questions of the kind reported in real screening rounds, from basic to challenging, on strings, arrays and objects. Every reference solution ends with the **method**, the **brute force** it beats, and the **time and space complexity** with the reason. [`exercises/REAL-QUESTIONS.md`](exercises/REAL-QUESTIONS.md) lists all 28 with the level, where each was reported (candidate posts on Glassdoor and Naukri Code360, or "classic") and a one-line summary of the method and complexity. Run one with `npx jest <folder>` from `exercises/`.

| Step | Exercises | What you practise |
|---|---|---|
| 2a. Strings and characters | `uniquechars` → `isunique` → `firstunique` → `duplicatechars` → `charfrequency` → `reversewords` → `longestword` → `wordfrequency` | Sets, frequency maps (objects), one-pass scans, trimming and splitting |
| 2b. Arrays | `uniquearray` → `findduplicates` → `secondlargest` → `missingnumber` → `intersection` → `mergesorted` → `rotatearray` → `flattenarray` | Set and Map lookups, two pointers, running values, recursion for nesting |
| 2c. Objects | `groupby` → `invertobject` → `flattenobject` → `deepclone` → `deepequal` → `deepmerge` | Grouping, inverting, recursion over nested objects, deep copy and deep compare |
| 2d. Challenging | `compressstring` → `longestcommonprefix` → `stringrotation` → `sortbyfrequency` → `longestconsecutive` → `longestpalindrome` | Hash sets for O(n), sorting by a computed key, expanding around a centre, string tricks |

#### Stage 2: Basics, start here ([Part 6](interview-guide/GUIDE-6.md), questions 51-70: 19 Easy, 1 Medium)

Reverse String, Fibonacci Number, Power of Two, Palindrome Number, FizzBuzz, Missing Number, Remove Duplicates from Sorted Array, Majority Element, Plus One, Merge Sorted Array, Intersection of Two Arrays II, First Unique Character, Ransom Note, Longest Common Prefix, Roman to Integer, Count Primes, Find Pivot Index, Squares of a Sorted Array, Middle of the Linked List, Invert Binary Tree.
**Patterns:** two pointers, recursion → memoization → iteration, bit tricks, digit math, sum formula and XOR, read/write pointers, Boyer-Moore voting, carry propagation, frequency counts, the sieve, prefix sums, fast/slow pointers, tree recursion. Each question shows the brute force first, then the better and optimal versions.

#### Stage 3: Core patterns ([Part 1](interview-guide/GUIDE.md), questions 1-8: 5 Easy, 3 Medium)

Two Sum, Valid Palindrome, Valid Parentheses, Binary Search, Best Time to Buy and Sell Stock, Maximum Subarray, Longest Substring Without Repeating Characters, Merge Intervals.
**Patterns:** hash map, two pointers, stack, binary search, running minimum, Kadane's algorithm, sliding window, sort-then-sweep. Part 1 also opens with a short primer on time and space complexity.

#### Stage 4: More fundamentals ([Part 2](interview-guide/GUIDE-2.md), questions 9-19: 7 Easy, 4 Medium)

Contains Duplicate, Valid Anagram, Group Anagrams, Reverse Linked List, Linked List Cycle, Merge Two Sorted Lists, Climbing Stairs, Maximum Depth of Binary Tree, Product of Array Except Self, 3Sum, Container With Most Water.
**Patterns:** hash set, frequency counts, canonical keys, linked list re-wiring, fast/slow pointers, intro to DP, tree recursion, prefix/suffix products, sort + two pointers.

#### Stage 5: Arrays in depth ([Part 9](interview-guide/GUIDE-9.md), questions 101-120: 3 Easy, 16 Medium, 1 Hard)

Contains Duplicate II, Find All Numbers Disappeared in an Array, Pascal's Triangle, Best Time to Buy and Sell Stock II, Two Sum II, Rotate Array, Sort Colors, 3Sum Closest, Minimum Size Subarray Sum, Max Consecutive Ones III, Find First and Last Position of Element in Sorted Array, Maximum Product Subarray, Next Permutation, Find the Duplicate Number, Gas Station, Insert Interval, Non-overlapping Intervals, Meeting Rooms II, Valid Sudoku, First Missing Positive.
**Patterns:** maps of last positions, the array as its own hash table, greedy with proof, two pointers, reversals, three regions, shrinking windows, boundary binary search, tracking two running values, cycle detection on values, intervals and sweeps.

#### Stage 6: Strings in depth ([Part 10](interview-guide/GUIDE-10.md), questions 121-140: 6 Easy, 13 Medium, 1 Hard)

Is Subsequence, Valid Palindrome II, Isomorphic Strings, Find the Index of the First Occurrence in a String, Add Strings, Backspace String Compare, Reverse Words in a String, String Compression, String to Integer (atoi), Find All Anagrams in a String, Palindromic Substrings, Encode and Decode Strings, Decode String, Minimum Remove to Make Valid Parentheses, Partition Labels, Letter Combinations of a Phone Number, Generate Parentheses, Largest Number, Basic Calculator II, Text Justification.
**Patterns:** two pointers from either end, two-way maps, KMP, carry addition, reading and writing in place, parsing in stages, fixed-size windows, expanding around a centre, length prefixes, stacks for nesting, backtracking with a validity rule, custom comparators.

#### Stage 7: Trees, graphs and design ([Part 3](interview-guide/GUIDE-3.md), questions 20-27: 1 Easy, 7 Medium)

Binary Tree Level Order Traversal, Validate BST, Search in Rotated Sorted Array, Number of Islands, Top K Frequent Elements, Coin Change, LRU Cache, Move Zeroes.
**Patterns:** BFS, recursion with bounds, modified binary search, grid DFS (flood fill), bucket sort, bottom-up DP, hash map + ordering, read/write pointers.

#### Stage 8: Arrays, binary search and stacks ([Part 7](interview-guide/GUIDE-7.md), questions 71-85: 15 Medium)

Longest Consecutive Sequence, Spiral Matrix, Rotate Image, Set Matrix Zeroes, Find Minimum in Rotated Sorted Array, Search a 2D Matrix, Koko Eating Bananas, Daily Temperatures, Evaluate Reverse Polish Notation, Min Stack, Remove Nth Node From End of List, Longest Repeating Character Replacement, Permutation in String, Subarray Sum Equals K, Jump Game.
**Patterns:** hash set run starts, matrix boundaries and in-place markers, binary search on a property and on the answer, monotonic stack, stack design, fixed-gap pointers, sliding windows with counts, prefix sum + hash map, greedy reach.

#### Stage 9: The remaining patterns ([Part 4](interview-guide/GUIDE-4.md), questions 28-40: 2 Easy, 11 Medium)

Single Number, Counting Bits, House Robber, Longest Increasing Subsequence, Word Break, Longest Common Subsequence, Subsets, Combination Sum, Implement Trie, Kth Largest Element, Rotting Oranges, Course Schedule, Network Delay Time.
**Patterns:** bit manipulation, 1D and 2D DP, backtracking, trie, heap (with a from-scratch [`heap.js`](interview-guide/heap.js)), multi-source BFS, topological sort, Dijkstra.

#### Stage 10: Trees, graphs and DP in depth ([Part 8](interview-guide/GUIDE-8.md), questions 86-100: 1 Easy, 13 Medium, 1 Hard)

Diameter of Binary Tree, Lowest Common Ancestor of a BST, Kth Smallest Element in a BST, Binary Tree Right Side View, Construct Binary Tree from Preorder and Inorder, Clone Graph, Pacific Atlantic Water Flow, Number of Connected Components, Unique Paths, Decode Ways, Longest Palindromic Substring, Edit Distance, Permutations, Word Search, Find Median from Data Stream.
**Patterns:** tree DFS returning one value and recording another, BST ordering, in-order traversal, level-order BFS, rebuilding trees from traversals, graph copy with a map, multi-source search from the borders, Union-Find, grid and string DP, expand around a centre, backtracking, two heaps.

#### Stage 11: More arrays, strings and greedy ([Part 11](interview-guide/GUIDE-11.md), questions 141-155: 3 Easy, 10 Medium, 2 Hard)

Remove Element, Length of Last Word, Word Pattern, Remove Duplicates from Sorted Array II, H-Index, Integer to Roman, Zigzag Conversion, Game of Life, Insert Delete GetRandom O(1), Maximum Sum Circular Subarray, Jump Game II, Hand of Straights, Merge Triplets to Form Target Triplet, Candy, Substring with Concatenation of All Words.
**Patterns:** swap-delete with a map, jump by levels, two passes from both sides, windows of words, careful simulation.

#### Stage 12: More stacks, intervals and binary search ([Part 12](interview-guide/GUIDE-12.md), questions 156-166: 3 Easy, 6 Medium, 2 Hard)

Search Insert Position, Summary Ranges, Meeting Rooms, Simplify Path, Car Fleet, Valid Parenthesis String, Minimum Number of Arrows to Burst Balloons, Find Peak Element, Time Based Key-Value Store, Basic Calculator, Minimum Interval to Include Each Query.
**Patterns:** stacks for unfinished work, sort-then-sweep, binary search on a yes/no question, a range of possible values.

#### Stage 13: More linked lists ([Part 13](interview-guide/GUIDE-13.md), questions 167-175: 8 Medium, 1 Hard)

Add Two Numbers, Reorder List, Copy List with Random Pointer, Reverse Linked List II, Remove Duplicates from Sorted List II, Rotate List, Partition List, Sort List, Reverse Nodes in k-Group.
**Patterns:** dummy nodes, fixed gaps, reversing a part, finding the middle and merging, copying with a map.

#### Stage 14: More trees ([Part 14](interview-guide/GUIDE-14.md), questions 176-193: 9 Easy, 9 Medium)

Same Tree, Symmetric Tree, Path Sum, Balanced Binary Tree, Subtree of Another Tree, Average of Levels in Binary Tree, Minimum Absolute Difference in BST, Convert Sorted Array to Binary Search Tree, Count Complete Tree Nodes, Count Good Nodes in Binary Tree, Binary Tree Zigzag Level Order Traversal, Sum Root to Leaf Numbers, Lowest Common Ancestor of a Binary Tree, Flatten Binary Tree to Linked List, Construct Binary Tree from Inorder and Postorder Traversal, Populating Next Right Pointers in Each Node II, Binary Search Tree Iterator, Construct Quad Tree.
**Patterns:** recursion on pairs of nodes, passing values down and returning them up, level order, in-order walks, building trees.

#### Stage 15: Heaps, tries and design ([Part 15](interview-guide/GUIDE-15.md), questions 194-203: 2 Easy, 6 Medium, 2 Hard)

Kth Largest Element in a Stream, Last Stone Weight, K Closest Points to Origin, Task Scheduler, Find K Pairs with Smallest Sums, Design Twitter, Design Add and Search Words Data Structure, Detect Squares, IPO, Word Search II.
**Patterns:** heaps of size k, merging sorted lists lazily, two orders at once, tries with wildcards and on a grid. These use [`heap.js`](interview-guide/heap.js).

#### Stage 16: More backtracking and graphs ([Part 16](interview-guide/GUIDE-16.md), questions 204-222: 15 Medium, 4 Hard)

Combinations, Subsets II, Combination Sum II, Palindrome Partitioning, N-Queens II, Max Area of Island, Walls and Gates, Surrounded Regions, Graph Valid Tree, Course Schedule II, Redundant Connection, Evaluate Division, Snakes and Ladders, Minimum Genetic Mutation, Min Cost to Connect All Points, Cheapest Flights Within K Stops, Swim in Rising Water, Reconstruct Itinerary, Alien Dictionary.
**Patterns:** skipping duplicates, multi-source BFS, Union-Find, topological order, minimum spanning tree, Bellman-Ford, Dijkstra on the highest step, Hierholzer.

#### Stage 17: More dynamic programming ([Part 17](interview-guide/GUIDE-17.md), questions 223-240: 1 Easy, 11 Medium, 6 Hard)

Min Cost Climbing Stairs, House Robber II, Triangle, Minimum Path Sum, Unique Paths II, Maximal Square, Partition Equal Subset Sum, Coin Change II, Combination Sum IV, Target Sum, Best Time to Buy and Sell Stock with Cooldown, Interleaving String, Distinct Subsequences, Best Time to Buy and Sell Stock III, Best Time to Buy and Sell Stock IV, Longest Increasing Path in a Matrix, Burst Balloons, Regular Expression Matching.
**Patterns:** 0/1 and unbounded knapsack, states, grids, two strings, intervals.

#### Stage 18: Bits and maths ([Part 18](interview-guide/GUIDE-18.md), questions 241-253: 5 Easy, 7 Medium, 1 Hard)

Number of 1 Bits, Reverse Bits, Happy Number, Sqrt(x), Add Binary, Reverse Integer, Sum of Two Integers, Single Number II, Bitwise AND of Numbers Range, Factorial Trailing Zeroes, Pow(x, n), Multiply Strings, Max Points on a Line.
**Patterns:** masks and `n & (n - 1)`, XOR with carry, counting modulo 3, fast power, digit arithmetic, exact slopes.

#### Stage 19: Hard problems ([Part 5](interview-guide/GUIDE-5.md), questions 41-50: 10 Hard)

Trapping Rain Water, Minimum Window Substring, Sliding Window Maximum, Largest Rectangle in Histogram, Merge k Sorted Lists, Median of Two Sorted Arrays, N-Queens, Word Ladder, Binary Tree Maximum Path Sum, Serialize and Deserialize Binary Tree.
**Patterns:** monotonic stack and deque, binary search on a partition, backtracking with constraint sets, BFS on an implicit graph, and combinations of earlier patterns. Part 5 opens with a table showing which earlier questions each hard problem builds on, and ends with a step-by-step approach for hard problems in interviews.

### Topic coverage

| Topic | Where |
|---|---|
| Complexity analysis (Big-O, time vs space) | Prepare topic 1, Part 1 primer, and every question |
| Arrays and strings | Prepare topics 2 and 3; warm-ups 1a, 2a and 2b; Q1, 2, 5, 7, 9-11, 17, 27, 51-74, all of 101-149 |
| Hashing (maps, sets, frequency counts) | Warm-ups `maxchar`, `anagrams`; Q1, 9, 10, 11, 24, 26, 61-63, 71, 84, 101, 123, 130, 143, 149, 152, 169, 201 |
| Two pointers | Q2, 18, 19, 27, 41, 51, 57, 60, 68, 105, 107, 108, 121, 122, 126, 141, 144 |
| Sliding window | Q7, 42, 43, 82, 83, 109, 110, 130, 155 |
| Stacks and monotonic stacks/deques | Warm-ups 1c; Q3, 43, 44, 78-80, 133, 134, 139, 159-161, 165 |
| Queues | Warm-ups 1c; Q20, 38, 48, 181, 186, 210, 216, 217 |
| Linked lists | Warm-ups 1d; Q12, 13, 14, 45, 69, 81, 167-175 |
| Binary search | Q4, 22, 31, 46, 75-77, 111, 114, 156, 163, 164, 244 |
| Sorting | Warm-up `sorting`; Q8, 18, 107, 138, 145, 174 |
| Trees: traversal, BST | Warm-ups 1e; Q16, 20, 21, 49, 50, 70, 86-90, 176-193 |
| Heaps / priority queues | Q24 (discussion), 37, 40, 45, 100, 166, 194-199, 202, 220 |
| Tries | Q36, 200, 203 |
| Graphs: BFS/DFS, grids | Q23, 38, 48, 91, 92, 93, 209-212, 215-217 |
| Graphs: topological sort, shortest paths | Q39, 40, 213, 219, 220, 222; minimum spanning tree in 218, Euler path in 221 |
| Backtracking | Q34, 35, 47, 98, 99, 136, 137, 203-208 |
| Dynamic programming | Warm-up `fib`; Q6, 15, 25, 29, 30, 31, 32, 33, 94, 95, 97, 112, 131, 150, 223-240 |
| Greedy (and when it fails) | Q5, 19, 85, 104, 115, 117, 135, 150-154, 161, 162, 197, 202; counter-examples in Q25 and 30 |
| Intervals | Q8, 116, 117, 118, 157, 158, 162, 166 |
| Union-Find | Q93, 212, 214, 218 |
| Bit manipulation | Q28, 29, 53, 56, 241, 242, 247-249 |
| Digits and maths | Q54, 55, 59, 65, 66, 146, 243-246, 250-253 |
| Design | Warm-up `events`; Q26, 36, 50, 80, 100, 132, 149, 164, 192, 194, 199-201 |

**Not covered yet in the exercises and guide:** segment trees and Fenwick trees, and rolling hash. These come up less often in typical interviews. The guide is also only about coding rounds: system design and behavioural interviews need their own preparation.

### How to study a question

1. Check the topics it uses in [Prepare first](interview-guide/PREPARE.md). If one is new, read that first.
2. Read only the **Problem** line and try it yourself for 15-20 minutes before reading the solution.
3. Say the brute force and its complexity out loud, then look for what it wastes.
4. Read the guide's explanation and **How to choose**, then close it and write the solution from memory.
5. Test it: on the site press **Run tests**, or add your own assertions to the matching `solutionsN.js` file.
6. Come back a few days later and solve it again without looking. Being able to re-derive a pattern is what makes it stick.
