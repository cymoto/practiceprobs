# classes | Classes

## Classes look a lot like Java

TypeScript classes have fields, a `constructor`, methods, `static` members, `extends`, `implements` and `public`/`private`/`protected`. The main differences: members are public by default, every field and method is reached through `this.` inside the class (you can't leave `this` out), and there is only one constructor.

```java
public class Counter {
    private int count = 0;
    private final String name;
    public Counter(String name) { this.name = name; }
    public void increment() { count++; }
    public int getCount() { return count; }
}
```

```ts
class Counter {
    private count = 0;                  // field with a starting value
    private readonly name: string;      // readonly is like final

    constructor(name: string) {
        this.name = name;
    }

    increment(): void {
        this.count++;                   // "this." is required, unlike Java
    }

    getCount(): number {
        return this.count;
    }
}

const clicks = new Counter("clicks");
clicks.increment();
clicks.increment();
console.log(clicks.getCount());   // 2
```

## Constructor parameter properties

Putting `private`, `public` or `readonly` in front of a constructor parameter declares the field **and** assigns it, which saves a lot of typing. LeetCode's design problems (LRU Cache, Min Stack) often start this way.

```ts
class Rectangle {
    constructor(public readonly width: number, public readonly height: number) {}

    area(): number {
        return this.width * this.height;
    }
}

const box = new Rectangle(3, 4);
console.log(box.width, box.area());   // 3 12
```

## Getters, static members and #private

A `get` accessor is called like a property, with no parentheses, which is how `Map.size` and `array.length` feel. `static` works as in Java. A name starting with `#` is truly private at run time, while `private` is only checked by the compiler.

```ts
class Temperature {
    static readonly FREEZING = 0;
    #celsius: number;

    constructor(celsius: number) {
        this.#celsius = celsius;
    }

    get fahrenheit(): number {
        return this.#celsius * 9 / 5 + 32;
    }

    static fromFahrenheit(f: number): Temperature {
        return new Temperature((f - 32) * 5 / 9);
    }
}

const warm = new Temperature(25);
console.log(warm.fahrenheit);                          // 77 (no parentheses)
console.log(Temperature.fromFahrenheit(212).fahrenheit); // 212
console.log(Temperature.FREEZING);                     // 0
```

## A design problem: Min Stack

Here is LeetCode's Min Stack in TypeScript, the shape most design problems take. Each push stores the value together with the smallest value so far.

```ts
class MinStack {
    private stack: [value: number, minSoFar: number][] = [];

    push(value: number): void {
        const minSoFar = this.stack.length === 0 ? value : Math.min(value, this.getMin());
        this.stack.push([value, minSoFar]);
    }

    pop(): void {
        this.stack.pop();
    }

    top(): number {
        return this.stack[this.stack.length - 1][0];
    }

    getMin(): number {
        return this.stack[this.stack.length - 1][1];
    }
}

const minStack = new MinStack();
minStack.push(-2);
minStack.push(0);
minStack.push(-3);
console.log(minStack.getMin());   // -3
minStack.pop();
console.log(minStack.top());      // 0
console.log(minStack.getMin());   // -2
```

## Interfaces, abstract classes and no overloading

`implements` and `abstract` work like Java. Method overloading does not: a class can have only one method with a given name. Use optional parameters or union types instead.

```ts
interface Shape {
    area(): number;
}

abstract class NamedShape implements Shape {
    constructor(protected name: string) {}
    abstract area(): number;
    describe(): string {
        return `${this.name} with area ${this.area().toFixed(1)}`;
    }
}

class Circle extends NamedShape {
    constructor(private radius: number) {
        super("circle");
    }
    area(): number {
        return Math.PI * this.radius ** 2;
    }
}

console.log(new Circle(2).describe());   // circle with area 12.6
```

## this inside callbacks

Inside a class method, `this` is the object. In Java, `this::scale` stays attached to its object. In JavaScript, `this.scale` without parentheses hands over the bare function and forgets which object it came from. When `map` later calls it, `this` is `undefined`, and `this.factor` crashes.

An arrow function doesn't have a `this` of its own: it uses the `this` of the method it was written in. So `value => this.scale(value)` calls `scale` on the right object. Wrap the call in an arrow whenever you pass a method to `map`, `sort`, `forEach` and the like.

```ts
class Scaler {
    constructor(private factor: number) {}
    scale(value: number): number {
        return value * this.factor;
    }
    scaleAll(values: number[]): number[] {
        // return values.map(this.scale);         // crashes: this is undefined inside scale
        return values.map(value => this.scale(value));   // the arrow keeps this
    }
}
console.log(new Scaler(3).scaleAll([1, 2]));   // [3, 6]
```

# linked-lists-trees | Linked lists and trees

## The node classes LeetCode gives you

LeetCode defines `ListNode` and `TreeNode` for you, and so does this page, so you don't paste them into a solution. Their fields are `val`, `next`, `left` and `right`, and a missing node is `null`. This is what they look like, so you know what you're working with:

```ts norun
class ListNode {
    val: number
    next: ListNode | null
    constructor(val?: number, next?: ListNode | null) {
        this.val = (val === undefined ? 0 : val)
        this.next = (next === undefined ? null : next)
    }
}

class TreeNode {
    val: number
    left: TreeNode | null
    right: TreeNode | null
    constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
        this.val = (val === undefined ? 0 : val)
        this.left = (left === undefined ? null : left)
        this.right = (right === undefined ? null : right)
    }
}
```

## Building and walking a linked list

To test your own code, build a list from an array and turn it back into an array to print it. The `dummy` head node is the same trick as in Java: it saves you from special-casing an empty list.

```ts
const buildList = (values: number[]): ListNode | null => {
    const dummy = new ListNode(0);
    let tail = dummy;
    for (const value of values) {
        tail.next = new ListNode(value);
        tail = tail.next;
    }
    return dummy.next;
};

const listToArray = (head: ListNode | null): number[] => {
    const values: number[] = [];
    for (let node = head; node !== null; node = node.next) {
        values.push(node.val);
    }
    return values;
};

const reverseList = (head: ListNode | null): ListNode | null => {
    let previous: ListNode | null = null;
    let current = head;
    while (current !== null) {
        const next = current.next;   // remember the rest of the list
        current.next = previous;     // point this node backwards
        previous = current;
        current = next;
    }
    return previous;
};

const list = buildList([1, 2, 3, 4]);
console.log(listToArray(list));                // [1, 2, 3, 4]
console.log(listToArray(reverseList(list)));   // [4, 3, 2, 1]
```

## Fast and slow pointers

On this page the compiler checks for null strictly, so it wants to know `slow` isn't null before you use it. The `!` in `slow!.next` says "trust me": while `fast` is still moving, `slow` is always behind it on a real node. Optional chaining (`fast?.next`) keeps the other checks short.

```ts
const buildCycle = (values: number[], cycleStartsAt: number): ListNode | null => {
    const nodes = values.map(value => new ListNode(value));
    nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? null; });
    if (cycleStartsAt >= 0) nodes[nodes.length - 1].next = nodes[cycleStartsAt];
    return nodes[0] ?? null;
};

const hasCycle = (head: ListNode | null): boolean => {
    let slow = head;
    let fast = head;
    while (fast !== null && fast.next !== null) {
        slow = slow!.next;
        fast = fast.next.next;
        if (slow === fast) return true;   // === compares node references
    }
    return false;
};

console.log(hasCycle(buildCycle([3, 2, 0, -4], 1)));   // true
console.log(hasCycle(buildCycle([1, 2], -1)));         // false

const middleNode = (head: ListNode | null): ListNode | null => {
    let slow = head, fast = head;
    // fast?.next is undefined when fast is null, and null at the end of the list.
    // Both count as false in a while condition, so the loop stops at either.
    while (fast?.next) {
        slow = slow!.next;
        fast = fast.next.next;
    }
    return slow;
};
console.log(middleNode(buildCycle([1, 2, 3, 4, 5], -1))?.val);   // 3
```

## Recursive tree code

Recursive tree functions are almost word for word the Java versions. The base case checks for `null`.

```ts
const tree = new TreeNode(3,
    new TreeNode(9),
    new TreeNode(20, new TreeNode(15), new TreeNode(7)));

const maxDepth = (node: TreeNode | null): number => {
    if (node === null) return 0;
    return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
};

const inorder = (node: TreeNode | null, visit: number[] = []): number[] => {
    if (node === null) return visit;
    inorder(node.left, visit);
    visit.push(node.val);
    inorder(node.right, visit);
    return visit;
};

const invertTree = (node: TreeNode | null): TreeNode | null => {
    if (node === null) return null;
    [node.left, node.right] = [invertTree(node.right), invertTree(node.left)];
    return node;
};

console.log(maxDepth(tree));               // 3
console.log(inorder(tree));                // [9, 3, 15, 20, 7]
console.log(inorder(invertTree(tree)));    // [7, 20, 15, 3, 9]
```

## Level order traversal (BFS on a tree)

The simplest way to go level by level is to keep the current level in an array and build the next level in a new one. That avoids queue operations completely.

```ts
const levelOrder = (root: TreeNode | null): number[][] => {
    const levels: number[][] = [];
    let currentLevel = root === null ? [] : [root];
    while (currentLevel.length > 0) {
        levels.push(currentLevel.map(node => node.val));
        const nextLevel: TreeNode[] = [];
        for (const node of currentLevel) {
            if (node.left !== null) nextLevel.push(node.left);
            if (node.right !== null) nextLevel.push(node.right);
        }
        currentLevel = nextLevel;
    }
    return levels;
};

const sample = new TreeNode(3, new TreeNode(9), new TreeNode(20, new TreeNode(15), new TreeNode(7)));
console.log(levelOrder(sample));   // [[3], [9, 20], [15, 7]]
```

# stacks-queues | Stacks, queues and deques

## A stack is just an array

There's no `Stack` or `ArrayDeque` class. An array already does everything a stack needs, all in O(1): `push` to add, `pop` to remove, and `stack[stack.length - 1]` (or `stack.at(-1)`) to peek.

```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(x);
stack.pop();
stack.peek();
stack.isEmpty();
```

```ts
const stack: number[] = [];
stack.push(1);
stack.push(2);
console.log(stack[stack.length - 1]);   // 2: peek
console.log(stack.at(-1));              // 2: peek, shorter
console.log(stack.pop());               // 2
console.log(stack.length === 0);        // false: isEmpty
console.log(stack.pop(), stack.pop());  // 1 undefined: popping an empty stack doesn't throw
```

## A monotonic stack

Daily Temperatures and "next greater element" problems use a **monotonic stack**. Monotonic just means "always going one way". The stack holds **indexes** (day numbers), and the temperatures at those indexes, read from the bottom of the stack to the top, only go down.

Each new day, pop every waiting index whose temperature is lower than today's: today is the warmer day those days were waiting for, so their answer is the difference in days. Then push today. Peeking with `at(-1)` reads nicely.

```ts
const dailyTemperatures = (temperatures: number[]): number[] => {
    const daysToWait = new Array<number>(temperatures.length).fill(0);
    const waitingDays: number[] = [];   // indexes of days still waiting for a warmer day
    for (let today = 0; today < temperatures.length; today++) {
        while (waitingDays.length > 0 && temperatures[waitingDays.at(-1)!] < temperatures[today]) {
            const earlierDay = waitingDays.pop()!;
            daysToWait[earlierDay] = today - earlierDay;
        }
        waitingDays.push(today);
    }
    return daysToWait;
};
console.log(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]));   // [1, 1, 4, 2, 1, 1, 0, 0]
```

## Queues: why shift is slow

There's no `Queue` class built into JavaScript either. (LeetCode adds one, shown at the end of this item, but it doesn't exist anywhere else.) The tempting version is an array with `push` to enqueue and `shift` to dequeue. It's correct, but `shift` removes the first item by moving **every other item** one step left, so it costs O(n). A BFS that calls `shift` on a big queue becomes O(n^2) and can time out.

