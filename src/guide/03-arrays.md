# arrays | Arrays: ArrayList and int[] in one

## One array type that grows

A TypeScript array is like Java's `ArrayList`: it grows and shrinks as you add and remove items. You also use it everywhere you would use `int[]`. You create one with square brackets, read and write with `array[i]`, and get its size with `array.length` (a property, no parentheses).

```java
int[] fixed = {5, 3, 8};
List<Integer> growing = new ArrayList<>(List.of(5, 3, 8));
growing.add(1);
int size = growing.size();
int first = growing.get(0);
```

```ts
const numbers = [5, 3, 8];
numbers.push(1);              // add to the end
console.log(numbers.length);  // 4
console.log(numbers[0]);      // 5
numbers[1] = 30;              // set by index
console.log(numbers);         // [5, 30, 8, 1]
```

## Reading outside the array gives undefined

Java throws `ArrayIndexOutOfBoundsException`. TypeScript quietly gives you `undefined`, and the bug shows up later as a `NaN` or a wrong answer. Writing past the end is allowed too: it makes the array longer and leaves **holes** (empty slots) in between. Check your bounds yourself.

```ts
const items = [10, 20, 30];
console.log(items[3]);          // undefined, no exception
console.log(items[-1]);         // undefined: negative indexes don't count from the end
console.log(items.at(-1));      // 30: at() does accept negative indexes
console.log(items[3] + 1);      // NaN: undefined + 1

const sparse: number[] = [];
sparse[3] = 7;
console.log(sparse.length);     // 4
console.log(sparse);            // [, , , 7]: three holes, then 7
```

> TypeScript types `items[3]` as `number`, not `number | undefined`, so the compiler won't warn you. That's a deliberate trade-off in the default settings. Neighbours of a grid cell are the usual place this bites: always check `row >= 0 && row < rows` first.

## Making an array of a given size

`new Array(n)` makes an array of `n` empty slots. Call `.fill(value)` to put a value in every slot, like Java's zero-filled `new int[n]` or `Arrays.fill`.

`Array.from({ length: n }, (_, index) => ...)` is the most flexible way, and you'll see it everywhere. It looks strange at first, so here it is piece by piece:

- `{ length: 5 }` is a plain object that only says "five items long".
- `Array.from` walks those five positions and calls your function once for each, passing two arguments: the item (always `undefined` here, since there are no real items) and the index.
- `(_, index) => index * index` is an arrow function, TypeScript's lambda (explained in the functions topic). It returns the value to store at that index.
- `_` is just a name for the first argument, which we ignore. Any name would work. `_` is the convention for "not used".

```java
int[] zeros = new int[5];
boolean[] seen = new boolean[5];
int[] dp = new int[5];
Arrays.fill(dp, Integer.MAX_VALUE);
```

```ts
const zeros = new Array<number>(5).fill(0);              // [0, 0, 0, 0, 0]
const seen = new Array<boolean>(5).fill(false);
const dp = new Array<number>(5).fill(Infinity);
const indexes = Array.from({ length: 5 }, (_, index) => index);       // [0, 1, 2, 3, 4]
const squares = Array.from({ length: 5 }, (_, index) => index * index);
const fromString = Array.from("abc");                   // ["a", "b", "c"]

console.log(zeros, seen, dp, indexes, squares, fromString);
```

## The 2D array trap

This is the most common TypeScript bug in grid and DP problems. `new Array(rows).fill(new Array(cols).fill(0))` looks right, but `fill` puts the **same inner array** in every row, because the inner array is created once and its reference is copied. Changing one row changes all of them. Always build each row separately with `Array.from`.

```java
int[][] grid = new int[3][4];   // Java makes 3 separate rows
```

```ts
// WRONG: every row is the same array
const broken = new Array(3).fill(new Array(4).fill(0));
broken[0][0] = 9;
console.log(broken);   // [[9, 0, 0, 0], [9, 0, 0, 0], [9, 0, 0, 0]]  all rows changed!

// RIGHT: Array.from calls the function once per row, so each row is new
const grid = Array.from({ length: 3 }, () => new Array<number>(4).fill(0));
grid[0][0] = 9;
console.log(grid);     // [[9, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]

// The same trap with lists of lists (adjacency lists, buckets):
const buckets: number[][] = Array.from({ length: 3 }, () => []);
buckets[1].push(42);
console.log(buckets);  // [[], [42], []]

// A DP table with rows + 1 and cols + 1, like Java's new int[m + 1][n + 1]
const m = 2, n = 3;
const table = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
console.log(table.length, table[0].length);   // 3 4
```

## Reading the size of a grid

Problems hand you a grid as `number[][]` or `string[][]`. Get its size once, at the top, with clear names.

