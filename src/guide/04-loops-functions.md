# loops | Loops: for, for...of and for...in

## The classic for loop is the same

The three-part `for` loop, `while`, `do...while`, `break` and `continue` all work exactly like Java. Use `let` for the loop variable.

```ts
const numbers = [4, 8, 15];
for (let i = 0; i < numbers.length; i++) {
    console.log(i, numbers[i]);
}

let countdown = 3;
while (countdown > 0) {
    countdown--;
}
console.log(countdown);   // 0

// Two pointers, as you'd write them in Java
let left = 0, right = numbers.length - 1;
while (left < right) {
    left++;
    right--;
}
console.log(left, right);   // 1 1
```

## for...of is the enhanced for loop

`for (const item of array)` is Java's `for (int item : array)`. It works on arrays, strings (one character at a time), sets and maps.

```java
for (int value : nums) { ... }
for (char c : s.toCharArray()) { ... }
```

```ts
for (const value of [10, 20]) console.log(value);          // 10, then 20
for (const character of "hey") console.log(character);     // h, e, y
for (const item of new Set(["x", "y"])) console.log(item); // x, y

// Need the index too? Use entries() with destructuring.
for (const [index, value] of ["a", "b"].entries()) {
    console.log(index, value);                              // 0 a, then 1 b
}
```

## for...in is NOT the same thing

`for...in` loops over an object's **keys**, as strings. On an array it gives you the indexes as strings (`"0"`, `"1"`, ...), not the values, so `index + 1` becomes string concatenation. It's the source of many confusing bugs. Don't use `for...in` on arrays. Use `for...of`, or a classic `for` when you need the index.

```ts
const values = [7, 8, 9];
for (const index in values) {
    console.log(index, typeof index, index + 1);   // 0 string 01, then 1 string 11 ... surprise!
}

// for...in is fine for the keys of a plain object
const ages: Record<string, number> = { ada: 36, alan: 41 };
for (const name in ages) {
    console.log(name, ages[name]);                 // ada 36, then alan 41
}
```

## forEach can't break

`array.forEach(fn)` calls a function for each item. `return` inside it only ends that one call, like `continue`. There is no way to `break` out early, so when you need to stop, use `for...of` (or `some`, which stops at the first `true`).

```ts
const list = [1, 2, 3, 4];
list.forEach((value, index) => {
    if (value === 2) return;   // only skips this item
    console.log(index, value); // 0 1, 2 3, 3 4
});

for (const value of list) {
    if (value === 3) break;    // really stops
    console.log(value);        // 1, then 2
}
```

## Labeled break for nested loops

Like Java, you can label an outer loop and `break` or `continue` it from inside an inner loop.

```ts
const grid = [[1, 2], [3, 4]];
let found: [number, number] | null = null;
search:
for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 3) {
            found = [r, c];
            break search;
        }
    }
}
console.log(found);   // [1, 0]
```

# control-flow | switch, errors and enums

## switch works on strings and numbers

`switch` looks like Java's classic switch, with `case`, `break` and `default`, and it compares with `===`. It works on strings, which is handy for parsing commands. Remember `break`, or execution falls through to the next case, just as in Java.

```ts
const apply = (operator: string, left: number, right: number): number => {
    switch (operator) {
        case "+": return left + right;
        case "-": return left - right;
        case "*": return left * right;
        case "/": return Math.trunc(left / right);
        default: throw new Error("Unknown operator " + operator);
    }
};
console.log(apply("*", 6, 7));   // 42
```

## Errors: throw, try and catch

`throw new Error("message")` and `try { } catch (error) { } finally { }` work like Java, with two differences. There are no checked exceptions, so nothing is declared with `throws`. And `catch` gets a single variable of type `unknown` (anything can be thrown), so check it with `instanceof Error` before reading `.message`. In LeetCode code, errors are rare: problems return `-1`, `null` or an empty array instead.

```ts
const parsePositive = (text: string): number => {
    const value = Number(text);
    if (!Number.isInteger(value) || value <= 0) throw new Error(`Not a positive integer: "${text}"`);
    return value;
};

try {
    parsePositive("-3");
} catch (error) {
    if (error instanceof Error) console.log(error.message);   // Not a positive integer: "-3"
} finally {
    console.log("finally runs either way");
}
```

