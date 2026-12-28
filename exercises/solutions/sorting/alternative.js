// Another way to write each sort.
// Time: O(n²) for bubble and selection, O(n log n) for merge sort.
// Space: O(1) for bubble and selection, O(n) for merge sort.
// How to choose: for real work use the built-in sort. In an interview give
// merge sort when they ask for O(n log n) or a stable sort. The version with
// no recursion is a good follow-up. Selection sort makes the fewest swaps,
// and bubble sort is only good for data that is almost sorted.
// Bubble sort that remembers where the last swap was: everything after it is already sorted.
function bubbleSort(arr) {
  let end = arr.length - 1;
  while (end > 0) {
    let lastSwap = 0;
    for (let j = 0; j < end; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        lastSwap = j;
      }
    }
    end = lastSwap;
  }
  return arr;
}

// Selection sort from the back: put the largest remaining value last.
function selectionSort(arr) {
  for (let end = arr.length - 1; end > 0; end--) {
    let max = 0;
    for (let j = 1; j <= end; j++) if (arr[j] >= arr[max]) max = j;
    if (max !== end) [arr[max], arr[end]] = [arr[end], arr[max]];
  }
  return arr;
}

// Merge sort from the bottom up, with no recursion: single items, then pairs, then fours ...
function mergeSort(arr) {
  let lists = arr.map((x) => [x]);
  while (lists.length > 1) {
    const next = [];
    for (let i = 0; i < lists.length; i += 2) next.push(merge(lists[i], lists[i + 1] || []));
    lists = next;
  }
  return lists[0] || [];
}

// Merge with one loop: take from the right only when it is really smaller.
function merge(left, right) {
  const results = [];
  let i = 0, j = 0;
  while (i < left.length || j < right.length) {
    const takeLeft = j >= right.length || (i < left.length && left[i] <= right[j]);
    results.push(takeLeft ? left[i++] : right[j++]);
  }
  return results;
}

module.exports = { bubbleSort, selectionSort, mergeSort, merge };
