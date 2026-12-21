# maps | Map: your HashMap

## The basics

`Map` is the TypeScript `HashMap`. The method names differ a little: `set` instead of `put`, `has` instead of `containsKey`, `delete` instead of `remove`, and `size` is a **property**, not a method. `get` returns `undefined` for a missing key instead of `null`.

```java
Map<String, Integer> ages = new HashMap<>();
ages.put("ada", 36);
ages.get("ada");
ages.containsKey("ada");
ages.getOrDefault("bob", 0);
ages.remove("ada");
ages.size();
ages.isEmpty();
```

```ts
const ages = new Map<string, number>();
ages.set("ada", 36);
ages.set("alan", 41).set("grace", 85);   // set returns the map, so calls can chain

console.log(ages.get("ada"));            // 36
console.log(ages.get("bob"));            // undefined (no exception, no null)
console.log(ages.has("ada"));            // true
console.log(ages.get("bob") ?? 0);       // 0: this is getOrDefault
console.log(ages.delete("ada"));         // true (false if it wasn't there)
console.log(ages.size);                  // 2 (no parentheses)
console.log(ages.size === 0);            // false: there's no isEmpty
ages.clear();
console.log(ages.size);                  // 0
```

## Creating a map from data

The constructor takes an array of `[key, value]` pairs, like `Map.of`. `Object.entries` turns a plain object into such pairs.

```ts
const fromPairs = new Map([["a", 1], ["b", 2]]);
const fromObject = new Map(Object.entries({ x: 10, y: 20 }));
const indexOfWord = new Map(["red", "green"].map((word, index) => [word, index]));

console.log(fromPairs, fromObject, indexOfWord);
// Map(2) {"a" => 1, "b" => 2} Map(2) {"x" => 10, "y" => 20} Map(2) {"red" => 0, "green" => 1}
```

## Counting: the pattern you'll use most

Java has `merge` and `getOrDefault`. In TypeScript, the one-liner is `map.set(key, (map.get(key) ?? 0) + 1)`. The `??` gives `0` when the key isn't there yet.

```java
counts.merge(word, 1, Integer::sum);
counts.put(word, counts.getOrDefault(word, 0) + 1);
```

```ts
const words = ["to", "be", "or", "not", "to", "be"];
const counts = new Map<string, number>();
for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
}
console.log(counts);   // Map(4) {"to" => 2, "be" => 2, "or" => 1, "not" => 1}

// Decrementing and removing when the count reaches zero (sliding window problems)
const removeOne = (counter: Map<string, number>, key: string): void => {
    const left = (counter.get(key) ?? 0) - 1;
    if (left === 0) counter.delete(key);
    else counter.set(key, left);
};
removeOne(counts, "or");
console.log(counts.has("or"), counts.size);   // false 3
```

## Grouping: a map of lists

Java's `computeIfAbsent(key, k -> new ArrayList<>()).add(value)` becomes two steps: create the list if it's missing, then push.

```ts
const words = ["eat", "tea", "tan", "ate", "nat", "bat"];
const groups = new Map<string, string[]>();
for (const word of words) {
    const key = [...word].sort().join("");   // anagrams share a key
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(word);
}
console.log([...groups.values()]);   // [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]

// The same thing with one lookup, using a variable
const groupsAgain = new Map<string, string[]>();
for (const word of words) {
    const key = [...word].sort().join("");
    let group = groupsAgain.get(key);
    if (group === undefined) {
        group = [];
        groupsAgain.set(key, group);
    }
    group.push(word);
}
console.log(groupsAgain.size);       // 3
```

## Looping over a map

