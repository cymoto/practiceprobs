# recursion-dp | Recursion, memoization and DP tables

## Memoization with a Map

Top-down dynamic programming caches the answer for each input. A `Map` declared outside the recursive helper (a closure) holds the cache. When the state has more than one number, join them into a string key, because array keys don't work (they compare by reference).

```java
Map<Integer, Long> memo = new HashMap<>();
long climb(int n) {
    if (n <= 1) return 1;
    if (memo.containsKey(n)) return memo.get(n);
    long ways = climb(n - 1) + climb(n - 2);
    memo.put(n, ways);
    return ways;
}
```

```ts
const climbStairs = (stepCount: number): number => {
    const memo = new Map<number, number>();
    const waysFrom = (step: number): number => {
        if (step <= 1) return 1;
        const cached = memo.get(step);
        if (cached !== undefined) return cached;    // 0 would be a real answer, so compare to undefined
        const ways = waysFrom(step - 1) + waysFrom(step - 2);
        memo.set(step, ways);
        return ways;
    };
    return waysFrom(stepCount);
};
console.log(climbStairs(10));   // 89

// Two-number state: unique paths in a grid, with a "row,column" key
const uniquePaths = (rows: number, columns: number): number => {
    const memo = new Map<string, number>();
    const pathsFrom = (row: number, column: number): number => {
        if (row === rows - 1 || column === columns - 1) return 1;
        const key = `${row},${column}`;
        if (memo.has(key)) return memo.get(key)!;
        const paths = pathsFrom(row + 1, column) + pathsFrom(row, column + 1);
        memo.set(key, paths);
        return paths;
    };
    return pathsFrom(0, 0);
};
console.log(uniquePaths(3, 7));   // 28
```

## Bottom-up tables

Bottom-up DP is the same as in Java, once you create the table correctly. Fill with `Infinity` for "minimum" problems and `-Infinity` for "maximum" ones, and remember the 2D array trap: build rows with `Array.from`.

```ts
// Coin Change: fewest coins to make the amount
const coinChange = (coins: number[], amount: number): number => {
    const fewest = new Array<number>(amount + 1).fill(Infinity);
    fewest[0] = 0;
    for (let total = 1; total <= amount; total++) {
        for (const coin of coins) {
            if (coin <= total) fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
        }
    }
    return fewest[amount] === Infinity ? -1 : fewest[amount];
};
console.log(coinChange([1, 2, 5], 11));   // 3
console.log(coinChange([2], 3));          // -1

// Longest Common Subsequence: a 2D table with an extra row and column of zeros
const longestCommonSubsequence = (first: string, second: string): number => {
    const table = Array.from({ length: first.length + 1 }, () => new Array<number>(second.length + 1).fill(0));
    for (let i = 1; i <= first.length; i++) {
        for (let j = 1; j <= second.length; j++) {
            table[i][j] = first[i - 1] === second[j - 1]
                ? table[i - 1][j - 1] + 1
                : Math.max(table[i - 1][j], table[i][j - 1]);
        }
    }
    return table[first.length][second.length];
};
console.log(longestCommonSubsequence("abcde", "ace"));   // 3
```

## Backtracking: copy the path when you save it

Backtracking builds a `path` array, saves it when it's complete, and undoes each choice with `pop`. The one TypeScript-specific trap is the same as in Java: when you save the path, save a **copy** (`[...path]`), or every saved result will be the same array, emptied at the end.

```ts
const subsets = (nums: number[]): number[][] => {
    const results: number[][] = [];
    const path: number[] = [];
    const choose = (start: number): void => {
        results.push([...path]);           // a copy! results.push(path) would be a bug
        for (let i = start; i < nums.length; i++) {
            path.push(nums[i]);            // choose
            choose(i + 1);                 // explore
            path.pop();                    // un-choose
        }
    };
    choose(0);
    return results;
};
console.log(subsets([1, 2, 3]));   // [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]

const permutations = (nums: number[]): number[][] => {
    const results: number[][] = [];
    const used = new Array<boolean>(nums.length).fill(false);
    const path: number[] = [];
    const build = (): void => {
        if (path.length === nums.length) { results.push([...path]); return; }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true; path.push(nums[i]);
            build();
            used[i] = false; path.pop();
        }
    };
    build();
    return results;
};
console.log(permutations([1, 2, 3]).length);   // 6
```