## Enums, or a union of strings

TypeScript has `enum`, but a union of string literals is usually simpler and shows up more in modern code. Both stop you from using a value that isn't on the list.

```ts
enum Color { White, Gray, Black }     // numbered 0, 1, 2, like a Java enum's ordinal
const state = new Array<Color>(3).fill(Color.White);
state[1] = Color.Gray;
console.log(state);                  // [0, 1, 0]: at run time an enum value is just a number
console.log(Color[state[1]]);        // Gray: Color[1] looks the number up and gives the name back

type Visit = "unvisited" | "visiting" | "done";   // the union version, used for cycle detection
const visit: Visit[] = ["unvisited", "visiting"];
console.log(visit);                  // ["unvisited", "visiting"]
```

# functions | Functions, arrow functions and closures

## Two ways to write a function

A function declaration with the `function` keyword is like a Java static method. You'll see it in other people's code, but the rest of this page writes every function as an arrow function stored in a `const`. An **arrow function**, `(params) => result`, is like a Java lambda, and it's also a value you can store in a variable or pass around. If the arrow body is a single expression, its value is returned without writing `return`. With braces, you need `return` as usual.

```java
static int square(int x) { return x * x; }
Function<Integer, Integer> squareLambda = x -> x * x;
BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;
```

```ts
function square(x: number): number {
    return x * x;
}

const squareArrow = (x: number): number => x * x;   // expression body: returns x * x
const add = (a: number, b: number) => a + b;
const logAndAdd = (a: number, b: number) => {      // block body: needs return
    console.log("adding", a, b);
    return a + b;
};

console.log(square(4), squareArrow(4), add(2, 3), logAndAdd(1, 1));   // 16 16 5 2

// To return an object literal from an arrow, wrap it in parentheses.
// Without them, the { would start a block body, not an object.
// ({ x, y }) is short for ({ x: x, y: y }).
const makePoint = (x: number, y: number) => ({ x, y });
console.log(makePoint(1, 2));   // { x: 1, y: 2 }
```

## Functions are values

You can pass a function to another function, return one, and store it in a variable or a map, with no interface like `Comparator` or `Function` in between. The type of a function is written like an arrow: `(value: number) => boolean`.

```ts
const countMatching = (values: number[], test: (value: number) => boolean): number => {
    let count = 0;
    for (const value of values) if (test(value)) count++;
    return count;
};

const isEven = (value: number) => value % 2 === 0;
console.log(countMatching([1, 2, 3, 4], isEven));            // 2
console.log(countMatching([1, 2, 3, 4], value => value > 2)); // 2

// A map from operator to function, handy for Evaluate Reverse Polish Notation
const operations: Record<string, (a: number, b: number) => number> = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => Math.trunc(a / b),   // LeetCode wants division toward zero
};
console.log(operations["/"](7, -2));   // -3
```

## Default and optional parameters

Java uses overloading for optional arguments. TypeScript has no overloading in the Java sense. Instead, give a parameter a default value, or mark it optional with `?`, in which case it is `undefined` when missing. Default values are very handy for recursive helpers.

```ts
const greet = (name: string, greeting: string = "Hello"): string => {
    return `${greeting}, ${name}!`;
};
console.log(greet("Ada"));          // Hello, Ada!
console.log(greet("Ada", "Hi"));    // Hi, Ada!

const sumFrom = (values: number[], start = 0): number => {
    if (start >= values.length) return 0;
    return values[start] + sumFrom(values, start + 1);
};
console.log(sumFrom([1, 2, 3]));    // 6

const describe = (name: string, age?: number): string => {
    return age === undefined ? name : `${name} (${age})`;
};
console.log(describe("Ada"), describe("Alan", 41));   // Ada Alan (41)
```

## Nested helper functions and closures

You can define a function inside another function. The inner function can read and change the outer function's variables, which is called a **closure**. In LeetCode this replaces the Java habit of putting the result in a class field: the recursive `dfs` helper lives inside the main function and updates a `let` variable declared above it.

Unlike a Java lambda, which can only capture "effectively final" variables, a closure here can freely reassign the outer variables.

