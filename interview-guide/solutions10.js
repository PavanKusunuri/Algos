// Tested code for GUIDE-10.md. Run it with: node interview-guide/solutions10.js
const assert = require('assert');

// 121. Is Subsequence
function isSubsequenceIndexOf(s, t) {
  let from = 0;
  for (const ch of s) {
    const at = t.indexOf(ch, from);
    if (at === -1) return false;
    from = at + 1;
  }
  return true;
}

function isSubsequenceIndexed(s, t) {
  const at = new Map();                            // character -> sorted list of its positions in t
  [...t].forEach((ch, i) => { if (!at.has(ch)) at.set(ch, []); at.get(ch).push(i); });
  let prev = -1;
  for (const ch of s) {
    const list = at.get(ch) || [];
    let lo = 0, hi = list.length;                  // first position greater than prev
    while (lo < hi) { const mid = (lo + hi) >> 1; if (list[mid] > prev) hi = mid; else lo = mid + 1; }
    if (lo === list.length) return false;
    prev = list[lo];
  }
  return true;
}

function isSubsequence(s, t) {
  let i = 0;                                       // how many characters of s are matched
  for (let j = 0; j < t.length && i < s.length; j++) if (t[j] === s[i]) i++;
  return i === s.length;
}

// 122. Valid Palindrome II
function validPalindromeIIBrute(s) {
  const isPal = (x) => x === [...x].reverse().join('');
  if (isPal(s)) return true;
  for (let i = 0; i < s.length; i++) if (isPal(s.slice(0, i) + s.slice(i + 1))) return true;
  return false;
}

function validPalindromeII(s) {
  const isPal = (l, r) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (s[l] !== s[r]) return isPal(l + 1, r) || isPal(l, r - 1);
    l++; r--;
  }
  return true;
}

// 123. Isomorphic Strings
function isIsomorphicShape(s, t) {
  const shape = (x) => [...x].map((ch) => x.indexOf(ch)).join(',');   // "egg" -> "0,1,1"
  return shape(s) === shape(t);
}

function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const to = new Map(), from = new Map();
  for (let i = 0; i < s.length; i++) {
    if (!to.has(s[i]) && !from.has(t[i])) { to.set(s[i], t[i]); from.set(t[i], s[i]); }
    else if (to.get(s[i]) !== t[i] || from.get(t[i]) !== s[i]) return false;
  }
  return true;
}

// 124. Find the Index of the First Occurrence in a String
function strStrScan(haystack, needle) {
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    let j = 0;
    while (j < needle.length && haystack[i + j] === needle[j]) j++;
    if (j === needle.length) return i;
  }
  return -1;
}

function strStr(haystack, needle) {
  if (!needle) return 0;
  const lps = [0];                                 // lps[i]: longest prefix of needle that also ends at i
  for (let i = 1, len = 0; i < needle.length; i++) {
    while (len > 0 && needle[i] !== needle[len]) len = lps[len - 1];
    if (needle[i] === needle[len]) len++;
    lps.push(len);
  }
  for (let i = 0, matched = 0; i < haystack.length; i++) {
    while (matched > 0 && haystack[i] !== needle[matched]) matched = lps[matched - 1];
    if (haystack[i] === needle[matched]) matched++;
    if (matched === needle.length) return i - matched + 1;
  }
  return -1;
}

// 125. Add Strings
const addStringsBigInt = (a, b) => String(BigInt(a) + BigInt(b));

function addStrings(a, b) {
  const out = [];
  let i = a.length - 1, j = b.length - 1, carry = 0;
  while (i >= 0 || j >= 0 || carry) {
    const sum = Number(a[i] ?? 0) + Number(b[j] ?? 0) + carry;   // a missing digit counts as 0
    out.push(sum % 10);
    carry = Math.floor(sum / 10);
    i--; j--;
  }
  return out.reverse().join('');
}

// 126. Backspace String Compare
function backspaceCompareStack(s, t) {
  const type = (x) => {
    const out = [];
    for (const ch of x) if (ch === '#') out.pop(); else out.push(ch);
    return out.join('');
  };
  return type(s) === type(t);
}