## How deep can recursion go?

JavaScript engines allow roughly 10,000 nested calls before throwing `RangeError: Maximum call stack size exceeded`, the equivalent of Java's `StackOverflowError`. The exact limit depends on the engine and how much each call stores, and it's often lower inside a Web Worker, which is where this page's Run button runs your code. That's enough for trees with balanced depth and most memoized DP, but a recursive DFS down a 100,000-node linked list or a long path in a graph can crash. When depth can be that large, use an explicit stack.

```ts
const depth = (n: number): number => {
    return n === 0 ? 0 : 1 + depth(n - 1);
};
console.log(depth(1000));       // 1000: fine

try {
    depth(1_000_000);
} catch (error) {
    console.log((error as Error).name, (error as Error).message);
    // RangeError Maximum call stack size exceeded
}

// The same DFS with an explicit stack never overflows
const sumWithStack = (values: number[]): number => {
    const stack = [...values];
    let total = 0;
    while (stack.length > 0) total += stack.pop()!;
    return total;
};
console.log(sumWithStack(Array.from({ length: 1_000_000 }, () => 1)));   // 1000000
```

# graphs | Graphs and union-find

## Building an adjacency list

Edge lists come as `number[][]`. Build an adjacency list with `Array.from` so each node gets its own array (not `fill([])`, which would share one array).

```java
List<List<Integer>> graph = new ArrayList<>();
for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
for (int[] e : edges) { graph.get(e[0]).add(e[1]); graph.get(e[1]).add(e[0]); }
```

```ts
const nodeCount = 5;
const edges = [[0, 1], [1, 2], [3, 4]];

const graph: number[][] = Array.from({ length: nodeCount }, () => []);
for (const [from, to] of edges) {
    graph[from].push(to);
    graph[to].push(from);   // undirected: add both directions
}
console.log(graph);   // [[1], [0, 2], [1], [4], [3]]

// Counting connected components with DFS
const visited = new Array<boolean>(nodeCount).fill(false);
const visitAll = (node: number): void => {
    visited[node] = true;
    for (const next of graph[node]) if (!visited[next]) visitAll(next);
};
let components = 0;
for (let node = 0; node < nodeCount; node++) {
    if (!visited[node]) { components++; visitAll(node); }
}
console.log(components);   // 2
```

## Graphs with string names

When nodes are names (course names, airports, words), use a `Map` from name to a list of neighbours.

```ts
const flights = [["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "ATL"]];
const routes = new Map<string, string[]>();
for (const [from, to] of flights) {
    if (!routes.has(from)) routes.set(from, []);
    routes.get(from)!.push(to);
}
console.log(routes.get("JFK"));        // ["SFO", "ATL"]
console.log(routes.get("ATL") ?? []);  // []: no outgoing flights
```

## Topological sort (Course Schedule)

A **topological sort** puts the courses in an order where every course comes after the courses it requires. Here's how it works:

- Count, for each course, how many required courses it is still waiting on (`waitingOn`).
- Every course with a count of 0 can be taken now, so it goes in the `ready` queue.
- Taking a course lowers the count of each course it unlocks. Any count that reaches 0 joins the queue.
- If some courses never reach 0, they require each other in a circle (a cycle), so you can't finish them all.

This method is called Kahn's algorithm. The head-pointer queue keeps it O(V + E), where V is the number of courses and E the number of prerequisites.