```java
class Solution {
    private int best = 0;          // field, so the helper can update it
    public int maxDepth(TreeNode root) { dfs(root, 1); return best; }
    private void dfs(TreeNode node, int depth) { ... }
}
```

```ts
const countIslands = (grid: string[][]): number => {
    const rows = grid.length, columns = grid[0].length;
    let islands = 0;                              // the inner function can change this

    const sinkIsland = (r: number, c: number): void => {
        if (r < 0 || r >= rows || c < 0 || c >= columns) return;
        if (grid[r][c] !== "1") return;
        grid[r][c] = "0";                         // mark as visited
        sinkIsland(r + 1, c);
        sinkIsland(r - 1, c);
        sinkIsland(r, c + 1);
        sinkIsland(r, c - 1);
    };

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            if (grid[r][c] === "1") {
                islands++;
                sinkIsland(r, c);
            }
        }
    }
    return islands;
};

console.log(countIslands([
    ["1", "1", "0", "0"],
    ["0", "1", "0", "1"],
    ["0", "0", "0", "1"],
]));   // 2
```

## A closure that remembers its own state

A function returned from another function keeps using the variables it captured, for as long as the returned function exists. It doesn't get a **copy** of them: it uses the same variable, so it sees and makes changes. In the example, the returned arrow keeps using `count` even after `makeCounter` has finished. Each call to `makeCounter` creates a brand new `count`, which is why `counterA` and `counterB` count separately. This is how you make a counter or a small generator without writing a class.

```ts
const makeCounter = () => {
    let count = 0;
    return () => ++count;
};

const counterA = makeCounter();
const counterB = makeCounter();
console.log(counterA(), counterA(), counterA());   // 1 2 3
console.log(counterB());                           // 1: its own count
```

## Declarations are hoisted

A `function` declaration can be called before the line where it's written, because JavaScript moves ("hoists") declarations to the top of their scope. This lets you put the main logic first and helpers below. Arrow functions stored in `const` are **not** hoisted: you must define them before you call them.

```ts
console.log(double(21));    // 42: works, declarations are hoisted

function double(value: number): number {
    return value * 2;
}

// console.log(triple(1));  // error: can't use triple before it's defined
const triple = (value: number) => value * 3;
console.log(triple(1));     // 3
```

# map-filter-reduce | map, filter, reduce and friends

## map: transform every item

`array.map(fn)` returns a **new** array with `fn` applied to every item. It's Java's `stream().map(...).collect(toList())` in one call. The callback also receives the index as its second argument.

```java
List<Integer> doubled = nums.stream().map(x -> x * 2).collect(Collectors.toList());
```

```ts
const nums = [1, 2, 3];
const doubled = nums.map(value => value * 2);
console.log(doubled);                                  // [2, 4, 6]
console.log(nums);                                     // [1, 2, 3]: unchanged

const withIndex = ["a", "b"].map((letter, index) => `${index}:${letter}`);
console.log(withIndex);                                // ["0:a", "1:b"]

const asStrings = nums.map(String);                    // ["1", "2", "3"]
const backToNumbers = ["4", "5"].map(Number);          // [4, 5]
console.log(asStrings, backToNumbers);
```

> Don't write `["1", "2", "3"].map(parseInt)`. `map` passes `(value, index)`, and `parseInt` reads the index as the number base, so you get `[1, NaN, NaN]`. Use `.map(Number)` or `.map(text => parseInt(text, 10))`.

## filter: keep the items that pass

`array.filter(fn)` returns a new array with only the items for which `fn` returns true.

```ts
const temperatures = [12, 25, 31, 18];
console.log(temperatures.filter(t => t > 20));   // [25, 31]

const words = ["apple", "", "pear", ""];
console.log(words.filter(word => word.length > 0));   // ["apple", "pear"]

// Removing every copy of a value (instead of splice in a loop)
console.log([3, 1, 3, 2].filter(value => value !== 3));   // [1, 2]
```

## reduce: fold everything into one value

`array.reduce((accumulator, item) => newAccumulator, startValue)` walks the array, carrying a running value. It's Java's `stream().reduce(identity, accumulator)`. It can build any result: a sum, a maximum, a map, or an object.