function backspaceCompare(s, t) {
  const prevKept = (x, i) => {                     // index of the next character that survives, going left
    let skip = 0;
    while (i >= 0 && (x[i] === '#' || skip > 0)) { skip += x[i] === '#' ? 1 : -1; i--; }
    return i;
  };
  let i = s.length - 1, j = t.length - 1;
  while (true) {
    i = prevKept(s, i); j = prevKept(t, j);
    if (i < 0 || j < 0) return i < 0 && j < 0;     // equal only if both ran out together
    if (s[i] !== t[j]) return false;
    i--; j--;
  }
}

// 127. Reverse Words in a String
const reverseWordsBuiltIn = (s) => s.trim().split(/\s+/).reverse().join(' ');

function reverseWordsScan(s) {
  const out = [];
  let end = s.length - 1;
  while (end >= 0) {
    if (s[end] === ' ') { end--; continue; }
    let start = end;
    while (start > 0 && s[start - 1] !== ' ') start--;   // walk to the front of this word
    out.push(s.slice(start, end + 1));
    end = start - 1;
  }
  return out.join(' ');
}

function reverseWords(s) {
  const a = [...s];
  const reverse = (l, r) => { while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; } };
  reverse(0, a.length - 1);
  let write = 0;
  for (let read = 0; read < a.length; read++) {
    if (a[read] === ' ') continue;
    if (write > 0) a[write++] = ' ';               // one space before every word except the first
    const start = write;
    while (read < a.length && a[read] !== ' ') a[write++] = a[read++];
    reverse(start, write - 1);
  }
  return a.slice(0, write).join('');
}

// 128. String Compression
function compressCopy(chars) {
  let text = '', i = 0;
  while (i < chars.length) {
    let j = i;
    while (j < chars.length && chars[j] === chars[i]) j++;
    text += chars[i] + (j - i > 1 ? j - i : '');
    i = j;
  }
  for (let k = 0; k < text.length; k++) chars[k] = text[k];
  return text.length;
}

function compress(chars) {
  let write = 0, read = 0;
  while (read < chars.length) {
    const ch = chars[read], start = read;
    while (read < chars.length && chars[read] === ch) read++;
    chars[write++] = ch;
    if (read - start > 1) for (const digit of String(read - start)) chars[write++] = digit;
  }
  return write;
}

// 129. String to Integer (atoi)
function myAtoiRegex(s) {
  const m = s.match(/^ *([+-]?\d+)/);
  if (!m) return 0;
  return Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, Number(m[1])));
}

function myAtoi(s) {
  const MAX = 2 ** 31 - 1, MIN = -(2 ** 31);
  let i = 0, sign = 1, value = 0;
  while (s[i] === ' ') i++;                              // 1. spaces
  if (s[i] === '+' || s[i] === '-') sign = s[i++] === '-' ? -1 : 1;   // 2. one sign
  while (s[i] >= '0' && s[i] <= '9') {                   // 3. digits
    value = value * 10 + (s.charCodeAt(i++) - 48);       //    '0' has code 48
    if (sign * value >= MAX) return MAX;                 // 4. clamp
    if (sign * value <= MIN) return MIN;
  }
  return value === 0 ? 0 : sign * value;
}

// 130. Find All Anagrams in a String
function findAnagramsBrute(s, p) {
  const key = (x) => [...x].sort().join(''), want = key(p), out = [];
  for (let i = 0; i + p.length <= s.length; i++) if (key(s.slice(i, i + p.length)) === want) out.push(i);
  return out;
}

function findAnagramsCounts(s, p) {
  const need = new Array(26).fill(0), have = new Array(26).fill(0), out = [];
  const at = (str, i) => str.charCodeAt(i) - 97;
  for (let i = 0; i < p.length; i++) need[at(p, i)]++;
  for (let i = 0; i < s.length; i++) {
    have[at(s, i)]++;
    if (i >= p.length) have[at(s, i - p.length)]--;          // the character that leaves
    if (i >= p.length - 1 && need.every((c, k) => c === have[k])) out.push(i - p.length + 1);
  }
  return out;
}

