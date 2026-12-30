# %% 176 Same Tree
def isSameTree(p, q):
    if not p or not q:
        return p is q
    return p.val == q.val and isSameTree(p.left, q.left) and isSameTree(p.right, q.right)

# %% 177 Symmetric Tree
def isSymmetric(root):
    def mirror(a, b):
        if not a or not b:
            return a is b
        return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)

    return not root or mirror(root.left, root.right)

# %% 178 Path Sum
def hasPathSum(root, targetSum):
    if not root:
        return False
    if not root.left and not root.right:
        return root.val == targetSum
    rest = targetSum - root.val
    return hasPathSum(root.left, rest) or hasPathSum(root.right, rest)

# %% 179 Balanced Binary Tree
def isBalanced(root):
    def height(node):
        if not node:
            return 0
        left, right = height(node.left), height(node.right)
        if left < 0 or right < 0 or abs(left - right) > 1:
            return -1  # unbalanced somewhere below
        return 1 + max(left, right)

    return height(root) >= 0

# %% 180 Subtree of Another Tree
def isSubtree(root, subRoot):
    def same(a, b):
        if not a or not b:
            return a is b
        return a.val == b.val and same(a.left, b.left) and same(a.right, b.right)

    if not root:
        return not subRoot
    return same(root, subRoot) or isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)

# %% 181 Average of Levels in Binary Tree
def averageOfLevels(root):
    result, level = [], [root] if root else []
    while level:
        result.append(sum(n.val for n in level) / len(level))
        level = [child for n in level for child in (n.left, n.right) if child]
    return result

# %% 182 Minimum Absolute Difference in BST
def getMinimumDifference(root):
    previous, best = None, float("inf")

    def visit(node):
        nonlocal previous, best
        if not node:
            return
        visit(node.left)
        if previous is not None:  # in-order visits values in sorted order
            best = min(best, node.val - previous)
        previous = node.val
        visit(node.right)

    visit(root)
    return best

# %% 183 Convert Sorted Array to Binary Search Tree
def sortedArrayToBST(nums):
    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi))

    return build(0, len(nums) - 1)

# %% 184 Count Complete Tree Nodes
def countNodes(root):
    if not root:
        return 0
    left, right = root, root
    left_height = right_height = 0
    while left:
        left, left_height = left.left, left_height + 1
    while right:
        right, right_height = right.right, right_height + 1
    if left_height == right_height:
        return 2 ** left_height - 1  # a perfect tree
    return 1 + countNodes(root.left) + countNodes(root.right)

# %% 185 Count Good Nodes in Binary Tree
def goodNodes(root):
    def count(node, highest):
        if not node:
            return 0
        best = max(highest, node.val)
        return (node.val >= highest) + count(node.left, best) + count(node.right, best)

    return count(root, float("-inf"))

# %% 186 Binary Tree Zigzag Level Order Traversal
def zigzagLevelOrder(root):
    result, level = [], [root] if root else []
    while level:
        values = [n.val for n in level]
        result.append(values[::-1] if len(result) % 2 else values)
        level = [child for n in level for child in (n.left, n.right) if child]
    return result

# %% 187 Sum Root to Leaf Numbers
def sumNumbers(root):
    def walk(node, number):
        if not node:
            return 0
        number = number * 10 + node.val
        if not node.left and not node.right:
            return number
        return walk(node.left, number) + walk(node.right, number)

    return walk(root, 0)

# %% 188 Lowest Common Ancestor of a Binary Tree
def lowestCommonAncestor(root, p, q):
    if root in (None, p, q):
        return root
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    return root if left and right else left or right

# %% 189 Flatten Binary Tree to Linked List
def flatten(root):
    while root:
        if root.left:
            tail = root.left
            while tail.right:
                tail = tail.right
            tail.right = root.right  # hang the right side after the left
            root.right, root.left = root.left, None
        root = root.right

# %% 190 Construct Binary Tree from Inorder and Postorder Traversal
def buildTree(inorder, postorder):
    where = {value: i for i, value in enumerate(inorder)}
    values = list(postorder)

    def build(lo, hi):
        if lo > hi:
            return None
        node = TreeNode(values.pop())  # postorder ends with the root
        mid = where[node.val]
        node.right = build(mid + 1, hi)
        node.left = build(lo, mid - 1)
        return node

    return build(0, len(inorder) - 1)

# %% 191 Populating Next Right Pointers in Each Node II
def connect(root):
    node = root
    while node:
        dummy = tail = TreeNode()
        while node:  # walk this level, linking the next one
            for child in (node.left, node.right):
                if child:
                    tail.next = tail = child
            node = getattr(node, "next", None)
        node = getattr(dummy, "next", None)
    return root

# %% 192 Binary Search Tree Iterator
class BSTIterator:
    def __init__(self, root):
        self.stack = []
        self._push_left(root)

    def _push_left(self, node):
        while node:
            self.stack.append(node)
            node = node.left

    def next(self):
        node = self.stack.pop()
        self._push_left(node.right)
        return node.val

    def hasNext(self):
        return bool(self.stack)

# %% 193 Construct Quad Tree
class Node:
    def __init__(self, val, isLeaf, topLeft=None, topRight=None, bottomLeft=None, bottomRight=None):
        self.val, self.isLeaf = val, isLeaf
        self.topLeft, self.topRight = topLeft, topRight
        self.bottomLeft, self.bottomRight = bottomLeft, bottomRight

def construct(grid):
    def build(r, c, size):
        if size == 1:
            return Node(grid[r][c], True)
        half = size // 2
        parts = [build(r, c, half), build(r, c + half, half), build(r + half, c, half), build(r + half, c + half, half)]
        if all(p.isLeaf and p.val == parts[0].val for p in parts):
            return Node(parts[0].val, True)
        return Node(1, False, *parts)

    return build(0, 0, len(grid))
