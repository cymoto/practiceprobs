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
function addNumbers(firstNumber: number, secondNumber: number): number {
    return firstNumber + secondNumber;
}

console.log(addNumbers(2, 3));   // 5

// "as" does not convert anything. It only quiets the compiler.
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
function twoSum(nums: number[], target: number): number[] {
    const indexOfValue = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
        const needed = target - nums[i];
        if (indexOfValue.has(needed)) {
            return [indexOfValue.get(needed)!, i];   // ! means "I know this isn't undefined"
        }
        indexOfValue.set(nums[i], i);
    }
    return [];
}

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
function maxProfit(prices: number[]): number { /* ... */ return 0; }
function isValid(s: string): boolean { /* ... */ return true; }
function reverseList(head: ListNode | null): ListNode | null { /* ... */ return head; }
function rotate(matrix: number[][]): void { /* changes matrix in place */ }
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

## Arrays, tuples and type aliases

`number[]` means "array of numbers". `Array<number>` means exactly the same thing. A **tuple** is an array with a fixed length where each position has its own type, which is handy for pairs like `[row, column]` or `[value, index]`. A `type` alias gives a name to any type, like a tiny Java class with no code in it.

```ts
const numbers: number[] = [1, 2, 3];
const sameThing: Array<number> = [1, 2, 3];
const grid: number[][] = [[1, 2], [3, 4]];          // like int[][]

const cell: [number, number] = [2, 5];              // tuple: exactly two numbers
const nameAndAge: [string, number] = ["Ada", 36];   // tuple: a string, then a number

type Point = [number, number];
type Interval = [start: number, end: number];        // you can label tuple positions
const origin: Point = [0, 0];
const meeting: Interval = [9, 10];

console.log(numbers, sameThing, grid, cell, nameAndAge, origin, meeting);
```

## Union types and narrowing

A union type says "this value is one of these types". `string | number` is either a string or a number. You see `ListNode | null` in almost every linked list problem. Before you use a union value, you **narrow** it with a check, and inside the `if` the compiler knows the exact type. This replaces Java's `instanceof` plus cast.

```ts
function describe(value: string | number): string {
    if (typeof value === "string") {
        return "a string of length " + value.length;   // here value is a string
    }
    return "the number " + value.toFixed(2);           // here value is a number
}

console.log(describe("hello"));   // a string of length 5
console.log(describe(3.14159));   // the number 3.14

type Direction = "up" | "down" | "left" | "right";   // only these four strings are allowed
const move: Direction = "up";
// const badMove: Direction = "north";   // error
console.log(move);
```

## Interfaces and object types

An `interface` (or a `type`) describes the shape of a plain object: which properties it has and their types. Unlike Java, the object does not need to say `implements`. Any object with the right properties fits. This is called **structural typing**.

```ts
interface Student {
    name: string;
    grade: number;
    nickname?: string;     // ? means optional: it may be missing
}

const ada: Student = { name: "Ada", grade: 95 };   // no class, no "new"
const alan: Student = { name: "Alan", grade: 88, nickname: "Al" };

function bestStudent(students: Student[]): Student {
    let best = students[0];
    for (const student of students) {
        if (student.grade > best.grade) best = student;
    }
    return best;
}

console.log(bestStudent([ada, alan]).name);   // Ada
console.log(ada.nickname);                    // undefined: it was never set
```

## Generics

Generics look the same as in Java, with the type parameter written before the parameter list. Because types are deleted when the code runs, you can't write `new T()` or check `instanceof T`, just as with Java's type erasure.

```ts
function lastItem<T>(items: T[]): T | undefined {
    return items[items.length - 1];
}

function countBy<T>(items: T[], keyOf: (item: T) => string): Map<string, number> {
    const counts = new Map<string, number>();
    for (const item of items) {
        const key = keyOf(item);
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
}

console.log(lastItem([1, 2, 3]));       // 3
console.log(lastItem<string>([]));      // undefined
console.log(countBy(["apple", "avocado", "banana"], word => word[0]));   // Map(2) {"a" => 2, "b" => 1}
```

## any, unknown and the ! operator

`any` turns off type checking for a value, so mistakes slip through. Prefer `unknown`, which forces you to check the type first.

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

```ts
const zero: any = 0;
const emptyText: any = "";

console.log(zero == emptyText);    // true  (surprise!)
console.log(zero === emptyText);   // false (what you meant)
console.log(1 === 1, "a" === "a"); // true true
```

## Strings compare by value with ===

This is the opposite of Java. In Java, `==` on two `String` objects compares references and you must call `.equals`. In TypeScript, strings are values, so `===` compares the characters. There is no `.equals` method.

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

function arraysEqual(left: number[], right: number[]): boolean {
    if (left.length !== right.length) return false;
    for (let i = 0; i < left.length; i++) {
        if (left[i] !== right[i]) return false;
    }
    return true;
}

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