function findAnagrams(s, p) {
  const need = new Map(), out = [];
  for (const ch of p) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = p.length;
  for (let i = 0; i < s.length; i++) {
    const inn = s[i], gone = s[i - p.length];
    if (need.has(inn)) { if (need.get(inn) > 0) missing--; need.set(inn, need.get(inn) - 1); }
    if (i >= p.length && need.has(gone)) { need.set(gone, need.get(gone) + 1); if (need.get(gone) > 0) missing++; }
    if (missing === 0) out.push(i - p.length + 1);
  }
  return out;
}

// 131. Palindromic Substrings
function countSubstringsBrute(s) {
  let count = 0;
  for (let i = 0; i < s.length; i++)
    for (let j = i; j < s.length; j++) {
      let l = i, r = j;
      while (l < r && s[l] === s[r]) { l++; r--; }
      if (l >= r) count++;
    }
  return count;
}

function countSubstringsTable(s) {
  const n = s.length, pal = Array.from({ length: n }, () => new Array(n).fill(false));
  let count = 0;
  for (let i = n - 1; i >= 0; i--)
    for (let j = i; j < n; j++)
      if (s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1])) { pal[i][j] = true; count++; }
  return count;
}

function countSubstrings(s) {
  let count = 0;
  const grow = (l, r) => { while (l >= 0 && r < s.length && s[l] === s[r]) { count++; l--; r++; } };
  for (let i = 0; i < s.length; i++) {
    grow(i, i);                                    // odd length: one character in the middle
    grow(i, i + 1);                                // even length: two in the middle
  }
  return count;
}

// 132. Encode and Decode Strings
const encodeEscaped = (strs) => strs.map((s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;') + ';').join('');
function decodeEscaped(text) {
  const out = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\') cur += text[++i];        // take the next character exactly as it is
    else if (text[i] === ';') { out.push(cur); cur = ''; }
    else cur += text[i];
  }
  return out;
}

const encode = (strs) => strs.map((s) => `${s.length}#${s}`).join('');
function decode(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const hash = text.indexOf('#', i);             // the length ends here
    const start = hash + 1, end = start + Number(text.slice(i, hash));
    out.push(text.slice(start, end));
    i = end;                                       // jump over the content without reading it
  }
  return out;
}

// 133. Decode String
function decodeStringRegex(s) {
  while (s.includes('[')) s = s.replace(/(\d+)\[([a-z]*)\]/g, (_, k, text) => text.repeat(Number(k)));
  return s;
}

function decodeStringRecursive(s) {
  let i = 0;
  const read = () => {
    let out = '', k = 0;
    while (i < s.length && s[i] !== ']') {
      const ch = s[i++];
      if (ch >= '0' && ch <= '9') k = k * 10 + Number(ch);
      else if (ch === '[') { out += read().repeat(k); k = 0; i++; }   // i++ skips the ']'
      else out += ch;
    }
    return out;
  };
  return read();
}

function decodeString(s) {
  const stack = [];                                // [text before the bracket, repeat count]
  let cur = '', k = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') k = k * 10 + Number(ch);
    else if (ch === '[') { stack.push([cur, k]); cur = ''; k = 0; }
    else if (ch === ']') { const [before, times] = stack.pop(); cur = before + cur.repeat(times); }
    else cur += ch;
  }
  return cur;
}

// 134. Minimum Remove to Make Valid Parentheses
function minRemoveBrute(s) {
  const valid = (x) => {
    let open = 0;
    for (const ch of x) { if (ch === '(') open++; else if (ch === ')' && --open < 0) return false; }
    return open === 0;
  };
  let level = new Set([s]);
  while (true) {
    for (const x of level) if (valid(x)) return x;
    const next = new Set();                        // every string with one more parenthesis removed
    for (const x of level) for (let i = 0; i < x.length; i++) if (x[i] === '(' || x[i] === ')') next.add(x.slice(0, i) + x.slice(i + 1));
    level = next;
  }
}

