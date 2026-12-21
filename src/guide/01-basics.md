# start | Start here

This page is a long, step-by-step guide to the TypeScript you need for LeetCode, written for someone who already knows Java. Every topic explains the idea in plain sentences, shows the Java you would have written, and then shows the TypeScript version with comments.

Every TypeScript example has a **Run** button. Press it to run the example right here and see its `console.log` output underneath. Each example also has a **Copy** button: paste it into the **Playground** (in the problem list, or the menu at the top on a phone) to change it and experiment.

The short **TypeScript quick reference** in the same list is the one-screen cheat sheet. This page is the long version that explains **why** things work the way they do, and where Java habits will trip you up. The topic **Reading LeetCode's TypeScript signatures**, near the end, covers the settings LeetCode itself uses, which differ a little from this page.

## The one idea that explains most of the weirdness

TypeScript is JavaScript with types added on top. When your code runs, the TypeScript compiler first **deletes every type annotation** and runs the plain JavaScript that is left. That has three big consequences for a Java programmer:

- Types only exist while you write the code. At run time there are no generics, no `int` vs `double`, and no casts that check anything. A cast in TypeScript (`value as number`) just tells the compiler "trust me", and nothing is checked when the code runs.
- All the run-time behaviour (how `sort` works, what `==` does, how numbers overflow) is JavaScript behaviour. When something surprises you, it is almost always a JavaScript rule, not a TypeScript one.
- The type checker is very good at catching mistakes, but it can't stop a value that is wrong at run time. Reading past the end of an array, for example, gives you `undefined` instead of throwing an exception.

```ts
// Types are written after the name, with a colon.
const addNumbers = (firstNumber: number, secondNumber: number): number => {
    return firstNumber + secondNumber;
};

console.log(addNumbers(2, 3));   // 5

// "as" does not convert anything. It only quiets the compiler.
// TypeScript refuses "42" as number outright, because a string can never be a number.
// Going through unknown first forces it, which shows how little "as" really checks.
const textThatLooksLikeANumber = "42" as unknown as number;
console.log(typeof textThatLooksLikeANumber);   // "string": it is still a string at run time
```

## console.log is your System.out.println

`console.log` prints any number of values, separated by spaces. It prints arrays, maps, sets and objects in a readable form, so you never need to write a `toString` method just to debug.

```java
System.out.println("sum = " + sum);
System.out.println(Arrays.toString(numbers));
System.out.println(Arrays.deepToString(grid));
```

```ts
const sum = 10;
const numbers = [3, 1, 2];
const grid = [[1, 2], [3, 4]];
const counts = new Map([["apple", 2], ["pear", 5]]);

console.log("sum =", sum);          // sum = 10
console.log(numbers);               // [3, 1, 2]
console.log(grid);                  // [[1, 2], [3, 4]]
console.log(counts);                // Map(2) {"apple" => 2, "pear" => 5}
console.log(`sum is ${sum}`);       // template literal: sum is 10
```

## A LeetCode solution in both languages

Here is Two Sum in both languages, so you can see the overall shape before the details. On LeetCode, TypeScript solutions are plain functions, not methods inside a `class Solution`.

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> indexOfValue = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int needed = target - nums[i];
            if (indexOfValue.containsKey(needed)) {
                return new int[] { indexOfValue.get(needed), i };
            }
            indexOfValue.put(nums[i], i);
        }
        return new int[0];
    }
}
```

```ts
const twoSum = (nums: number[], target: number): number[] => {
    const indexOfValue = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
        const needed = target - nums[i];
        if (indexOfValue.has(needed)) {
            return [indexOfValue.get(needed)!, i];   // ! means "I know this isn't undefined"
        }
        indexOfValue.set(nums[i], i);
    }
    return [];
};

console.log(twoSum([2, 7, 11, 15], 9));   // [0, 1]
```

# variables | Variables: let, const and var

## let and const

Use `const` for a variable that is never reassigned, and `let` for one that is. Both are **block scoped**, exactly like a local variable in Java: a variable declared inside `{ }` doesn't exist outside it.

`const` is like Java's `final`. It stops you from pointing the name at a different value, but it does **not** freeze the value. You can still push to a `const` array or set a key in a `const` map. Most LeetCode code uses `const` for arrays, maps and sets, and `let` for counters and pointers.

```java
final List<Integer> results = new ArrayList<>();
results.add(1);      // fine: the list itself can change
int left = 0;
left++;
```

```ts
const results: number[] = [];
results.push(1);     // fine: the array itself can change
// results = [];     // error: can't reassign a const