```ts
const canFinish = (courseCount: number, prerequisites: number[][]): boolean => {
    const unlocks: number[][] = Array.from({ length: courseCount }, () => []);
    const waitingOn = new Array<number>(courseCount).fill(0);
    for (const [course, required] of prerequisites) {
        unlocks[required].push(course);
        waitingOn[course]++;
    }
    const ready: number[] = [];
    for (let course = 0; course < courseCount; course++) if (waitingOn[course] === 0) ready.push(course);
    for (let head = 0; head < ready.length; head++) {
        for (const next of unlocks[ready[head]]) {
            waitingOn[next]--;
            if (waitingOn[next] === 0) ready.push(next);
        }
    }
    return ready.length === courseCount;   // every course was taken
};
console.log(canFinish(2, [[1, 0]]));           // true
console.log(canFinish(2, [[1, 0], [0, 1]]));   // false: a cycle
```

## Union-find

Union-find (also called disjoint set union) keeps track of which items are in the same group, and joins two groups quickly. Use it for "are these connected?" questions, like Number of Provinces or Redundant Connection.

Each item points to a parent item, stored in the `parent` array. Following the parents up always ends at one item per group, called the **root**, and two items are in the same group when they reach the same root. `union` joins two groups by pointing one root at the other, always the smaller group under the bigger one. Inside `find`, the line marked "path halving" makes each item skip one level up as it walks, so later walks are shorter.

```ts
class UnionFind {
    private parent: number[];
    private size: number[];
    count: number;   // number of separate groups

    constructor(n: number) {
        this.parent = Array.from({ length: n }, (_, i) => i);   // each node is its own parent
        this.size = new Array<number>(n).fill(1);
        this.count = n;
    }

    find(node: number): number {
        while (this.parent[node] !== node) {
            this.parent[node] = this.parent[this.parent[node]];   // path halving
            node = this.parent[node];
        }
        return node;
    }

    union(a: number, b: number): boolean {
        let rootA = this.find(a), rootB = this.find(b);
        if (rootA === rootB) return false;                          // already joined
        if (this.size[rootA] < this.size[rootB]) [rootA, rootB] = [rootB, rootA];
        this.parent[rootB] = rootA;
        this.size[rootA] += this.size[rootB];
        this.count--;
        return true;
    }
}

const groups = new UnionFind(5);
groups.union(0, 1);
groups.union(1, 2);
groups.union(3, 4);
console.log(groups.count);                        // 2
console.log(groups.find(2) === groups.find(0));   // true
console.log(groups.union(0, 2));                  // false: a redundant edge
```

# searching | Binary search and two pointers

## Binary search

Binary search looks just like Java. The one thing to remember is to round the midpoint down with `Math.floor`, because `/` doesn't do integer division.

```ts
const binarySearch = (sorted: number[], target: number): number => {
    let low = 0, high = sorted.length - 1;
    while (low <= high) {
        const middle = Math.floor((low + high) / 2);   // must round!
        if (sorted[middle] === target) return middle;
        if (sorted[middle] < target) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
};
console.log(binarySearch([1, 3, 5, 7, 9], 7));   // 3
console.log(binarySearch([1, 3, 5, 7, 9], 4));   // -1

// lowerBound returns the first index whose value is at least target: the place where
// target would be inserted to keep the array sorted. For [1, 3, 5, 7] and 4, that's 2.
// If every value is smaller, it returns the array's length. Java's Arrays.binarySearch
// reports the same position for a missing value, but encoded as -(position) - 1.
const lowerBound = (sorted: number[], target: number): number => {
    let low = 0, high = sorted.length;
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (sorted[middle] < target) low = middle + 1;
        else high = middle;
    }
    return low;
};
console.log(lowerBound([1, 3, 5, 7], 4));   // 2
console.log(lowerBound([1, 3, 5, 7], 8));   // 4
```

## Two pointers and sliding windows

These look the same as Java too. A sliding window over a string usually pairs two indexes with a `Map` or a `Set`.