function minRemoveStack(s) {
  const chars = [...s], open = [];
  chars.forEach((ch, i) => {
    if (ch === '(') open.push(i);
    else if (ch === ')') { if (open.length) open.pop(); else chars[i] = ''; }   // no partner: remove
  });
  for (const i of open) chars[i] = '';             // these were never closed
  return chars.join('');
}

function minRemoveToMakeValid(s) {
  const sweep = (chars, open, close) => {          // drop every close that has no open before it
    let waiting = 0;
    return chars.filter((ch) => {
      if (ch === open) waiting++;
      else if (ch === close) { if (waiting === 0) return false; waiting--; }
      return true;
    });
  };
  const noExtraClose = sweep([...s], '(', ')');
  return sweep(noExtraClose.reverse(), ')', '(').reverse().join('');
}

// 135. Partition Labels
function partitionLabelsIntervals(s) {
  const spans = [...new Set(s)].map((ch) => [s.indexOf(ch), s.lastIndexOf(ch)]);   // already sorted by start
  const pieces = [];
  for (const [start, end] of spans) {
    const last = pieces[pieces.length - 1];
    if (last && start < last[1]) last[1] = Math.max(last[1], end);
    else pieces.push([start, end]);
  }
  return pieces.map(([a, b]) => b - a + 1);
}

function partitionLabels(s) {
  const last = new Map([...s].map((ch, i) => [ch, i]));   // later positions overwrite earlier ones
  const sizes = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i]));           // this piece must reach the last copy of s[i]
    if (i === end) { sizes.push(end - start + 1); start = i + 1; }
  }
  return sizes;
}

// 136. Letter Combinations of a Phone Number
function letterCombinationsLoop(digits) {
  if (!digits) return [];
  const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  let out = [''];
  for (const d of digits) out = out.flatMap((prefix) => [...keys[d]].map((ch) => prefix + ch));
  return out;
}

function letterCombinations(digits) {
  if (!digits) return [];
  const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  const out = [], path = [];
  (function choose(i) {
    if (i === digits.length) { out.push(path.join('')); return; }
    for (const ch of keys[digits[i]]) { path.push(ch); choose(i + 1); path.pop(); }
  })(0);
  return out;
}

// 137. Generate Parentheses
function generateParenthesisBrute(n) {
  const out = [];
  (function build(s) {
    if (s.length === 2 * n) {
      let open = 0;
      for (const ch of s) { open += ch === '(' ? 1 : -1; if (open < 0) return; }
      if (open === 0) out.push(s);
      return;
    }
    build(s + '('); build(s + ')');
  })('');
  return out;
}

function generateParenthesisDP(n) {
  const all = [['']];                              // all[k]: every valid string with k pairs
  for (let k = 1; k <= n; k++) {
    all[k] = [];
    for (let inside = 0; inside < k; inside++)
      for (const a of all[inside]) for (const b of all[k - 1 - inside]) all[k].push(`(${a})${b}`);
  }
  return all[n];
}

function generateParenthesis(n) {
  const out = [];
  (function build(s, open, close) {
    if (s.length === 2 * n) { out.push(s); return; }
    if (open < n) build(s + '(', open + 1, close);          // still have a "(" to use
    if (close < open) build(s + ')', open, close + 1);      // something is waiting to be closed
  })('', 0, 0);
  return out;
}

// 138. Largest Number
function largestNumberBrute(nums) {
  let best = '';
  (function build(prefix, rest) {
    if (!rest.length) { if (prefix > best) best = prefix; return; }   // same length: text order is number order
    rest.forEach((x, i) => build(prefix + x, [...rest.slice(0, i), ...rest.slice(i + 1)]));
  })('', nums);
  return best.replace(/^0+(?=\d)/, '');
}

function largestNumber(nums) {
  const parts = nums.map(String).sort((a, b) => (b + a > a + b ? 1 : b + a < a + b ? -1 : 0));
  return parts[0] === '0' ? '0' : parts.join('');
}