**Always pass the start value.** Without it, `reduce` uses the first item as the start, and on an empty array it throws `TypeError: Reduce of empty array with no initial value`.

```ts
const prices = [5, 10, 20];

const total = prices.reduce((runningTotal, price) => runningTotal + price, 0);
console.log(total);   // 35

const largest = prices.reduce((best, price) => Math.max(best, price), -Infinity);
console.log(largest); // 20

// Building a map of counts
const letterCounts = [..."hello"].reduce((counts, letter) => {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
    return counts;   // you must return the accumulator
}, new Map<string, number>());
console.log(letterCounts);   // Map(4) {"h" => 1, "e" => 1, "l" => 2, "o" => 1}

console.log(([] as number[]).reduce((a, b) => a + b, 0));   // 0: safe with a start value
```

> A plain `for...of` loop is often easier to read than a complicated `reduce`. Use `reduce` for short folds like sums, and loops for anything with several steps. Interviewers care about clarity more than cleverness.

## Chaining

Because `map` and `filter` return arrays, you can chain them like a Java stream. Each step makes a new array, so a long chain over a big array does more work than one loop. That rarely matters in an interview.

```ts
const orders = [
    { item: "book", price: 12, shipped: true },
    { item: "lamp", price: 30, shipped: false },
    { item: "pen", price: 2, shipped: true },
];

const shippedTotal = orders
    .filter(order => order.shipped)
    .map(order => order.price)
    .reduce((sum, price) => sum + price, 0);
console.log(shippedTotal);   // 14

const shippedNames = orders.filter(order => order.shipped).map(order => order.item).join(", ");
console.log(shippedNames);   // book, pen
```

## flatMap, flat and Object.groupBy

`flatMap` maps each item to an array and then flattens one level, like Java's `stream().flatMap`. `Object.groupBy` groups items by a key, like `Collectors.groupingBy` (it's recent, but works here and on LeetCode).

```ts
const sentences = ["the cat", "a dog"];
console.log(sentences.flatMap(s => s.split(" ")));   // ["the", "cat", "a", "dog"]

const nested = [[1, 2], [3], []];
console.log(nested.flat());                           // [1, 2, 3]

const byLength = Object.groupBy(["hi", "yo", "hey"], word => word.length);
console.log(byLength);                                // { "2": ["hi", "yo"], "3": ["hey"] }
```

# sorting | Sorting: putting the function in the sort

## The default sort is alphabetical, even for numbers

This is the most famous JavaScript trap. `array.sort()` with no arguments converts every item to a **string** and sorts the strings alphabetically. For numbers, that's wrong as soon as they have different numbers of digits: `10` comes before `9`, because the character `"1"` comes before `"9"`.

```ts
const numbers = [10, 9, 1, 100, 25];
numbers.sort();
console.log(numbers);   // [1, 10, 100, 25, 9]  wrong for numbers!
```

## Pass a compare function

To sort properly, pass a **compare function** directly into `sort`. It works exactly like Java's `Comparator.compare(a, b)`: return a negative number if `a` should come first, a positive number if `b` should come first, and zero if they're tied. For numbers, `a - b` does all of that in one expression.

```java
Arrays.sort(nums);                                  // int[]: numeric
list.sort((a, b) -> a - b);                         // or Integer.compare(a, b)
list.sort((a, b) -> b - a);                         // descending
list.sort(Comparator.reverseOrder());
```

```ts
const values = [10, 9, 1, 100, 25];

// sort hands the compare function two items, a and b, and looks only at the
// SIGN of the number it returns:
//   negative -> a goes before b
//   positive -> b goes before a
//   0        -> equal, so they keep their current order

// Ascending with a - b. Two worked cases:
//   a = 3, b = 7:  3 - 7 = -4  negative, so a (3) goes first -> 3, 7
//   a = 7, b = 3:  7 - 3 =  4  positive, so b (3) goes first -> 3, 7
// Either way the smaller number ends up first.
values.sort((a, b) => a - b);    // ascending: the function goes right inside sort
console.log(values);             // [1, 9, 10, 25, 100]

// Descending with b - a: swapping a and b flips the sign of every answer.
//   a = 3, b = 7:  7 - 3 =  4  positive, so b (7) goes first -> 7, 3
//   a = 7, b = 3:  3 - 7 = -4  negative, so a (7) goes first -> 7, 3
// Now the bigger number ends up first.
values.sort((a, b) => b - a);    // descending
console.log(values);             // [100, 25, 10, 9, 1]

// Equal values give 0, so they stay in the order they were already in:
//   a = 5, b = 5:  5 - 5 = 0  keep order

// The same compare function, written out longhand:
const ascending = (a: number, b: number): number => {
    if (a < b) return -1;   // a first
    if (a > b) return 1;    // b first
    return 0;               // tie
};
values.sort(ascending);          // pass the function by name, without calling it
console.log(values);             // [1, 9, 10, 25, 100]
```