let left = 0;
left++;

console.log(results, left);   // [1] 1
```

## Never use var

`var` is the old way to declare a variable. It ignores block scope (it belongs to the whole function) and it can be used before the line that declares it. You will see it in old answers online. Treat it as a bug and write `let` or `const` instead.

```ts
for (var oldStyleIndex = 0; oldStyleIndex < 3; oldStyleIndex++) { }
console.log(oldStyleIndex);   // 3: the var leaked out of the loop

for (let newStyleIndex = 0; newStyleIndex < 3; newStyleIndex++) { }
// console.log(newStyleIndex);   // error: newStyleIndex doesn't exist here, as in Java
```

## Type inference and type annotations

You rarely have to write a type on a local variable. TypeScript infers it from the value, the way Java's `var` does. Write the type when the starting value doesn't tell the compiler enough, most often for an **empty** array or map.

```ts
let count = 0;                       // inferred as number
const word = "hello";                // inferred as string
const scores = [90, 85];             // inferred as number[]

const emptyList: number[] = [];      // needed: [] alone tells the compiler nothing
const seenWords = new Set<string>(); // the type goes in < >, like Java generics
const lastSeenAt = new Map<string, number>();

// count = "five";   // error: count is a number

console.log(count, word, scores, emptyList, seenWords, lastSeenAt);
```

Function parameters always need a type, and it is good practice to write the return type too. That matches the function signatures LeetCode gives you.

```ts norun
const maxProfit = (prices: number[]): number => { /* ... */ return 0; };
const isValid = (s: string): boolean => { /* ... */ return true; };
const reverseList = (head: ListNode | null): ListNode | null => { /* ... */ return head; };
const rotate = (matrix: number[][]): void => { /* changes matrix in place */ };
```

# types | Types compared with Java

## The basic types

JavaScript has very few basic types. There is one `number` type for every kind of number, and there is no `char`: a single character is just a string of length 1.

| Java | TypeScript | Notes |
|---|---|---|
| `int`, `long`, `double`, `float` | `number` | Always a 64-bit floating point number, like `double` |
| `char` | `string` | A string of length 1 |
| `String` | `string` | Lower case. Compare with `===`, not `.equals` |
| `boolean` | `boolean` | |
| `BigInteger` | `bigint` | Written with an `n` at the end: `123n` |
| `null` | `null` and `undefined` | Two different "nothing" values, explained in their own topic |
| `Object` | `unknown` | You must check the type before using it |
| (no type checking) | `any` | Switches type checking off. Avoid it |
| `void` | `void` | For functions that don't return anything |

```ts
const wholeNumber: number = 42;
const decimal: number = 3.14;             // the same type as 42
const letter: string = "a";               // there's no char type
const isReady: boolean = true;
const huge: bigint = 12345678901234567890n;

console.log(typeof wholeNumber, typeof decimal, typeof letter, typeof isReady, typeof huge);
// number number string boolean bigint
```

## Arrays: any length, one element type

`number[]` means "an array of numbers": it can hold any number of items, and **every item has the same type**. `Array<number>` is another way to write exactly the same thing. This is the TypeScript version of both `int[]` and `List<Integer>`. An array of arrays, `number[][]`, is a 2D grid, like Java's `int[][]`.

```java
int[] numbers = {1, 2, 3};
List<Integer> sameIdea = List.of(1, 2, 3);
int[][] grid = {{1, 2}, {3, 4}};
```

```ts
const numbers: number[] = [1, 2, 3];          // any length, all numbers
const sameThing: Array<number> = [1, 2, 3];   // the same type, written differently
const words: string[] = ["to", "be"];         // any length, all strings
const grid: number[][] = [[1, 2], [3, 4]];    // an array of arrays: a 2D grid, like int[][]