```ts
const lengthOfLongestSubstring = (text: string): number => {
    const lastSeenAt = new Map<string, number>();
    let windowStart = 0, longest = 0;
    for (let windowEnd = 0; windowEnd < text.length; windowEnd++) {
        const character = text[windowEnd];
        const previous = lastSeenAt.get(character);
        if (previous !== undefined && previous >= windowStart) windowStart = previous + 1;
        lastSeenAt.set(character, windowEnd);
        longest = Math.max(longest, windowEnd - windowStart + 1);
    }
    return longest;
};
console.log(lengthOfLongestSubstring("abcabcbb"));   // 3
console.log(lengthOfLongestSubstring("pwwkew"));     // 3

const twoSumSorted = (sorted: number[], target: number): [number, number] | null => {
    let left = 0, right = sorted.length - 1;
    while (left < right) {
        const sum = sorted[left] + sorted[right];
        if (sum === target) return [left, right];
        if (sum < target) left++;
        else right--;
    }
    return null;
};
console.log(twoSumSorted([2, 7, 11, 15], 9));   // [0, 1]
```

## Prefix sums

A prefix sum array has one more slot than the input. Build it with a loop, or with `reduce` if you like.

```ts
const nums = [3, 1, 4, 1, 5];
const prefix = new Array<number>(nums.length + 1).fill(0);
for (let i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
console.log(prefix);                    // [0, 3, 4, 8, 9, 14]

const rangeSum = (from: number, to: number) => prefix[to + 1] - prefix[from];   // inclusive
console.log(rangeSum(1, 3));            // 6 (1 + 4 + 1)

// Subarray Sum Equals K: count prefix sums seen so far
const subarraySum = (values: number[], k: number): number => {
    const seenPrefixCounts = new Map<number, number>([[0, 1]]);
    let runningSum = 0, matches = 0;
    for (const value of values) {
        runningSum += value;
        matches += seenPrefixCounts.get(runningSum - k) ?? 0;
        seenPrefixCounts.set(runningSum, (seenPrefixCounts.get(runningSum) ?? 0) + 1);
    }
    return matches;
};
console.log(subarraySum([1, 1, 1], 2));   // 2
```

## A sorted array instead of TreeSet

Java's `TreeMap` and `TreeSet` keep keys sorted and answer "smallest key at least x" (`ceiling`) or "largest key at most x" (`floor`) in O(log n). JavaScript has nothing like them. The usual substitute is a **sorted array** with binary search: finding is O(log n), but inserting with `splice` shifts items, so it's O(n). That's fine up to around 10^4 inserts. Past that, either sort everything once up front if all the values are known, or use a heap when you only need the smallest or largest item.

```ts
// First index whose value is >= target (the same lowerBound as above)
const lowerBound = (sorted: number[], target: number): number => {
    let low = 0, high = sorted.length;
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (sorted[middle] < target) low = middle + 1;
        else high = middle;
    }
    return low;
};

class SortedList {
    private values: number[] = [];

    add(value: number): void {
        this.values.splice(lowerBound(this.values, value), 0, value);   // insert in order: O(n)
    }

    remove(value: number): boolean {
        const index = lowerBound(this.values, value);
        if (this.values[index] !== value) return false;
        this.values.splice(index, 1);
        return true;
    }

    // Smallest value >= target, like TreeSet.ceiling. undefined if none.
    ceiling(target: number): number | undefined {
        return this.values[lowerBound(this.values, target)];
    }

    // Largest value <= target, like TreeSet.floor. undefined if none.
    floor(target: number): number | undefined {
        return this.values[lowerBound(this.values, target + 1) - 1];   // assumes whole numbers
    }

    get size(): number { return this.values.length; }
}

const sortedList = new SortedList();
for (const value of [5, 1, 9, 3]) sortedList.add(value);
console.log(sortedList.ceiling(4), sortedList.floor(4));   // 5 3
console.log(sortedList.ceiling(10), sortedList.floor(0));  // undefined undefined
sortedList.remove(5);
console.log(sortedList.ceiling(4), sortedList.size);       // 9 3
```

# grids | Grids and matrices

## Moving around a grid safely

Grid problems need the four (or eight) neighbours of a cell. Keep the moves in a `directions` array and check the bounds before reading, because reading outside the grid doesn't throw: `grid[-1]` is `undefined`, and `grid[-1][0]` then crashes with a `TypeError`.

