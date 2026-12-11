# Algos Visualizer

Step-by-step animations for the algorithms in the [interview guide](../interview-guide/). No build, no dependencies.

## Run it

Open `index.html` in a browser (double-click works), or serve the folder:

```bash
python3 -m http.server 8000 --directory visualizer    # then visit http://localhost:8000
```

Deep links: `index.html#dijkstra`, `#kmp`, `#edit-distance`, and so on (the guide uses these).

## What's inside

| Group | Animations |
|---|---|
| Sorting | Bubble, Merge, Quick, Heap |
| Searching | Binary search |
| Graphs | BFS, DFS, Dijkstra, Bellman-Ford, Kruskal (union-find), Topological sort, Floyd-Warshall |
| Dynamic programming | Edit distance, LCS, 0/1 knapsack (all with the path traced back) |
| Strings | KMP (failure table and search) |

Every step shows the data structure, a one-sentence explanation, and the pseudo-code line being executed. Controls: play/pause (space), step (← →), scrub bar, speed, and **New input** to try other examples.

## How it works

`algorithms.js` holds each algorithm as a generator that yields *frames* (what to draw plus a caption and a pseudo-code line). `app.js` is just a player and renderer. To add an algorithm, write a generator and add an entry to `ALGOS`.

## Test

```bash
node visualizer/test.js
```

Checks every frame of every example (caption present, code line in range) and that each animation ends on the correct answer (sorted array, shortest distances, MST weight 20, edit distance 3, KMP index 10, ...).

## Hosting

`.github/workflows/pages.yml` publishes this folder to GitHub Pages on every push to `master` that touches it. One-time setup: repository Settings → Pages → Source: **GitHub Actions**. The site is then at `https://pavankusunuri.github.io/Algos/visualizer/`.