numbers.push(4);                               // fine: an array can grow
// numbers.push("five");                       // error: every item must be a number
console.log(numbers, sameThing, words, grid);
```

## Tuples: one small value with a fixed number of slots

A **tuple** is a single, small array where you decide up front **how many slots** it has and **what type goes in each slot**. It's how TypeScript bundles two or three values together without writing a class.

Think of it as the TypeScript version of a tiny Java record, like `record WordCount(String word, int count)`, or of `Map.Entry<String, Integer>`, but with the parts reached by position (`[0]`, `[1]`) instead of by name.

The slots **can have different types**, and that's the main difference from a normal array:

- `[string, number]` is exactly two slots: a string first, then a number, like `["apple", 3]` (a word and how often it appears). Java has no `int[]` for this, because the two values have different types.
- `[number, number]` is exactly two slots that both happen to be numbers, like `[2, 5]` for "row 2, column 5". In Java you'd use an `int[2]` or a small `Cell` record.

A single tuple is **one** pair (or triple), not a list and not a grid. `[2, 5]` is one cell: one row number and one column number.

```java
record WordCount(String word, int count) {}
WordCount apple = new WordCount("apple", 3);
Map.Entry<String, Integer> entry = Map.entry("apple", 3);
int[] cell = {2, 5};               // row 2, column 5
```

```ts
const wordAndCount: [string, number] = ["apple", 3];   // slot 0 is a string, slot 1 is a number
const cell: [number, number] = [2, 5];                 // slot 0 is the row, slot 1 is the column

console.log(wordAndCount[0], wordAndCount[1]);         // apple 3
console.log(cell[0], cell[1]);                         // 2 5

// Destructuring gives the slots names, so you rarely use [0] and [1]
const [word, count] = wordAndCount;
const [row, column] = cell;
console.log(word, count, row, column);                 // apple 3 2 5

// The compiler checks every slot:
// const wrongOrder: [string, number] = [3, "apple"];   // error: slot 0 must be a string
// const tooLong: [number, number] = [1, 2, 3];         // error: exactly two slots
```

## Why tuples matter for LeetCode

You don't need tuples often, but four situations come up again and again. In each one, a tuple is the quick way to keep two values together.

- **Map entries.** Looping over a `Map`, or calling `Object.entries`, gives you `[key, value]` tuples.
- **Sorting values but remembering where they were.** Pair each value with its original index as `[value, index]`, then sort the pairs.
- **BFS queues.** A queue of grid cells holds `[row, column]` tuples, or `[row, column, distance]` triples.
- **Returning two values** from a function, such as a minimum and a maximum.

```ts
// 1. Map entries are [key, value] tuples
const counts = new Map<string, number>([["apple", 3], ["pear", 1]]);
for (const [fruit, howMany] of counts) {
    console.log(fruit, howMany);                       // apple 3, then pear 1
}
console.log(Object.entries({ a: 1, b: 2 }));           // [["a", 1], ["b", 2]]

// 2. [value, index] pairs: sort by value, keep the original index
const nums = [40, 10, 30];
const pairs: [number, number][] = nums.map((value, index) => [value, index]);
pairs.sort((a, b) => a[0] - b[0]);                     // compare slot 0, the value
console.log(pairs);                                    // [[10, 1], [30, 2], [40, 0]]

// 3. A BFS queue of [row, column] cells
const queue: [number, number][] = [[0, 0]];
queue.push([0, 1]);
const [firstRow, firstColumn] = queue[0];
console.log(firstRow, firstColumn);                    // 0 0

// 4. Returning two values at once
const minAndMax = (values: number[]): [number, number] => {
    return [Math.min(...values), Math.max(...values)];
};
const [smallest, largest] = minAndMax([4, 9, 1]);
console.log(smallest, largest);                        // 1 9
```

## A list of tuples looks like a 2D array

This is where the confusion usually comes from. **One** tuple, `[number, number]`, is one pair. A **list** of tuples, written `[number, number][]` (note the `[]` at the end), is an array whose items are pairs. When you print it, it looks just like a 2D array, because at run time it is one: an array of small arrays.

The difference is only in what the type promises. `number[][]` says "rows of any length". `[number, number][]` says "any number of items, and every item is exactly two numbers". LeetCode often gives you a list of pairs typed as `number[][]` anyway, for example `intervals: number[][]` where every inner array is `[start, end]`.

| Type | What it is | Example |
|---|---|---|
| `number[]` | Any number of numbers | `[4, 8, 15, 16]` |
| `[number, number]` | Exactly one pair of numbers | `[2, 5]` |
| `[string, number]` | Exactly one pair: a string, then a number | `["apple", 3]` |
| `[number, number][]` | A list of pairs (any length) | `[[2, 5], [0, 1], [7, 7]]` |
| `number[][]` | A grid: rows of any length | `[[1, 2, 3], [4, 5]]` |

```ts
const oneInterval: [number, number] = [1, 3];                   // one pair
const manyIntervals: [number, number][] = [[1, 3], [2, 6]];     // a list of pairs
const grid: number[][] = [[1, 2, 3], [4, 5]];                   // a grid, rows can differ

