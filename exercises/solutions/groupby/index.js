// Reference solution: Group Objects by a Key
// Method: One pass: use the property value as a key in an accumulator object
//   and push the item onto that key's array.
// Brute force: Find the distinct keys first, then filter the whole array once
//   per key: O(n · k).
// Time: O(n): each item is handled once.
// Space: O(n): the groups together hold every item (references, not copies).

function groupby(items, key) {
  const groups = {};
  for (const item of items) {
    const k = item[key];
    if (!groups[k]) groups[k] = [];    // create the group the first time we see the key
    groups[k].push(item);
  }
  return groups;
}

// reduce version:
//   items.reduce((acc, it) => ((acc[it[key]] ||= []).push(it), acc), {})

module.exports = groupby;