// 139. Basic Calculator II
function calculateTwoPass(s) {
  const tokens = s.match(/\d+|[-+*/]/g), sums = [tokens[0]];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i], x = Number(tokens[i + 1]);
    if (op === '*') sums.push(Number(sums.pop()) * x);
    else if (op === '/') sums.push(Math.trunc(Number(sums.pop()) / x));
    else sums.push(op, x);
  }
  let total = Number(sums[0]);
  for (let i = 1; i < sums.length; i += 2) total += sums[i] === '+' ? sums[i + 1] : -sums[i + 1];
  return total;
}

function calculateStack(s) {
  const stack = [];
  let num = 0, op = '+';                           // op is the sign in front of num
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i];
    if (ch >= '0' && ch <= '9') { num = num * 10 + Number(ch); continue; }
    if (ch === ' ') continue;
    if (op === '+') stack.push(num);               // a new operator, or the end: settle num
    else if (op === '-') stack.push(-num);
    else if (op === '*') stack.push(stack.pop() * num);
    else stack.push(Math.trunc(stack.pop() / num));
    op = ch; num = 0;
  }
  return stack.reduce((a, b) => a + b, 0);
}

function calculate(s) {
  let total = 0, last = 0, num = 0, op = '+';      // total is settled, last can still be multiplied
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i];
    if (ch >= '0' && ch <= '9') { num = num * 10 + Number(ch); continue; }
    if (ch === ' ') continue;
    if (op === '+') { total += last; last = num; }
    else if (op === '-') { total += last; last = -num; }
    else if (op === '*') last *= num;
    else last = Math.trunc(last / num);
    op = ch; num = 0;
  }
  return total + last;
}

// 140. Text Justification
function fullJustifyDeal(words, maxWidth) {
  const out = [];
  let line = [], letters = 0;
  for (const w of words) {
    if (letters + line.length + w.length > maxWidth) {       // w does not fit, so finish this line
      const gaps = Math.max(1, line.length - 1);
      for (let k = 0; k < maxWidth - letters; k++) line[k % gaps] += ' ';   // left gaps first
      out.push(line.join(''));
      line = []; letters = 0;
    }
    line.push(w); letters += w.length;
  }
  out.push(line.join(' ').padEnd(maxWidth));                 // the last line is left-aligned
  return out;
}

function fullJustify(words, maxWidth) {
  const out = [];
  let i = 0;
  while (i < words.length) {
    let j = i, letters = 0;
    while (j < words.length && letters + words[j].length + (j - i) <= maxWidth) letters += words[j++].length;
    const gaps = j - i - 1, spaces = maxWidth - letters;
    if (j === words.length || gaps === 0) out.push(words.slice(i, j).join(' ').padEnd(maxWidth));
    else {
      const each = Math.floor(spaces / gaps), extra = spaces % gaps;
      let line = words[i];
      for (let k = 1; k <= gaps; k++) line += ' '.repeat(each + (k <= extra ? 1 : 0)) + words[i + k];
      out.push(line);
    }
    i = j;
  }
  return out;
}

// Small random inputs (seeded, so a failure can be repeated).
let seed = 20240611;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const arr = (n, a, b) => Array.from({ length: n }, () => ri(a, b));
const word = (n, letters) => Array.from({ length: n }, () => letters[ri(0, letters.length - 1)]).join('');
const copy = (x) => JSON.parse(JSON.stringify(x));
const agree = (fns, makeArgs, norm = (x) => x, times = 300) => {
  for (let t = 0; t < times; t++) {
    const args = makeArgs(), [first, ...rest] = fns.map((f) => norm(f(...copy(args))));
    rest.forEach((got, k) => assert.deepStrictEqual(got, first, `${fns[k + 1].name} disagrees with ${fns[0].name} on ${JSON.stringify(args)}`));
  }
};
const anyOrder = (list) => list.map((x) => JSON.stringify(x)).sort();