console.log(oneInterval);       // [1, 3]
console.log(manyIntervals);     // [[1, 3], [2, 6]]: prints like a 2D array
console.log(grid);              // [[1, 2, 3], [4, 5]]

for (const [start, end] of manyIntervals) {    // each item is one pair
    console.log(`from ${start} to ${end}`);
}
```

## Type aliases and labelled slots

A `type` alias gives a name to any type, so you can write `Cell` instead of `[number, number]` everywhere. You can also label a tuple's slots. The labels only help readers and the editor's hints: you still read the slots by position or with destructuring.

```ts
type Cell = [row: number, column: number];
type WordCount = [word: string, count: number];
type Interval = [start: number, end: number];

const start: Cell = [0, 0];
const top: WordCount = ["the", 12];
const meeting: Interval = [9, 10];

const neighboursOf = ([row, column]: Cell): Cell[] => {
    return [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]];
};
console.log(neighboursOf(start));   // [[-1, 0], [1, 0], [0, -1], [0, 1]]
console.log(top, meeting);          // ["the", 12] [9, 10]
```

## Union types and narrowing

A **union type** lists the types a value is allowed to have. `string | number` means each value is either a string or a number: one or the other at any moment, never both at once. The `|` here has nothing to do with bitwise OR. You see `ListNode | null` in almost every linked list problem: the value is either a node or `null`.

Before you use a union value, you check which kind you have. This is called **narrowing**. After `if (typeof value === "string")`, the compiler treats `value` as a string inside the `if`, and as the remaining type (`number`) after it, with no cast needed. It replaces Java's `instanceof` followed by a cast.

A single string can also be used as a type. The type `"up"` allows only the exact text `"up"`. So `"up" | "down" | "left" | "right"` is a type that allows exactly those four strings and nothing else, much like a small Java enum.

```ts
const describe = (value: string | number): string => {
    if (typeof value === "string") {
        return "a string of length " + value.length;   // here value is a string
    }
    return "the number " + value.toFixed(2);           // here value is a number
};

console.log(describe("hello"));   // a string of length 5
console.log(describe(3.14159));   // the number 3.14

type Direction = "up" | "down" | "left" | "right";   // only these four strings are allowed
const move: Direction = "up";
// const badMove: Direction = "north";   // error
console.log(move);
```

## Interfaces and object types

An `interface` (or a `type`) describes the shape of a plain object: which properties it has and their types. In TypeScript an interface usually lists **data fields**, not just methods.

Unlike Java, an object never has to say `implements Student`. It fits `Student` if it has a string `name` and a number `grade`, wherever it came from. An object missing `grade`, or with `grade: "A"`, doesn't fit, and the compiler rejects it. Java decides by declared names. TypeScript decides by shape, and that is what the term **structural typing** means.

```ts
interface Student {
    name: string;
    grade: number;
    nickname?: string;     // ? means optional: it may be missing
}

const ada: Student = { name: "Ada", grade: 95 };   // no class, no "new"
const alan: Student = { name: "Alan", grade: 88, nickname: "Al" };

const bestStudent = (students: Student[]): Student => {
    let best = students[0];
    for (const student of students) {
        if (student.grade > best.grade) best = student;
    }
    return best;
};

console.log(bestStudent([ada, alan]).name);   // Ada
console.log(ada.nickname);                    // undefined: it was never set
```

## Generics

Generics look the same as in Java, with the type parameter written before the parameter list. Because types are deleted when the code runs, you can't write `new T()` or check `instanceof T`, just as with Java's type erasure.

```ts
const lastItem = <T>(items: T[]): T | undefined => {
    return items[items.length - 1];
};

