// Everything AlgoLab remembers about what you have finished, in one place.
//
// A question can appear in the interview guide (by number) and in the Blind 75 (by
// LeetCode slug). CATALOG says which are the same question, so ticking it off in one
// place ticks it off everywhere and it is counted once.
//
// Data stays in localStorage. The guide, Blind 75 and exercise keys are the ones the
// site has always used, so progress saved before this module existed still counts.

// 'slug' or 'slug:guide question number', grouped by topic. scripts/validate.mjs checks
// that this matches the guide and the Blind 75 exactly.
const TOPIC_TABLE = [
  ['Arrays & hashing', 'contains-duplicate:9 two-sum:1 majority-element:58 intersection-of-two-arrays-ii:61 find-pivot-index:67 product-of-array-except-self:17 top-k-frequent-elements:24 longest-consecutive-sequence:71 subarray-sum-equals-k:84 contains-duplicate-ii:101 find-all-numbers-disappeared-in-an-array:102 first-missing-positive:120 largest-number:138 word-pattern:143 h-index:145 insert-delete-getrandom-o1:149'],
  ['Strings', 'valid-anagram:10 first-unique-character-in-a-string:62 ransom-note:63 longest-common-prefix:64 group-anagrams:11 encode-and-decode-strings:132 palindromic-substrings:131 longest-palindromic-substring:96 isomorphic-strings:123 find-the-index-of-the-first-occurrence-in-a-string:124 add-strings:125 reverse-words-in-a-string:127 string-compression:128 string-to-integer-atoi:129 text-justification:140 length-of-last-word:142 zigzag-conversion:147'],
  ['Two pointers', 'reverse-string:51 valid-palindrome:2 move-zeroes:27 remove-duplicates-from-sorted-array:57 merge-sorted-array:60 squares-of-a-sorted-array:68 3sum:18 container-with-most-water:19 trapping-rain-water:41 two-sum-ii-input-array-is-sorted:105 rotate-array:106 sort-colors:107 3sum-closest:108 next-permutation:113 find-the-duplicate-number:114 is-subsequence:121 valid-palindrome-ii:122 backspace-string-compare:126 remove-element:141 remove-duplicates-from-sorted-array-ii:144'],
  ['Sliding window', 'best-time-to-buy-and-sell-stock:5 longest-substring-without-repeating-characters:7 longest-repeating-character-replacement:82 permutation-in-string:83 minimum-window-substring:42 sliding-window-maximum:43 minimum-size-subarray-sum:109 max-consecutive-ones-iii:110 find-all-anagrams-in-a-string:130 substring-with-concatenation-of-all-words:155'],
  ['Stack', 'valid-parentheses:3 min-stack:80 evaluate-reverse-polish-notation:79 daily-temperatures:78 largest-rectangle-in-histogram:44 decode-string:133 minimum-remove-to-make-valid-parentheses:134 basic-calculator-ii:139 simplify-path:159 car-fleet:160 basic-calculator:165'],
  ['Binary search', 'binary-search:4 search-a-2d-matrix:76 find-minimum-in-rotated-sorted-array:75 search-in-rotated-sorted-array:22 koko-eating-bananas:77 find-first-and-last-position-of-element-in-sorted-array:111 median-of-two-sorted-arrays:46 search-insert-position:156 find-peak-element:163 time-based-key-value-store:164 sqrtx:244'],
  ['Linked lists', 'reverse-linked-list:12 merge-two-sorted-lists:14 linked-list-cycle:13 middle-of-the-linked-list:69 remove-nth-node-from-end-of-list:81 reorder-list:168 lru-cache:26 merge-k-sorted-lists:45 add-two-numbers:167 copy-list-with-random-pointer:169 reverse-linked-list-ii:170 remove-duplicates-from-sorted-list-ii:171 rotate-list:172 partition-list:173 sort-list:174 reverse-nodes-in-k-group:175'],
  ['Trees', 'maximum-depth-of-binary-tree:16 invert-binary-tree:70 same-tree:176 subtree-of-another-tree:180 diameter-of-binary-tree:86 lowest-common-ancestor-of-a-binary-search-tree:87 binary-tree-level-order-traversal:20 binary-tree-right-side-view:89 validate-binary-search-tree:21 kth-smallest-element-in-a-bst:88 construct-binary-tree-from-preorder-and-inorder-traversal:90 binary-tree-maximum-path-sum:49 serialize-and-deserialize-binary-tree:50 symmetric-tree:177 path-sum:178 balanced-binary-tree:179 average-of-levels-in-binary-tree:181 minimum-absolute-difference-in-bst:182 convert-sorted-array-to-binary-search-tree:183 count-complete-tree-nodes:184 count-good-nodes-in-binary-tree:185 binary-tree-zigzag-level-order-traversal:186 sum-root-to-leaf-numbers:187 lowest-common-ancestor-of-a-binary-tree:188 flatten-binary-tree-to-linked-list:189 construct-binary-tree-from-inorder-and-postorder-traversal:190 populating-next-right-pointers-in-each-node-ii:191 binary-search-tree-iterator:192 construct-quad-tree:193'],
  ['Tries', 'implement-trie-prefix-tree:36 design-add-and-search-words-data-structure:200 word-search-ii:203'],
  ['Heaps', 'kth-largest-element-in-an-array:37 find-median-from-data-stream:100 kth-largest-element-in-a-stream:194 last-stone-weight:195 k-closest-points-to-origin:196 task-scheduler:197 find-k-pairs-with-smallest-sums:198 design-twitter:199 ipo:202'],
  ['Backtracking', 'subsets:34 permutations:98 combination-sum:35 word-search:99 n-queens:47 letter-combinations-of-a-phone-number:136 generate-parentheses:137 combinations:204 subsets-ii:205 combination-sum-ii:206 palindrome-partitioning:207 n-queens-ii:208'],
  ['Graphs', 'number-of-islands:23 rotting-oranges:38 clone-graph:91 course-schedule:39 pacific-atlantic-water-flow:92 number-of-connected-components-in-an-undirected-graph:93 graph-valid-tree:212 network-delay-time:40 alien-dictionary:222 word-ladder:48 max-area-of-island:209 walls-and-gates:210 surrounded-regions:211 course-schedule-ii:213 redundant-connection:214 evaluate-division:215 snakes-and-ladders:216 minimum-genetic-mutation:217 min-cost-to-connect-all-points:218 cheapest-flights-within-k-stops:219 swim-in-rising-water:220 reconstruct-itinerary:221'],
  ['Dynamic programming', 'fibonacci-number:52 climbing-stairs:15 house-robber:30 house-robber-ii:224 decode-ways:95 coin-change:25 combination-sum-iv:231 maximum-product-subarray:112 word-break:32 longest-increasing-subsequence:31 unique-paths:94 longest-common-subsequence:33 edit-distance:97 min-cost-climbing-stairs:223 triangle:225 minimum-path-sum:226 unique-paths-ii:227 maximal-square:228 partition-equal-subset-sum:229 coin-change-ii:230 target-sum:232 best-time-to-buy-and-sell-stock-with-cooldown:233 interleaving-string:234 distinct-subsequences:235 best-time-to-buy-and-sell-stock-iii:236 best-time-to-buy-and-sell-stock-iv:237 longest-increasing-path-in-a-matrix:238 burst-balloons:239 regular-expression-matching:240'],
  ['Greedy', 'maximum-subarray:6 jump-game:85 best-time-to-buy-and-sell-stock-ii:104 gas-station:115 partition-labels:135 maximum-sum-circular-subarray:150 jump-game-ii:151 hand-of-straights:152 merge-triplets-to-form-target-triplet:153 candy:154 valid-parenthesis-string:161'],
  ['Intervals', 'meeting-rooms:158 merge-intervals:8 insert-interval:116 non-overlapping-intervals:117 meeting-rooms-ii:118 summary-ranges:157 minimum-number-of-arrows-to-burst-balloons:162 minimum-interval-to-include-each-query:166'],
  ['Matrix & math', 'fizz-buzz:55 palindrome-number:54 plus-one:59 roman-to-integer:65 count-primes:66 rotate-image:73 spiral-matrix:72 set-matrix-zeroes:74 valid-sudoku:119 pascals-triangle:103 integer-to-roman:146 game-of-life:148 detect-squares:201 happy-number:243 reverse-integer:246 factorial-trailing-zeroes:250 powx-n:251 multiply-strings:252 max-points-on-a-line:253'],
  ['Bit manipulation', 'power-of-two:53 single-number:28 number-of-1-bits:241 counting-bits:29 missing-number:56 reverse-bits:242 sum-of-two-integers:247 add-binary:245 single-number-ii:248 bitwise-and-of-numbers-range:249'],
];
export const QTOPICS = TOPIC_TABLE.map(([name]) => name);
export const CATALOG = TOPIC_TABLE.flatMap(([topic, list]) => list.split(' ').map((s) => {
  const [slug, n] = s.split(':');
  return { slug, n: n ? +n : null, topic };
}));
export const bySlug = Object.fromEntries(CATALOG.map((c) => [c.slug, c]));
const byN = Object.fromEntries(CATALOG.filter((c) => c.n).map((c) => [c.n, c]));