Optional chaining gives a short bounds-safe read, `grid[row]?.[column]`. `?.[ ]` is optional chaining with brackets: if `grid[row]` doesn't exist, the whole expression gives `undefined` instead of crashing. It guards the row, and a column that's out of range simply gives `undefined`. It's handy, but an explicit `inside` check is clearer in an interview.

```ts
const grid = [
    [1, 2, 3],
    [4, 5, 6],
];
const rows = grid.length, columns = grid[0].length;
const directions: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];   // up, down, left, right

const neighbours = (row: number, column: number): number[] => {
    const values: number[] = [];
    for (const [rowStep, columnStep] of directions) {
        const nextRow = row + rowStep, nextColumn = column + columnStep;
        const inside = nextRow >= 0 && nextRow < rows && nextColumn >= 0 && nextColumn < columns;
        if (inside) values.push(grid[nextRow][nextColumn]);
    }
    return values;
};
console.log(neighbours(0, 0));          // [4, 2]
console.log(neighbours(1, 1));          // [2, 4, 6]

console.log(grid[-1]?.[0]);             // undefined, no crash
console.log(grid[0]?.[7]);              // undefined
```

## Transpose and rotate

Transposing swaps rows and columns. With `map`, it's one line: for each column index, collect that column from every row. Rotating a square matrix 90 degrees clockwise is a transpose followed by reversing each row. LeetCode's Rotate Image wants it **in place**, so swap cells instead of building a new matrix.

```ts
const matrix = [
    [1, 2, 3],
    [4, 5, 6],
];
const transposed = matrix[0].map((_, column) => matrix.map(row => row[column]));
console.log(transposed);   // [[1, 4], [2, 5], [3, 6]]

const rotateInPlace = (square: number[][]): void => {
    const size = square.length;
    for (let row = 0; row < size; row++) {
        for (let column = row + 1; column < size; column++) {
            [square[row][column], square[column][row]] = [square[column][row], square[row][column]];
        }
    }
    for (const row of square) row.reverse();
};
const image = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
rotateInPlace(image);
console.log(image);        // [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
```

## Spiral order with four boundaries

Spiral Matrix is all about bookkeeping. Four variables mark the rows and columns not yet visited, and each pass walks one edge and moves that boundary inward.

```ts
const spiralOrder = (matrix: number[][]): number[] => {
    const result: number[] = [];
    let top = 0, bottom = matrix.length - 1;
    let left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (let column = left; column <= right; column++) result.push(matrix[top][column]);
        top++;
        for (let row = top; row <= bottom; row++) result.push(matrix[row][right]);
        right--;
        if (top <= bottom) {
            for (let column = right; column >= left; column--) result.push(matrix[bottom][column]);
            bottom--;
        }
        if (left <= right) {
            for (let row = bottom; row >= top; row--) result.push(matrix[row][left]);
            left++;
        }
    }
    return result;
};
console.log(spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));   // [1, 2, 3, 6, 9, 8, 7, 4, 5]
```

# complexity | Hidden costs that cause timeouts

## Operations that look cheap but aren't

Most of the time, TypeScript code has the same complexity as the Java you'd write. These are the places where a short line hides a loop.

| Code | Cost | Better choice |
|---|---|---|
| `array.shift()`, `array.unshift(x)` | O(n) | A head index, or a deque |
| `array.includes(x)`, `indexOf`, `find` inside a loop | O(n) each | Put the items in a `Set` or `Map` first |
| `array.splice(i, 1)` inside a loop | O(n) each | `filter` once, or swap with the last item and `pop` |
| `[...array]`, `slice()`, `concat` | O(n), makes a copy | Pass indexes instead of copying sub-arrays |
| `Math.max(...array)` | O(n), and crashes on huge arrays | A loop, or `reduce` |
| `Object.keys(obj).length` | O(n), builds an array | Use a `Map` and its `size` |
| `JSON.stringify(state)` as a key | O(size of state) | Build a short string key yourself |
| `string.split("")`, `[...string]` | O(n), makes an array | Index with `text[i]` when you only read |
| `array.sort()` without a compare function | Wrong for numbers | `sort((a, b) => a - b)` |
| `text.slice(i)` inside recursion | O(n) per call | Pass a start index |

