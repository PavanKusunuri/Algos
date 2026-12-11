# Roadmap

Legend: ✅ covered, 🟡 partial (stub or one example only), ⬜ not started.

Work through the phases in order. Each later phase assumes the earlier ones.

## Phase 0: Foundations
| Topic | Status | Where |
|-------|--------|-------|
| Big-O primer | 🟡 | `interview-guide/GUIDE.md` (60-second primer) |
| Amortized analysis, recurrences, Master theorem | ⬜ | |
| Recursion and call stack | 🟡 | `exercises/fib` |
| Bit manipulation | ⬜ | |

## Phase 1: Arrays, strings, hashing
| Topic | Status | Where |
|-------|--------|-------|
| Hash map / set patterns | ✅ | Guide Q1, Q9 to Q11, Q24 |
| Two pointers | ✅ | Guide Q2, Q18, Q19, Q27 |
| Sliding window | ✅ | Guide Q7 |
| Prefix sums | 🟡 | Guide Q17 |
| Intervals | 🟡 | Guide Q8 |
| String basics | 🟡 | `exercises/` reversestring, palindrome, anagrams, vowels, capitalize, maxchar (mostly stubs) |
| String algorithms (KMP, Rabin-Karp, Z) | ⬜ | |

## Phase 2: Linear structures
| Topic | Status | Where |
|-------|--------|-------|
| Stack | ✅ | Guide Q3, `exercises/stack` |
| Queue, deque, monotonic stack/queue | 🟡 | `exercises/queue`; monotonic variants ⬜ |
| Linked list | ✅ | Guide Q12 to Q14, `exercises/linkedlist`, midpoint, circular, fromlast |

## Phase 3: Searching and sorting
| Topic | Status | Where |
|-------|--------|-------|
| Binary search (incl. on answer) | 🟡 | Guide Q4, Q22 |
| Bubble, selection, merge sort | 🟡 | `exercises/sorting` (stubs) |
| Quick sort, heap sort, counting/radix | ⬜ | |

## Phase 4: Trees
| Topic | Status | Where |
|-------|--------|-------|
| Binary tree traversals (DFS/BFS) | ✅ | Guide Q16, Q20, `exercises/tree`, levelwidth |
| BST | ✅ | Guide Q21, `exercises/bst`, validate |
| Heaps and priority queues | ✅ | Guide Q28, Q31 (`MinHeap` in `solutions4.js`) |
| Tries | ✅ | Guide Q32 |
| Balanced trees (AVL, red-black), B-trees | ⬜ | |
| Segment tree, Fenwick tree | ⬜ | |

## Phase 5: Graphs
| Topic | Status | Where |
|-------|--------|-------|
| Representations, BFS, DFS | ✅ | Guide Q23, Q33 |
| Topological sort | ✅ | Guide Q29 |
| Union-find | ✅ | Guide Q30 |
| Shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall) | 🟡 | Dijkstra: Guide Q31 |
| MST (Kruskal, Prim) | ⬜ | |
| SCC, bridges, bipartite | ⬜ | |

## Phase 6: Paradigms
| Topic | Status | Where |
|-------|--------|-------|
| Dynamic programming, 1D | ✅ | Guide Q6, Q15, Q25, Q36, Q37, Q42, Q43 |
| DP: knapsack, LCS, edit distance, grid | ✅ | Guide Q36 to Q43 |
| DP: interval, tree, bitmask, state machines, digit | ⬜ | |
| Backtracking (subsets, permutations, N-Queens) | 🟡 | Guide Q34, Q35 |
| Greedy (with proof sketches) | ⬜ | |
| Divide and conquer | 🟡 | Guide Q4 |

## Phase 7: Design and theory
| Topic | Status | Where |
|-------|--------|-------|
| Data-structure design (LRU, LFU, iterators) | 🟡 | Guide Q26 |
| Hash table internals, bloom filter, skip list | ⬜ | |
| Number theory (sieve, GCD, modular arithmetic) | ⬜ | |
| P vs NP, approximation | ⬜ | |

## Platform features (beyond content)
- ⬜ In-browser code runner with instant test feedback
- ⬜ Progress tracking and spaced repetition
- ⬜ Algorithm visualizations
- ⬜ Hints and AI-tutor feedback
- ⬜ Python / Java / C++ solutions alongside JavaScript
- ⬜ Mock-interview mode and timed sets

## Next milestones
1. Finish the stub exercises and add reference solutions with complexity notes.
2. ~~Write graphs, heaps and tries~~ done in Part 4. Next: MST, Bellman-Ford/Floyd-Warshall, SCC, segment/Fenwick trees, string algorithms, interval/tree/bitmask DP.
3. Grow the guide from 43 to about 150 questions, same pattern-first format.
4. Add the web front end with runner, progress and visualizations.
