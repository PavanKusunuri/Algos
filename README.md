# AlgoLab — see algorithms think

Interactive, animated lessons on data structures and algorithms, with the matching **JavaScript** and **Python** code highlighted line by line. Static site, no build step: the site lives in [`web/`](web) and is deployed to Vercel (`vercel.json` sets `outputDirectory: web`).

Topics: Array, Linked List, Stack, Queue, Hash Table, BST, Min-Heap, Graph (BFS/DFS), Sorting (5 algorithms), Binary Search, Recursion & Memoization, Dijkstra, Dynamic Programming (coin change, LCS, knapsack), Big-O explorer.

**Interview prep:** a guide to 28 patterns (the 20 from the "DSA 20 patterns" checklist plus 8 extras: hashing, two heaps, trie, shortest path, grid/matrix, divide & conquer, binary search on the answer, stack matching) at `#/patterns`, each with signals, a JS/Python template, a worked example and pitfalls; every pattern links to an animated lesson. 14 new pattern lessons were added (Two Pointers, Sliding Window, Fast & Slow, Prefix Sum, Monotonic Stack, Merge Intervals, Cyclic Sort, Topological Sort, Union-Find, Backtracking, Greedy, Bit Manipulation, Trie, Grid/Matrix); the rest reuse the data-structure and algorithm lessons. `#/blind75` is a Blind 75 tracker with progress saved in the browser, filters by difficulty/topic/pattern, and hints.

Run locally: `cd web && python3 -m http.server 8000` (or any static server).

How it works: each topic in `web/js/topics/` is pure logic that turns an operation into animation *frames* (`scene` + narration + code-line tag); `web/js/scene.js` tweens between frames in SVG; `web/js/app.js` is the player, code panel, playground (JS in a Web Worker, Python via Pyodide) and quizzes.