The fix is simple: never remove anything. Keep a `head` index that points at the next item to take, and move it forward. The array grows, but each step is O(1).

```java
Queue<Integer> queue = new ArrayDeque<>();
queue.offer(start);
while (!queue.isEmpty()) {
    int node = queue.poll();
}
```

```ts
const graph: number[][] = [[1, 2], [3], [3], []];   // node -> neighbours

// Fine for small inputs: shift is O(n) per call
const slowQueue = [0];
while (slowQueue.length > 0) {
    const node = slowQueue.shift()!;
    // ...
}

// Fast: a head pointer instead of shift
const bfsOrder = (start: number): number[] => {
    const queue = [start];
    const visited = new Set([start]);
    for (let head = 0; head < queue.length; head++) {   // head is "the front of the queue"
        const node = queue[head];
        for (const neighbour of graph[node]) {
            if (!visited.has(neighbour)) {
                visited.add(neighbour);
                queue.push(neighbour);
            }
        }
    }
    return queue;   // the queue array is also the visiting order
};
console.log(bfsOrder(0));   // [0, 1, 2, 3]
```

On LeetCode only, the `datastructures-js` library provides `Queue` and `Deque` classes with no import. Every operation is O(1). They don't exist on this page, in an interview's plain editor, or in a normal TypeScript project, so knowing the head-pointer trick still matters.