```ts
// Slow: copies the rest of the array on every call, O(n^2) overall
const sumSlow = (values: number[]): number => {
    return values.length === 0 ? 0 : values[0] + sumSlow(values.slice(1));
};

// Fast: pass an index instead, O(n)
const sumFast = (values: number[], index = 0): number => {
    return index === values.length ? 0 : values[index] + sumFast(values, index + 1);
};

const data = Array.from({ length: 3000 }, (_, i) => i);
let started = performance.now();
sumSlow(data);
console.log("slice version ms:", Math.round(performance.now() - started));
started = performance.now();
sumFast(data);
console.log("index version ms:", Math.round(performance.now() - started));
```

## Removing from the middle in O(1)

When the order of items doesn't matter, you can remove any item in O(1): copy the last item into its place and `pop`. That's how "Insert Delete GetRandom O(1)" works.

```ts
class RandomizedSet {
    private values: number[] = [];
    private indexOf = new Map<number, number>();

    insert(value: number): boolean {
        if (this.indexOf.has(value)) return false;
        this.indexOf.set(value, this.values.length);
        this.values.push(value);
        return true;
    }

    remove(value: number): boolean {
        const index = this.indexOf.get(value);
        if (index === undefined) return false;
        const last = this.values[this.values.length - 1];
        this.values[index] = last;          // move the last item into the hole
        this.indexOf.set(last, index);
        this.values.pop();
        this.indexOf.delete(value);
        return true;
    }

    getRandom(): number {
        return this.values[Math.floor(Math.random() * this.values.length)];
    }
}

const randomSet = new RandomizedSet();
randomSet.insert(1); randomSet.insert(2); randomSet.insert(3);
console.log(randomSet.remove(2), randomSet.remove(2));   // true false
console.log([1, 3].includes(randomSet.getRandom()));     // true
```

## Random numbers

`Math.random()` gives a decimal from 0 (included) to 1 (excluded), like Java's `Math.random()`. For a random index or integer, multiply and round down.

```ts
const randomIndex = (length: number) => Math.floor(Math.random() * length);
const randomBetween = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));   // inclusive
console.log(randomIndex(10) < 10, randomBetween(5, 6) >= 5);   // true true
```

# leetcode-signatures | Reading LeetCode's TypeScript signatures

## What the starter code tells you

LeetCode's TypeScript starter is a function with typed parameters and a return type. A few patterns repeat:

- `nums: number[]` is an `int[]` or a `List<Integer>`. `matrix: number[][]` is an `int[][]`.
- `s: string` is a `String`. There are no `char[]` inputs: problems that give Java a `char[]` give TypeScript a `string[]` of one-letter strings.
- `head: ListNode | null` and `root: TreeNode | null` mean the input can be empty. Return `null` for an empty answer.
- A return type of `void` with a comment like "Do not return anything, modify nums in-place instead" means you must change the array you were given. Reassigning the parameter (`nums = sorted`) does nothing, because the caller still holds the old array. Change its items instead.
- Design problems give you a `class` with method stubs, and the tests call `new` and then each method.

```ts
/**
 Do not return anything, modify nums in-place instead.
 */
const moveZeroes = (nums: number[]): void => {
    let writeAt = 0;
    for (const value of nums) {
        if (value !== 0) nums[writeAt++] = value;
    }
    nums.fill(0, writeAt);   // fill the rest with zeros
};
const input = [0, 1, 0, 3, 12];
moveZeroes(input);
console.log(input);   // [1, 3, 12, 0, 0]

const sortInPlaceWrong = (nums: number[]): void => {
    nums = [...nums].sort((a, b) => a - b);   // only changes the local variable!
};
const sortInPlaceRight = (nums: number[]): void => {
    nums.sort((a, b) => a - b);               // changes the array the caller has
};
const first = [3, 1, 2], second = [3, 1, 2];
sortInPlaceWrong(first);
sortInPlaceRight(second);
console.log(first, second);   // [3, 1, 2] [1, 2, 3]
```

