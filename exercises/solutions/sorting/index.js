// Reference solutions: bubble sort, selection sort and merge sort.

// Bubble sort: repeatedly swap neighbours that are out of order.
// After pass i, the largest i + 1 values are in their final places.
// Time: O(n^2) worst/average, O(n) best (already sorted, thanks to the early exit).
// Space: O(1). Sorts in place.
function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < arr.length - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}

// Selection sort: find the smallest remaining value and put it next.
// Time: O(n^2) in every case.  Space: O(1). Sorts in place.
function selectionSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    let indexOfMin = i;
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[j] < arr[indexOfMin]) indexOfMin = j;
    }
    if (indexOfMin !== i) [arr[i], arr[indexOfMin]] = [arr[indexOfMin], arr[i]];
  }
  return arr;
}

// Merge sort: split in half, sort each half, merge the two sorted halves.
// Time: O(n log n) in every case (log n levels, O(n) merging per level).
// Space: O(n) for the merged arrays (plus O(log n) recursion depth).
function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const center = Math.floor(arr.length / 2);
  return merge(mergeSort(arr.slice(0, center)), mergeSort(arr.slice(center)));
}

// Merge two sorted arrays into one sorted array.
// Time: O(n + m)  Space: O(n + m)
function merge(left, right) {
  const results = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    // `<=` keeps equal elements in their original order (a stable sort).
    if (left[i] <= right[j]) results.push(left[i++]);
    else results.push(right[j++]);
  }
  while (i < left.length) results.push(left[i++]);
  while (j < right.length) results.push(right[j++]);
  return results;
}

module.exports = { bubbleSort, selectionSort, mergeSort, merge };