```ts norun
// LeetCode only (datastructures-js). Not available on this page.
const queue = new Queue<number>();
queue.enqueue(1);
queue.dequeue();     // removes and returns the front
queue.front();       // peek
queue.size();        // a method here, not a property
queue.isEmpty();

const deque = new Deque<number>();
deque.pushBack(1); deque.pushFront(0);
deque.popFront(); deque.popBack();
deque.front(); deque.back();
```

## BFS with distances on a grid

For shortest paths on a grid, store `[row, column, distance]` tuples in the queue and use a directions array, just as in Java.

```ts
const shortestPath = (grid: number[][]): number => {
    const rows = grid.length, columns = grid[0].length;
    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const visited = Array.from({ length: rows }, () => new Array<boolean>(columns).fill(false));
    const queue: [number, number, number][] = [[0, 0, 0]];
    visited[0][0] = true;

    for (let head = 0; head < queue.length; head++) {
        const [row, column, distance] = queue[head];
        if (row === rows - 1 && column === columns - 1) return distance;
        for (const [rowStep, columnStep] of directions) {
            const nextRow = row + rowStep, nextColumn = column + columnStep;
            const inside = nextRow >= 0 && nextRow < rows && nextColumn >= 0 && nextColumn < columns;
            if (inside && grid[nextRow][nextColumn] === 0 && !visited[nextRow][nextColumn]) {
                visited[nextRow][nextColumn] = true;
                queue.push([nextRow, nextColumn, distance + 1]);
            }
        }
    }
    return -1;   // no path
};

console.log(shortestPath([
    [0, 0, 0],
    [1, 1, 0],
    [0, 0, 0],
]));   // 4
```

