// The two best-known lists of 150 questions, by section. Each name is the question's address on
// LeetCode, and also its key in progress.js. scripts/validate.mjs checks that every list has 150
// different questions and that the guide solves all of them.
const table = (rows) => rows.map(([name, slugs]) => ({ name, slugs: slugs.split(' ') }));

export const LISTS = [
  {
    id: 'neetcode-150', name: 'NeetCode 150', icon: '🚀', color: '#34d399',
    about: 'Nearly all of the Blind 75 and as many again, sorted by pattern. A good plan if you have two months or more.',
    sections: table([
      ['Arrays & Hashing', 'contains-duplicate valid-anagram two-sum group-anagrams top-k-frequent-elements encode-and-decode-strings product-of-array-except-self valid-sudoku longest-consecutive-sequence'],
      ['Two Pointers', 'valid-palindrome two-sum-ii-input-array-is-sorted 3sum container-with-most-water trapping-rain-water'],
      ['Sliding Window', 'best-time-to-buy-and-sell-stock longest-substring-without-repeating-characters longest-repeating-character-replacement permutation-in-string minimum-window-substring sliding-window-maximum'],
      ['Stack', 'valid-parentheses min-stack evaluate-reverse-polish-notation generate-parentheses daily-temperatures car-fleet largest-rectangle-in-histogram'],
      ['Binary Search', 'binary-search search-a-2d-matrix koko-eating-bananas find-minimum-in-rotated-sorted-array search-in-rotated-sorted-array time-based-key-value-store median-of-two-sorted-arrays'],
      ['Linked List', 'reverse-linked-list merge-two-sorted-lists linked-list-cycle reorder-list remove-nth-node-from-end-of-list copy-list-with-random-pointer add-two-numbers find-the-duplicate-number lru-cache merge-k-sorted-lists reverse-nodes-in-k-group'],
      ['Trees', 'invert-binary-tree maximum-depth-of-binary-tree diameter-of-binary-tree balanced-binary-tree same-tree subtree-of-another-tree lowest-common-ancestor-of-a-binary-search-tree binary-tree-level-order-traversal binary-tree-right-side-view count-good-nodes-in-binary-tree validate-binary-search-tree kth-smallest-element-in-a-bst construct-binary-tree-from-preorder-and-inorder-traversal binary-tree-maximum-path-sum serialize-and-deserialize-binary-tree'],
      ['Tries', 'implement-trie-prefix-tree design-add-and-search-words-data-structure word-search-ii'],
      ['Heap / Priority Queue', 'kth-largest-element-in-a-stream last-stone-weight k-closest-points-to-origin kth-largest-element-in-an-array task-scheduler design-twitter find-median-from-data-stream'],
      ['Backtracking', 'subsets combination-sum combination-sum-ii permutations subsets-ii word-search palindrome-partitioning letter-combinations-of-a-phone-number n-queens'],
      ['Graphs', 'number-of-islands max-area-of-island clone-graph walls-and-gates rotting-oranges pacific-atlantic-water-flow surrounded-regions course-schedule course-schedule-ii graph-valid-tree number-of-connected-components-in-an-undirected-graph redundant-connection word-ladder'],
      ['Advanced Graphs', 'network-delay-time reconstruct-itinerary min-cost-to-connect-all-points swim-in-rising-water alien-dictionary cheapest-flights-within-k-stops'],
      ['1-D Dynamic Programming', 'climbing-stairs min-cost-climbing-stairs house-robber house-robber-ii longest-palindromic-substring palindromic-substrings decode-ways coin-change maximum-product-subarray word-break longest-increasing-subsequence partition-equal-subset-sum'],
      ['2-D Dynamic Programming', 'unique-paths longest-common-subsequence best-time-to-buy-and-sell-stock-with-cooldown coin-change-ii target-sum interleaving-string longest-increasing-path-in-a-matrix distinct-subsequences edit-distance burst-balloons regular-expression-matching'],
      ['Greedy', 'maximum-subarray jump-game jump-game-ii gas-station hand-of-straights merge-triplets-to-form-target-triplet partition-labels valid-parenthesis-string'],
      ['Intervals', 'insert-interval merge-intervals non-overlapping-intervals meeting-rooms meeting-rooms-ii minimum-interval-to-include-each-query'],
      ['Math & Geometry', 'rotate-image spiral-matrix set-matrix-zeroes happy-number plus-one powx-n multiply-strings detect-squares'],
      ['Bit Manipulation', 'single-number number-of-1-bits counting-bits reverse-bits missing-number sum-of-two-integers reverse-integer'],
    ]),
  },
  {
    id: 'top-interview-150', name: 'Top Interview 150', icon: '🎯', color: '#a78bfa',
    about: "LeetCode's own list of must-do interview questions. It has more on arrays, strings and matrices than the others.",
    sections: table([
      ['Array / String', 'merge-sorted-array remove-element remove-duplicates-from-sorted-array remove-duplicates-from-sorted-array-ii majority-element rotate-array best-time-to-buy-and-sell-stock best-time-to-buy-and-sell-stock-ii jump-game jump-game-ii h-index insert-delete-getrandom-o1 product-of-array-except-self gas-station candy trapping-rain-water roman-to-integer integer-to-roman length-of-last-word longest-common-prefix reverse-words-in-a-string zigzag-conversion find-the-index-of-the-first-occurrence-in-a-string text-justification'],
      ['Two Pointers', 'valid-palindrome is-subsequence two-sum-ii-input-array-is-sorted container-with-most-water 3sum'],
      ['Sliding Window', 'minimum-size-subarray-sum longest-substring-without-repeating-characters substring-with-concatenation-of-all-words minimum-window-substring'],
      ['Matrix', 'valid-sudoku spiral-matrix rotate-image set-matrix-zeroes game-of-life'],
      ['Hashmap', 'ransom-note isomorphic-strings word-pattern valid-anagram group-anagrams two-sum happy-number contains-duplicate-ii longest-consecutive-sequence'],
      ['Intervals', 'summary-ranges merge-intervals insert-interval minimum-number-of-arrows-to-burst-balloons'],
      ['Stack', 'valid-parentheses simplify-path min-stack evaluate-reverse-polish-notation basic-calculator'],
      ['Linked List', 'linked-list-cycle add-two-numbers merge-two-sorted-lists copy-list-with-random-pointer reverse-linked-list-ii reverse-nodes-in-k-group remove-nth-node-from-end-of-list remove-duplicates-from-sorted-list-ii rotate-list partition-list lru-cache'],
      ['Binary Tree: general', 'maximum-depth-of-binary-tree same-tree invert-binary-tree symmetric-tree construct-binary-tree-from-preorder-and-inorder-traversal construct-binary-tree-from-inorder-and-postorder-traversal populating-next-right-pointers-in-each-node-ii flatten-binary-tree-to-linked-list path-sum sum-root-to-leaf-numbers binary-tree-maximum-path-sum binary-search-tree-iterator count-complete-tree-nodes lowest-common-ancestor-of-a-binary-tree'],
      ['Binary Tree: level by level', 'binary-tree-right-side-view average-of-levels-in-binary-tree binary-tree-level-order-traversal binary-tree-zigzag-level-order-traversal'],
      ['Binary Search Tree', 'minimum-absolute-difference-in-bst kth-smallest-element-in-a-bst validate-binary-search-tree'],
      ['Graph: general', 'number-of-islands surrounded-regions clone-graph evaluate-division course-schedule course-schedule-ii'],
      ['Graph: breadth-first', 'snakes-and-ladders minimum-genetic-mutation word-ladder'],
      ['Trie', 'implement-trie-prefix-tree design-add-and-search-words-data-structure word-search-ii'],
      ['Backtracking', 'letter-combinations-of-a-phone-number combinations permutations combination-sum n-queens-ii generate-parentheses word-search'],
      ['Divide & Conquer', 'convert-sorted-array-to-binary-search-tree sort-list construct-quad-tree merge-k-sorted-lists'],
      ["Kadane's Algorithm", 'maximum-subarray maximum-sum-circular-subarray'],
      ['Binary Search', 'search-insert-position search-a-2d-matrix find-peak-element search-in-rotated-sorted-array find-first-and-last-position-of-element-in-sorted-array find-minimum-in-rotated-sorted-array median-of-two-sorted-arrays'],
      ['Heap', 'kth-largest-element-in-an-array ipo find-k-pairs-with-smallest-sums find-median-from-data-stream'],
      ['Bit Manipulation', 'add-binary reverse-bits number-of-1-bits single-number single-number-ii bitwise-and-of-numbers-range'],
      ['Math', 'palindrome-number plus-one factorial-trailing-zeroes sqrtx powx-n max-points-on-a-line'],
      ['1-D Dynamic Programming', 'climbing-stairs house-robber word-break coin-change longest-increasing-subsequence'],
      ['Multidimensional DP', 'triangle minimum-path-sum unique-paths-ii longest-palindromic-substring interleaving-string edit-distance best-time-to-buy-and-sell-stock-iii best-time-to-buy-and-sell-stock-iv maximal-square'],
    ]),
  },
];
export const listById = Object.fromEntries(LISTS.map((l) => [l.id, l]));