## Returning char arrays and matrices

When a problem says "modify the board in place" on a `string[][]`, assign one-letter strings into the cells. When it asks for a reversed string as a `string[]`, swap in place.

```ts
const reverseString = (characters: string[]): void => {
    let left = 0, right = characters.length - 1;
    while (left < right) {
        [characters[left], characters[right]] = [characters[right], characters[left]];
        left++;
        right--;
    }
};
const letters = ["h", "e", "l", "l", "o"];
reverseString(letters);
console.log(letters);   // ["o", "l", "l", "e", "h"]
```

## LeetCode's TypeScript settings

LeetCode doesn't compile TypeScript exactly the way this page does. Its help page on language environments lists the settings, and these are the ones that matter:

- **Strict null checks are off.** LeetCode compiles with `--strict false`, so it won't complain when you use a `ListNode | null` without checking it. Your code still crashes at run time if the value is null, so write the checks anyway. This page is stricter, which is good practice.
- **It type-checks against ES2024.** Newer features that are fine here, like the Set methods `union` and `intersection`, fail to compile there. `toSorted`, `at`, `findLast` and `Object.groupBy` are fine on both.
- **A type error is a compile error.** A submission that doesn't type-check never runs.
- **Extra libraries are available without importing them**: lodash as `_`, and from datastructures-js the `PriorityQueue`, `MinPriorityQueue`, `MaxPriorityQueue`, `Queue` and `Deque` classes (and a few more you import by hand). Real interviews and other sites usually don't have them, so the hand-written versions on this page are worth knowing.

## Testing your code with LeetCode-style input

LeetCode writes a tree as a level-order array with `null` for missing children, like `[3, 9, 20, null, null, 15, 7]`. These helpers turn that format into real nodes and back, so you can test a solution on this page's Playground, or anywhere else, with the same input LeetCode shows. (On this page the Playground already has `ListNode` and `TreeNode`. Elsewhere, paste the two classes from the Linked lists and trees topic first.)

```ts
const buildTree = (values: (number | null)[]): TreeNode | null => {
    if (values.length === 0 || values[0] === null) return null;
    const root = new TreeNode(values[0]);
    const waiting: TreeNode[] = [root];   // nodes whose children come next
    let head = 0, index = 1;
    while (index < values.length) {
        const parent = waiting[head++];
        const leftValue = values[index++];
        if (leftValue !== null && leftValue !== undefined) {
            parent.left = new TreeNode(leftValue);
            waiting.push(parent.left);
        }
        const rightValue = values[index++];
        if (rightValue !== null && rightValue !== undefined) {
            parent.right = new TreeNode(rightValue);
            waiting.push(parent.right);
        }
    }
    return root;
};

const treeToArray = (root: TreeNode | null): (number | null)[] => {
    const result: (number | null)[] = [];
    const queue: (TreeNode | null)[] = [root];
    for (let head = 0; head < queue.length; head++) {
        const node = queue[head];
        result.push(node === null ? null : node.val);
        if (node !== null) queue.push(node.left, node.right);
    }
    while (result.length > 0 && result[result.length - 1] === null) result.pop();   // trim trailing nulls
    return result;
};

const buildList = (values: number[]): ListNode | null => {
    let head: ListNode | null = null;
    for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
    return head;
};

// A tiny test runner: compare with JSON.stringify and print PASS or FAIL
const check = (name: string, actual: unknown, expected: unknown): void => {
    const passed = JSON.stringify(actual) === JSON.stringify(expected);
    if (passed) console.log("PASS", name);
    else console.log("FAIL", name, "expected", JSON.stringify(expected), "got", JSON.stringify(actual));
};

const maxDepth = (node: TreeNode | null): number => {
    return node === null ? 0 : 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
};

const tree = buildTree([3, 9, 20, null, null, 15, 7]);
check("round trip", treeToArray(tree), [3, 9, 20, null, null, 15, 7]);
check("max depth", maxDepth(tree), 3);
check("empty tree", maxDepth(buildTree([])), 0);
check("list", buildList([1, 2])?.next?.val, 2);
```