## A deque: both ends in O(1)

When you need to add and remove at **both** ends, like Java's `ArrayDeque` with `offerFirst` and `pollLast`, an array is O(n) at the front. Here is a small deque that does both ends in O(1).

It keeps its items in an ordinary array of 8 slots, plus a `head` index that says where the first item is. Adding to the back writes into the slot just after the last item. Adding to the front moves `head` one slot to the left. When `head` would go below 0, it **wraps round** to slot 7, the end of the array, so the items can sit in slots 7, 0 and 1 and are read in that order. The `%` operator does the wrapping. Nothing is ever shifted, which is why both ends are O(1). This idea is called a **circular buffer**. When all 8 slots are full, `grow` copies the items in order into an array twice as big.

```ts
class Deque<T> {
    private items: (T | undefined)[] = new Array(8);
    private head = 0;     // index of the first item
    private count = 0;

    get size(): number { return this.count; }

    pushBack(value: T): void {
        if (this.count === this.items.length) this.grow();
        this.items[(this.head + this.count) % this.items.length] = value;
        this.count++;
    }

    pushFront(value: T): void {
        if (this.count === this.items.length) this.grow();
        this.head = (this.head - 1 + this.items.length) % this.items.length;
        this.items[this.head] = value;
        this.count++;
    }

    popFront(): T | undefined {
        if (this.count === 0) return undefined;
        const value = this.items[this.head];
        this.items[this.head] = undefined;
        this.head = (this.head + 1) % this.items.length;
        this.count--;
        return value;
    }

    popBack(): T | undefined {
        if (this.count === 0) return undefined;
        const index = (this.head + this.count - 1) % this.items.length;
        const value = this.items[index];
        this.items[index] = undefined;
        this.count--;
        return value;
    }

    peekFront(): T | undefined { return this.count === 0 ? undefined : this.items[this.head]; }
    peekBack(): T | undefined {
        return this.count === 0 ? undefined : this.items[(this.head + this.count - 1) % this.items.length];
    }

    private grow(): void {
        const bigger = new Array<T | undefined>(this.items.length * 2);
        for (let i = 0; i < this.count; i++) bigger[i] = this.items[(this.head + i) % this.items.length];
        this.items = bigger;
        this.head = 0;
    }
}

const deque = new Deque<number>();
deque.pushBack(2);
deque.pushBack(3);
deque.pushFront(1);
console.log(deque.popFront(), deque.popBack(), deque.size);   // 1 3 1
```