/* ------------------------------------------------------------------ storage */
const K = { blind: 'algolab-blind75', guide: 'algolab-guide-done', exercises: 'algolab-exercises-done', lessons: 'algolab-lessons-done', prep: 'algolab-prep-ready', quiz: 'algolab-quiz' };
const CODE = 'algolab-exercise-code:';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const readSet = (k) => { const v = read(k); return new Set(Array.isArray(v) ? v : []); };
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** False when the browser blocks storage (some private windows), so the page can say so. */
export function canSave() {
  try { localStorage.setItem('algolab-test', '1'); localStorage.removeItem('algolab-test'); return true; } catch { return false; }
}

/* ------------------------------------------------------------------ questions */
/** Slugs of every solved question, wherever it was ticked off. */
export function loadSolved() {
  const out = readSet(K.blind);
  for (const n of readSet(K.guide)) if (byN[n]) out.add(byN[n].slug);
  return out;
}
/** Solved questions as interview guide question numbers. */
export function loadGuideDone() {
  return new Set([...loadSolved()].map((s) => bySlug[s]?.n).filter(Boolean));
}
/** Mark one slug, or many, as solved or not. Re-reads first, so other tabs' changes survive. */
export function setSolved(slugs, on) {
  const blind = readSet(K.blind), guide = readSet(K.guide);
  for (const slug of [].concat(slugs)) {
    if (on) blind.add(slug); else blind.delete(slug);
    const n = bySlug[slug]?.n;
    if (n) { if (on) guide.add(n); else guide.delete(n); }
  }
  const a = write(K.blind, [...blind]), b = write(K.guide, [...guide]);
  return a && b;
}
export const setGuideDone = (n, on) => setSolved(byN[n].slug, on);