```ts
const board: string[][] = [
    ["1", "1", "0"],
    ["0", "1", "0"],
];
const rowCount = board.length;
const columnCount = board[0].length;
console.log(rowCount, columnCount);   // 2 3

// Copying a grid: copy every row, not just the outer array
const boardCopy = board.map(row => [...row]);
boardCopy[0][0] = "X";
console.log(board[0][0], boardCopy[0][0]);   // 1 X
```

## Typed arrays: a real int[]

`Int32Array`, `Float64Array` and `Uint8Array` are fixed-size arrays of one number type, closer to Java's `int[]`, `double[]` and `boolean[]` than a normal array. They start filled with zeros, can't grow, use less memory, and are often faster for big DP tables or sieves. Two details differ from normal arrays: their `sort()` is **numeric** by default, and storing a value that doesn't fit changes it.

`Int32Array` wraps on overflow exactly like Java's `int`, so it's a bad choice for big sums. Use `Float64Array` (it holds normal numbers) when values can grow large.

```ts
const counts = new Int32Array(5);          // like new int[5]: all zeros
counts[2] += 7;
console.log(Array.from(counts));           // [0, 0, 7, 0, 0] (Array.from makes a normal array, which prints nicely)

const unsorted = new Int32Array([10, 9, 1, 100]);
unsorted.sort();                           // numeric by default, unlike normal arrays
console.log(Array.from(unsorted));         // [1, 9, 10, 100]

const wraps = new Int32Array(1);
wraps[0] = 2 ** 31;                        // doesn't fit in 32 bits
console.log(wraps[0]);                     // -2147483648: wrapped, like Java's int

// A sieve of Eratosthenes with a Uint8Array as a boolean[]
const countPrimes = (limit: number): number => {
    const isComposite = new Uint8Array(limit);   // 0 = maybe prime, 1 = not prime
    let primes = 0;
    for (let number = 2; number < limit; number++) {
        if (isComposite[number]) continue;
        primes++;
        for (let multiple = number * number; multiple < limit; multiple += number) isComposite[multiple] = 1;
    }
    return primes;
};
console.log(countPrimes(100));             // 25
```

# add-remove | push, pop, shift and unshift

## Adding and removing at the ends

Four methods add and remove at the ends of an array. All four change the array in place.

| Method | What it does | Returns | Speed |
|---|---|---|---|
| `push(x)` | adds to the end | the new length | O(1) |
| `pop()` | removes from the end | the removed item, or `undefined` if empty | O(1) |
| `unshift(x)` | adds to the front | the new length | O(n): every item moves |
| `shift()` | removes from the front | the removed item, or `undefined` if empty | O(n): every item moves |

```ts
const line = [2, 3];
console.log(line.push(4));      // 3 (the new length, not the array!)
console.log(line);              // [2, 3, 4]
console.log(line.pop());        // 4
console.log(line.unshift(1));   // 3
console.log(line);              // [1, 2, 3]
console.log(line.shift());      // 1
console.log(line);              // [2, 3]

const empty: number[] = [];
console.log(empty.pop());       // undefined: no exception on an empty array

// push takes several items at once
line.push(7, 8, 9);
console.log(line);              // [2, 3, 7, 8, 9]
```

> `push` returns the new length, not the array, so you can't chain it. `return list.push(x)` returns a number, which is a common slip when converting Java code that did `list.add(x); return list;`.

## Emptying and shortening an array

Setting `length` cuts an array down. `array.length = 0` empties it in place, like `list.clear()`.

```ts
const history = [1, 2, 3, 4, 5];
history.length = 3;
console.log(history);   // [1, 2, 3]
history.length = 0;
console.log(history);   // []
```

# slicing | slice versus splice

## slice copies part of an array

`slice(start, end)` returns a **new** array with the items from `start` up to but **not including** `end`, like `Arrays.copyOfRange`. The original array doesn't change. Negative numbers count from the end, and leaving out `end` means "to the end". `slice()` with no arguments copies the whole array.

```java
int[] part = Arrays.copyOfRange(nums, 1, 3);
List<Integer> copy = new ArrayList<>(list);
List<Integer> view = list.subList(1, 3);   // a live view in Java, not a copy
```

```ts
const nums = [10, 20, 30, 40, 50];
console.log(nums.slice(1, 3));    // [20, 30]
console.log(nums.slice(2));       // [30, 40, 50]
console.log(nums.slice(-2));      // [40, 50]: the last two
console.log(nums.slice(0, -1));   // [10, 20, 30, 40]: all but the last
console.log(nums.slice());        // a full copy
console.log(nums);                // [10, 20, 30, 40, 50]: unchanged
```

## splice changes the array in place

`splice(start, deleteCount, ...itemsToInsert)` is a Swiss army knife that **changes the original array**. It removes `deleteCount` items starting at `start`, inserts any extra items there, and returns an array of the removed items. The names are confusingly similar, so remember: **slice is a copy, splice is surgery**.