## Sliding window maximum without a deque class

Sliding Window Maximum uses the same idea at both ends: a **monotonic deque** of indexes whose values go down from front to back, so the front is always the window's maximum. Indexes that slide out of the window leave from the front, and smaller values leave from the back when a bigger value arrives. You don't need the deque class for this: an array of indexes plus a `head` pointer is enough. You remove from the front by moving `head` forward, and from the back with `pop`.

```ts
const maxSlidingWindow = (nums: number[], windowSize: number): number[] => {
    const result: number[] = [];
    const candidates: number[] = [];   // indexes, their values decreasing
    let head = 0;                      // candidates[head] is the front
    for (let i = 0; i < nums.length; i++) {
        if (head < candidates.length && candidates[head] <= i - windowSize) head++;   // left the window
        while (candidates.length > head && nums[candidates[candidates.length - 1]] <= nums[i]) {
            candidates.pop();          // smaller values can never be the max again
        }
        candidates.push(i);
        if (i >= windowSize - 1) result.push(nums[candidates[head]]);
    }
    return result;
};
console.log(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3));   // [3, 3, 5, 5, 6, 7]
```

# heaps | Heaps and priority queues

## There's no PriorityQueue

This is the biggest gap compared with Java: JavaScript has no built-in heap. You have four options, from easiest to most work:

- **Sort instead.** If you only need the k smallest items once, `sort` and `slice` are O(n log n) and usually fast enough.
- **Bucket sort.** When values are small integers (counts, for example), an array of buckets avoids a heap completely. Top K Frequent Elements works well this way.
- **LeetCode's built-in queues.** On LeetCode itself, TypeScript solutions can use `MinPriorityQueue`, `MaxPriorityQueue` and `PriorityQueue` from the `datastructures-js` library without importing anything. They don't exist on this page or in a normal TypeScript project.
- **Write a small heap.** It's about 40 lines and worth knowing by heart. It's below.

```ts norun
// On LeetCode only (datastructures-js). Not available on this page.
const minQueue = new MinPriorityQueue<number>();
minQueue.enqueue(5);
minQueue.dequeue();      // the smallest
minQueue.front();        // peek
minQueue.size();
minQueue.isEmpty();

const byDistance = new PriorityQueue<number[]>((a, b) => a[0] - b[0]);   // compare function
const byFirst = new MinPriorityQueue<[number, number]>(pair => pair[0]); // or a "priority of" function
// Note: size() is a method on these, but a property on the Heap class below.
```

## A small binary heap you can paste

This heap takes a compare function, exactly like `sort` and like Java's `new PriorityQueue<>(comparator)`. The top of the heap is always the item the compare function would sort first. With `(a, b) => a - b`, that's the smallest number (a min-heap). With `(a, b) => b - a`, it's the largest (a max-heap).

The items live in an array. The children of index `i` are at `2i + 1` and `2i + 2`, and its parent is at `floor((i - 1) / 2)`. `push` adds at the end and moves the item up while it's smaller than its parent. `pop` takes the top, moves the last item to the top, and moves it down while a child is smaller.

```java
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>((a, b) -> b - a);
PriorityQueue<int[]> byFirst = new PriorityQueue<>((a, b) -> a[0] - b[0]);
```

