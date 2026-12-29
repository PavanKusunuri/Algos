# Prepare First: The Topics to Know Before You Solve Questions

Most people who get stuck on a question are not bad at problem solving. They are missing one small idea the question takes for granted. This page gives you those ideas first, so that when you open a question you already hold the tool it needs.

Each topic has the idea in plain words, the code you must be able to write without looking, a few quick checks, and a list of questions to practise **in order**, from easy to hard. Topics 1 to 13 cover arrays and strings in depth, because that is where most interviews start. Topics 14 to 20 are short introductions to the rest.

## How to use this page

1. **Read one topic**, then close it and write its code from memory.
2. **Do the checks.** Answer out loud before you look. If you miss two or more, read the topic again tomorrow. That is normal, not failure.
3. **Solve the first three questions** in its practice list. They are chosen so that you can.
4. **Move on when you can say the "ready when" line** and mean it.
5. **Come back.** Two or three days later, solve one of those questions again from an empty page.

## The routine for every question

Use the same steps every time. When you feel lost, you will still know what to do next.

1. **Say the problem back** in one sentence, and work through one small example by hand.
2. **Ask about limits:** how large is the input? Sorted? Negatives? Duplicates? Empty?
3. **Say the brute force** and its cost. It is always allowed, and it proves you understand the question.
4. **Find the waste.** What does the brute force compute twice, or search for again?
5. **Match a tool.** Use the "when you see" line in each topic.
6. **Write it, then run it by hand** on your small example.
7. **Try to break it:** empty input, one element, all equal, the answer at either end.

## When you are stuck

Being stuck for 15 minutes is where the learning happens, so do not skip it. Work down this list:

- Do a **smaller case**: two elements, then three. How did *you* find the answer?
- Would it be easier if the input were **sorted**?
- Would it be easier if you could **remember** something as you go? What exactly?
- Solve an **easier question** first: any answer instead of the best one, or one item instead of all.
- Still stuck? Open **one** hint, close it, and try again for five minutes.
- If you read the solution, that is fine. Close it, write it from memory, and put the question on your list for three days later. It counts as solved when you do it alone.

## How to choose between two correct answers

Every question in this guide has more than one solution. Decide in this order:

1. **Is it correct for every input?** A slower correct answer beats a faster broken one.
2. **Is it fast enough?** Use the size of the input: for about 1,000 items O(n²) is fine, for 100,000 you need O(n log n) or O(n), and for 20 or fewer even O(2ⁿ) works.
3. **Does it follow the rules?** "In place", "O(1) space" and "do not change the input" each remove some answers.
4. **Can you write it without mistakes right now?** If two answers have the same cost, take the simpler one.
5. **Say the trade-off.** "This uses O(n) memory to save a loop. If memory were tight, I would sort instead." That sentence is often what earns the offer.

---

## 1. Counting Steps: Time and Space

**The idea:** you do not measure seconds. You count how the work **grows** when the input grows. If doubling the input doubles the work, that is O(n). If it makes four times the work, that is O(n²).

| You write | Cost | Why |
|---|---|---|
| One loop over the input | O(n) | One step per item |
| A loop inside a loop | O(n²) | n steps, n times |
| Two loops, one after the other | O(n) | n + n is still "some constant × n" |
| Halving the range each time | O(log n) | A million items need about 20 steps |
| Sorting | O(n log n) | What every good sort costs |
| A new array or map with n items | O(n) **space** | Extra memory counts too |

**Hidden loops:** `includes`, `indexOf`, `slice`, `shift`, `unshift`, `reverse` and `join` each look like one step but cost O(n). Put one inside a loop and you have O(n²).

**Code to know by heart:**
```js
for (const x of nums) if (nums.includes(x + 1)) count++;   // looks like one loop, is O(n²)

const set = new Set(nums);                                 // O(n) once
for (const x of nums) if (set.has(x + 1)) count++;         // now O(n) in total
```

**When you see** a limit like `n ≤ 100000`, read it as a hint: O(n²) will be too slow.