# cheat-sheet | Java to TypeScript cheat sheet

## Collections

| Java | TypeScript |
|---|---|
| `int[] a = new int[n]` | `const a = new Array<number>(n).fill(0)` |
| `int[][] g = new int[r][c]` | `Array.from({ length: r }, () => new Array<number>(c).fill(0))` |
| `a.length` | `a.length` |
| `list.add(x)` / `list.get(i)` / `list.size()` | `a.push(x)` / `a[i]` / `a.length` |
| `list.remove(list.size() - 1)` | `a.pop()` |
| `list.add(0, x)` / `list.remove(0)` | `a.unshift(x)` / `a.shift()` (both O(n)) |
| `list.remove(i)` / `list.add(i, x)` | `a.splice(i, 1)` / `a.splice(i, 0, x)` |
| `Arrays.copyOfRange(a, l, r)` | `a.slice(l, r)` |
| `list.contains(x)` / `indexOf(x)` | `a.includes(x)` / `a.indexOf(x)` |
| `Arrays.sort(a)` (ints) | `a.sort((x, y) => x - y)` |
| `list.sort(cmp)` | `a.sort(cmp)` |
| `Collections.reverse(list)` | `a.reverse()` |
| `Arrays.fill(a, v)` | `a.fill(v)` |
| `Arrays.toString(a)` | `console.log(a)` or `a.join(", ")` |
| `new HashMap<K, V>()` | `new Map<K, V>()` |
| `put` / `get` / `containsKey` / `remove` / `size()` | `set` / `get` / `has` / `delete` / `size` |
| `getOrDefault(k, 0)` | `m.get(k) ?? 0` |
| `merge(k, 1, Integer::sum)` | `m.set(k, (m.get(k) ?? 0) + 1)` |
| `entrySet()` / `keySet()` / `values()` | `for (const [k, v] of m)` / `m.keys()` / `m.values()` |
| `new HashSet<>()` / `add` / `contains` | `new Set()` / `add` / `has` |
| `Deque` as a stack: `push` / `pop` / `peek` | `push` / `pop` / `a[a.length - 1]` |
| `Queue`: `offer` / `poll` | `push` / an index that moves forward |
| `PriorityQueue` | Write a heap (see Heaps), or sort |
| `TreeMap` / `TreeSet` | No equivalent: see "A sorted array instead of TreeSet" |

## Language

| Java | TypeScript |
|---|---|
| `int`, `long`, `double` | `number` |
| `char c = s.charAt(i)` | `const c = s[i]` (a string) |
| `c - 'a'` | `c.charCodeAt(0) - 97` |
| `(char) (c + 1)` | `String.fromCharCode(c.charCodeAt(0) + 1)` |
| `a / b` (ints) | `Math.trunc(a / b)` (or `Math.floor` for non-negative numbers) |
| `Integer.MAX_VALUE` / `MIN_VALUE` | `Infinity` / `-Infinity` |
| `long` math past 2^53 (about 9×10^15) | `bigint`: `10n ** 20n` |
| `s.equals(t)` | `s === t` |
| `s1.compareTo(s2)` | `s1 < s2 ? -1 : s1 > s2 ? 1 : 0` (`localeCompare` uses language rules, not character codes) |
| `StringBuilder` | `+=` or an array of parts and `join("")` |
| `String.valueOf(n)` / `Integer.parseInt(s)` | `String(n)` / `Number(s)` |
| `x -> x * 2` | `x => x * 2` |
| `for (int x : arr)` | `for (const x of arr)` |
| `int... values` | `...values: number[]` |
| `final` | `const` (or `readonly` on a field) |
| `null` | `null` or `undefined` |
| `obj == null ? d : obj` | `obj ?? d` |
| `obj != null ? obj.f : null` | `obj?.f` |
| `instanceof` + cast | `typeof x === "string"`, or `x instanceof Cls` |
| Overloaded methods | Optional parameters or union types |
| `private` field | `private` (compile-time) or `#field` (run time) |
