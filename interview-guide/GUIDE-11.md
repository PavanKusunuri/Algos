# Coding Interview Guide, Part 11: 15 More Array and String Questions

These come up again and again in the well-known "top 150" lists. Most need no special data structure: they test whether you can keep track of positions, use a greedy rule and defend it, and follow detailed instructions without bugs. Every question is solved in **two or three ways**, and ends with **How to choose**. Code is in [`solutions11.js`](./solutions11.js) and is tested (`node interview-guide/solutions11.js`), including checks that all the ways agree on random inputs.

**Prepare first:** topics 2 to 4, 8 and 11 of [Prepare first](./PREPARE.md). **Before this part:** [Part 8](./GUIDE-8.md). **After it:** [Part 12](./GUIDE-12.md).

---

## 141. Remove Element (Easy), Pattern: Read and Write Pointers

**Problem:** Remove every copy of `val` from `nums` **in place**, and return how many numbers are left. The first `k` places must hold the numbers you kept, in their original order. What comes after them does not matter.
`nums = [3,2,2,3], val = 3 → 2`, and `nums` starts with `[2,2]`

**Approach 1, simple: build a second array, then copy it back.**
```js
function removeElementCopy(nums, val) {
  const kept = nums.filter((x) => x !== val);
  kept.forEach((x, i) => { nums[i] = x; });
  return kept.length;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: read and write positions.**
```js
function removeElement(nums, val) {
  let write = 0;                          // nums[0..write-1] is finished
  for (const x of nums) {
    if (x !== val) nums[write++] = x;
  }
  return write;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** everything before `write` is a number you kept. `write` only moves when you keep something, so it is never ahead of the number being read, and nothing is overwritten before it has been read.

**How to choose:** Go straight to the two positions: it is just as short as the copy and needs no memory. Say the invariant aloud ("everything before write is finished"), because the same sentence solves Move Zeroes and both Remove Duplicates questions.

**Edge cases:** an empty array, every number equal to `val`, no number equal to `val`.

---

## 142. Length of Last Word (Easy), Pattern: Scan from the End

**Problem:** Return the length of the last word in `s`. Words are separated by spaces, and there may be spaces at the end.
`"  fly me   to   the moon  " → 4`

**Approach 1, short: trim, split, take the last.**
```js
function lengthOfLastWordSplit(s) {
  return s.trim().split(' ').pop().length;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, optimal: skip spaces from the end, then count letters.**
```js
function lengthOfLastWord(s) {
  let end = s.length - 1;
  while (end >= 0 && s[end] === ' ') end--;          // spaces after the last word
  let start = end;
  while (start >= 0 && s[start] !== ' ') start--;    // the word itself
  return end - start;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** after the first loop, `end` is on the last letter of the last word. After the second, `start` is on the space just before that word (or at -1). The distance between them is the length.

**How to choose:** In real code, use the one-liner: it is clear. In an interview, offer the scan too. It stops as soon as it has the answer and does not build an array of words it will throw away.

**Edge cases:** one word, spaces at both ends, a single letter, several spaces between words.

---

## 143. Word Pattern (Easy), Pattern: Two Maps, One in Each Direction

**Problem:** Do the words of `s` follow `pattern`? Each letter must stand for exactly one word, and no two letters may stand for the same word.
`pattern = "abba", s = "dog cat cat dog" → true` and `s = "dog cat cat fish" → false`

**Approach 1, compact: compare the first position of each letter and word.**
```js
function wordPatternIndexOf(pattern, s) {
  const words = s.split(' '), letters = [...pattern];
  return words.length === letters.length && words.every((w, i) => words.indexOf(w) === letters.indexOf(letters[i]));
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: two maps, letter to word and word to letter.**
```js
function wordPattern(pattern, s) {
  const words = s.split(' ');
  if (words.length !== pattern.length) return false;
  const toWord = new Map(), toLetter = new Map();
  for (let i = 0; i < words.length; i++) {
    const letter = pattern[i], w = words[i];
    if (toWord.has(letter) && toWord.get(letter) !== w) return false;
    if (toLetter.has(w) && toLetter.get(w) !== letter) return false;
    toWord.set(letter, w);
    toLetter.set(w, letter);
  }
  return true;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** the match is one-to-one exactly when neither map is ever contradicted. This is Isomorphic Strings with words in place of the second string's letters.

**How to choose:** Use the two maps. The first version is a neat trick, but `indexOf` inside a loop is O(n²). Use a `Map` and not a plain object: a word such as `constructor` already exists on every object and would give a wrong answer.

**Edge cases:** different lengths, one letter, all words the same, words that are also names on objects (`"constructor"`).

---

## 144. Remove Duplicates from Sorted Array II (Medium), Pattern: Compare with Two Places Back

**Problem:** `nums` is sorted. Change it **in place** so that each number appears **at most twice**, and return the new length `k`. The first `k` places must hold the result in order.
`[1,1,1,2,2,3] → 5`, and `nums` starts with `[1,1,2,2,3]`

**Approach 1, counting: count the copies in the current run.**
```js
function removeDuplicatesTwiceCount(nums) {
  let write = 0, count = 0;
  for (let read = 0; read < nums.length; read++) {
    count = read > 0 && nums[read] === nums[read - 1] ? count + 1 : 1;
    if (count <= 2) nums[write++] = nums[read];
  }
  return write;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 2, optimal: compare with the number kept two places back.**
```js
function removeDuplicatesTwice(nums) {
  let write = 0;
  for (const x of nums) {
    if (write < 2 || nums[write - 2] !== x) nums[write++] = x;
  }
  return write;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the kept part is sorted. So if `nums[write - 2]` equals `x`, then `nums[write - 1]` must equal `x` too, and `x` already appears twice. If it is different, there is room for one more.

**How to choose:** Both take O(n) time and O(1) space. Give the second: it has no counter to reset, and changing `2` to `k` answers the usual follow-up ("at most k times").

**Edge cases:** fewer than three numbers, all numbers equal, no duplicates.

---

## 145. H-Index (Medium), Pattern: Counting Buckets

**Problem:** `citations[i]` is how often a researcher's paper number `i` was cited. The h-index is the largest `h` such that **at least `h` papers have at least `h` citations each**. Return it.
`[3,0,6,1,5] → 3`: three papers have 3 or more citations

**Approach 1, clear: sort from high to low.**
```js
function hIndexSort(citations) {
  const sorted = [...citations].sort((a, b) => b - a);
  let h = 0;
  while (h < sorted.length && sorted[h] >= h + 1) h++;
  return h;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Approach 2, optimal: count papers per citation number, add up from the top.**
```js
function hIndex(citations) {
  const n = citations.length, count = new Array(n + 1).fill(0);
  for (const c of citations) count[Math.min(c, n)]++;     // 100 citations are as good as n here
  let papers = 0;
  for (let h = n; h > 0; h--) {
    papers += count[h];                                   // papers with at least h citations
    if (papers >= h) return h;
  }
  return 0;
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** going down from `h = n`, `papers` is exactly the number of papers with at least `h` citations. The first `h` that has enough papers is the largest one. With `n` papers, `h` cannot be more than `n`, so all larger counts can share one bucket.

**How to choose:** Start with the sort: it follows the definition and is hard to get wrong. Offer the buckets as the O(n) improvement. The signal is that the answer has a small upper limit, which is also what makes bucket sort work in Top K Frequent Elements.

**Edge cases:** no citations at all (`[0,0] → 0`), one heavily cited paper (`[100] → 1`), an empty list.

---

## 146. Integer to Roman (Medium), Pattern: Greedy with a Value Table

**Problem:** Write `num` (1 to 3999) as a Roman numeral.
`1994 → "MCMXCIV"` (M = 1000, CM = 900, XC = 90, IV = 4)

**Approach 1, table: one table per decimal digit.**
```js
function intToRomanDigits(num) {
  const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'];
  const hundreds = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'];
  return 'M'.repeat(Math.floor(num / 1000)) + hundreds[Math.floor(num / 100) % 10] + tens[Math.floor(num / 10) % 10] + ones[num % 10];
}
```
- **Time: O(1).**
- **Space: O(1).**

**Approach 2, recommended: take the largest value that fits.**
```js
function intToRoman(num) {
  const values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const symbols = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let out = '';
  values.forEach((value, i) => {
    while (num >= value) { out += symbols[i]; num -= value; }
  });
  return out;
}
```
- **Time: O(1).**
- **Space: O(1).**

**Why this works:** with the six subtractive forms in the table, taking the largest value that fits always gives the correct numeral, because each symbol is used as often as it may be. A numeral up to 3999 has at most 15 letters, so both versions do constant work.

**How to choose:** Both are constant time, so choose the easier one to write without mistakes: 13 pairs and a `while` loop. The digit tables are a good answer if you are asked to avoid loops.

**Edge cases:** `3999 → "MMMCMXCIX"`, `4 → "IV"`, `58 → "LVIII"`, exact values such as `1000`.

---

## 147. Zigzag Conversion (Medium), Pattern: Simulate with a Direction

**Problem:** Write `s` in a zigzag down and up over `numRows` rows, then read the rows from top to bottom.
With 3 rows, `"PAYPALISHIRING"` becomes the rows `P A H N`, `A P L S I I G`, `Y I R`, so the answer is `"PAHNAPLSIIGYIR"`.

**Approach 1, simulation: one string per row, move down and up.**
```js
function convertRows(s, numRows) {
  if (numRows === 1) return s;
  const rows = new Array(numRows).fill('');
  let row = 0, step = 1;
  for (const ch of s) {
    rows[row] += ch;
    if (row === 0) step = 1;
    else if (row === numRows - 1) step = -1;
    row += step;
  }
  return rows.join('');
}
```
- **Time: O(n).**
- **Space: O(n).**

**Approach 2, direct: jump to each row's positions.**
```js
function convert(s, numRows) {
  if (numRows === 1) return s;
  const cycle = 2 * (numRows - 1);                         // one full trip down and up
  let out = '';
  for (let row = 0; row < numRows; row++) {
    for (let i = row; i < s.length; i += cycle) {
      out += s[i];                                         // on the way down
      const up = i + cycle - 2 * row;                      // on the way back up
      if (row > 0 && row < numRows - 1 && up < s.length) out += s[up];
    }
  }
  return out;
}
```
- **Time: O(n).**
- **Space: O(1) besides the output.**

**Why this works:** the pattern repeats every `2 · (numRows − 1)` characters. Inside one repeat, a middle row is visited twice, and the first and last rows once. The simulation discovers this by walking, and the direct version uses it.

**How to choose:** Give the simulation. It takes the same time, and nobody has to check an index formula. The direct version only saves the row strings, so mention it as a follow-up.

**Edge cases:** `numRows = 1` (without the early return the direction never works), more rows than characters, two rows.

---

## 148. Game of Life (Medium), Pattern: Store Two States in One Cell

**Problem:** Each cell of `board` is alive (1) or dead (0) and has up to eight neighbours. In the next step a live cell stays alive with 2 or 3 live neighbours, and a dead cell becomes alive with exactly 3. All cells change at the same moment. Update `board` **in place**.
`[[0,1,0],[0,0,1],[1,1,1],[0,0,0]] → [[0,0,0],[1,0,1],[0,1,1],[0,1,0]]`

**Approach 1, clear: read from a copy.**
```js
function gameOfLifeCopy(board) {
  const old = board.map((row) => [...row]);
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      let live = -old[r][c];                              // do not count the cell itself
      for (let i = r - 1; i <= r + 1; i++) for (let j = c - 1; j <= c + 1; j++) live += old[i]?.[j] ?? 0;
      board[r][c] = live === 3 || (live === 2 && old[r][c]) ? 1 : 0;
    }
  }
}
```
- **Time: O(m · n).**
- **Space: O(m · n).**

**Approach 2, optimal: keep the new state in the second bit.**
```js
function gameOfLife(board) {
  const rows = board.length, cols = board[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let live = -(board[r][c] & 1);
      for (let i = Math.max(0, r - 1); i <= Math.min(rows - 1, r + 1); i++) {
        for (let j = Math.max(0, c - 1); j <= Math.min(cols - 1, c + 1); j++) live += board[i][j] & 1;   // old states only
      }
      if (live === 3 || (live === 2 && board[r][c] & 1)) board[r][c] |= 2;                              // new state
    }
  }
  for (const row of board) for (let c = 0; c < cols; c++) row[c] >>= 1;                                 // old state falls off
}
```
- **Time: O(m · n).**
- **Space: O(1).**

**Why this works:** bit 0 is the old state and bit 1 is the new one. Counting looks only at bit 0, so a cell that was already updated still gives its old value to its neighbours. The last pass keeps only the new state.

**How to choose:** Write the copy first: it is correct and quick. Then give the bits for the O(1) space follow-up. A common second follow-up is an endless board: store only the live cells in a set, and count neighbours with a map.

**Edge cases:** a single cell, a single row, a board with no live cells, patterns that never change (a 2 × 2 block).

---

## 149. Insert Delete GetRandom O(1) (Medium), Pattern: Array Plus Map of Positions (Design)

**Problem:** Design a set with `insert(val)` and `remove(val)`, which return whether the set changed, and `getRandom()`, which returns any element with equal chance. Every operation must take O(1) time on average.
`insert(1) → true`, `remove(2) → false`, `insert(2) → true`, `getRandom() → 1 or 2`

**Approach 1, simple: A plain set, walk to a random element.**
```js
class RandomizedSetWalk {
  constructor() { this.set = new Set(); }
  insert(val) { return !this.set.has(val) && !!this.set.add(val); }
  remove(val) { return this.set.delete(val); }
  getRandom() {
    let steps = Math.floor(Math.random() * this.set.size);
    for (const val of this.set) if (steps-- === 0) return val;
  }
}
```
- **Time: O(1), getRandom O(n).**
- **Space: O(n).**

**Approach 2, optimal: array of values, map from value to index.**
```js
class RandomizedSet {
  constructor() { this.values = []; this.index = new Map(); }
  insert(val) {
    if (this.index.has(val)) return false;
    this.index.set(val, this.values.length);
    this.values.push(val);
    return true;
  }
  remove(val) {
    if (!this.index.has(val)) return false;
    const gap = this.index.get(val), last = this.values[this.values.length - 1];
    this.values[gap] = last;                 // the last value fills the gap
    this.index.set(last, gap);
    this.values.pop();
    this.index.delete(val);                  // after set(), so that removing the last value works too
    return true;
  }
  getRandom() { return this.values[Math.floor(Math.random() * this.values.length)]; }
}
```
- **Time: O(1).**
- **Space: O(n).**

**Why this works:** a random pick needs values at the positions `0` to `size − 1` with no holes, which is what an array gives. The order does not matter, so filling the gap with the last value is allowed, and it is O(1). The map answers "where is this value?" without a search.

**How to choose:** Explain why the plain set fails (you cannot jump to a random element), then give the array with the map. The "swap with the last, then pop" trick is worth remembering: use it whenever you remove from an array whose order does not matter.

**Edge cases:** removing the last value in the array, inserting a value again after removing it, a set with one element.

---

## 150. Maximum Sum Circular Subarray (Medium), Pattern: Kadane's Algorithm, Twice

**Problem:** `nums` is a circle: after the last number comes the first again. Return the largest sum of a non-empty subarray, which may run over the end and continue at the start. It may use each number at most once.
`[5,-3,5] → 10`: take the last 5 and the first 5

**Approach 1, brute force: try every start and length.**
```js
function maxSubarraySumCircularBrute(nums) {
  let best = -Infinity;
  for (let start = 0; start < nums.length; start++) {
    let sum = 0;
    for (let k = 0; k < nums.length; k++) {
      sum += nums[(start + k) % nums.length];
      best = Math.max(best, sum);
    }
  }
  return best;
}
```
- **Time: O(n²).**
- **Space: O(1).**

**Approach 2, optimal: largest subarray, or total minus the smallest.**
```js
function maxSubarraySumCircular(nums) {
  let total = 0, maxHere = 0, minHere = 0, max = -Infinity, min = Infinity;
  for (const x of nums) {
    total += x;
    maxHere = Math.max(maxHere, 0) + x; max = Math.max(max, maxHere);
    minHere = Math.min(minHere, 0) + x; min = Math.min(min, minHere);
  }
  return max < 0 ? max : Math.max(max, total - min);    // max < 0: every number is negative
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** every subarray either stays inside the array or wraps. A wrapped one is everything **except** a normal subarray, so it is largest when the part left out is smallest. When all numbers are negative, the smallest subarray is the whole array and `total − min` is 0, the sum of nothing, which is not allowed.

**How to choose:** Give the O(n) version, and introduce it as "Maximum Subarray, plus the opposite". Say the all-negative case before the interviewer asks: it is the bug they are waiting for.

**Edge cases:** all negative numbers, one number, the best answer being the whole array.

---

## 151. Jump Game II (Medium), Pattern: Greedy, Level by Level

**Problem:** You start at index 0. From index `i` you can jump up to `nums[i]` places forward. Return the smallest number of jumps to reach the last index. It is always reachable.
`[2,3,1,1,4] → 2`: jump to index 1, then to the end

**Approach 1, straightforward: fewest jumps to every index (DP).**
```js
function jumpDP(nums) {
  const jumps = new Array(nums.length).fill(Infinity);
  jumps[0] = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j <= Math.min(nums.length - 1, i + nums[i]); j++) jumps[j] = Math.min(jumps[j], jumps[i] + 1);
  }
  return jumps[nums.length - 1];
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: extend the reachable range one jump at a time.**
```js
function jump(nums) {
  let jumps = 0, end = 0, farthest = 0;          // end: the last index reachable with `jumps` jumps
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === end) {                             // this range is used up: one more jump is needed
      jumps++;
      end = farthest;
    }
  }
  return jumps;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** everything up to `end` can be reached with `jumps` jumps, and nothing beyond it can. So when you walk past `end`, one more jump is unavoidable, and it can take you as far as the best place you have seen. This is breadth-first search without the queue.

**How to choose:** Give the greedy version. Start by explaining the ranges (0 jumps, 1 jump, 2 jumps), because the code looks like magic without them. The DP is the safe answer if you do not see the greedy one, and it is easy to adapt when jumps have different costs.

**Edge cases:** one element (0 jumps: the loop must stop before the last index), a first jump that reaches the end, all ones.

---

## 152. Hand of Straights (Medium), Pattern: Always Use the Smallest Card

**Problem:** Can you split the cards in `hand` into groups of `groupSize` **consecutive** numbers, using every card once?
`hand = [1,2,3,6,2,3,4,7,8], groupSize = 3 → true`: `[1,2,3]`, `[2,3,4]`, `[6,7,8]`

**Approach 1, direct: sort, then build one group at a time.**
```js
function isNStraightHandSplice(hand, groupSize) {
  const cards = [...hand].sort((a, b) => a - b);
  while (cards.length) {
    const start = cards[0];
    for (let k = 0; k < groupSize; k++) {
      const at = cards.indexOf(start + k);
      if (at === -1) return false;
      cards.splice(at, 1);
    }
  }
  return true;
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: count, then start groups from the smallest value.**
```js
function isNStraightHand(hand, groupSize) {
  if (hand.length % groupSize) return false;
  const count = new Map();
  for (const card of hand) count.set(card, (count.get(card) ?? 0) + 1);
  for (const start of [...count.keys()].sort((a, b) => a - b)) {
    const groups = count.get(start);                     // this many groups must start here
    if (!groups) continue;
    for (let card = start; card < start + groupSize; card++) {
      if ((count.get(card) ?? 0) < groups) return false;
      count.set(card, count.get(card) - groups);
    }
  }
  return true;
}
```
- **Time: O(n log n).**
- **Space: O(n).**

**Why this works:** the smallest card left cannot be in the middle of a group, because nothing smaller is left. So it must start one, and there is no choice to get wrong. Removing that group leaves a smaller problem of the same kind. Every step of the inner loop uses up at least one card, so after sorting the loop is only O(n).

**How to choose:** Use the counting version. Be ready to say why greedy is safe: the smallest card has only one possible place. "Split Array into Consecutive Subsequences" and "Divide Array in Sets of K Consecutive Numbers" are the same idea.

**Edge cases:** a hand that does not divide evenly, `groupSize = 1` (always true), duplicates that need two groups at once.

---

## 153. Merge Triplets to Form Target Triplet (Medium), Pattern: Throw Away What Can Never Help

**Problem:** You may merge two triplets by taking the larger number in each of the three places, as often as you like. Can you get exactly `target`?
`triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5] → true`: merge the first and the third

**Approach 1, direct: merge every usable triplet.**
```js
function mergeTripletsAll(triplets, target) {
  let merged = [0, 0, 0];
  for (const t of triplets) {
    if (t.every((x, i) => x <= target[i])) merged = merged.map((x, i) => Math.max(x, t[i]));
  }
  return merged.every((x, i) => x === target[i]);
}
```
- **Time: O(n).**
- **Space: O(1).**

**Approach 2, optimal: tick off each target number as it is found.**
```js
function mergeTriplets(triplets, target) {
  const found = new Set();
  for (const t of triplets) {
    if (t.some((x, i) => x > target[i])) continue;       // merging this one could never be undone
    t.forEach((x, i) => { if (x === target[i]) found.add(i); });
    if (found.size === 3) return true;
  }
  return false;
}
```
- **Time: O(n).**
- **Space: O(1).**

**Why this works:** the maximum never goes down, so one number that is too large rules a triplet out. The usable ones are all at most the target in every place, so merging more of them can never hurt. The result reaches the target exactly when each target number is present in some usable triplet.

**How to choose:** They take the same time. The second stops early and shows the insight better: you only need three witnesses. If you get stuck, simulate the merge: it is also a full answer.

**Edge cases:** one triplet equal to the target, all triplets too large in some place, a needed number that exists only in an unusable triplet.

---

## 154. Candy (Hard), Pattern: Two Passes, Left and Right

**Problem:** Children stand in a line, and `ratings[i]` is the rating of child `i`. Every child gets at least one candy. A child with a higher rating than a neighbour must get more candies than that neighbour. Return the smallest total.
`[1,0,2] → 5`: give 2, 1, 2 candies

**Approach 1, slow but clear: raise candies until no rule is broken.**
```js
function candyRepeat(ratings) {
  const candies = new Array(ratings.length).fill(1);
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < ratings.length; i++) {
      for (const j of [i - 1, i + 1]) {
        if (ratings[i] > ratings[j] && candies[i] <= candies[j]) { candies[i] = candies[j] + 1; changed = true; }
      }
    }
  }
  return candies.reduce((a, b) => a + b, 0);
}
```
- **Time: O(n²).**
- **Space: O(n).**

**Approach 2, optimal: one pass from each side, take the larger.**
```js
function candy(ratings) {
  const n = ratings.length, candies = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    if (ratings[i] > ratings[i - 1]) candies[i] = candies[i - 1] + 1;                        // rule for the left neighbour
  }
  for (let i = n - 2; i >= 0; i--) {
    if (ratings[i] > ratings[i + 1]) candies[i] = Math.max(candies[i], candies[i + 1] + 1);  // and for the right one
  }
  return candies.reduce((a, b) => a + b, 0);
}
```
- **Time: O(n).**
- **Space: O(n).**

**Why this works:** after the first pass, each child has the least that its left side demands. The second pass raises a child only when its right side demands more. Taking the larger number keeps both rules true, and no child gets more than one of its sides forces, so the total is as small as possible.

**How to choose:** Give the two passes. There is also an O(1) space solution that counts the lengths of rising and falling runs. Mention that it exists, but do not write it unless you are asked: it is easy to get wrong.

**Edge cases:** equal ratings next to each other (no rule between them), one child, ratings that only fall.

---

## 155. Substring with Concatenation of All Words (Hard), Pattern: Sliding Window of Words

**Problem:** All `words` have the same length. Return every index in `s` where a substring starts that is made of **all** the words, each used once, in any order, with nothing between them.
`s = "barfoothefoobarman", words = ["foo","bar"] → [0, 9]`

**Approach 1, direct: check every start with a word count.**
```js
function findSubstringBrute(s, words) {
  const w = words[0].length, need = new Map(), out = [];
  for (const x of words) need.set(x, (need.get(x) ?? 0) + 1);
  for (let start = 0; start + w * words.length <= s.length; start++) {
    const seen = new Map();
    let k = 0;
    for (; k < words.length; k++) {
      const x = s.slice(start + k * w, start + (k + 1) * w), n = (seen.get(x) ?? 0) + 1;
      if (n > (need.get(x) ?? 0)) break;
      seen.set(x, n);
    }
    if (k === words.length) out.push(start);
  }
  return out;
}
```
- **Time: O(n · k · w).**
- **Space: O(k · w).**

**Approach 2, optimal: slide a window of whole words for each offset.**
```js
function findSubstring(s, words) {
  const w = words[0].length, need = new Map(), out = [];
  for (const x of words) need.set(x, (need.get(x) ?? 0) + 1);
  for (let offset = 0; offset < w; offset++) {
    const seen = new Map();
    let left = offset, inWindow = 0;                       // the window holds inWindow words, none too often
    for (let right = offset; right + w <= s.length; right += w) {
      const x = s.slice(right, right + w);
      if (!need.has(x)) { seen.clear(); inWindow = 0; left = right + w; continue; }
      seen.set(x, (seen.get(x) ?? 0) + 1); inWindow++;
      while (seen.get(x) > need.get(x)) {                  // x is there too often: drop words from the left
        const y = s.slice(left, left + w);
        seen.set(y, seen.get(y) - 1); inWindow--; left += w;
      }
      if (inWindow === words.length) out.push(left);
    }
  }
  return out;
}
```
- **Time: O(n · w).**
- **Space: O(k · w).**

**Why this works:** for a fixed offset, `s` is a row of words, and the question becomes "find all anagrams" with words as letters. The window never holds a word too often, so when it has as many words as the list, it must be exactly the list. Each offset reads about `n / w` words of length `w`, so `w` offsets take O(n · w).

**How to choose:** Say the direct check first, because it is short and already correct. Then point out the repeated work and slide. In the code, the easy mistake is moving by one character: `left` and `right` always move by a whole word.

**Edge cases:** repeated words in the list, a word that appears in `s` too often, overlapping answers, `s` shorter than all words together.

---

## Summary table (Part 11)

| # | Question | Best answer | Time | Space | The word that gives it away |
|---|---|---|---|---|---|
| 141 | Remove Element | Read and write positions | O(n) | O(1) | "in place" + "remove" |
| 142 | Length of Last Word | Skip spaces from the end, then count letters | O(n) | O(1) | "last word" |
| 143 | Word Pattern | Two maps, letter to word and word to letter | O(n) | O(n) | "follows the same pattern" |
| 144 | Remove Duplicates from Sorted Array II | Compare with the number kept two places back | O(n) | O(1) | "sorted" + "at most twice" |
| 145 | H-Index | Count papers per citation number, add up from the top | O(n) | O(n) | "at least h with at least h" |
| 146 | Integer to Roman | Take the largest value that fits | O(1) | O(1) | "Roman numeral" |
| 147 | Zigzag Conversion | Jump to each row's positions | O(n) | O(1) besides the output | "zigzag", "read row by row" |
| 148 | Game of Life | Keep the new state in the second bit | O(m · n) | O(1) | "all at the same time" + "in place" |
| 149 | Insert Delete GetRandom O(1) | Array of values, map from value to index | O(1) | O(n) | "random" + "O(1)" |
| 150 | Maximum Sum Circular Subarray | Largest subarray, or total minus the smallest | O(n) | O(1) | "circular" |
| 151 | Jump Game II | Extend the reachable range one jump at a time | O(n) | O(1) | "minimum number of jumps" |
| 152 | Hand of Straights | Count, then start groups from the smallest value | O(n log n) | O(n) | "groups of consecutive" |
| 153 | Merge Triplets to Form Target Triplet | Tick off each target number as it is found | O(n) | O(1) | "take the maximum" + "exactly" |
| 154 | Candy | One pass from each side, take the larger | O(n) | O(n) | "more than its neighbours" |
| 155 | Substring with Concatenation of All Words | Slide a window of whole words for each offset | O(n · w) | O(k · w) | "all words, any order, no gaps" |