**Check yourself:**
- What is the time cost of a loop over n items that calls `arr.shift()` each time? *Answer: O(n²). Each `shift` moves every remaining item one place.*
- Sort an array, then loop over it once. What is the total? *Answer: O(n log n). The sort is the larger part, so the loop disappears next to it.*
- A function creates a map with 26 letters at most. How much extra space is that? *Answer: O(1). The limit does not grow with the input.*

**You are ready when** you can look at a loop and say its cost before you run it.

**Warm up:** `fizzbuzz`, `fib`
**See it move:** [Big-O Explorer](https://algolab-mu.vercel.app/big-o)
**Practise in this order:** 55, 52, 66

---

## 2. Characters and Strings

**The idea:** a string is a row of characters with positions starting at 0, like an array that you **cannot change**. Every "change" builds a new string. So collect the pieces in an array and `join` them once at the end.

| You want | You write | Cost |
|---|---|---|
| One character | `s[i]` | O(1) |
| Part of it | `s.slice(from, to)`, where `to` is not included | O(length) |
| Letter to number 0 to 25 | `ch.charCodeAt(0) - 97` for lowercase | O(1) |
| Digit to number | `Number(ch)` or `ch.charCodeAt(0) - 48` | O(1) |
| Is it a digit? | `ch >= '0' && ch <= '9'` | O(1) |
| Words | `s.trim().split(/\s+/)` | O(n) |

**Code to know by heart:**
```js
const out = [];                              // build in an array ...
for (const ch of s) if (ch !== ' ') out.push(ch.toLowerCase());
const cleaned = out.join('');                // ... and join once

let value = 0;                               // read a number digit by digit
while (s[i] >= '0' && s[i] <= '9') value = value * 10 + Number(s[i++]);
```

**When you see** "without using built-in functions", they want this loop. Ask which built-ins are allowed.

**Check yourself:**
- What is `"hello".slice(1, 3)`? *Answer: `"el"`. The end position is not included, so the length is 3 - 1 = 2.*
- What happens with `s[0] = 'J'` in JavaScript? *Answer: Nothing changes. Strings are immutable, so you must build a new one.*
- Why is `'10' < '9'` true? *Answer: They are strings, so they are compared character by character, and `'1'` comes before `'9'`.*
- What is `s[s.length]`? *Answer: `undefined`. The last character is at `s.length - 1`.*

**You are ready when** you can reverse a string, count its vowels and split it into words without looking anything up.

**Warm up:** `reversestring`, `vowels`, `capitalize`, `reversewords`
**See it move:** [Array lesson](https://algolab-mu.vercel.app/lessons/array)
**Practise in this order:** 51, 142, 64, 65, 124, 125, 127, 128, 147, 245, 146, 131, 96, 129, 132, 159, 252, 140

---

## 3. Arrays and Working in Place

**The idea:** reading or writing `nums[i]` is instant. Adding or removing at the **end** is instant too. Adding or removing at the **front or middle** moves everything after it. "In place" means changing the array you were given, using only a few extra variables.

| Action | Cost |
|---|---|
| `nums[i]`, `push`, `pop` | O(1) |
| `shift`, `unshift`, `splice` | O(n) |
| `slice`, `concat`, `[...nums]` | O(n), and makes a copy |

**Code to know by heart:** the read and write pointers, which filter an array in place.
```js
let write = 0;                               // everything before write is finished
for (let read = 0; read < nums.length; read++) {
  if (keep(nums[read])) nums[write++] = nums[read];
}

[nums[a], nums[b]] = [nums[b], nums[a]];     // swap two positions
```

**When you see** "values from 1 to n", the array can be its own checklist: value `v` belongs at index `v - 1`.

**Check yourself:**
- Why is it safe to write into the array while you are still reading it? *Answer: `write` never gets ahead of `read`, so you only overwrite values you have already read.*
- Which positions does a loop over neighbours `nums[i]` and `nums[i + 1]` visit? *Answer: `i` from 0 to `nums.length - 2`. Going one further reads past the end.*
- You need to change an array but the caller still uses it. What do you do? *Answer: Copy it first with `nums.slice()`, and say that this costs O(n) space.*

**You are ready when** you can move all zeros to the end without creating a second array.

**Warm up:** `chunk`, `rotatearray`, `secondlargest`, `missingnumber`
**See it move:** [Array lesson](https://algolab-mu.vercel.app/lessons/array), [Cyclic sort lesson](https://algolab-mu.vercel.app/lessons/cyclicsort)
**Practise in this order:** 59, 141, 57, 144, 27, 103, 102, 157, 106, 107, 113, 120

---

## 4. Hash Maps and Sets

**The idea:** a `Set` answers "have I seen this?" and a `Map` answers "what did I store for this?", both in O(1) on average. They turn a search inside a loop into one lookup. This is the most useful tool in coding interviews.

| You need | Use |
|---|---|
| Seen before, yes or no | `Set` |
| How many times | `Map` from value to count |
| Where it was | `Map` from value to index |
| Items that belong together | `Map` from a shared key to a list |

**Code to know by heart:**
```js
const count = new Map();
for (const x of nums) count.set(x, (count.get(x) || 0) + 1);

const groups = new Map();
for (const w of words) {
  const key = keyOf(w);                      // the same for items that belong together
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w);
}
```

**When you see** "duplicate", "count", "first unique", "anagram", "pair that adds up to", or "group", start here.

**Check yourself:**
- In Two Sum, why do you look up the partner **before** storing the current number? *Answer: Otherwise a number could be paired with itself, such as 3 + 3 for a target of 6 when there is only one 3.*
- What key would group `"eat"` and `"tea"`? *Answer: The sorted letters, `"aet"`, or the 26 letter counts joined into a string.*
- Why might a map from `ch` to a count be O(1) space? *Answer: If only 26 letters are possible, it can never hold more than 26 entries.*

**You are ready when** you can write the counting loop without thinking, and can say what your keys and values are before you type.

**Warm up:** `maxchar`, `anagrams`, `charfrequency`, `firstunique`, `findduplicates`, `groupby`
**See it move:** [Hash table lesson](https://algolab-mu.vercel.app/lessons/hashtable)
**Practise in this order:** 9, 1, 10, 63, 62, 61, 143, 101, 123, 243, 58, 11, 24, 71, 130, 135, 152, 149, 201, 119, 155

---

## 5. Sorting and Comparators

**The idea:** sorting costs O(n log n) and buys you order: equal values become neighbours, and the smallest and largest are at the ends. Many hard-looking questions become one simple pass after a sort.

**Code to know by heart:**
```js
nums.sort((a, b) => a - b);                          // numbers, small to large
people.sort((a, b) => b.age - a.age || a.name.localeCompare(b.name));   // by age down, then by name
const sorted = [...nums].sort((a, b) => a - b);      // keep the original
```

**The trap:** `[10, 9, 1].sort()` gives `[1, 10, 9]`, because without a comparator JavaScript compares **text**. Always pass a comparator for numbers.

A comparator answers "who goes first?". Negative means `a`, positive means `b`, zero means no preference.

**When you see** "closest", "overlapping", "k largest", or "in any order", ask whether sorting first makes it easy. If you must return original **positions**, sorting loses them, so use a map or sort pairs of value and index.

**Check yourself:**
- What does `[3, 20, 100].sort()` return? *Answer: `[100, 20, 3]`, because `"100" < "20" < "3"` as text.*
- After sorting, how do you find duplicates? *Answer: Compare each item with the one before it. Equal values are neighbours.*
- Does `nums.sort()` change `nums`? *Answer: Yes, it sorts in place. Copy first if the caller needs the original.*

**You are ready when** you can sort objects by two fields and explain what each sign means.

**Warm up:** `sorting`, `sortbyfrequency`, `mergesorted`
**See it move:** [Sorting lesson](https://algolab-mu.vercel.app/lessons/sorting)
**Practise in this order:** 10, 11, 8, 145, 37, 138, 117, 160, 196, 174

---

## 6. Two Pointers

**The idea:** two positions move through the data, and each step rules something out for good. That replaces a loop inside a loop with one pass.

There are three shapes. **Towards each other** for sorted arrays and palindromes. **Same direction**, one reading and one writing, for changes in place. **One per input** for merging or comparing two lists.

**Code to know by heart:**
```js
let l = 0, r = nums.length - 1;              // towards each other, on sorted data
while (l < r) {
  const sum = nums[l] + nums[r];
  if (sum === target) return [l, r];
  if (sum < target) l++; else r--;
}

while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);   // one per input
```

**When you see** "sorted" with "pair", "palindrome", "in place", or "merge", try two pointers.

**Check yourself:**
- Why does the array have to be sorted for the pair sum? *Answer: Only then do you know that moving `l` right makes the sum bigger and moving `r` left makes it smaller.*
- Should the loop be `l < r` or `l <= r` for a pair? *Answer: `l < r`. With `l <= r` you would pair an element with itself.*
- Two pointers move inward over n items. What is the time? *Answer: O(n). Together they take at most n steps, even though there are two of them.*

**You are ready when** you can explain, for one question, what each move rules out.

**Warm up:** `palindrome`, `mergesorted`, `longestpalindrome`
**See it move:** [Two pointers lesson](https://algolab-mu.vercel.app/lessons/twopointers)
**Practise in this order:** 51, 2, 68, 60, 141, 121, 122, 126, 144, 105, 19, 18, 108, 107, 41

---

## 7. Sliding Window

**The idea:** a window is a stretch `left..right` of the array or string. Move `right` to take in one item. When the window breaks the rule, move `left` until it is fine again. You never start over, so it is O(n).

**Code to know by heart:** the longest window that follows a rule.
```js
let left = 0, best = 0;
for (let right = 0; right < s.length; right++) {
  add(s[right]);
  while (broken()) remove(s[left++]);        // shrink until the rule holds
  best = Math.max(best, right - left + 1);
}
```
For the **shortest** window, turn it around: `while (valid()) { record; remove(s[left++]); }`. For a **fixed size** k, remove `s[right - k]` as soon as `right >= k`.

**When you see** "longest", "shortest" or "number of" with "substring" or "subarray", try a window. It works only if adding an item can never fix a broken window. For sums, that means **no negative numbers**.

**Check yourself:**
- How long is the window from `left` to `right`? *Answer: `right - left + 1`. Forgetting the 1 is the most common bug here.*
- There is a `while` inside the `for`. Why is it still O(n)? *Answer: `left` only moves forward, so over the whole run it moves at most n times.*
- "Shortest subarray with sum at least k", with negative numbers. Does a simple window work? *Answer: No. Adding a negative number can lower the sum, so shrinking is no longer safe.*

**You are ready when** you can write the loop from memory and say what "broken" means for the question in front of you.

**Warm up:** `isunique`, `uniquechars`
**See it move:** [Sliding window lesson](https://algolab-mu.vercel.app/lessons/slidingwindow)
**Practise in this order:** 7, 110, 109, 82, 83, 130, 42, 43, 155

---

## 8. Running Values and Prefix Sums

**The idea:** carry a small summary of everything so far, such as the smallest price, the current sum or the best answer. Then each new item needs one step. A **prefix sum** is that summary stored for every position, so any range sum is one subtraction.

**Code to know by heart:**
```js
let min = Infinity, best = 0;                // a running minimum
for (const p of prices) { min = Math.min(min, p); best = Math.max(best, p - min); }

let cur = nums[0], top = nums[0];            // Kadane: best sum of a subarray
for (let i = 1; i < nums.length; i++) { cur = Math.max(nums[i], cur + nums[i]); top = Math.max(top, cur); }

const prefix = [0];                          // sum of nums[i..j] = prefix[j + 1] - prefix[i]
for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);
```

**When you see** "contiguous subarray", "sum between i and j", or "everything before this position", use a running value.

**Check yourself:**
- With `nums = [2, 4, 1]`, what is `prefix`, and what is the sum of the last two? *Answer: `[0, 2, 6, 7]`, and `prefix[3] - prefix[1] = 5`.*
- Why does the prefix array start with 0? *Answer: So that ranges starting at index 0 work with the same subtraction, with no special case.*
- Kadane on `[-3, -1, -2]`: what should it return? *Answer: -1. Start from `nums[0]`, not from 0, or you would wrongly return 0.*

**You are ready when** you can say in one sentence what your running variable means after each step.

**Warm up:** `secondlargest`, `missingnumber`
**See it move:** [Prefix sum lesson](https://algolab-mu.vercel.app/lessons/prefixsum), [Greedy lesson](https://algolab-mu.vercel.app/lessons/greedy)
**Practise in this order:** 5, 67, 6, 104, 17, 84, 112, 150, 85, 151, 115, 154, 41

---

## 9. Binary Search

**The idea:** if one comparison can rule out half of what is left, a million items take 20 steps. The data does not have to be a sorted list. You need a yes/no question whose answers go "no, no, no, yes, yes, yes", and you look for the first yes.

**Code to know by heart:** learn this one version and use it everywhere.
```js
let lo = 0, hi = nums.length;                // the answer is somewhere in lo..hi
while (lo < hi) {
  const mid = (lo + hi) >> 1;
  if (nums[mid] >= target) hi = mid;         // yes: mid could be the first one, keep it
  else lo = mid + 1;                         // no: the answer is to the right of mid
}
return lo;                                   // first index with a value >= target
```

**When you see** "sorted", "O(log n)", "minimum speed", or "smallest x that works", try binary search.

**Check yourself:**
- Why is it `lo = mid + 1` but `hi = mid`? *Answer: `mid` failed the test, so it is ruled out. When it passes, it may be the answer itself, so it stays.*
- What does the loop above return if every value is smaller than the target? *Answer: `nums.length`, so check that before reading `nums[lo]`.*
- What goes wrong with `lo = mid`? *Answer: When `hi = lo + 1`, `mid` equals `lo`, nothing changes and the loop never ends.*

**You are ready when** you can write the loop from memory and test it on an array of two items.

**Warm up:** none, go straight to question 4.
**See it move:** [Binary search lesson](https://algolab-mu.vercel.app/lessons/binarysearch)
**Practise in this order:** 4, 156, 244, 75, 111, 22, 163, 76, 164, 77, 184, 114, 46

---

## 10. Stacks

**The idea:** the last thing in is the first thing out, like a pile of plates. Use a stack when you must put something aside and return to the **most recent** thing first. In JavaScript an array with `push` and `pop` is a stack.

**Code to know by heart:**
```js
const stack = [];
for (const ch of s) {
  if (opens(ch)) stack.push(ch);
  else if (stack.pop() !== partnerOf(ch)) return false;
}
return stack.length === 0;

for (let i = 0; i < nums.length; i++) {      // monotonic stack: the next larger value
  while (stack.length && nums[stack[stack.length - 1]] < nums[i]) answer[stack.pop()] = i;
  stack.push(i);                             // store indices, not values
}
```

**When you see** brackets, nesting, "undo", or "next greater", think of a stack.

**Check yourself:**
- Why check `stack.length === 0` at the end? *Answer: `"(("` never fails inside the loop. Leftover items mean something was never closed.*
- What does `[].pop()` return? *Answer: `undefined`. It does not throw, so comparing it with a bracket fails, which is what you want.*
- Why does the monotonic stack hold indices? *Answer: From an index you can get the value **and** the distance. From a value you cannot get the position.*

**You are ready when** you can check brackets with three types without help.

**Warm up:** `stack`, `qfroms`
**See it move:** [Stack lesson](https://algolab-mu.vercel.app/lessons/stack), [Monotonic stack lesson](https://algolab-mu.vercel.app/lessons/monostack)
**Practise in this order:** 3, 126, 80, 79, 159, 134, 133, 78, 160, 161, 192, 139, 165, 44

---

## 11. Intervals and Greedy Choices

**The idea:** an interval is a pair `[start, end]`. Once intervals are sorted, each one only needs to be compared with the last one you kept. **Greedy** means taking the best-looking option now and never going back, which is only right when you can say why it cannot hurt later.

**Code to know by heart:**
```js
const overlap = a.start <= b.end && b.start <= a.end;

intervals.sort((a, b) => a[0] - b[0]);       // sort by start to merge
for (const [s, e] of intervals) {
  const last = out[out.length - 1];
  if (last && s <= last[1]) last[1] = Math.max(last[1], e);
  else out.push([s, e]);
}
```

Sort by **start** to merge. Sort by **end** to keep as many as possible.

**When you see** meetings, bookings, ranges, or "fewest removals", sort first.

**Check yourself:**
- Why `Math.max(last[1], e)` and not just `e`? *Answer: The new interval may lie completely inside the last one, as in `[1,10]` and `[2,3]`.*
- Do `[1,2]` and `[2,3]` overlap? *Answer: It depends on the question. Merging usually says yes, meetings usually say no. Ask, then choose `<=` or `<`.*
- Coins are 1, 3 and 4, and you want 6. Does "take the largest coin first" work? *Answer: No. It gives 4+1+1, but 3+3 is better. Greedy needs a reason, and here there is none.*

**You are ready when** you can draw the ways two intervals can meet, and merge a list of them.

**Warm up:** `sortbyfrequency`
**See it move:** [Merge intervals lesson](https://algolab-mu.vercel.app/lessons/mergeintervals), [Greedy lesson](https://algolab-mu.vercel.app/lessons/greedy)
**Practise in this order:** 157, 158, 8, 116, 117, 162, 118, 135, 85, 151, 115, 153, 152, 161, 154, 202, 166

---

## 12. Matrices

**The idea:** a matrix is an array of rows. `grid[r][c]` is row `r`, column `c`: down first, then across. Most mistakes are mixing the two up, so always name your variables `r` and `c`.

**Code to know by heart:**
```js
const rows = grid.length, cols = grid[0].length;
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) visit(grid[r][c]);

for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {   // the four neighbours
  const nr = r + dr, nc = c + dc;
  if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) visit(grid[nr][nc]);
}

const empty = Array.from({ length: rows }, () => new Array(cols).fill(0));   // a new row each time
```

**When you see** "board", "image" or "grid", write down the row and column limits first.

**Check yourself:**
- What is wrong with `new Array(3).fill([])`? *Answer: All three rows are the **same** array, so changing one changes them all. Use `Array.from`.*
- Which cells are on the main diagonal? *Answer: The ones where `r === c`.*
- How do you turn index 7 of a flattened 3×4 matrix back into a row and column? *Answer: Row `Math.floor(7 / 4) = 1`, column `7 % 4 = 3`.*

**You are ready when** you can print the four neighbours of any cell without going off the edge.

**Warm up:** `matrix`, `steps`, `pyramid`
**See it move:** [Grid lesson](https://algolab-mu.vercel.app/lessons/grid)
**Practise in this order:** 119, 76, 73, 72, 74, 148, 23, 209, 210, 211, 99, 193

---

## 13. Recursion and Backtracking

**The idea:** a recursive function solves a slightly smaller version of the same problem and uses that answer. It needs a **base case**, where it stops, and a step that gets **closer** to it. Backtracking is recursion that tries a choice, explores, and then takes the choice back.

**Code to know by heart:**
```js
const out = [], path = [];
function choose(start) {
  if (done(path)) { out.push([...path]); return; }   // copy: path keeps changing
  for (let i = start; i < options.length; i++) {
    if (!allowed(options[i])) continue;              // skip dead ends early
    path.push(options[i]);                           // choose
    choose(i + 1);                                   // explore
    path.pop();                                      // un-choose
  }
}
```

**When you see** "all combinations", "every way", "generate", or very small limits (`n ≤ 20`), think of backtracking.

**Check yourself:**
- What happens without a base case? *Answer: The calls never stop, and you get "Maximum call stack size exceeded".*
- Why `out.push([...path])` and not `out.push(path)`? *Answer: `path` is one array that is changed again and again. Without a copy, every result would end up empty.*
- How many subsets does a list of 4 items have? *Answer: 2 × 2 × 2 × 2 = 16. Each item is either in or out.*

**You are ready when** you can draw the tree of calls for the subsets of `[1,2,3]`.

**Warm up:** `fib`, `flattenarray`, `steps`
**See it move:** [Recursion lesson](https://algolab-mu.vercel.app/lessons/recursion), [Backtracking lesson](https://algolab-mu.vercel.app/lessons/backtracking)
**Practise in this order:** 52, 251, 34, 204, 205, 136, 98, 137, 35, 206, 207, 99, 183, 193, 47, 208

---

## 14. Linked Lists

**The idea:** each node holds a value and a link to the next node. There are no positions, so you walk. Changing a link is instant, but if you overwrite `next` before saving it, the rest of the list is lost.

**Code to know by heart:**
```js
const dummy = { next: head };                // a fake first node removes special cases
let slow = head, fast = head;                // fast reaches the end when slow is in the middle
while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
```

**When you see** a list question, draw three boxes and the arrows before you type.

**Check yourself:**
- What must you save before `cur.next = prev`? *Answer: The old `cur.next`. Otherwise you cannot reach the rest of the list.*
- Why does a dummy node help? *Answer: The real first node may change or be removed. `dummy.next` always points to the current first one.*

**You are ready when** you can reverse a list on paper, one arrow at a time.

**Warm up:** `linkedlist`, `midpoint`, `circular`, `fromlast`
**See it move:** [Linked list lesson](https://algolab-mu.vercel.app/lessons/linkedlist), [Fast and slow lesson](https://algolab-mu.vercel.app/lessons/fastslow)
**Practise in this order:** 69, 12, 14, 13, 81, 167, 171, 173, 172, 170, 168, 174, 169, 26, 45, 175

---

## 15. Trees

**The idea:** a tree is a node with smaller trees below it, so recursion fits naturally: solve the left side, solve the right side, combine. Going deep first is DFS. Going level by level is BFS, and needs a queue.

**Code to know by heart:**
```js
const depth = (node) => (node ? 1 + Math.max(depth(node.left), depth(node.right)) : 0);

let level = root ? [root] : [];
while (level.length) level = level.flatMap((n) => [n.left, n.right].filter(Boolean));   // one level per loop
```

In a **binary search tree** everything on the left is smaller and everything on the right is larger, so an in-order walk gives sorted values.

**Check yourself:**
- What should a tree function return for `null`? *Answer: The answer for an empty tree, such as 0 for depth. This base case makes the rest short.*
- How much space does the recursion use? *Answer: O(h), the height: about log n when balanced, n when the tree is one long line.*

**You are ready when** you can write depth, and list values level by level.

**Warm up:** `tree`, `levelwidth`, `bst`, `validate`
**See it move:** [BST lesson](https://algolab-mu.vercel.app/lessons/bst)
**Practise in this order:** 16, 70, 176, 177, 178, 180, 179, 86, 182, 87, 183, 181, 20, 89, 186, 185, 187, 21, 88, 192, 184, 90, 190, 188, 189, 191, 50, 49

---

## 16. Heaps

**The idea:** a heap gives you the smallest item instantly, and adding or removing one costs O(log n). Use it when you need "the best one" again and again while items keep arriving. JavaScript has none built in, so this guide includes [`heap.js`](./heap.js).

To keep the **k largest**, use a **min**-heap of size k: the smallest of the best sits on top, ready to be thrown out.

**Check yourself:**
- Why a min-heap for the k largest? *Answer: You need to know quickly which of your k items is the weakest, and that is the smallest.*
- Is sorting good enough instead? *Answer: Often yes. O(n log n) is fine unless k is much smaller than n, or the data arrives as a stream.*

**You are ready when** you can say what is on top of your heap and why.

**See it move:** [Heap lesson](https://algolab-mu.vercel.app/lessons/heap)
**Practise in this order:** 195, 194, 37, 196, 24, 118, 198, 197, 199, 45, 40, 202, 166, 100

---

## 17. Graphs

**The idea:** a graph is things (nodes) and connections (edges). Visit everything with DFS (a stack or recursion) or BFS (a queue), and keep a `seen` set so that you never go around in circles. BFS also finds the shortest path when every step costs the same. A grid is a graph too: cells are nodes, neighbours are edges.

**Code to know by heart:**
```js
const seen = new Set([start]);
let queue = [start];
while (queue.length) {
  const next = [];
  for (const node of queue) for (const nb of neighbours(node))
    if (!seen.has(nb)) { seen.add(nb); next.push(nb); }   // mark when you add, not when you visit
  queue = next;                                           // one more step away
}
```

**Check yourself:**
- Why mark a node as seen when you add it to the queue? *Answer: Otherwise two neighbours can both add it, and it is processed twice.*
- Shortest path, every step costs 1: DFS or BFS? *Answer: BFS. It reaches nearer nodes before farther ones.*

**You are ready when** you can count the islands in a small grid by hand, using a seen set.

**See it move:** [Graph lesson](https://algolab-mu.vercel.app/lessons/graph), [Topological sort lesson](https://algolab-mu.vercel.app/lessons/toposort), [Union-Find lesson](https://algolab-mu.vercel.app/lessons/unionfind), [Dijkstra lesson](https://algolab-mu.vercel.app/lessons/dijkstra)
**Practise in this order:** 23, 209, 38, 210, 211, 91, 93, 212, 214, 39, 213, 92, 217, 216, 215, 40, 219, 218, 48, 220, 222, 221

---

## 18. Dynamic Programming

**The idea:** solve small versions once, write the answers down, and build larger answers from them. Always start with the recursion, notice that it repeats work, and only then store results.

Three questions unlock most of them: **What does `dp[i]` mean?** Say it in a full sentence. **How do I get it from smaller answers?** **What are the first values?**

**Code to know by heart:**
```js
const dp = new Array(n + 1).fill(0);         // dp[i] = number of ways to reach step i
dp[0] = dp[1] = 1;
for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
```

**When you see** "how many ways", "fewest", or "largest total" together with choices that affect each other, think of DP.

**Check yourself:**
- What tells you the plain recursion is wasteful? *Answer: The same call with the same inputs happens more than once.*
- When can the table become two variables? *Answer: When each answer needs only the previous one or two.*

**You are ready when** you can say the meaning of `dp[i]` in one sentence before writing code.

**Warm up:** `fib`
**See it move:** [Dynamic programming lesson](https://algolab-mu.vercel.app/lessons/dp)
**Practise in this order:** 15, 223, 30, 224, 94, 227, 226, 225, 25, 230, 231, 95, 32, 31, 229, 232, 33, 97, 228, 233, 234, 235, 236, 237, 238, 239, 240

---

## 19. Digits and Bits

**The idea:** `n % 10` is the last digit and `Math.floor(n / 10)` removes it. In binary, `n & 1` is the last bit and `n >> 1` removes it. XOR (`^`) cancels equal values: `x ^ x = 0`.

**Code to know by heart:**
```js
while (n > 0) { const digit = n % 10; n = Math.floor(n / 10); }
const isPowerOfTwo = n > 0 && (n & (n - 1)) === 0;   // n & (n - 1) clears the lowest 1 bit
```

**Check yourself:**
- What is `5 ^ 3 ^ 5`? *Answer: 3. The two fives cancel, in any order.*
- What are the digits of 407, in the order this loop finds them? *Answer: 7, 0, 4. The last digit comes first.*

**You are ready when** you can reverse the digits of a number without turning it into a string.

**Warm up:** `reverseint`
**See it move:** [Bit manipulation lesson](https://algolab-mu.vercel.app/lessons/bitmanip)
**Practise in this order:** 53, 241, 56, 28, 54, 243, 65, 29, 245, 246, 242, 249, 248, 247, 250, 251, 252, 66, 253

---

## 20. Design Questions and Tries

**The idea:** design questions ask for a class with fast operations. Write the methods and their required cost first, then choose structures that give each cost, often two together: a map for lookup and something ordered for "oldest" or "smallest". A **trie** stores words letter by letter, so words with the same start share a path.

**Check yourself:**
- A cache needs fast lookup and must know the oldest item. What do you combine? *Answer: A map with a doubly linked list, or in JavaScript a `Map`, which remembers insertion order.*
- What can a trie do that a set of words cannot do quickly? *Answer: Find every word that starts with a prefix.*

**You are ready when** you can list a class's methods and their target costs before writing any of them.

**Warm up:** `events`, `queue`
**See it move:** [Trie lesson](https://algolab-mu.vercel.app/lessons/trie)
**Practise in this order:** 80, 36, 149, 26, 132, 164, 192, 200, 199, 201, 203
