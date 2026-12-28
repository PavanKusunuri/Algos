// Another way: a list of work to do, in place of recursion.
// Time: O(n).
// Space: O(n).
// How to choose: recursion is much easier to read, so give that one. This
// version cannot run out of call stack on very deep data. In real code, use
// structuredClone. JSON.parse(JSON.stringify(x)) is quick, but it turns
// dates into strings and drops undefined.
function deepclone(value) {
  const holder = {};
  const work = [[holder, 'result', value]];  // "put a copy of this value here"
  while (work.length) {
    const [target, key, from] = work.pop();
    if (from === null || typeof from !== 'object') target[key] = from;
    else if (from instanceof Date) target[key] = new Date(from.getTime());
    else {
      target[key] = Array.isArray(from) ? new Array(from.length) : {};
      for (const k of Object.keys(from)) work.push([target[key], k, from[k]]);
      if (!Array.isArray(from)) for (const k of Object.keys(from)) target[key][k] = undefined; // keep the key order
    }
  }
  return holder.result;
}

module.exports = deepclone;