```ts
class Heap<T> {
    private items: T[] = [];

    constructor(private compare: (a: T, b: T) => number) {}

    get size(): number { return this.items.length; }

    peek(): T | undefined { return this.items[0]; }

    push(value: T): void {
        this.items.push(value);
        this.moveUp(this.items.length - 1);
    }

    pop(): T | undefined {
        const items = this.items;
        if (items.length === 0) return undefined;
        const top = items[0];
        const last = items.pop()!;
        if (items.length > 0) {
            items[0] = last;
            this.moveDown(0);
        }
        return top;
    }

    private moveUp(index: number): void {
        const items = this.items;
        while (index > 0) {
            const parent = Math.floor((index - 1) / 2);
            if (this.compare(items[index], items[parent]) >= 0) break;
            [items[index], items[parent]] = [items[parent], items[index]];
            index = parent;
        }
    }

    private moveDown(index: number): void {
        const items = this.items;
        while (true) {
            const left = 2 * index + 1, right = left + 1;
            let smallest = index;
            if (left < items.length && this.compare(items[left], items[smallest]) < 0) smallest = left;
            if (right < items.length && this.compare(items[right], items[smallest]) < 0) smallest = right;
            if (smallest === index) return;
            [items[index], items[smallest]] = [items[smallest], items[index]];
            index = smallest;
        }
    }
}

const minHeap = new Heap<number>((a, b) => a - b);
for (const value of [5, 1, 8, 3]) minHeap.push(value);
console.log(minHeap.pop(), minHeap.pop(), minHeap.peek(), minHeap.size);   // 1 3 5 2

const maxHeap = new Heap<number>((a, b) => b - a);
for (const value of [5, 1, 8, 3]) maxHeap.push(value);
console.log(maxHeap.pop());   // 8
```

## Using the heap: Kth Largest and Dijkstra

The heap stores any type. Tuples like `[distance, node]` work with a compare function on the first item.

```ts
// The same Heap class as in the item above, so this example runs on its own.
class Heap<T> {
    private items: T[] = [];

    constructor(private compare: (a: T, b: T) => number) {}

    get size(): number { return this.items.length; }

    peek(): T | undefined { return this.items[0]; }

    push(value: T): void {
        this.items.push(value);
        this.moveUp(this.items.length - 1);
    }

    pop(): T | undefined {
        const items = this.items;
        if (items.length === 0) return undefined;
        const top = items[0];
        const last = items.pop()!;
        if (items.length > 0) {
            items[0] = last;
            this.moveDown(0);
        }
        return top;
    }

    private moveUp(index: number): void {
        const items = this.items;
        while (index > 0) {
            const parent = Math.floor((index - 1) / 2);
            if (this.compare(items[index], items[parent]) >= 0) break;
            [items[index], items[parent]] = [items[parent], items[index]];
            index = parent;
        }
    }

    private moveDown(index: number): void {
        const items = this.items;
        while (true) {
            const left = 2 * index + 1, right = left + 1;
            let smallest = index;
            if (left < items.length && this.compare(items[left], items[smallest]) < 0) smallest = left;
            if (right < items.length && this.compare(items[right], items[smallest]) < 0) smallest = right;
            if (smallest === index) return;
            [items[index], items[smallest]] = [items[smallest], items[index]];
            index = smallest;
        }
    }
}

// Kth largest: keep a min-heap of the k biggest values seen
const findKthLargest = (nums: number[], k: number): number => {
    const biggest = new Heap<number>((a, b) => a - b);
    for (const value of nums) {
        biggest.push(value);
        if (biggest.size > k) biggest.pop();   // drop the smallest
    }
    return biggest.peek()!;
};
console.log(findKthLargest([3, 2, 1, 5, 6, 4], 2));   // 5

// Dijkstra: shortest distances from node 0
const shortestDistances = (nodeCount: number, edges: [number, number, number][]): number[] => {
    const neighbours: [number, number][][] = Array.from({ length: nodeCount }, () => []);
    for (const [from, to, weight] of edges) neighbours[from].push([to, weight]);

    const distance = new Array<number>(nodeCount).fill(Infinity);
    distance[0] = 0;
    const toVisit = new Heap<[number, number]>((a, b) => a[0] - b[0]);   // [distance, node]
    toVisit.push([0, 0]);
    while (toVisit.size > 0) {
        const [distanceSoFar, node] = toVisit.pop()!;
        // This heap can't update an entry in place, so a node can be in it several times.
        // An entry longer than the best distance we've already found is out of date: skip it.
        if (distanceSoFar > distance[node]) continue;
        for (const [next, weight] of neighbours[node]) {
            if (distanceSoFar + weight < distance[next]) {
                distance[next] = distanceSoFar + weight;
                toVisit.push([distance[next], next]);
            }
        }
    }
    return distance;
};
console.log(shortestDistances(4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1]]));   // [0, 3, 1, 4]
```

