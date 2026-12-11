# Algos: Data Structures & Algorithms, Learn by Doing

A pattern-first DSA curriculum in JavaScript: explained interview questions, hands-on exercises with Jest tests, and a roadmap to full coverage.

## Repository layout

| Path | What it is |
|------|------------|
| `exercises/` | Practice problems. Each folder has an `index.js` stub and a `test.js`. Implement the stub until the tests pass. |
| `interview-guide/` | 43 explained interview questions (Parts 1 to 5) with reference solutions in `solutions*.js`. |
| `ROADMAP.md` | The full curriculum, what is done, and what is still missing. |

## How to use it

```bash
cd exercises
npm install jest      # first time only
npx jest palindrome   # run one exercise
npx jest              # run everything
```

Suggested loop: read the pattern in the guide, close it, solve the matching exercise, then compare with the reference solution and note the time and space complexity.

## Status

See [ROADMAP.md](ROADMAP.md) for the honest coverage map. In short: arrays, strings, hashing, two pointers, sliding window, linked lists, trees and basic DP are covered. Heaps, tries, graph basics (BFS/DFS, topological sort, union-find, Dijkstra) and backtracking are in Part 4, and DP in depth (knapsack, two-string, grid) is in Part 5. MST, Bellman-Ford, SCC, interval/tree/bitmask DP, string algorithms and theory are still to come.