// ---------------------------------------------------------------------------
// Tests. The fixed cases for every question live in cases.mjs, and scripts/validate.mjs runs each
// function above against them. Here all the ways of solving a question must agree with each other.
// ---------------------------------------------------------------------------
agree([isSubsequenceIndexOf, isSubsequence, isSubsequenceIndexed], () => [word(ri(0, 4), 'abc'), word(ri(0, 9), 'abc')]);
agree([validPalindromeIIBrute, validPalindromeII], () => [word(ri(1, 9), 'ab')]);
agree([isIsomorphicShape, isIsomorphic], () => { const n = ri(0, 5); return [word(n, 'abc'), word(n, 'xyz')]; });
agree([(h, n) => h.indexOf(n), strStrScan, strStr], () => [word(ri(0, 14), 'ab'), word(ri(1, 5), 'ab')], undefined, 1000);
agree([addStringsBigInt, addStrings], () => [String(ri(0, 99999)), String(ri(0, 2000000))]);
agree([backspaceCompareStack, backspaceCompare], () => [word(ri(0, 7), 'ab##'), word(ri(0, 7), 'ab##')], undefined, 2000);
agree([reverseWordsBuiltIn, reverseWordsScan, reverseWords], () => ['x' + word(ri(0, 12), 'ab  ')]);
agree([compressCopy, compress].map((f) => (chars) => { const k = f(chars); return chars.slice(0, k); }), () => [[...('a'.repeat(ri(0, 14)) + word(ri(1, 9), 'ab'))]]);
agree([myAtoiRegex, myAtoi], () => [word(ri(0, 5), ' +-01.a') + word(ri(0, 12), '0123456789')], (x) => x || 0, 1000);
agree([findAnagramsBrute, findAnagramsCounts, findAnagrams], () => [word(ri(1, 12), 'abc'), word(ri(1, 4), 'abc')]);
agree([countSubstringsBrute, countSubstringsTable, countSubstrings], () => [word(ri(1, 10), 'ab')]);
for (let t = 0; t < 500; t++) {
  const strs = Array.from({ length: ri(0, 4) }, () => word(ri(0, 5), 'a1#;\\'));
  assert.deepStrictEqual(decode(encode(strs)), strs);
  assert.deepStrictEqual(decodeEscaped(encodeEscaped(strs)), strs);
}
const nested = (depth) => Array.from({ length: ri(1, 3) }, () => (depth && rand() < 0.5 ? `${ri(1, 11)}[${nested(depth - 1)}]` : word(ri(1, 2), 'ab'))).join('');
agree([decodeStringRegex, decodeStringRecursive, decodeString], () => [nested(2)]);
for (let t = 0; t < 300; t++) {                       // several answers can be right: valid, and as long as possible
  const s = word(ri(0, 9), '(()a)');
  const valid = (x) => { let open = 0; for (const c of x) { if (c === '(') open++; if (c === ')' && --open < 0) return false; } return open === 0; };
  const best = minRemoveBrute(s);
  for (const f of [minRemoveBrute, minRemoveStack, minRemoveToMakeValid]) {
    const got = f(s);
    assert.ok(valid(got) && got.length === best.length && isSubsequence(got, s), `${f.name} on ${s}`);
  }
}
agree([partitionLabelsIntervals, partitionLabels], () => [word(ri(1, 14), 'abcdef')]);
agree([letterCombinationsLoop, letterCombinations], () => [word(ri(0, 4), '23456789')], anyOrder, 60);
agree([generateParenthesisBrute, generateParenthesisDP, generateParenthesis], () => [ri(1, 5)], anyOrder, 10);
agree([largestNumberBrute, largestNumber], () => [arr(ri(1, 5), 0, 120)]);
agree([calculateTwoPass, calculateStack, calculate], () => {
  let s = String(ri(0, 30));
  for (let i = ri(0, 6); i > 0; i--) s += ' '.repeat(ri(0, 1)) + word(1, '+-*/') + ' '.repeat(ri(0, 1)) + ri(1, 12);
  return [s];
}, (x) => x || 0, 1000);
agree([fullJustifyDeal, fullJustify], () => [Array.from({ length: ri(1, 9) }, () => word(ri(1, 6), 'abc')), ri(6, 16)]);

console.log('All Part 10 solutions pass (121-140, every approach agrees on random inputs).');