/* ------------------------------------------------------------------ exercises and lessons */
const toggler = (key) => (id, on = true) => { const s = readSet(key); if (on) s.add(id); else s.delete(id); return write(key, [...s]); };
export const loadExercises = () => readSet(K.exercises);
export const setExercise = toggler(K.exercises);
export const loadLessons = () => readSet(K.lessons);
export const setLesson = toggler(K.lessons);
/** Topics of the "Prepare first" page the learner has marked as ready, by topic number. */
export const loadPrep = () => readSet(K.prep);
export const setPrep = toggler(K.prep);

/* ------------------------------------------------------------------ quiz answers: { lesson: { question index: chosen option index } } */
const loadQuizzes = () => { const q = read(K.quiz); return isObj(q) ? q : {}; };
export const loadQuiz = (id) => { const a = loadQuizzes()[id]; return isObj(a) ? a : {}; };
export function setQuizAnswer(id, qi, oi) { const q = loadQuizzes(); q[id] = { ...(isObj(q[id]) ? q[id] : {}), [qi]: oi }; return write(K.quiz, q); }
export function clearQuiz(id) { const q = loadQuizzes(); delete q[id]; return write(K.quiz, q); }

/* ------------------------------------------------------------------ backup */
const VERSION = 1;
/** `codeIds`: every exercise id, and `q-<number>` for each guide question with an editor. */
export function exportProgress(codeIds) {
  const code = {};
  for (const id of codeIds) { const c = read(CODE + id); if (isObj(c)) code[id] = c; }
  return { app: 'algolab', version: VERSION, exportedAt: new Date().toISOString(), solved: [...loadSolved()].filter((s) => bySlug[s]), exercises: [...loadExercises()], lessons: [...loadLessons()], prep: [...loadPrep()], quiz: loadQuizzes(), code };
}