const countBy = <T>(items: T[], keyOf: (item: T) => string): Map<string, number> => {
    const counts = new Map<string, number>();
    for (const item of items) {
        const key = keyOf(item);
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
};

console.log(lastItem([1, 2, 3]));       // 3
console.log(lastItem<string>([]));      // undefined
console.log(countBy(["apple", "avocado", "banana"], word => word[0]));   // Map(2) {"a" => 2, "b" => 1}
```

Three things in `countBy` are explained properly later, so here is a quick preview. `keyOf: (item: T) => string` is the type of a function that takes a `T` and returns a string, like Java's `Function<T, String>`. `word => word[0]` is a lambda that returns the first letter. And `counts.get(key) ?? 0` means "the count, or 0 if the key isn't there yet".

## any, unknown and the ! operator

`any` turns off type checking for a value, so mistakes slip through: you can call any method on it, and the compiler stays quiet even when the method doesn't exist. Prefer `unknown`, which is like Java's `Object`: you can store anything in it, but you must check what it really is before you use it.

```ts
const anything: any = 42;
try {
    anything.toUpperCase();   // compiles fine, because any turns checking off...
} catch (error) {
    console.log((error as Error).message);   // ...then crashes when it runs: anything.toUpperCase is not a function
}

const something: unknown = "hello";
// something.length;         // error: the compiler doesn't know it's a string yet
if (typeof something === "string") {
    console.log(something.length);   // 5: inside the if, it's known to be a string
}
```

The `!` after an expression is the **non-null assertion**. `map.get(key)!` tells the compiler "this is definitely not `undefined`". It doesn't check anything at run time, so only use it when you really know, for example right after `map.has(key)` returned true.

```ts
const stacksByName = new Map<string, number[]>();
stacksByName.set("a", []);

if (stacksByName.has("a")) {
    stacksByName.get("a")!.push(1);   // safe: we just checked
}

// The same thing without !, which is often clearer:
const stack = stacksByName.get("a");
if (stack !== undefined) stack.push(2);

console.log(stacksByName);   // Map(1) {"a" => [1, 2]}
```

# equality | Equality: ===, == and comparing things

## Always use === and !==

JavaScript has two equality operators. `===` (strict equality) compares without converting types, which is what you want. `==` (loose equality) converts types first, with rules that surprise everyone: `0 == ""` is true and `"1" == 1` is true. Always write `===` and `!==`.

TypeScript won't even let you compare a number with a string using `==`, because it can see the comparison makes no sense. So this example switches checking off with `any`, just to show what JavaScript itself does.

```ts
const zero: any = 0;
const emptyText: any = "";

console.log(zero == emptyText);    // true  (surprise!)
console.log(zero === emptyText);   // false (what you meant)
console.log(1 === 1, "a" === "a"); // true true
```

## Strings compare by value with ===

This is the opposite of Java. In Java, `==` on two `String` objects compares references and you must call `.equals`. In TypeScript, a string behaves like Java's `int`, not like a Java object: `===` compares the characters, and two strings with the same characters are always equal, however they were built. There is no `.equals` method.

```java
String a = new String("hi");
String b = new String("hi");
a == b;          // false in Java
a.equals(b);     // true
```

```ts
const first = "hi";
const second = ["h", "i"].join("");   // built at run time, still equal
console.log(first === second);        // true: strings compare by characters
console.log("apple" < "banana");      // true: < and > compare strings alphabetically too
```

## Arrays and objects compare by reference

Arrays, objects, maps and sets are reference types, like Java objects. `===` asks "is this the same object?", not "does it hold the same values?". There is no built-in deep equals. For small arrays, comparing `JSON.stringify` results or comparing element by element both work.

```ts
const listA = [1, 2, 3];
const listB = [1, 2, 3];
const sameAsA = listA;

console.log(listA === listB);     // false: two different arrays
console.log(listA === sameAsA);   // true: the same array

const arraysEqual = (left: number[], right: number[]): boolean => {
    if (left.length !== right.length) return false;
    for (let i = 0; i < left.length; i++) {
        if (left[i] !== right[i]) return false;
    }
    return true;
};

console.log(arraysEqual(listA, listB));                       // true
console.log(JSON.stringify(listA) === JSON.stringify(listB)); // true (quick, for small arrays)
```

## NaN is not equal to itself

`NaN` ("not a number") is what you get from things like `0 / 0` or `Number("abc")`. It is the only value where `x === x` is false. Check for it with `Number.isNaN`.

```ts
const notANumber = Number("abc");
console.log(notANumber);                  // NaN
console.log(notANumber === notANumber);   // false
console.log(Number.isNaN(notANumber));    // true
```