A `Map` remembers the order in which keys were **first added**, like Java's `LinkedHashMap`, not like `HashMap`. `for...of` on a map gives `[key, value]` pairs, which you destructure. `keys()`, `values()` and `entries()` don't return arrays. They return a one-pass sequence (an **iterator**, like Java's `Iterator`) that you can loop over once with `for...of`. It has no `length`, no `sort` and no `map`. Spread it into an array (`[...map.keys()]`) whenever you need array methods.

```java
for (Map.Entry<String, Integer> e : counts.entrySet()) {
    String key = e.getKey(); int value = e.getValue();
}
```

```ts
const stock = new Map([["apples", 5], ["pears", 0], ["plums", 12]]);

for (const [fruit, amount] of stock) {
    console.log(fruit, amount);
}
for (const fruit of stock.keys()) console.log(fruit);
for (const amount of stock.values()) console.log(amount);

const fruitNames = [...stock.keys()];                       // to an array
const mostStocked = [...stock].sort((a, b) => b[1] - a[1])[0];
console.log(fruitNames, mostStocked);                        // ["apples", "pears", "plums"] ["plums", 12]

// Deleting while looping is allowed (in Java it throws ConcurrentModificationException)
for (const [fruit, amount] of stock) {
    if (amount === 0) stock.delete(fruit);
}
console.log(stock);                                          // Map(2) {"apples" => 5, "plums" => 12}
```

## Keys are compared like ===

Map keys are compared like `===` (with one tiny exception you'll never need: `NaN` matches `NaN` as a key). Strings and numbers work as you'd hope. But arrays and objects are compared by **reference**, and JavaScript has no `hashCode`/`equals` you can override. So `map.get([1, 2])` never finds a key that was set with a different `[1, 2]` array.

The fix is to turn a composite key into a **string** (or a number). This is how you store coordinates, pairs and states.

```ts
const visitedBroken = new Set<number[]>();
visitedBroken.add([0, 1]);
console.log(visitedBroken.has([0, 1]));    // false: a different array object

const visited = new Set<string>();
visited.add(`${0},${1}`);
console.log(visited.has("0,1"));           // true

// Or encode a grid cell as one number: row * columns + column
const columns = 10;
const cellId = (row: number, column: number) => row * columns + column;
const seenCells = new Set<number>([cellId(2, 3)]);
console.log(seenCells.has(cellId(2, 3)), cellId(2, 3));   // true 23

// Decoding the number back into row and column
const id = 23;
console.log(Math.floor(id / columns), id % columns);     // 2 3
```

> Pick a separator that can't appear inside the parts. `"1" + "11"` and `"11" + "1"` both make `"111"`, but `"1,11"` and `"11,1"` stay different.

## Map versus a plain object

Older code (and many LeetCode answers) uses a plain object `{}` as a map. It works for simple string keys, but it has traps: every key becomes a **string** (so `obj[1]` and `obj["1"]` are the same slot), objects have built-in keys like `"constructor"` and `"toString"` that can collide with your data, and there is no `size`. Prefer `Map` in new code.

```ts
const counts: Record<string, number> = {};
for (const word of ["a", "b", "a"]) {
    counts[word] = (counts[word] ?? 0) + 1;
}
console.log(counts);                       // { a: 2, b: 1 }
console.log(Object.keys(counts).length);   // 2: there's no size

const numericKeys: Record<number, string> = {};
numericKeys[1] = "one";
console.log(Object.keys(numericKeys));     // ["1"]: the key became a string

// Every plain object inherits a few built-in keys from JavaScript's base object,
// much as every Java object inherits toString() from Object. "in" sees them.
const plain: Record<string, number> = {};
console.log("constructor" in plain);       // true! a built-in key you never set
console.log(new Map<string, number>().has("constructor"));   // false: Map has no such surprise
```

# sets | Set: your HashSet

## The basics

`Set` is the TypeScript `HashSet`. `add`, `has`, `delete` and the `size` property are all you need most of the time. Like `Map`, a `Set` keeps insertion order and compares items like `===`, so use string keys for pairs.

```java
Set<Integer> seen = new HashSet<>();
seen.add(x);
seen.contains(x);
seen.remove(x);
seen.size();
```

```ts
const seen = new Set<number>();
seen.add(3);
seen.add(3);                       // adding twice does nothing
seen.add(5);
console.log(seen.has(3));          // true
console.log(seen.size);            // 2
console.log(seen.delete(5));       // true
console.log(seen);                 // Set(1) {3}

const unique = new Set([1, 2, 2, 3, 3, 3]);   // build from an array
console.log(unique.size, [...unique]);        // 3 [1, 2, 3]
console.log(new Set("hello").size);           // 4: distinct letters
```

## add does not tell you whether the item was new

In Java, `set.add(x)` returns `false` when `x` was already there, which gives a neat one-line duplicate check. In TypeScript, `add` returns the set itself. Check with `has` first.

```java
if (!seen.add(x)) return true;   // Java
```

```ts
const containsDuplicate = (nums: number[]): boolean => {
    const seen = new Set<number>();
    for (const value of nums) {
        if (seen.has(value)) return true;
        seen.add(value);
    }
    return false;
};
console.log(containsDuplicate([1, 2, 3, 1]));   // true
console.log(containsDuplicate([1, 2, 3]));      // false

// Or compare sizes in one line
const values = [1, 2, 3, 1];
console.log(new Set(values).size !== values.length);   // true
```

## Union, intersection and difference

Newer JavaScript has set methods built in (`union`, `intersection`, `difference`, `isSubsetOf`). They work on this page. **LeetCode's compiler doesn't know them yet** (it type-checks against an older version of JavaScript), so a submission that uses them fails to compile. On LeetCode, use the manual versions with spread and `filter`, shown second.

```ts
const evens = new Set([2, 4, 6]);
const small = new Set([1, 2, 3, 4]);

console.log(evens.union(small));          // Set(5) {2, 4, 6, 1, 3}
console.log(evens.intersection(small));   // Set(2) {2, 4}
console.log(evens.difference(small));     // Set(1) {6}
console.log(new Set([2]).isSubsetOf(evens));   // true

// The manual versions
const union = new Set([...evens, ...small]);
const intersection = new Set([...evens].filter(x => small.has(x)));
const difference = new Set([...evens].filter(x => !small.has(x)));
console.log(union, intersection, difference);
```

## A set of grid cells or pairs

```ts
const walls = new Set<string>(["0,1", "1,1"]);
const isWall = (row: number, column: number) => walls.has(`${row},${column}`);
console.log(isWall(1, 1), isWall(2, 2));   // true false

// When you need the numbers back from a string key:
for (const key of walls) {
    const [row, column] = key.split(",").map(Number);
    console.log(row + column);             // 1, then 2
}
```

# objects | Plain objects, Record and interfaces

## Objects are like small classes without a class

An object literal, written with `{ }`, makes an object with properties right away, with no class needed. Use an `interface` or `type` to describe its shape. You read properties with a dot (`person.name`) or with brackets and a string (`person["name"]`). Brackets are how you use a key that's in a variable.

```ts
interface Task {
    title: string;
    minutes: number;
    done: boolean;
}

const task: Task = { title: "Read", minutes: 30, done: false };
task.done = true;                          // properties can change even though task is const
console.log(task.title, task["minutes"]);  // Read 30

const fieldName = "title";
console.log(task[fieldName]);              // Read

// Shorthand: { title } means { title: title }
const title = "Write", minutes = 45;
const another = { title, minutes, done: false };
console.log(another);
```

## Record for objects used as dictionaries

`Record<KeyType, ValueType>` is the type of an object used as a dictionary, such as `Record<string, number>`. It's common for fixed lookup tables, like mapping a closing bracket to its opening bracket in Valid Parentheses.

```ts
const matchingOpen: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

const isValid = (text: string): boolean => {
    const stack: string[] = [];
    for (const character of text) {
        if (character in matchingOpen) {               // is it a closing bracket?
            if (stack.pop() !== matchingOpen[character]) return false;
        } else {
            stack.push(character);
        }
    }
    return stack.length === 0;
};
console.log(isValid("([]{})"), isValid("(]"));   // true false
```

## Object.keys, values and entries

These turn an object into arrays, the way `keySet()`, `values()` and `entrySet()` do for a Java map.

```ts
const scores: Record<string, number> = { ada: 95, alan: 88 };
console.log(Object.keys(scores));      // ["ada", "alan"]
console.log(Object.values(scores));    // [95, 88]
console.log(Object.entries(scores));   // [["ada", 95], ["alan", 88]]

for (const [name, score] of Object.entries(scores)) {
    console.log(`${name} scored ${score}`);
}

console.log("ada" in scores);          // true: is the key there?
delete scores.ada;                     // removes a key
console.log(scores);                   // { alan: 88 }
```

# null-undefined | null, undefined and truthiness

## Two kinds of nothing

JavaScript has two "empty" values. `undefined` means "never set": a missing array index, a missing map key, a missing object property, a function with no `return`, or a parameter that wasn't passed. `null` means "deliberately empty", and LeetCode uses it for a missing tree child or the end of a linked list (`ListNode | null`).

```ts
const list = [1, 2];
const map = new Map<string, number>();
const object: { name?: string } = {};
const returnsNothing = (): void => {};

console.log(list[5]);            // undefined
console.log(map.get("nope"));    // undefined
console.log(object.name);        // undefined
console.log(returnsNothing());   // undefined

const noChild: number | null = null;
console.log(noChild);            // null
console.log(null === undefined); // false: they are different values
console.log(null == undefined);  // true: == treats them as equal (the one good use of ==)
```

This page type-checks in strict mode, which makes you deal with them: a value of type `ListNode | null` can't be used as a `ListNode` until you've checked it isn't null. That check is called **narrowing**. LeetCode compiles with strict null checks switched off, so it won't force you to check, but the code still crashes at run time when the value really is null. Write the checks anyway.

```ts
// ListNode is already defined on this page and on LeetCode.
const lengthOf = (head: ListNode | null): number => {
    let count = 0;
    let current = head;
    while (current !== null) {     // inside the loop, current is a ListNode
        count++;
        current = current.next;
    }
    return count;
};
console.log(lengthOf(new ListNode(1, new ListNode(2))));   // 2
console.log(lengthOf(null));                               // 0
```

## Optional chaining: ?.

`a?.b` reads `b` only if `a` is not `null` or `undefined`. Otherwise the whole expression is `undefined`, with no exception. It saves you from writing `if (a != null)` chains, and it's handy with trees and maps.

```ts
interface TreeNodeLike { val: number; left: TreeNodeLike | null; right: TreeNodeLike | null }
const root: TreeNodeLike = { val: 1, left: null, right: { val: 3, left: null, right: null } };

console.log(root.right?.val);          // 3
console.log(root.left?.val);           // undefined, instead of a crash
console.log(root.left?.left?.val);     // undefined: chains stop at the first null

const groups = new Map<string, number[]>();
console.log(groups.get("missing")?.length);   // undefined
groups.get("missing")?.push(1);               // does nothing, no crash
```

## The ?? operator versus ||

`a ?? b` gives `b` only when `a` is `null` or `undefined`. It's the right way to write a default value. (Like `||` below, it gives back one of its two values, not a boolean.)

You'll also see `a || b` in older code. `||` gives `b` whenever `a` is **falsy**, and in JavaScript `0`, `""`, `false` and `NaN` are all falsy. So `count || 10` turns a real count of `0` into `10`. Use `??` for defaults, and keep `||` for real true/false logic.

```ts
const storedCount = 0;
console.log(storedCount || 10);   // 10: wrong, 0 was a real value
console.log(storedCount ?? 10);   // 0: right

const missing = undefined;
console.log(missing ?? 10);       // 10

// ??= assigns only when the variable is null or undefined
const cache: Record<string, number[]> = {};
cache["k"] ??= [];
cache["k"].push(1);
console.log(cache);               // { k: [1] }
```

## Truthy and falsy

In Java, `if` needs a `boolean`. In JavaScript, `if` accepts any value. These are **falsy** (treated as false): `false`, `0`, `-0`, `""`, `null`, `undefined`, `NaN`, and `0n`. **Everything else is truthy**, including `"0"`, `"false"`, empty arrays `[]` and empty objects `{}`.

That means `if (node)` is a quick way to check that a node isn't null. But `if (index)` is a bug when `index` can be `0`, and `if (array)` is true even for an empty array. When a number or a string is involved, write the comparison out in full.

```ts
const samples: [label: string, value: unknown][] = [
    ["false", false], ["0", 0], ['""', ""], ["null", null], ["undefined", undefined], ["NaN", NaN],
    ['"0"', "0"], ['"false"', "false"], ["[]", []], ["{}", {}],
];
for (const [label, value] of samples) {
    console.log(label, value ? "is truthy" : "is falsy");
}

const foundAt = [5, 6].indexOf(5);   // 0
if (foundAt) console.log("found");   // never prints: 0 is falsy!
if (foundAt !== -1) console.log("found it correctly");

const emptyList: unknown = [];
if (emptyList) console.log("an empty array is truthy");
if (Array.isArray(emptyList) && emptyList.length === 0) console.log("check length to test for empty");

// !! turns any value into a real boolean
const someText: string = "text";
console.log(!!someText, !!foundAt);  // true false
```