/**
 * Merge a backup into this browser. It only ever adds: nothing already ticked is cleared, and
 * exercise code or quiz answers already here win over the backup's.
 * `known` lists what the site has, so junk in the file is ignored:
 * { exercises: { id: [editable files] }, answers: { 'q-1': [editable files] }, prep: [topic numbers],
 *   lessons: { id: [number of options per quiz question] } }.
 */
export function importProgress(text, known) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('That file is not an AlgoLab backup (it is not valid JSON).'); }
  if (!isObj(d) || d.app !== 'algolab') throw new Error('That file is not an AlgoLab backup.');
  if (!(d.version <= VERSION)) throw new Error('This backup was made by a newer version of AlgoLab. Reload the page and try again.');
  const list = (v, ok) => (Array.isArray(v) ? [...new Set(v)].filter((x) => typeof x === 'string' && ok(x)) : []);
  const fresh = (ids, have) => ids.filter((x) => !have.has(x));
  let saved = true;

  const solved = fresh(list(d.solved, (s) => Object.hasOwn(bySlug, s)), loadSolved());
  if (solved.length) saved = setSolved(solved, true) && saved;
  const haveEx = loadExercises(), exercises = fresh(list(d.exercises, (id) => Object.hasOwn(known.exercises, id)), haveEx);
  if (exercises.length) saved = write(K.exercises, [...haveEx, ...exercises]) && saved;
  const haveLe = loadLessons(), lessons = fresh(list(d.lessons, (id) => Object.hasOwn(known.lessons, id)), haveLe);
  if (lessons.length) saved = write(K.lessons, [...haveLe, ...lessons]) && saved;

  const havePrep = loadPrep(), prep = (Array.isArray(d.prep) ? [...new Set(d.prep)] : []).filter((n) => known.prep?.includes(n) && !havePrep.has(n));
  if (prep.length) saved = write(K.prep, [...havePrep, ...prep]) && saved;

  const quiz = loadQuizzes(), inQuiz = isObj(d.quiz) ? d.quiz : {};
  for (const [id, options] of Object.entries(known.lessons)) {
    if (quiz[id] || !isObj(inQuiz[id])) continue;
    const a = Object.fromEntries(options.map((len, qi) => [qi, inQuiz[id][qi], len]).filter(([, v, len]) => Number.isInteger(v) && v >= 0 && v < len));
    if (Object.keys(a).length) quiz[id] = a;
  }
  saved = write(K.quiz, quiz) && saved;

  let code = 0, keptCode = 0;
  const inCode = isObj(d.code) ? d.code : {};
  for (const [id, files] of Object.entries({ ...known.exercises, ...known.answers })) {
    if (!isObj(inCode[id])) continue;
    const c = Object.fromEntries(files.filter((f) => typeof inCode[id][f] === 'string').map((f) => [f, inCode[id][f]]));
    if (!Object.keys(c).length) continue;
    // What is already here wins, file by file: a backup only fills in what this browser lacks
    // (an answer can exist in JavaScript here and in Python in the backup).
    const mine = isObj(read(CODE + id)) ? read(CODE + id) : {};
    if (Object.keys(c).some((f) => f in mine && mine[f] !== c[f])) keptCode++;
    if (Object.keys(c).every((f) => f in mine)) continue;
    if (write(CODE + id, { ...c, ...mine })) code++; else saved = false;
  }
  if (!saved) throw new Error('This browser would not save all of the backup: its storage is full or blocked.');
  return { solved: solved.length, exercises: exercises.length, lessons: lessons.length, prep: prep.length, code, keptCode };
}
