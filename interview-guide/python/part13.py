# %% 167 Add Two Numbers
def addTwoNumbers(l1, l2):
    dummy = tail = ListNode()
    carry = 0
    while l1 or l2 or carry:
        carry += (l1.val if l1 else 0) + (l2.val if l2 else 0)
        carry, digit = divmod(carry, 10)
        tail.next = tail = ListNode(digit)
        l1, l2 = l1 and l1.next, l2 and l2.next
    return dummy.next

# %% 168 Reorder List
def reorderList(head):
    if not head:
        return
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    second, previous = slow.next, None
    slow.next = None
    while second:  # reverse the back half
        second.next, previous, second = previous, second, second.next
    first = head
    while previous:  # weave the halves together
        next_first, next_second = first.next, previous.next
        first.next, previous.next = previous, next_first
        first, previous = next_first, next_second

# %% 169 Copy List with Random Pointer
class Node:
    def __init__(self, val, next=None, random=None):
        self.val, self.next, self.random = val, next, random

def copyRandomList(head):
    copies, node = {None: None}, head
    while node:
        copies[node] = Node(node.val)
        node = node.next
    node = head
    while node:
        copies[node].next = copies[node.next]
        copies[node].random = copies[node.random]
        node = node.next
    return copies[head]

# %% 170 Reverse Linked List II
def reverseBetween(head, left, right):
    dummy = before = ListNode(0, head)
    for _ in range(left - 1):
        before = before.next
    tail = before.next
    for _ in range(right - left):  # move the next node to the front
        moved = tail.next
        tail.next = moved.next
        moved.next = before.next
        before.next = moved
    return dummy.next

# %% 171 Remove Duplicates from Sorted List II
def deleteDuplicates(head):
    dummy = previous = ListNode(0, head)
    while head:
        if head.next and head.next.val == head.val:
            value = head.val
            while head and head.val == value:
                head = head.next
            previous.next = head
        else:
            previous, head = head, head.next
    return dummy.next

# %% 172 Rotate List
def rotateRight(head, k):
    if not head:
        return head
    tail, length = head, 1
    while tail.next:
        tail, length = tail.next, length + 1
    tail.next = head  # close the ring
    for _ in range(length - k % length):
        tail = tail.next
    head, tail.next = tail.next, None
    return head

# %% 173 Partition List
def partition(head, x):
    less = small = ListNode()
    more = large = ListNode()
    while head:
        if head.val < x:
            small.next = small = head
        else:
            large.next = large = head
        head = head.next
    large.next = None
    small.next = more.next
    return less.next

# %% 174 Sort List
def sortList(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    a, b = sortList(head), sortList(second)
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next

# %% 175 Reverse Nodes in k-Group
def reverseKGroup(head, k):
    dummy = group_before = ListNode(0, head)
    while True:
        last = group_before
        for _ in range(k):
            last = last.next
            if not last:
                return dummy.next  # fewer than k left
        after, previous, node = last.next, last.next, group_before.next
        while node is not after:
            node.next, previous, node = previous, node, node.next
        first = group_before.next
        group_before.next = last
        group_before = first
