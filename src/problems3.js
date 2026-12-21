// Problems 31-40: common interview questions from outside LeetCode.
// src names where the idea comes from. The statements, tests and answers are written here.
// adapter "design": each test is [[ops, argLists], outputs]. The first op builds the class.
const DESIGN_NOTE = [
  "The tests build your class, then call its methods in order and",
  "compare every return value (the constructor and void methods count as null)."
];
const GFE = { name: "GreatFrontEnd", url: "https://www.greatfrontend.com/blog/10-must-know-javascript-coding-interview-questions" };
const PRACTICAL = { name: "Practical engineering interviews", url: "https://extreme-coding.pages.dev/phase-08-practical-engineering/" };
const BEYOND = "Beyond LeetCode";

const PROBLEMS_C = [
{
  slug: "classnames", title: "classnames", diff: "Easy", pattern: "Recursion", group: BEYOND, src: GFE,
  fn: "classNames", params: "...args: ClassValue[]", ret: "string", def: '""', call: true,
  pre: `type ClassValue = string | number | boolean | null | undefined | ClassValue[] | { [key: string]: unknown };`,
  desc: [
    "Front-end code often builds a CSS `class` attribute from conditions. Write `classNames`, which takes any number of arguments and joins the class names they stand for with single spaces.",
    "A non-empty string or a non-zero number is used as it is. An object adds each key whose value is truthy. An array is handled as if its items were passed one by one, at any depth. Everything falsy (`false`, `null`, `undefined`, `0`, `\"\"`) and `true` on its own add nothing.",
    "Keep the order the names appear in. You don't need to remove duplicates."
  ],
  ex: [
    ['classNames("foo", "bar")', '"foo bar"'],
    ['classNames("foo", { bar: true, baz: false })', '"foo bar"'],
    ['classNames("a", ["b", { c: true }], null, 0, 1)', '"a b c 1"']
  ],
  cons: ["Arguments are strings, numbers, booleans, null, undefined, arrays and plain objects.", "Arrays can be nested to any depth."],
  tests: [
    [["foo", "bar"], "foo bar"],
    [["foo", { bar: true }], "foo bar"],
    [[{ "foo-bar": true }], "foo-bar"],
    [[{ "foo-bar": false }], ""],
    [[{ foo: true }, { bar: true }], "foo bar"],
    [["foo", { bar: true, duck: false }, "baz", { quux: true }], "foo bar baz quux"],
    [[null, false, "bar", null, 0, 1, { baz: null }, "", true], "bar 1"],
    [["a", ["b", { c: true, d: false }], [["e"]]], "a b c e"],
    [[], ""]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Write one helper that handles a single value and calls itself on array items. Skip falsy values first, then branch on the type: strings and numbers go straight in, arrays recurse, and objects add the keys whose values are truthy. Collect into an array and `join(\" \")` at the end.",
  ans: `type ClassValue = string | number | boolean | null | undefined | ClassValue[] | { [key: string]: unknown };

const classNames = (...args: ClassValue[]): string => {
    const names: string[] = [];

    const add = (value: ClassValue): void => {
        if (!value) return;                       // false, 0, "", null, undefined
        if (typeof value === "string" || typeof value === "number") {
            names.push(String(value));
        } else if (Array.isArray(value)) {
            value.forEach(add);                   // nested arrays recurse
        } else if (typeof value === "object") {
            for (const [key, on] of Object.entries(value)) {
                if (on) names.push(key);
            }
        }
        // true on its own lands here and adds nothing
    };

    args.forEach(add);
    return names.join(" ");
};`
},
{
  slug: "flatten", title: "Flatten to a depth", diff: "Easy", pattern: "Recursion", group: BEYOND, src: GFE,
  fn: "flatten", params: "arr: Nested[], depth: number", ret: "Nested[]", def: "[]",
  pre: `type Nested = number | Nested[];`,
  desc: [
    "Given a nested array of numbers and a `depth`, return a new array with sub-arrays flattened up to `depth` levels, like `Array.prototype.flat(depth)`. Don't use `flat` itself.",
    "With depth 0 the array comes back unchanged. A depth larger than the nesting flattens everything. Empty arrays disappear when they are flattened into their parent."
  ],
  ex: [
    ["arr = [1,[2,[3,[4]]],5], depth = 1", "[1,2,[3,[4]],5]"],
    ["arr = [1,[2,[3,[4]]],5], depth = 2", "[1,2,3,[4],5]"],
    ["arr = [[],[[]],[[],[[]]]], depth = 1", "[[],[],[[]]]"]
  ],
  cons: ["0 <= depth <= 1000", "The total number of numbers and arrays is at most 10^4."],
  tests: [
    [[[1, [2, [3, [4]]], 5], 1], [1, 2, [3, [4]], 5]],
    [[[1, [2, [3, [4]]], 5], 2], [1, 2, 3, [4], 5]],
    [[[1, [2, [3, [4]]], 5], 100], [1, 2, 3, 4, 5]],
    [[[1, 2, 3], 1], [1, 2, 3]],
    [[[], 5], []],
    [[[[], [[]], [[], [[]]]], 1], [[], [], [[]]]],
    [[[1, [2, [3]]], 0], [1, [2, [3]]]],
    [[[[1], [2], [3]], 10], [1, 2, 3]],
    [[[1, [2, [3, [4, [5]]]]], 3], [1, 2, 3, 4, [5]]]
  ],
  time: "O(n)", space: "O(n)",
  idea: "Loop over the items. A number, or an array when `depth` is 0, goes into the result as it is. An array with depth left is flattened recursively with `depth - 1`, and its items are pushed with spread.",
  ans: `type Nested = number | Nested[];

const flatten = (arr: Nested[], depth: number): Nested[] => {
    const out: Nested[] = [];
    for (const item of arr) {
        if (Array.isArray(item) && depth > 0) {
            out.push(...flatten(item, depth - 1));
        } else {
            out.push(item);
        }
    }
    return out;
};`
},
{
  slug: "deep-equal", title: "Deep equal", diff: "Medium", pattern: "Recursion", group: BEYOND, src: GFE,
  fn: "deepEqual", params: "a: unknown, b: unknown", ret: "boolean", def: "false",
  desc: [
    "Write `deepEqual(a, b)`, which says whether two JSON-style values are structurally the same. Values are numbers, strings, booleans, `null`, arrays and plain objects.",
    "Arrays are equal when they have the same length and equal items in the same order. Objects are equal when they have exactly the same keys, in any order, with equal values. An array never equals an object, and `\"1\"` doesn't equal `1`."
  ],
  ex: [
    ["a = {a:1,b:{c:[1,2]}}, b = {b:{c:[1,2]},a:1}", "true", "key order doesn't matter"],
    ["a = {a:1}, b = {a:1,b:2}", "false"],
    ["a = [], b = {}", "false"]
  ],
  cons: ["Values nest at most 100 levels deep.", "There are no functions, Dates, Maps or cycles."],
  tests: [
    [[[1, 2, 3], [1, 2, 3]], true],
    [[{ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 }], true],
    [[{ a: 1 }, { a: 1, b: 2 }], false],
    [[{ a: 1, b: 2 }, { a: 1 }], false],
    [[[1, [2, 3]], [1, [2, 4]]], false],
    [["1", 1], false],
    [[null, {}], false],
    [[[], {}], false],
    [[{ a: null }, { b: null }], false],
    [[null, null], true],
    [[{}, {}], true],
    [[[{ x: [1, { y: "z" }] }], [{ x: [1, { y: "z" }] }]], true]
  ],
  time: "O(n) over every value inside", space: "O(depth) for the recursion",
  idea: "Start with `a === b`, which settles primitives and `null`. If either side isn't an object, they differ. Then make sure both are arrays or both are not. Arrays compare length and every item. Objects compare their key counts, then check each key of `a` exists in `b` with a deep-equal value.",
  ans: `const deepEqual = (a: unknown, b: unknown): boolean => {
    if (a === b) return true;                 // same primitive, or both null
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;

    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((item, i) => deepEqual(item, b[i]));
    }

    const objA = a as Record<string, unknown>;
    const objB = b as Record<string, unknown>;
    const keys = Object.keys(objA);
    if (keys.length !== Object.keys(objB).length) return false;
    return keys.every(key => key in objB && deepEqual(objA[key], objB[key]));
};`
},
{
  slug: "deep-merge", title: "Deep merge", diff: "Medium", pattern: "Recursion", group: BEYOND, src: GFE,
  fn: "deepMerge", params: "a: JsonObject, b: JsonObject", ret: "JsonObject", def: "{}",
  pre: `type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };`,
  desc: [
    "Settings often come from defaults overridden by user choices. Write `deepMerge(a, b)`, which returns a new object with everything from `a` and `b`.",
    "When a key is in both and both values are plain objects, merge those objects the same way. In every other case the value from `b` wins: arrays are replaced, not joined, and `null` in `b` replaces whatever `a` had.",
    "Don't change `a` or `b`."
  ],
  ex: [
    ["a = {a:{x:1,y:2}}, b = {a:{y:3,z:4}}", "{a:{x:1,y:3,z:4}}"],
    ["a = {a:[1,2]}, b = {a:[3]}", "{a:[3]}", "arrays are replaced"],
    ["a = {a:{x:1}}, b = {a:5}", "{a:5}"]
  ],
  cons: ["Objects nest at most 100 levels deep."],
  tests: [
    [[{ a: 1 }, { b: 2 }], { a: 1, b: 2 }],
    [[{ a: 1 }, { a: 2 }], { a: 2 }],
    [[{ a: { x: 1, y: 2 } }, { a: { y: 3, z: 4 } }], { a: { x: 1, y: 3, z: 4 } }],
    [[{ a: [1, 2] }, { a: [3] }], { a: [3] }],
    [[{ a: { x: 1 } }, { a: 5 }], { a: 5 }],
    [[{ a: 5 }, { a: { x: 1 } }], { a: { x: 1 } }],
    [[{ a: { b: { c: { d: 1 } } } }, { a: { b: { c: { e: 2 } }, f: 3 } }], { a: { b: { c: { d: 1, e: 2 } }, f: 3 } }],
    [[{}, {}], {}],
    [[{ a: null }, { a: { x: 1 } }], { a: { x: 1 } }],
    [[{ a: { x: 1 } }, { a: null }], { a: null }]
  ],
  time: "O(size of a + size of b)", space: "O(size of the result)",
  idea: "Copy `a` with spread, then go through `b`'s entries. If the copy and `b` both hold a plain object under that key, recurse on the pair; otherwise take `b`'s value. A small type guard, `isObject`, keeps arrays and `null` out of the object branch.",
  ans: `type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

const isObject = (value: Json | undefined): value is JsonObject => {
    return typeof value === "object" && value !== null && !Array.isArray(value);
};

const deepMerge = (a: JsonObject, b: JsonObject): JsonObject => {
    const out: JsonObject = { ...a };          // a shallow copy; a itself is untouched
    for (const [key, value] of Object.entries(b)) {
        const current = out[key];
        out[key] = isObject(current) && isObject(value) ? deepMerge(current, value) : value;
    }
    return out;
};`
},
{
  slug: "rate-limiter", title: "Rate limiter", diff: "Medium", pattern: "Design", group: BEYOND, src: PRACTICAL,
  fn: "RateLimiter", adapter: "design", note: DESIGN_NOTE,
  stub: `class RateLimiter {
    constructor(limit: number, windowMs: number) {
        // Write your code here
    }

    allow(user: string, now: number): boolean {
        return false;
    }
}
`,
  desc: [
    "An API lets each user make at most `limit` requests in any window of `windowMs` milliseconds. Build `RateLimiter` with a sliding window.",
    "`allow(user, now)` is called for each request at time `now`. It returns `true` and counts the request if that user has fewer than `limit` allowed requests in the window `(now - windowMs, now]`. Otherwise it returns `false`, and the refused request doesn't count.",
    "A request exactly `windowMs` ago has left the window. Calls arrive in time order, and each user has their own limit."
  ],
  ex: [
    ["new RateLimiter(2, 1000); allow(\"a\", 0); allow(\"a\", 500); allow(\"a\", 999); allow(\"a\", 1000)", "[null, true, true, false, true]", "at 1000 the request at 0 has left the window"]
  ],
  cons: ["1 <= limit <= 1000", "1 <= windowMs <= 10^6", "now never decreases between calls."],
  tests: [
    [[["RateLimiter", "allow", "allow", "allow", "allow", "allow", "allow"], [[2, 1000], ["a", 0], ["a", 500], ["a", 999], ["a", 1000], ["a", 1001], ["b", 1001]]],
      [null, true, true, false, true, false, true]],
    [[["RateLimiter", "allow", "allow", "allow", "allow", "allow"], [[1, 10], ["a", 0], ["a", 9], ["a", 10], ["a", 10], ["a", 25]]],
      [null, true, false, true, false, true]],
    [[["RateLimiter", "allow", "allow", "allow", "allow", "allow", "allow", "allow", "allow", "allow"], [[3, 100], ["x", 1], ["y", 2], ["x", 3], ["x", 4], ["x", 5], ["y", 50], ["x", 101], ["x", 102], ["y", 150]]],
      [null, true, true, true, true, false, true, true, false, true]],
    [[["RateLimiter", "allow", "allow", "allow", "allow", "allow", "allow", "allow"], [[2, 1000], ["a", 0], ["a", 0], ["a", 0], ["a", 999], ["a", 1000], ["a", 1000], ["a", 1000]]],
      [null, true, true, false, false, true, true, false]],
    [[["RateLimiter", "allow"], [[5, 60000], ["u", 123]]], [null, true]]
  ],
  time: "O(1) amortized per call", space: "O(users × limit)",
  idea: "Keep a `Map` from user to the times of their allowed requests, oldest first. On each call, drop times that have left the window from the front, then allow the request only if fewer than `limit` remain. Each time is pushed and removed once, so the work averages out to O(1).",
  ans: `class RateLimiter {
    // user -> times of their allowed requests, oldest first
    private log = new Map<string, number[]>();

    constructor(private limit: number, private windowMs: number) {}

    allow(user: string, now: number): boolean {
        const times = this.log.get(user) ?? [];
        while (times.length > 0 && times[0] <= now - this.windowMs) times.shift();
        this.log.set(user, times);

        if (times.length >= this.limit) return false;
        times.push(now);
        return true;
    }
}`
},
{
  slug: "ttl-cache", title: "Cache with expiry (TTL)", diff: "Easy", pattern: "Design", group: BEYOND, src: PRACTICAL,
  fn: "TTLCache", adapter: "design", note: DESIGN_NOTE,
  stub: `class TTLCache {
    constructor() {
        // Write your code here
    }

    set(key: string, value: string, now: number, ttl: number): void {
    }

    get(key: string, now: number): string | null {
        return null;
    }

    size(now: number): number {
        return 0;
    }
}
`,
  desc: [
    "Build an in-memory key-value store where every entry expires. Time is passed in as `now`, in milliseconds.",
    "`set(key, value, now, ttl)` stores the value until time `now + ttl`. Setting a key again replaces both its value and its expiry.",
    "`get(key, now)` returns the value, or `null` if the key was never set or has expired. An entry has expired once `now >= now_set + ttl`.",
    "`size(now)` returns how many keys have not expired."
  ],
  ex: [
    ["new TTLCache(); set(\"a\", \"1\", 0, 100); get(\"a\", 99); get(\"a\", 100)", "[null, null, \"1\", null]"]
  ],
  cons: ["1 <= ttl <= 10^9", "now never decreases between calls.", "At most 10^4 calls."],
  tests: [
    [[["TTLCache", "set", "get", "get", "get", "size"], [[], ["a", "1", 0, 100], ["a", 50], ["a", 99], ["a", 100], [100]]],
      [null, null, "1", "1", null, 0]],
    [[["TTLCache", "set", "set", "size", "get", "size", "get"], [[], ["a", "1", 0, 100], ["b", "2", 10, 50], [20], ["b", 59], [60], ["b", 60]]],
      [null, null, null, 2, "2", 1, null]],
    [[["TTLCache", "set", "set", "get", "size", "get"], [[], ["a", "x", 0, 10], ["a", "y", 5, 100], ["a", 20], [20], ["a", 105]]],
      [null, null, null, "y", 1, null]],
    [[["TTLCache", "get", "size"], [[], ["nope", 0], [0]]], [null, null, 0]],
    [[["TTLCache", "set", "set", "set", "size", "size", "size", "size"], [[], ["k1", "a", 0, 10], ["k2", "b", 0, 20], ["k3", "c", 0, 30], [0], [10], [25], [30]]],
      [null, null, null, null, 3, 2, 1, 0]]
  ],
  time: "O(1) for set and get, O(n) for size", space: "O(n)",
  idea: "Store `{ value, expiresAt }` in a `Map`. `get` checks the expiry and deletes stale entries as it finds them. `size` walks the map, deletes everything expired and returns `map.size`. In a real service you'd also clean up on a timer, or keep entries in a heap ordered by expiry.",
  ans: `class TTLCache {
    private store = new Map<string, { value: string; expiresAt: number }>();

    set(key: string, value: string, now: number, ttl: number): void {
        this.store.set(key, { value, expiresAt: now + ttl });
    }

    get(key: string, now: number): string | null {
        const entry = this.store.get(key);
        if (!entry) return null;
        if (now >= entry.expiresAt) {
            this.store.delete(key);
            return null;
        }
        return entry.value;
    }

    size(now: number): number {
        for (const [key, entry] of this.store) {   // deleting while looping a Map is safe
            if (now >= entry.expiresAt) this.store.delete(key);
        }
        return this.store.size;
    }
}`
},
{
  slug: "autocomplete", title: "Autocomplete", diff: "Medium", pattern: "Trie", group: BEYOND, src: PRACTICAL,
  fn: "Autocomplete", adapter: "design", note: DESIGN_NOTE,
  stub: `class Autocomplete {
    constructor() {
        // Write your code here
    }

    add(word: string, weight: number): void {
    }

    suggest(prefix: string, k: number): string[] {
        return [];
    }
}
`,
  desc: [
    "Build the engine behind a search box's suggestions.",
    "`add(word, weight)` adds a word with a popularity weight. Adding a word that's already there replaces its weight.",
    "`suggest(prefix, k)` returns up to `k` words that start with `prefix`: highest weight first, and alphabetical when weights tie. A word counts as starting with itself, and the empty prefix matches every word."
  ],
  ex: [
    ["add(\"car\", 5); add(\"cart\", 3); add(\"care\", 8); suggest(\"car\", 2)", "[\"care\", \"car\"]"],
    ["add(\"apple\", 1); add(\"ape\", 1); suggest(\"ap\", 5)", "[\"ape\", \"apple\"]", "a tie, so alphabetical"]
  ],
  cons: ["Words use lowercase letters a-z.", "1 <= k <= 100", "At most 10^4 calls."],
  tests: [
    [[["Autocomplete", "add", "add", "add", "add", "suggest", "suggest", "suggest", "suggest"], [[], ["car", 5], ["cart", 3], ["care", 8], ["dog", 10], ["car", 2], ["ca", 5], ["d", 1], ["x", 3]]],
      [null, null, null, null, null, ["care", "car"], ["care", "car", "cart"], ["dog"], []]],
    [[["Autocomplete", "add", "add", "add", "suggest", "suggest"], [[], ["apple", 1], ["apply", 1], ["ape", 1], ["ap", 3], ["app", 1]]],
      [null, null, null, null, ["ape", "apple", "apply"], ["apple"]]],
    [[["Autocomplete", "add", "add", "suggest", "add", "suggest"], [[], ["hi", 1], ["hello", 2], ["h", 2], ["hi", 9], ["h", 2]]],
      [null, null, null, ["hello", "hi"], null, ["hi", "hello"]]],
    [[["Autocomplete", "add", "add", "add", "suggest"], [[], ["b", 1], ["a", 1], ["c", 2], ["", 2]]],
      [null, null, null, null, ["c", "a"]]],
    [[["Autocomplete", "add", "suggest", "suggest"], [[], ["tea", 4], ["team", 3], ["tea", 3]]],
      [null, null, [], ["tea"]]]
  ],
  time: "add O(word length); suggest O(prefix + m log m) for m matches", space: "O(total letters)",
  idea: "Store the words in a trie: each node maps a letter to a child node and remembers a weight if a word ends there. `suggest` walks down the prefix, collects every word under that node with a DFS, sorts by weight then name, and keeps the first `k`. For very large tries you'd cache the top words at each node instead.",
  ans: `class TrieNode {
    children = new Map<string, TrieNode>();
    weight: number | null = null;   // set when a word ends at this node
}

class Autocomplete {
    private root = new TrieNode();

    add(word: string, weight: number): void {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
            node = node.children.get(ch)!;
        }
        node.weight = weight;
    }

    suggest(prefix: string, k: number): string[] {
        let node: TrieNode | undefined = this.root;
        for (const ch of prefix) {
            node = node.children.get(ch);
            if (!node) return [];
        }

        const found: [string, number][] = [];
        const collect = (n: TrieNode, word: string): void => {
            if (n.weight !== null) found.push([word, n.weight]);
            for (const [ch, child] of n.children) collect(child, word + ch);
        };
        collect(node, prefix);

        found.sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
        return found.slice(0, k).map(([word]) => word);
    }
}`
},
{
  slug: "log-parser", title: "Count errors in logs", diff: "Easy", pattern: "Strings & Regex", group: BEYOND, src: PRACTICAL,
  fn: "parseErrors", params: "lines: string[]", ret: "Record<string, number>", def: "{}",
  desc: [
    "You're given lines from a service log. A well-formed line looks like `2026-01-01T10:00:00Z ERROR auth: token expired`: a timestamp in exactly that format, one space, a level (`INFO`, `WARN` or `ERROR`, in capitals), one space, a service name made of letters, digits and dashes, a colon, a space, then any message.",
    "Return an object that counts the `ERROR` lines for each service. Skip lines that don't match the format. Services with no errors don't appear."
  ],
  ex: [
    ['lines = ["2026-01-01T10:00:00Z ERROR auth: token expired", "2026-01-01T10:00:01Z INFO auth: ok", "2026-01-01T10:00:02Z ERROR billing: declined"]', '{"auth":1,"billing":1}'],
    ['lines = ["garbage", "ERROR db: no timestamp"]', "{}"]
  ],
  cons: ["0 <= lines.length <= 10^5", "Messages can contain colons."],
  tests: [
    [[["2026-01-01T10:00:00Z ERROR auth: token expired", "2026-01-01T10:00:01Z INFO auth: login ok", "2026-01-01T10:00:02Z ERROR billing: card declined", "2026-01-01T10:00:03Z ERROR auth: bad password"]], { auth: 2, billing: 1 }],
    [[[]], {}],
    [[["garbage line", "2026-01-01T10:00:00Z ERROR api-gateway: timeout", "ERROR db: missing timestamp"]], { "api-gateway": 1 }],
    [[["2026-01-01T10:00:00Z WARN db: slow query", "2026-01-01T10:00:00Z INFO db: ok"]], {}],
    [[["2026-01-01T10:00:00Z ERROR db: error: disk full: retrying"]], { db: 1 }],
    [[["2026-01-01T10:00:00Z error db: lowercase level", "2026-01-01 ERROR db: short timestamp", "2026-01-01T10:00:00Z ERROR db no colon"]], {}],
    [[["2026-03-09T23:59:59Z ERROR a1: x", "2026-03-09T23:59:59Z ERROR b2: y", "2026-03-09T23:59:59Z ERROR a1: z", "2026-03-09T23:59:59Z WARN b2: w", "2026-03-09T23:59:59Z ERROR c3: v"]], { a1: 2, b2: 1, c3: 1 }],
    [[["2026-01-01T10:00:00Z  ERROR db: two spaces", "2026-01-01T10:00:00Z ERROR db: ok"]], { db: 1 }]
  ],
  time: "O(total characters)", space: "O(number of services)",
  idea: "One regular expression with anchors (`^...$`) checks the whole line and captures the level and the service. Skip the line if it doesn't match or the level isn't `ERROR`; otherwise add one to that service's count with `?? 0`.",
  ans: `const parseErrors = (lines: string[]): Record<string, number> => {
    // timestamp, level, service, message
    const pattern = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z (INFO|WARN|ERROR) ([A-Za-z0-9-]+): (.*)$/;
    const counts: Record<string, number> = {};

    for (const line of lines) {
        const match = pattern.exec(line);
        if (!match || match[1] !== "ERROR") continue;
        const service = match[2];
        counts[service] = (counts[service] ?? 0) + 1;
    }
    return counts;
};`
},
{
  slug: "circuit-breaker", title: "Circuit breaker", diff: "Medium", pattern: "Design", group: BEYOND, src: PRACTICAL,
  fn: "CircuitBreaker", adapter: "design", note: DESIGN_NOTE,
  stub: `type BreakerState = "closed" | "open" | "half-open";

class CircuitBreaker {
    constructor(threshold: number, cooldownMs: number) {
        // Write your code here
    }

    state(now: number): BreakerState {
        return "closed";
    }

    canRequest(now: number): boolean {
        return true;
    }

    record(success: boolean, now: number): void {
    }
}
`,
  desc: [
    "A circuit breaker stops a service from hammering a dependency that keeps failing. Build one with three states.",
    "**Closed** (the start): requests are allowed. Each failure adds to a count of failures in a row, and a success resets it to 0. When the count reaches `threshold`, the breaker opens at that moment.",
    "**Open**: requests are refused until `cooldownMs` has passed since it opened. From time `openedAt + cooldownMs` on it is **half-open**.",
    "**Half-open**: requests are allowed. The next recorded result decides: a success closes the breaker with the count back at 0, and a failure opens it again from that moment.",
    "`state(now)` returns `\"closed\"`, `\"open\"` or `\"half-open\"`. `canRequest(now)` returns whether a request may go out. `record(success, now)` reports the result of a request that was allowed."
  ],
  ex: [
    ["new CircuitBreaker(2, 1000); record(false, 0); record(false, 5); canRequest(500); canRequest(1005)", "[null, null, null, false, true]", "two failures open it at 5; at 1005 it's half-open"]
  ],
  cons: ["1 <= threshold <= 100", "1 <= cooldownMs <= 10^6", "now never decreases between calls."],
  tests: [
    [[["CircuitBreaker", "state", "record", "state", "record", "state", "canRequest", "canRequest", "state", "record", "state"], [[2, 1000], [0], [false, 0], [1], [false, 5], [5], [500], [1005], [1005], [true, 1006], [1006]]],
      [null, "closed", null, "closed", null, "open", false, true, "half-open", null, "closed"]],
    [[["CircuitBreaker", "record", "record", "record", "record", "record", "state", "record", "state"], [[3, 100], [false, 0], [false, 1], [true, 2], [false, 3], [false, 4], [4], [false, 5], [5]]],
      [null, null, null, null, null, null, "closed", null, "open"]],
    [[["CircuitBreaker", "record", "canRequest", "canRequest", "record", "state", "canRequest", "state"], [[1, 100], [false, 10], [109], [110], [false, 110], [150], [209], [210]]],
      [null, null, false, true, null, "open", false, "half-open"]],
    [[["CircuitBreaker", "canRequest", "record", "canRequest", "state"], [[5, 50], [0], [true, 0], [1], [1]]],
      [null, true, null, true, "closed"]],
    [[["CircuitBreaker", "record", "record", "state", "record", "record", "state", "record", "state"], [[2, 10], [false, 0], [false, 0], [10], [true, 10], [false, 11], [11], [false, 12], [12]]],
      [null, null, null, "half-open", null, null, "closed", null, "open"]]
  ],
  time: "O(1) per call", space: "O(1)",
  idea: "You only need two fields: failures in a row, and when the breaker opened (`null` when closed). The state is worked out from those whenever it's asked for: closed if `openedAt` is null, otherwise open or half-open depending on whether the cooldown has passed. `record` reads the state first, then updates the two fields.",
  ans: `type BreakerState = "closed" | "open" | "half-open";

class CircuitBreaker {
    private failures = 0;                     // failures in a row while closed
    private openedAt: number | null = null;   // when it last opened; null while closed

    constructor(private threshold: number, private cooldownMs: number) {}

    state(now: number): BreakerState {
        if (this.openedAt === null) return "closed";
        return now >= this.openedAt + this.cooldownMs ? "half-open" : "open";
    }

    canRequest(now: number): boolean {
        return this.state(now) !== "open";
    }

    record(success: boolean, now: number): void {
        if (this.state(now) === "half-open") {
            if (success) this.openedAt = null;   // recovered: close
            else this.openedAt = now;            // still failing: open again
            this.failures = 0;
            return;
        }
        if (success) {
            this.failures = 0;
            return;
        }
        this.failures++;
        if (this.failures >= this.threshold) {
            this.openedAt = now;
            this.failures = 0;
        }
    }
}`
},
{
  slug: "duplicate-files", title: "Find duplicate files", diff: "Easy", pattern: "Hashing", group: BEYOND, src: PRACTICAL,
  fn: "findDuplicates", params: "files: [string, string][]", ret: "string[][]", def: "[]", cmp: "groups",
  desc: [
    "You're cleaning up a disk. Each file is given as a pair `[path, content]`. Return the groups of paths whose contents are exactly the same.",
    "Only include groups with at least two files. The groups, and the paths inside each group, can be in any order. Empty files count as duplicates of each other."
  ],
  ex: [
    ['files = [["a.txt","hello"],["b.txt","world"],["c.txt","hello"]]', '[["a.txt","c.txt"]]'],
    ['files = [["x","1"],["y","2"]]', "[]"]
  ],
  cons: ["0 <= files.length <= 10^4", "Paths are unique."],
  tests: [
    [[[["a.txt", "hello"], ["b.txt", "world"], ["c.txt", "hello"]]], [["a.txt", "c.txt"]]],
    [[[]], []],
    [[[["x", "1"], ["y", "2"]]], []],
    [[[["p/1", "A"], ["p/2", "B"], ["q/1", "A"], ["q/2", "B"], ["r", "A"]]], [["p/1", "q/1", "r"], ["p/2", "q/2"]]],
    [[[["e1", ""], ["e2", ""]]], [["e1", "e2"]]],
    [[[["a", "ab"], ["b", "ba"], ["c", "ab"]]], [["a", "c"]]],
    [[[["one", "same"]]], []],
    [[[["a", "x"], ["b", "x"], ["c", "x"], ["d", "x"]]], [["a", "b", "c", "d"]]]
  ],
  time: "O(total content length)", space: "O(total content length)",
  idea: "Group paths in a `Map` keyed by content, then keep the groups with more than one path. On a real disk you can't hold every file in memory, so the follow-up is to group by file size first, then by a hash of the first few KB, and only compare full hashes inside groups that still match.",
  ans: `const findDuplicates = (files: [string, string][]): string[][] => {
    const byContent = new Map<string, string[]>();   // content -> paths
    for (const [path, content] of files) {
        const paths = byContent.get(content) ?? [];
        paths.push(path);
        byContent.set(content, paths);
    }
    return [...byContent.values()].filter(paths => paths.length > 1);
};`
}
];

const PROBLEMS = [...PROBLEMS_A, ...PROBLEMS_B, ...PROBLEMS_C];