> The compare function must return a **number**. You'll see `(a, b) => a > b` in JavaScript answers online. It returns a boolean, which looks like it works on small inputs and then sorts wrongly. TypeScript rejects it, so always return negative, zero or positive. One more edge case: `a - b` is `NaN` when both are `Infinity`, so if a sort can hold `Infinity`, compare with `<` and `>` as in the longhand version.

## Three ways to write the compare function

There are three ways to give `sort` its compare function. They all do the same job, so pick the one that reads best.

**1. One line, inside `sort`.** With no curly braces after `=>`, the single expression is returned automatically. Use it when the comparison fits in one expression, like `a - b`.

**2. Several lines, inside `sort`, with curly braces.** Put `{ }` after `=>` when you need more than one statement: extra variables, `if` checks, or comments between steps. With braces, nothing is returned automatically, so you must write `return` yourself. This is the same as a Java lambda with a block body, `(a, b) -> { ...; return ...; }`.

**3. Defined outside, passed in by name.** Store the compare function in a `const` first, then pass its name to `sort`, like passing a `Comparator` variable in Java. Write `sort(byAge)`, not `sort(byAge())`: you hand over the function itself, and `sort` calls it. This is handy when you sort the same way in several places, or when the name makes the code easier to read.

```java
// 1. One line
people.sort((a, b) -> a.age - b.age);

// 2. Several lines, with braces and return
people.sort((a, b) -> {
    int ageDifference = a.age - b.age;
    if (ageDifference != 0) return ageDifference;
    return a.name.compareTo(b.name);
});

// 3. Defined outside, passed in
Comparator<Person> byAge = (a, b) -> a.age - b.age;
people.sort(byAge);
```

```ts
interface Person {
    name: string;
    age: number;
}

const people: Person[] = [
    { name: "Cy", age: 30 },
    { name: "Al", age: 25 },
    { name: "Bo", age: 30 },
];

// 1. One line inside sort: the value after => is returned automatically
people.sort((a, b) => a.age - b.age);
console.log(people.map(person => person.name));   // ["Al", "Cy", "Bo"]

// 2. Several lines inside sort: curly braces, so you write return yourself
people.sort((a, b) => {
    const ageDifference = a.age - b.age;
    if (ageDifference !== 0) {
        return ageDifference;           // different ages: the younger person first
    }
    // Same age: fall back to the name, in alphabetical order
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
});
console.log(people.map(person => person.name));   // ["Al", "Bo", "Cy"]

// 3. Defined outside as a named arrow function, then passed in by name
const byAgeOldestFirst = (a: Person, b: Person): number => {
    return b.age - a.age;
};
people.sort(byAgeOldestFirst);         // no () after the name: sort calls it for you
console.log(people.map(person => person.name));   // ["Bo", "Cy", "Al"]

// A named compare function works for any array of that type, as many times as you like
const team: Person[] = [{ name: "Di", age: 41 }, { name: "Ed", age: 19 }];
team.sort(byAgeOldestFirst);
console.log(team.map(person => person.name));     // ["Di", "Ed"]
```

> If you use curly braces and forget `return`, the function gives back `undefined` instead of a number. TypeScript reports an error, because a compare function has to return a number. Without TypeScript, the sort would quietly leave the array in a jumbled order.

## sort changes the array and returns it

Like `Collections.sort`, `array.sort` sorts **in place**. It also returns the same array, which makes it easy to forget that the original changed. When you need to keep the original order, sort a copy: `[...array].sort(...)` or `array.toSorted(...)`.