```java
list.remove(2);          // remove at index
list.add(1, 99);         // insert at index
```

```ts
const letters = ["a", "b", "c", "d", "e"];

const removed = letters.splice(2, 1);   // remove 1 item at index 2
console.log(removed, letters);          // ["c"] ["a", "b", "d", "e"]

letters.splice(1, 0, "X");              // remove nothing, insert "X" at index 1
console.log(letters);                   // ["a", "X", "b", "d", "e"]

letters.splice(1, 2, "Y", "Z");         // replace 2 items with "Y" and "Z"
console.log(letters);                   // ["a", "Y", "Z", "d", "e"]

letters.splice(3);                      // remove everything from index 3 on
console.log(letters);                   // ["a", "Y", "Z"]
```

> `splice` costs O(n) because it shifts everything after `start`. Calling it inside a loop makes the loop O(n^2). Removing items one by one while looping forward also skips elements. When you need to drop many items, build a new array with `filter` instead.

## The copying versions: toSorted, toReversed, toSpliced, with

Newer JavaScript adds copying versions of the methods that change arrays in place. They return a new array and leave the original alone. They're handy, but note that they're recent: they run on this page and on LeetCode, but an older browser or Node version may not have them.

```ts
const original = [3, 1, 2];
console.log(original.toSorted((a, b) => a - b));   // [1, 2, 3]
console.log(original.toReversed());                // [2, 1, 3]
console.log(original.toSpliced(0, 1));             // [1, 2]
console.log(original.with(0, 99));                 // [99, 1, 2]: copy with one item replaced
console.log(original);                             // [3, 1, 2]: unchanged
```

## concat, reverse, fill and join

```ts
const left = [1, 2], right = [3, 4];
console.log(left.concat(right));      // [1, 2, 3, 4], a new array
const ordered = [1, 2, 3];
ordered.reverse();                    // reverses IN PLACE and returns the same array
console.log(ordered);                 // [3, 2, 1]
const row = new Array<number>(4).fill(0);
row.fill(7, 1, 3);                    // fill indexes 1 and 2 with 7
console.log(row);                     // [0, 7, 7, 0]
console.log([1, 2, 3].join(" -> "));  // "1 -> 2 -> 3"
console.log([[1, 2], [3, [4]]].flat());          // [1, 2, 3, [4]]: one level
console.log([[1, 2], [3, [4]]].flat(Infinity));  // [1, 2, 3, 4]: every level
```

## Searching an array

These replace `contains`, `indexOf` and the stream methods `anyMatch`, `allMatch` and `findFirst`. All of them are O(n), because they look at the items one by one. If you search the same array inside a loop, put the items in a `Set` first.

```ts
const scores = [70, 85, 90, 85];
console.log(scores.includes(90));               // true
console.log(scores.indexOf(85));                // 1 (first match)
console.log(scores.lastIndexOf(85));            // 3
console.log(scores.indexOf(100));               // -1
console.log(scores.find(score => score > 80));  // 85: the first item that passes
console.log(scores.findIndex(score => score > 80));   // 1
console.log(scores.findLast(score => score > 80));    // 85: searches from the end
console.log(scores.find(score => score > 100));       // undefined
console.log(scores.some(score => score < 75));        // true: at least one
console.log(scores.every(score => score >= 70));      // true: all of them
```

# spread | Spread, rest and destructuring

## Spread: ... unpacks an array

Three dots before an array **spread** its items out, as if you had typed them one by one. Use it to copy an array, join arrays, add items to a copy, or pass an array to a function that takes separate arguments. It also spreads strings into characters and sets into arrays.

```ts
const first = [1, 2];
const second = [3, 4];

const copy = [...first];                    // a new array, like new ArrayList<>(first)
const joined = [...first, ...second];       // [1, 2, 3, 4]
const withExtras = [0, ...first, 99];       // [0, 1, 2, 99]
console.log(copy, joined, withExtras);

console.log(Math.max(...joined));           // 4: the array becomes separate arguments
console.log([..."abc"]);                    // ["a", "b", "c"]
console.log([...new Set([1, 1, 2])]);       // [1, 2]: a set back to an array
console.log([...new Map([["k", 1]])]);      // [["k", 1]]: map entries as pairs

const target = [1];
target.push(...second);                     // push all of second, like addAll
console.log(target);                        // [1, 3, 4]
```

## Spread copies are shallow

For an array of numbers or strings, a spread copy is a complete, independent copy: changing one array never changes the other. The catch only appears when the items are themselves arrays or objects. Then the copy is a new outer array that holds the **same** inner arrays. For a grid, that means `shallow[0]` and `grid[0]` are one and the same row, so changing it through one name shows up through the other. This is the same as Java's `new ArrayList<>(list)`.

