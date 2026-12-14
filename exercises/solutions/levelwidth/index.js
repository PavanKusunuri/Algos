// Reference solution: number of nodes on each level of a tree.
// Time: O(n)  Space: O(w), where w is the widest level.
// Pattern: BFS one whole level at a time. The size of each level is its width.
function levelWidth(root) {
  const widths = [];
  let level = [root];
  while (level.length) {
    widths.push(level.length);
    const next = [];
    for (const node of level) next.push(...node.children);
    level = next;
  }
  return widths;
}

module.exports = levelWidth;