```ts
const original = [3, 1, 2];
const sorted = [...original].sort((a, b) => a - b);
console.log(original, sorted);   // [3, 1, 2] [1, 2, 3]

const sameArray = original.sort((a, b) => a - b);
console.log(sameArray === original, original);   // true [1, 2, 3]: the original changed
```

## Sorting strings

For strings, the default `sort()` is fine: it sorts by character code, so upper case letters come before lower case ones (`"Z"` before `"a"`). For a natural, case-insensitive or language-aware order, use `localeCompare` in the compare function. Don't use `a - b` on strings: subtracting strings gives `NaN`.

```ts
const names = ["bob", "Alice", "carol", "Bob"];
console.log([...names].sort());                                 // ["Alice", "Bob", "bob", "carol"]
console.log([...names].sort((a, b) => a.localeCompare(b)));     // ["Alice", "bob", "Bob", "carol"]
console.log([...names].sort((a, b) => b.localeCompare(a)));     // reverse order

// Comparing strings in a compare function without localeCompare:
const byCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
console.log(["pear", "apple"].sort(byCode));                    // ["apple", "pear"]
```

> When a LeetCode problem says "lexicographical order", it means character-code order, which is what the default `sort()` and `byCode` give you (and what Java's `compareTo` does). `localeCompare` uses human language rules instead: it puts `"a"` before `"B"`, can ignore punctuation, and is much slower. Use `byCode` in compare functions, and keep `localeCompare` for sorting names for people to read.

## Sorting pairs, intervals and objects

To sort arrays of arrays or objects, compare the part you care about. This is how Merge Intervals, Meeting Rooms and "sort by frequency" problems begin.

```java
Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
people.sort(Comparator.comparing(Person::age));
```

```ts
const intervals = [[8, 10], [1, 3], [2, 6]];
intervals.sort((a, b) => a[0] - b[0]);      // by start
console.log(intervals);                     // [[1, 3], [2, 6], [8, 10]]

const people = [
    { name: "Cy", age: 30 },
    { name: "Al", age: 25 },
    { name: "Bo", age: 30 },
];
people.sort((a, b) => a.age - b.age);
console.log(people.map(person => person.name));   // ["Al", "Cy", "Bo"] (Cy and Bo keep their order)
```

## Sorting by several keys

Compare the first key, and only when it's a tie, compare the next. This is like Java's `Comparator.comparing(...).thenComparing(...)`.

The short way to write it uses `||`, which works differently from Java. In JavaScript, `||` works on any values and gives back one of them, not `true` or `false`. `x || y` gives back `x`, unless `x` counts as false, and then it gives back `y`. The number `0` counts as false (the truthy and falsy topic lists every such value). So in `(b.score - a.score) || (a.age - b.age)`: when the scores differ, the score difference is returned. When they tie, the difference is `0`, and the age difference is returned instead.

```ts
const players = [
    { name: "Mo", score: 90, age: 30 },
    { name: "Li", score: 95, age: 25 },
    { name: "Jo", score: 90, age: 22 },
];

// Score high to low, then age low to high
players.sort((a, b) => (b.score - a.score) || (a.age - b.age));
console.log(players.map(p => p.name));      // ["Li", "Jo", "Mo"]

// Top K Frequent Words: sort the map entries by count, then by word
const byCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const counts = new Map([["the", 3], ["day", 1], ["is", 3]]);
const ranked = [...counts].sort((a, b) => (b[1] - a[1]) || byCode(a[0], b[0]));
console.log(ranked.map(([word]) => word));  // ["is", "the", "day"]
```

## Sorting indexes by their values

Sometimes you need to sort positions but keep the original array, for example to process tasks by deadline while remembering where each task was. Sort an array of indexes, with a compare function that looks up the values.

```ts
const heights = [160, 150, 170];
const order = heights.map((_, index) => index).sort((i, j) => heights[i] - heights[j]);
console.log(order);   // [1, 0, 2]: the index of the shortest person first
```

## Stability and speed

`sort` is **stable**: items that compare equal keep their original order, just like Java's sort for objects. It runs in O(n log n). A compare function is called many times, so keep it cheap: don't build strings or copy arrays inside it.
