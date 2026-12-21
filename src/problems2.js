// Problems 16-30.
// args: how each argument is built before your function gets it ("list" = ListNode, "tree" = TreeNode).
// out: how your return value is turned back into plain data for comparing.
// adapter "cycle": the test gives [values, pos] and your function gets a list whose tail links back to index pos.
const LIST_NOTE = [
  "ListNode is already defined for you (you don't need to write it):",
  "  class ListNode { val: number; next: ListNode | null }",
  "  new ListNode(val?, next?)"
];
const TREE_NOTE = [
  "TreeNode is already defined for you (you don't need to write it):",
  "  class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null }",
  "  new TreeNode(val?, left?, right?)",
  "Trees in the examples are written level by level, with null for a missing child."
];

const PROBLEMS_B = [
{
  lc: 206, slug: "reverse-linked-list", title: "Reverse Linked List", diff: "Easy", pattern: "Linked List",
  fn: "reverseList", params: "head: ListNode | null", ret: "ListNode | null", def: "null",
  note: LIST_NOTE, args: ["list"], out: "list",
  desc: [
    "Given the `head` of a singly linked list, reverse the list and return the new head."
  ],
  ex: [
    ["head = [1,2,3,4,5]", "[5,4,3,2,1]"],
    ["head = [1,2]", "[2,1]"],
    ["head = []", "[]"]
  ],
  cons: ["0 <= number of nodes <= 5000", "-5000 <= Node.val <= 5000"],
  tests: [
    [[[1,2,3,4,5]], [5,4,3,2,1]],
    [[[1,2]], [2,1]],
    [[[]], []],
    [[[7]], [7]],
    [[[1,1,2]], [2,1,1]]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Walk the list once with two references: `prev` (the part already reversed) and `curr`. For each node, remember its `next`, point it back at `prev`, then step both forward. When `curr` runs out, `prev` is the new head.",
  ans: `const reverseList = (head: ListNode | null): ListNode | null => {
    let prev: ListNode | null = null;
    let curr = head;

    while (curr) {
        const next = curr.next;  // remember the rest of the list
        curr.next = prev;        // flip this node's pointer
        prev = curr;
        curr = next;
    }
    return prev;
};`
},
{
  lc: 21, slug: "merge-two-sorted-lists", title: "Merge Two Sorted Lists", diff: "Easy", pattern: "Linked List",
  fn: "mergeTwoLists", params: "list1: ListNode | null, list2: ListNode | null", ret: "ListNode | null", def: "null",
  note: LIST_NOTE, args: ["list", "list"], out: "list",
  desc: [
    "You get the heads of two linked lists, each sorted in ascending order. Merge them into one sorted list by linking their nodes together, and return its head."
  ],
  ex: [
    ["list1 = [1,2,4], list2 = [1,3,4]", "[1,1,2,3,4,4]"],
    ["list1 = [], list2 = []", "[]"],
    ["list1 = [], list2 = [0]", "[0]"]
  ],
  cons: ["0 <= nodes in each list <= 50", "-100 <= Node.val <= 100", "Both lists are sorted ascending."],
  tests: [
    [[[1,2,4], [1,3,4]], [1,1,2,3,4,4]],
    [[[], []], []],
    [[[], [0]], [0]],
    [[[5], [1,2,3]], [1,2,3,5]],
    [[[1,3,5], [2,4,6]], [1,2,3,4,5,6]],
    [[[-3,0], [-2,10]], [-3,-2,0,10]]
  ],
  time: "O(n + m)", space: "O(1)",
  idea: "Start from a dummy node so you never have to special-case the head. Repeatedly attach the smaller of the two front nodes and advance that list. When one list runs out, attach the rest of the other.",
  ans: `const mergeTwoLists = (list1: ListNode | null, list2: ListNode | null): ListNode | null => {
    const dummy = new ListNode();
    let tail = dummy;

    while (list1 && list2) {
        if (list1.val <= list2.val) {
            tail.next = list1;
            list1 = list1.next;
        } else {
            tail.next = list2;
            list2 = list2.next;
        }
        tail = tail.next;
    }
    tail.next = list1 ?? list2;   // whatever is left is already sorted
    return dummy.next;
};`
},
{
  lc: 141, slug: "linked-list-cycle", title: "Linked List Cycle", diff: "Easy", pattern: "Linked List",
  fn: "hasCycle", params: "head: ListNode | null", ret: "boolean", def: "false",
  note: LIST_NOTE, adapter: "cycle", inNames: ["head", "pos"],
  desc: [
    "Given the `head` of a linked list, return `true` if some node's `next` pointer leads back to an earlier node, forming a cycle.",
    "In the examples, `pos` is the index the last node links back to (`-1` means no cycle). Your function only receives `head`. Bonus: use O(1) extra memory."
  ],
  ex: [
    ["head = [3,2,0,-4], pos = 1", "true", "the last node links back to the node at index 1"],
    ["head = [1,2], pos = 0", "true"],
    ["head = [1], pos = -1", "false"]
  ],
  cons: ["0 <= number of nodes <= 10^4", "-10^5 <= Node.val <= 10^5"],
  tests: [
    [[[3,2,0,-4], 1], true],
    [[[1,2], 0], true],
    [[[1], -1], false],
    [[[], -1], false],
    [[[1,2,3,4,5], -1], false],
    [[[1], 0], true],
    [[[1,2,3,4,5,6], 5], true]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Floyd's tortoise and hare: move `slow` one step and `fast` two steps at a time. Without a cycle, `fast` reaches the end. With one, `fast` laps `slow` and the two meet.",
  ans: `const hasCycle = (head: ListNode | null): boolean => {
    let slow = head, fast = head;

    while (fast && fast.next) {
        slow = slow!.next;
        fast = fast.next.next;
        if (slow === fast) return true;
    }
    return false;
};`
},
{
  lc: 19, slug: "remove-nth-node-from-end-of-list", title: "Remove Nth Node From End of List", diff: "Medium", pattern: "Linked List",
  fn: "removeNthFromEnd", params: "head: ListNode | null, n: number", ret: "ListNode | null", def: "null",
  note: LIST_NOTE, args: ["list", ""], out: "list",
  desc: [
    "Given the `head` of a linked list, remove the `n`th node counting from the end, and return the head.",
    "Try to do it in a single pass."
  ],
  ex: [
    ["head = [1,2,3,4,5], n = 2", "[1,2,3,5]"],
    ["head = [1], n = 1", "[]"],
    ["head = [1,2], n = 1", "[1]"]
  ],
  cons: ["1 <= number of nodes <= 30", "1 <= n <= number of nodes"],
  tests: [
    [[[1,2,3,4,5], 2], [1,2,3,5]],
    [[[1], 1], []],
    [[[1,2], 1], [1]],
    [[[1,2], 2], [2]],
    [[[1,2,3], 3], [2,3]],
    [[[10,20,30,40], 1], [10,20,30]]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Use two pointers with a gap of `n` nodes between them, both starting at a dummy node before the head. Move them together until the front one hits the last node; the back one now sits just before the node to remove, so skip over it.",
  ans: `const removeNthFromEnd = (head: ListNode | null, n: number): ListNode | null => {
    const dummy = new ListNode(0, head);
    let front: ListNode = dummy, back: ListNode = dummy;

    for (let i = 0; i < n; i++) front = front.next!;   // open a gap of n
    while (front.next) {
        front = front.next;
        back = back.next!;
    }
    back.next = back.next!.next;   // skip the nth node from the end
    return dummy.next;
};`
},
{
  lc: 226, slug: "invert-binary-tree", title: "Invert Binary Tree", diff: "Easy", pattern: "Trees",
  fn: "invertTree", params: "root: TreeNode | null", ret: "TreeNode | null", def: "null",
  note: TREE_NOTE, args: ["tree"], out: "tree",
  desc: [
    "Given the `root` of a binary tree, mirror it by swapping every node's left and right children, and return the root."
  ],
  ex: [
    ["root = [4,2,7,1,3,6,9]", "[4,7,2,9,6,3,1]"],
    ["root = [2,1,3]", "[2,3,1]"],
    ["root = []", "[]"]
  ],
  cons: ["0 <= number of nodes <= 100", "-100 <= Node.val <= 100"],
  tests: [
    [[[4,2,7,1,3,6,9]], [4,7,2,9,6,3,1]],
    [[[2,1,3]], [2,3,1]],
    [[[]], []],
    [[[1]], [1]],
    [[[1,2]], [1,null,2]],
    [[[1,null,2]], [1,2]],
    [[[1,2,3,4,null,null,5]], [1,3,2,5,null,null,4]]
  ],
  time: "O(n)", space: "O(h), h = tree height (recursion)",
  idea: "Recursion: an empty tree stays empty. Otherwise invert the left and right subtrees, then swap them. Every node is visited once.",
  ans: `const invertTree = (root: TreeNode | null): TreeNode | null => {
    if (!root) return null;
    const left = invertTree(root.left);
    const right = invertTree(root.right);
    root.left = right;
    root.right = left;
    return root;
};`
},
{
  lc: 104, slug: "maximum-depth-of-binary-tree", title: "Maximum Depth of Binary Tree", diff: "Easy", pattern: "Trees",
  fn: "maxDepth", params: "root: TreeNode | null", ret: "number", def: "0",
  note: TREE_NOTE, args: ["tree"],
  desc: [
    "Given the `root` of a binary tree, return its maximum depth: the number of nodes on the longest path from the root down to a leaf."
  ],
  ex: [
    ["root = [3,9,20,null,null,15,7]", "3"],
    ["root = [1,null,2]", "2"]
  ],
  cons: ["0 <= number of nodes <= 10^4", "-100 <= Node.val <= 100"],
  tests: [
    [[[3,9,20,null,null,15,7]], 3],
    [[[1,null,2]], 2],
    [[[]], 0],
    [[[0]], 1],
    [[[1,2,3,4,null,null,5,6]], 4],
    [[[1,2,null,3,null,4,null,5]], 5]
  ],
  time: "O(n)", space: "O(h)",
  idea: "The depth of a tree is 1 (for the root) plus the larger depth of its two subtrees. An empty tree has depth 0.",
  ans: `const maxDepth = (root: TreeNode | null): number => {
    if (!root) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
};`
},
{
  lc: 102, slug: "binary-tree-level-order-traversal", title: "Binary Tree Level Order Traversal", diff: "Medium", pattern: "Trees",
  fn: "levelOrder", params: "root: TreeNode | null", ret: "number[][]", def: "[]",
  note: TREE_NOTE, args: ["tree"],
  desc: [
    "Given the `root` of a binary tree, return its values level by level: one list per level, each read from left to right."
  ],
  ex: [
    ["root = [3,9,20,null,null,15,7]", "[[3],[9,20],[15,7]]"],
    ["root = [1]", "[[1]]"],
    ["root = []", "[]"]
  ],
  cons: ["0 <= number of nodes <= 2000", "-1000 <= Node.val <= 1000"],
  tests: [
    [[[3,9,20,null,null,15,7]], [[3],[9,20],[15,7]]],
    [[[1]], [[1]]],
    [[[]], []],
    [[[1,2,3,4,null,null,5]], [[1],[2,3],[4,5]]],
    [[[1,null,2,null,3]], [[1],[2],[3]]]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Breadth-first search with a queue. At the start of each round, the queue holds exactly one level: take that many nodes off, record their values, and add their children for the next round.",
  ans: `const levelOrder = (root: TreeNode | null): number[][] => {
    const result: number[][] = [];
    let level: TreeNode[] = root ? [root] : [];

    while (level.length > 0) {
        result.push(level.map(node => node.val));
        const next: TreeNode[] = [];
        for (const node of level) {
            if (node.left) next.push(node.left);
            if (node.right) next.push(node.right);
        }
        level = next;
    }
    return result;
};`
},
{
  lc: 98, slug: "validate-binary-search-tree", title: "Validate Binary Search Tree", diff: "Medium", pattern: "Trees",
  fn: "isValidBST", params: "root: TreeNode | null", ret: "boolean", def: "false",
  note: TREE_NOTE, args: ["tree"],
  desc: [
    "Given the `root` of a binary tree, return `true` if it's a valid binary search tree.",
    "In a valid BST, every value in a node's left subtree is strictly smaller than the node, every value in its right subtree is strictly larger, and both subtrees are valid BSTs too."
  ],
  ex: [
    ["root = [2,1,3]", "true"],
    ["root = [5,1,4,null,null,3,6]", "false", "4 is in 5's right subtree but is smaller than 5"]
  ],
  cons: ["1 <= number of nodes <= 10^4", "-2^31 <= Node.val <= 2^31 - 1"],
  tests: [
    [[[2,1,3]], true],
    [[[5,1,4,null,null,3,6]], false],
    [[[5,4,6,null,null,3,7]], false],
    [[[2,2,2]], false],
    [[[1]], true],
    [[[0,-1]], true],
    [[[10,5,15,null,null,6,20]], false],
    [[[3,1,5,0,2,4,6]], true],
    [[[2147483647]], true],
    [[[1,1]], false]
  ],
  time: "O(n)", space: "O(h)",
  idea: "Checking only a node against its direct children misses deeper mistakes. Instead pass down the allowed range: going left, the node's value becomes the new upper limit; going right, it becomes the new lower limit. Every value must fall strictly inside its range.",
  ans: `const isValidBST = (root: TreeNode | null): boolean => {
    const check = (node: TreeNode | null, low: number, high: number): boolean => {
        if (!node) return true;
        if (node.val <= low || node.val >= high) return false;
        return check(node.left, low, node.val) && check(node.right, node.val, high);
    };
    return check(root, -Infinity, Infinity);
};`
},
{
  lc: 56, slug: "merge-intervals", title: "Merge Intervals", diff: "Medium", pattern: "Intervals",
  fn: "merge", params: "intervals: number[][]", ret: "number[][]", def: "[]",
  desc: [
    "Given an array of intervals where `intervals[i] = [start, end]`, merge every group of overlapping intervals and return the resulting non-overlapping intervals.",
    "Intervals that only touch, like `[1,4]` and `[4,5]`, count as overlapping. The result can be in any order."
  ],
  ex: [
    ["intervals = [[1,3],[2,6],[8,10],[15,18]]", "[[1,6],[8,10],[15,18]]"],
    ["intervals = [[1,4],[4,5]]", "[[1,5]]"]
  ],
  cons: ["1 <= intervals.length <= 10^4", "0 <= start <= end <= 10^4"],
  cmp: "sort",
  tests: [
    [[[[1,3],[2,6],[8,10],[15,18]]], [[1,6],[8,10],[15,18]]],
    [[[[1,4],[4,5]]], [[1,5]]],
    [[[[1,4],[0,4]]], [[0,4]]],
    [[[[1,4],[2,3]]], [[1,4]]],
    [[[[1,4]]], [[1,4]]],
    [[[[4,7],[1,4]]], [[1,7]]],
    [[[[1,2],[3,4],[5,6]]], [[1,2],[3,4],[5,6]]],
    [[[[2,3],[4,5],[6,7],[8,9],[1,10]]], [[1,10]]]
  ],
  time: "O(n log n)", space: "O(n)",
  idea: "Sort by start. Then each interval either overlaps the last one you kept (its start is at most that one's end), in which case you stretch the kept interval's end, or it starts a new interval.",
  ans: `const merge = (intervals: number[][]): number[][] => {
    intervals.sort((a, b) => a[0] - b[0]);
    const result: number[][] = [];

    for (const [start, end] of intervals) {
        const last = result[result.length - 1];
        if (last && start <= last[1]) {
            last[1] = Math.max(last[1], end);   // overlaps: extend
        } else {
            result.push([start, end]);          // gap: new interval
        }
    }
    return result;
};`
},
{
  lc: 200, slug: "number-of-islands", title: "Number of Islands", diff: "Medium", pattern: "Graphs",
  fn: "numIslands", params: "grid: string[][]", ret: "number", def: "0",
  desc: [
    "You get a grid where `\"1\"` is land and `\"0\"` is water. Return the number of islands.",
    "An island is a group of land cells joined horizontally or vertically (not diagonally). Everything outside the grid is water."
  ],
  ex: [
    ["grid = [[\"1\",\"1\",\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"0\",\"0\"]]", "1"],
    ["grid = [[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"0\",\"0\",\"1\",\"0\",\"0\"],[\"0\",\"0\",\"0\",\"1\",\"1\"]]", "3"]
  ],
  cons: ["1 <= rows, cols <= 300", "grid[i][j] is \"0\" or \"1\""],
  tests: [
    [[[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]], 1],
    [[[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]], 3],
    [[[["0"]]], 0],
    [[[["1"]]], 1],
    [[[["1","0","1"],["0","1","0"],["1","0","1"]]], 5],
    [[[["1","1","1"],["0","1","0"],["1","1","1"]]], 1],
    [[[["1","0","1","1","0","1","1"]]], 3]
  ],
  time: "O(rows × cols)", space: "O(rows × cols) worst case for the recursion",
  idea: "Scan every cell. When you find land, count one island and flood it: a DFS that turns that cell and all connected land into water, so you never count it again.",
  ans: `const numIslands = (grid: string[][]): number => {
    const rows = grid.length, cols = grid[0].length;

    const sink = (r: number, c: number): void => {
        if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== "1") return;
        grid[r][c] = "0";              // mark as visited
        sink(r + 1, c);
        sink(r - 1, c);
        sink(r, c + 1);
        sink(r, c - 1);
    };

    let islands = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === "1") {
                islands++;
                sink(r, c);
            }
        }
    }
    return islands;
};`
},
{
  lc: 207, slug: "course-schedule", title: "Course Schedule", diff: "Medium", pattern: "Graphs",
  fn: "canFinish", params: "numCourses: number, prerequisites: number[][]", ret: "boolean", def: "false",
  desc: [
    "There are `numCourses` courses numbered `0` to `numCourses - 1`. Each pair `[a, b]` in `prerequisites` means you must take course `b` before course `a`.",
    "Return `true` if you can finish every course. That's only impossible when the prerequisites form a cycle."
  ],
  ex: [
    ["numCourses = 2, prerequisites = [[1,0]]", "true", "take 0, then 1"],
    ["numCourses = 2, prerequisites = [[1,0],[0,1]]", "false", "each course needs the other first"]
  ],
  cons: ["1 <= numCourses <= 2000", "0 <= prerequisites.length <= 5000", "All pairs are unique."],
  tests: [
    [[2, [[1,0]]], true],
    [[2, [[1,0],[0,1]]], false],
    [[1, []], true],
    [[3, [[1,0],[2,1]]], true],
    [[3, [[0,1],[1,2],[2,0]]], false],
    [[4, [[1,0],[2,0],[3,1],[3,2]]], true],
    [[5, [[1,4],[2,4],[3,1],[3,2]]], true],
    [[3, [[1,0],[1,2],[0,1]]], false]
  ],
  time: "O(V + E)", space: "O(V + E)",
  idea: "Kahn's topological sort. Count how many prerequisites each course still waits on. Start with every course that waits on nothing, and each time you take one, lower the count of the courses that depend on it. If you manage to take all of them, there's no cycle.",
  ans: `const canFinish = (numCourses: number, prerequisites: number[][]): boolean => {
    const unlocks: number[][] = Array.from({ length: numCourses }, () => []);
    const waitingOn = new Array<number>(numCourses).fill(0);

    for (const [course, pre] of prerequisites) {
        unlocks[pre].push(course);
        waitingOn[course]++;
    }

    const ready: number[] = [];
    for (let c = 0; c < numCourses; c++) if (waitingOn[c] === 0) ready.push(c);

    let taken = 0;
    while (ready.length > 0) {
        const c = ready.pop()!;
        taken++;
        for (const next of unlocks[c]) {
            if (--waitingOn[next] === 0) ready.push(next);
        }
    }
    return taken === numCourses;
};`
},
{
  lc: 39, slug: "combination-sum", title: "Combination Sum", diff: "Medium", pattern: "Backtracking",
  fn: "combinationSum", params: "candidates: number[], target: number", ret: "number[][]", def: "[]",
  desc: [
    "Given an array of distinct positive integers `candidates` and a `target`, return every unique combination of candidates that adds up to `target`.",
    "You may use the same number as many times as you like. Two combinations are the same if they use the same numbers the same number of times. Any order is fine."
  ],
  ex: [
    ["candidates = [2,3,6,7], target = 7", "[[2,2,3],[7]]"],
    ["candidates = [2,3,5], target = 8", "[[2,2,2,2],[2,3,3],[3,5]]"],
    ["candidates = [2], target = 1", "[]"]
  ],
  cons: ["1 <= candidates.length <= 30", "2 <= candidates[i] <= 40, all distinct", "1 <= target <= 40"],
  cmp: "groups",
  tests: [
    [[[2,3,6,7], 7], [[2,2,3],[7]]],
    [[[2,3,5], 8], [[2,2,2,2],[2,3,3],[3,5]]],
    [[[2], 1], []],
    [[[1], 2], [[1,1]]],
    [[[8,7,4,3], 11], [[3,4,4],[3,8],[4,7]]],
    [[[3,5,8], 11], [[3,3,5],[3,8]]],
    [[[5], 5], [[5]]]
  ],
  time: "O(n^(t/m)) roughly, t = target, m = smallest candidate", space: "O(t/m) for the recursion",
  idea: "Backtracking. Build a combination one number at a time, only ever choosing candidates at or after the current index, so the same combination is never built in two orders. Record it when the remaining target hits 0, and stop a branch when it goes below 0.",
  ans: `const combinationSum = (candidates: number[], target: number): number[][] => {
    const result: number[][] = [];
    const combo: number[] = [];

    const explore = (start: number, remaining: number): void => {
        if (remaining === 0) {
            result.push([...combo]);
            return;
        }
        for (let i = start; i < candidates.length; i++) {
            if (candidates[i] > remaining) continue;
            combo.push(candidates[i]);
            explore(i, remaining - candidates[i]);  // i, not i + 1: reuse allowed
            combo.pop();
        }
    };

    explore(0, target);
    return result;
};`
},
{
  lc: 70, slug: "climbing-stairs", title: "Climbing Stairs", diff: "Easy", pattern: "Dynamic Programming",
  fn: "climbStairs", params: "n: number", ret: "number", def: "0",
  desc: [
    "You're climbing a staircase with `n` steps. Each move climbs either 1 or 2 steps.",
    "In how many distinct ways can you reach the top?"
  ],
  ex: [
    ["n = 2", "2", "1+1 or 2"],
    ["n = 3", "3", "1+1+1, 1+2 or 2+1"]
  ],
  cons: ["1 <= n <= 45"],
  tests: [
    [[1], 1],
    [[2], 2],
    [[3], 3],
    [[4], 5],
    [[5], 8],
    [[10], 89],
    [[20], 10946],
    [[45], 1836311903]
  ],
  time: "O(n)", space: "O(1)",
  idea: "Your last move onto step `n` came from step `n-1` or step `n-2`, so ways(n) = ways(n-1) + ways(n-2): the Fibonacci numbers. Build up from the bottom keeping only the last two values. Plain recursion without memoising is far too slow for n = 45.",
  ans: `const climbStairs = (n: number): number => {
    let oneBack = 1, twoBack = 1;   // ways(1), ways(0)

    for (let i = 2; i <= n; i++) {
        const ways = oneBack + twoBack;
        twoBack = oneBack;
        oneBack = ways;
    }
    return oneBack;
};`
},
{
  lc: 198, slug: "house-robber", title: "House Robber", diff: "Medium", pattern: "Dynamic Programming",
  fn: "rob", params: "nums: number[]", ret: "number", def: "0",
  desc: [
    "Houses stand in a row and `nums[i]` is the money in house `i`. Robbing two houses that are next to each other sets off the alarm.",
    "Return the most money you can take without robbing two neighbours."
  ],
  ex: [
    ["nums = [1,2,3,1]", "4", "houses 0 and 2: 1 + 3"],
    ["nums = [2,7,9,3,1]", "12", "houses 0, 2 and 4: 2 + 9 + 1"]
  ],
  cons: ["1 <= nums.length <= 100", "0 <= nums[i] <= 400"],
  tests: [
    [[[1,2,3,1]], 4],
    [[[2,7,9,3,1]], 12],
    [[[5]], 5],
    [[[2,1]], 2],
    [[[2,1,1,2]], 4],
    [[[0,0,0]], 0],
    [[[6,7,1,30,8,2,4]], 41]
  ],
  time: "O(n)", space: "O(1)",
  idea: "At each house you either skip it (keep the best so far) or rob it (its money plus the best from two houses back). best(i) = max(best(i-1), best(i-2) + nums[i]). Only the last two values are needed.",
  ans: `const rob = (nums: number[]): number => {
    let prev = 0;   // best up to house i-1
    let prev2 = 0;  // best up to house i-2

    for (const money of nums) {
        const best = Math.max(prev, prev2 + money);
        prev2 = prev;
        prev = best;
    }
    return prev;
};`
},
{
  lc: 322, slug: "coin-change", title: "Coin Change", diff: "Medium", pattern: "Dynamic Programming",
  fn: "coinChange", params: "coins: number[], amount: number", ret: "number", def: "0",
  desc: [
    "Given coin values `coins` and a total `amount`, return the fewest coins that add up to exactly `amount`. You have unlimited coins of each value.",
    "Return `-1` if no combination works, and `0` when `amount` is 0."
  ],
  ex: [
    ["coins = [1,2,5], amount = 11", "3", "5 + 5 + 1"],
    ["coins = [2], amount = 3", "-1"],
    ["coins = [1], amount = 0", "0"]
  ],
  cons: ["1 <= coins.length <= 12", "1 <= coins[i] <= 2^31 - 1", "0 <= amount <= 10^4"],
  tests: [
    [[[1,2,5], 11], 3],
    [[[2], 3], -1],
    [[[1], 0], 0],
    [[[1], 1], 1],
    [[[2,5,10,1], 27], 4],
    [[[3,7], 5], -1],
    [[[1,3,4], 6], 2],
    [[[186,419,83,408], 6249], 20]
  ],
  time: "O(amount × coins)", space: "O(amount)",
  idea: "Greedy (always take the biggest coin) fails, for example 6 with [1,3,4]. Instead build a table where `dp[a]` is the fewest coins for amount `a`: for each coin `c`, `dp[a] = min(dp[a], dp[a - c] + 1)`. Start with `dp[0] = 0` and everything else unreachable.",
  ans: `const coinChange = (coins: number[], amount: number): number => {
    const dp = new Array<number>(amount + 1).fill(Infinity);
    dp[0] = 0;

    for (let a = 1; a <= amount; a++) {
        for (const c of coins) {
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        }
    }
    return dp[amount] === Infinity ? -1 : dp[amount];
};`
}
];


