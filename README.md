# Algos: Data Structures & Algorithms, Learn by Doing

A pattern-first DSA curriculum in JavaScript: explained interview questions, hands-on exercises with Jest tests, and a roadmap to full coverage.

## Repository layout

| Path | What it is |
|------|------------|
| `exercises/` | Practice problems. Each folder has an `index.js` stub and a `test.js`. Implement the stub until the tests pass. |
| `interview-guide/` | 51 explained interview questions (Parts 1 to 6) with reference solutions in `solutions*.js`. |
| `visualizer/` | Interactive step-by-step animations of 16 algorithms. Open `visualizer/index.html`. Guide questions link to them with **▶ Watch**. |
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

See [ROADMAP.md](ROADMAP.md) for the honest coverage map. Covered: arrays, strings, hashing, two pointers, sliding window, linked lists, trees, heaps, tries, graphs (BFS/DFS, topological sort, union-find, Dijkstra, Bellman-Ford, Floyd-Warshall, MST, bipartite, bridges), DP in depth (knapsack, two-string, grid), backtracking, KMP and rolling hash, Fenwick trees and all the major sorts. Still to come: interval/tree/bitmask DP, SCC, segment trees, greedy proofs, number theory, balanced trees and complexity theory.

## Watch the algorithms run

```bash
open visualizer/index.html     # or: python3 -m http.server 8000 --directory visualizer
node visualizer/test.js        # verifies every animation ends on the correct answer
```

Once GitHub Pages is enabled (Settings, Pages, Source: GitHub Actions), the visualizer is hosted at <https://pavankusunuri.github.io/Algos/visualizer/>.