```ts
const grid = [[1, 2], [3, 4]];
const shallow = [...grid];
shallow[0][0] = 99;
console.log(grid[0][0]);           // 99: the rows are shared

const deep = grid.map(row => [...row]);
deep[1][1] = -1;
console.log(grid[1][1]);           // 4: the real copy didn't touch the original

// structuredClone copies everything, at any depth
const cloned = structuredClone(grid);
cloned[1][0] = 0;
console.log(grid[1][0]);           // 3
```

## Spread with objects

The same three dots copy the properties of an object into a new object. Later properties win, so this is the usual way to make a copy with one field changed.

```ts
const settings = { size: 3, wrap: false };
const changed = { ...settings, wrap: true };
console.log(settings, changed);   // { size: 3, wrap: false } { size: 3, wrap: true }
```

## Rest parameters: varargs

The same three dots do two opposite jobs, depending on where they appear:

- In a function **call** or inside an array literal, `...values` is **spread**: it unpacks an array into separate items.
- In a function's **parameter list** (or on the left of a destructuring `=`), `...values` is **rest**: it gathers the remaining separate items into one array.

A rest parameter is Java's `int... values`: the function can be called with any number of arguments, and inside it they arrive as one array. In the example, `sum(...[4, 5])` uses both: spread unpacks the array into two arguments, and rest packs them up again.

```java
static int sum(int... values) { ... }
```

```ts
const sum = (...values: number[]): number => {
    let total = 0;
    for (const value of values) total += value;
    return total;
};
console.log(sum(1, 2, 3));       // 6
console.log(sum());              // 0
console.log(sum(...[4, 5]));     // 9: spread an array into the rest parameter
```

## Destructuring arrays

Destructuring pulls values out of an array into variables in one line. It's how you unpack a pair like `[row, column]` from a queue, and it gives you the famous one-line swap that needs no temporary variable.

```java
int[] cell = queue.poll();
int row = cell[0], col = cell[1];

int temp = nums[i]; nums[i] = nums[j]; nums[j] = temp;
```

```ts
const cell: [number, number] = [2, 7];
const [row, column] = cell;
console.log(row, column);              // 2 7

const [head, ...tail] = [1, 2, 3, 4];  // rest in destructuring
console.log(head, tail);               // 1 [2, 3, 4]

const [, second] = ["skip me", "keep me"];   // skip an item with an empty slot
console.log(second);                   // keep me

// The swap
const nums = [1, 2, 3];
let i = 0, j = 2;
[nums[i], nums[j]] = [nums[j], nums[i]];
console.log(nums);                     // [3, 2, 1]

let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);                     // 2 1
```

> JavaScript lets you leave out semicolons and adds them for you where a line ends, but it doesn't add one when the next line starts with `[`. It then reads the two lines as one: `x = y` followed by `[a, b] = [b, a]` becomes `x = y[a, b] = [b, a]`, which is nonsense. The guide always ends lines with `;`, which avoids this. If you leave semicolons out, put one before a line that starts with `[`.

## Returning several values

Java needs a small class or an `int[]` to return two values. TypeScript returns a tuple and destructures it at the call site.

```ts
const minAndMax = (values: number[]): [number, number] => {
    let smallest = Infinity, largest = -Infinity;
    for (const value of values) {
        smallest = Math.min(smallest, value);
        largest = Math.max(largest, value);
    }
    return [smallest, largest];
};

const [low, high] = minAndMax([4, 9, 1]);
console.log(low, high);   // 1 9
```

## Destructuring objects

The same idea works for objects, using the property names. You can rename a property while unpacking with `name: newName`, and give defaults.

```ts
const point = { x: 3, y: 4, label: "P" };
const { x, y } = point;
console.log(x, y);                       // 3 4

const { label: pointName } = point;      // rename: take label, call it pointName
console.log(pointName);                  // P

// Default values for missing properties, handy for "options" parameters.
// The first { } is destructuring: take rows and columns out of the object passed in,
// using 3 when one is missing. After the colon, the second { } is that object's type,
// where both properties are optional (the ?).
const makeGrid = ({ rows = 3, columns = 3 }: { rows?: number; columns?: number }): number[][] => {
    return Array.from({ length: rows }, () => new Array<number>(columns).fill(0));
};
console.log(makeGrid({ rows: 2 }));      // [[0, 0, 0], [0, 0, 0]]: columns defaulted to 3

// Destructuring in a parameter list and in a loop
const distance = ({ x, y }: { x: number; y: number }): number => {
    return Math.hypot(x, y);
};
console.log(distance(point));            // 5

for (const [word, count] of new Map([["hi", 2], ["yo", 1]])) {
    console.log(word, count);            // hi 2, then yo 1
}
```