## Bucket sort instead of a heap

When the "priority" is a count between 0 and n, put each item in the bucket for its count and read the buckets from the top. That's O(n) with no heap at all.

```ts
const topKFrequent = (nums: number[], k: number): number[] => {
    const counts = new Map<number, number>();
    for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1);

    const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
    for (const [value, count] of counts) buckets[count].push(value);

    const result: number[] = [];
    for (let count = buckets.length - 1; count >= 0 && result.length < k; count--) {
        for (const value of buckets[count]) result.push(value);   // not push(...): a bucket can be huge
    }
    return result.slice(0, k);
};
console.log(topKFrequent([1, 1, 1, 2, 2, 3], 2));   // [1, 2]
```

# tries | Tries (prefix trees)

## A trie node with a Map

A trie stores words letter by letter, so all words that share a prefix share a path. Implement Trie, Word Search II and autocomplete problems use one. Each node holds its children, keyed by letter, and a flag that says whether a word ends there. A `Map<string, TrieNode>` keeps the code short and works for any characters.

```ts
class TrieNode {
    children = new Map<string, TrieNode>();
    isEndOfWord = false;
}

class Trie {
    private root = new TrieNode();

    insert(word: string): void {
        let node = this.root;
        for (const letter of word) {
            let child = node.children.get(letter);
            if (child === undefined) {
                child = new TrieNode();
                node.children.set(letter, child);
            }
            node = child;
        }
        node.isEndOfWord = true;
    }

    search(word: string): boolean {
        const node = this.findNode(word);
        return node !== null && node.isEndOfWord;
    }

    startsWith(prefix: string): boolean {
        return this.findNode(prefix) !== null;
    }

    // Follows the letters down the trie; null if the path breaks off
    private findNode(text: string): TrieNode | null {
        let node = this.root;
        for (const letter of text) {
            const child = node.children.get(letter);
            if (child === undefined) return null;
            node = child;
        }
        return node;
    }
}

const trie = new Trie();
trie.insert("apple");
console.log(trie.search("apple"), trie.search("app"), trie.startsWith("app"));   // true false true
trie.insert("app");
console.log(trie.search("app"));   // true
```

## The 26-slot array version

When the input is only lower case letters, an array of 26 children (indexed with `charCodeAt(i) - 97`) is a little faster than a `Map`, like the `TrieNode[] children = new TrieNode[26]` you'd write in Java. Missing children are `null`.

```ts
class LetterTrieNode {
    children: (LetterTrieNode | null)[] = new Array(26).fill(null);
    isEndOfWord = false;
}

const insertWord = (root: LetterTrieNode, word: string): void => {
    let node = root;
    for (let i = 0; i < word.length; i++) {
        const slot = word.charCodeAt(i) - 97;   // 'a' is 97
        node.children[slot] ??= new LetterTrieNode();
        node = node.children[slot]!;
    }
    node.isEndOfWord = true;
};

const countWordsWithPrefix = (root: LetterTrieNode, prefix: string): number => {
    let node: LetterTrieNode | null = root;
    for (let i = 0; i < prefix.length && node !== null; i++) node = node.children[prefix.charCodeAt(i) - 97];
    if (node === null) return 0;
    let total = 0;
    const stack: LetterTrieNode[] = [node];   // walk everything below the prefix
    while (stack.length > 0) {
        const current = stack.pop()!;
        if (current.isEndOfWord) total++;
        for (const child of current.children) if (child !== null) stack.push(child);
    }
    return total;
};

const lettersRoot = new LetterTrieNode();
for (const word of ["car", "card", "care", "dog"]) insertWord(lettersRoot, word);
console.log(countWordsWithPrefix(lettersRoot, "car"));   // 3
console.log(countWordsWithPrefix(lettersRoot, "x"));     // 0
```
