// TypeScript quick reference for someone who knows Java.
// Each item: h (heading), ts (TypeScript code), optional java (the Java you'd write), optional note.
const QUICKREF = [
{
  id: "types", title: "Variables and types",
  items: [
    { h: "Declaring variables", java: `int n = 5;
final String name = "a";
var list = new ArrayList<Integer>();`, ts: `let n = 5;             // can be reassigned
const name = "a";      // can't be reassigned (contents of objects/arrays still can change)
let total: number = 0; // type written explicitly
// never use var: it ignores block scope` },
    { h: "Basic types", java: `int, long, double  ->  one type
char               ->  no char type
boolean, String`, ts: `number    // every int, long and double (64-bit float)
string    // a "char" is just a string of length 1
boolean
bigint    // 123n, for exact huge integers
null, undefined
any       // turns type checking off; avoid
unknown   // like Object: check the type before using it` },
    { h: "Array, tuple and type aliases", ts: `const nums: number[] = [1, 2, 3];
const grid: number[][] = [[1, 2], [3, 4]];
const pair: [number, string] = [1, "a"];   // tuple: fixed length and types
type Point = [number, number];
type Id = number | string;                 // union: either one` }
  ]
},
{
  id: "arrays", title: "Arrays (ArrayList)",
  items: [
    { h: "Creating", java: `int[] a = new int[n];            // zeros
List<Integer> list = new ArrayList<>();
int[][] g = new int[r][c];`, ts: `const a = new Array<number>(n).fill(0);
const list: number[] = [];
const g = Array.from({ length: r }, () => new Array<number>(c).fill(0));
// NOT new Array(r).fill([]): every row would be the SAME array
const lists: number[][] = Array.from({ length: n }, () => []);
const range = Array.from({ length: 5 }, (_, i) => i);   // [0,1,2,3,4]` },
    { h: "Adding, removing, reading", java: `list.add(x);  list.get(i);  list.size();
list.remove(list.size() - 1);
list.add(0, x);`, ts: `a.push(x);          // add to end (returns new length)
a.pop();            // remove from end, returns it (undefined if empty)
a.unshift(x);       // add to front   (O(n))
a.shift();          // remove from front (O(n))
a[i];  a.length;
a.at(-1);           // last element
a.splice(i, 1);     // remove 1 element at index i
a.splice(i, 0, x);  // insert x at index i` },
    { h: "Searching and checking", java: `list.contains(x);  list.indexOf(x);`, ts: `a.includes(x);               // boolean
a.indexOf(x);                // -1 if missing
a.find(v => v > 3);          // first match or undefined
a.findIndex(v => v > 3);     // -1 if none
a.some(v => v < 0);          // any match?
a.every(v => v >= 0);        // all match?` },
    { h: "Copying and slicing", java: `Arrays.copyOfRange(a, l, r);
new ArrayList<>(list);`, ts: `a.slice(l, r);       // copy of [l, r)
a.slice();           // full copy
[...a];              // full copy
a.concat(b);  [...a, ...b];   // join two arrays
a.reverse();         // reverses IN PLACE
a.toReversed();      // returns a reversed copy` },
    { h: "Streams equivalents", java: `list.stream().map(x -> x * 2).collect(...)
list.stream().filter(x -> x > 0)...
list.stream().mapToInt(i->i).sum();`, ts: `a.map(x => x * 2);
a.filter(x => x > 0);
a.reduce((sum, x) => sum + x, 0);    // always give the start value
a.forEach((x, i) => { /* ... */ });
a.join(",");                          // "1,2,3"
a.flat();                             // [[1],[2,3]] -> [1,2,3]` }
  ]
},
{
  id: "stack-queue", title: "Stack, queue and deque",
  items: [
    { h: "Stack: just an array", java: `Deque<Integer> st = new ArrayDeque<>();
st.push(x); st.pop(); st.peek(); st.isEmpty();`, ts: `const st: number[] = [];
st.push(x);
st.pop();             // undefined if empty
st[st.length - 1];    // peek  (or st.at(-1))
st.length === 0;      // isEmpty` },
    { h: "Queue for BFS", java: `Queue<Integer> q = new ArrayDeque<>();
q.offer(x); q.poll();`, ts: `// Simple and fine for small inputs (shift is O(n)):
const q = [start];
while (q.length) {
    const node = q.shift()!;
}

// Fast version: keep a head index instead of shifting
const queue = [start];
for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    queue.push(...neighbours(node));
}

// Or process level by level
let level = [root];
while (level.length) {
    const next: TreeNode[] = [];
    for (const n of level) { /* push children into next */ }
    level = next;
}` },
    { h: "Deque", ts: `// No built-in deque. push/pop at the back are O(1);
// unshift/shift at the front are O(n).
// For a monotonic deque (sliding window max), store indexes in an array
// and move a head pointer forward instead of calling shift().` }
  ]
},
{
  id: "maps", title: "Map (HashMap)",
  items: [
    { h: "Basics", java: `Map<String, Integer> m = new HashMap<>();
m.put(k, v); m.get(k); m.containsKey(k);
m.remove(k); m.size();
m.getOrDefault(k, 0);`, ts: `const m = new Map<string, number>();
m.set(k, v);          // returns the map, so you can chain .set().set()
m.get(k);             // value or undefined (never throws)
m.has(k);
m.delete(k);
m.size;               // a property, not a method
m.get(k) ?? 0;        // getOrDefault` },
    { h: "Counting and grouping", java: `m.merge(k, 1, Integer::sum);
m.computeIfAbsent(k, x -> new ArrayList<>()).add(v);`, ts: `m.set(k, (m.get(k) ?? 0) + 1);            // count

if (!groups.has(k)) groups.set(k, []);    // group
groups.get(k)!.push(v);                   // ! = "I know it's there"` },
    { h: "Looping", java: `for (Map.Entry<K,V> e : m.entrySet())
for (K k : m.keySet())`, ts: `for (const [k, v] of m) { }          // same as m.entries()
for (const k of m.keys()) { }
for (const v of m.values()) { }
[...m.values()];                      // to an array
[...m].sort((a, b) => b[1] - a[1]);   // entries sorted by value, descending
new Map([["a", 1], ["b", 2]]);        // from pairs
// Map remembers insertion order
for (const [k, v] of m) if (v < 0) m.delete(k);   // deleting while looping is safe
// (in Java this throws ConcurrentModificationException)` },
    { h: "Keys are compared like ===", ts: `const m = new Map<number[], number>();
m.set([1, 2], 5);
m.get([1, 2]);        // undefined! a different array object

// Use a string key for pairs, coordinates and sorted letters
const key = r + "," + c;        // or \`\${r},\${c}\`
const seen = new Map<string, number>();` }
  ]
},
{
  id: "sets", title: "Set (HashSet)",
  items: [
    { h: "Basics", java: `Set<Integer> s = new HashSet<>();
s.add(x); s.contains(x); s.remove(x); s.size();`, ts: `const s = new Set<number>();
s.add(x);  s.has(x);  s.delete(x);  s.size;
const fromArr = new Set(nums);          // removes duplicates
const back = [...fromArr];              // to array
for (const x of s) { }
// add() returns the set, not a boolean. To check "was it new?":
if (s.has(x)) return true; s.add(x);` },
    { h: "Visited grid cells", ts: `const visited = new Set<string>();
visited.add(\`\${r},\${c}\`);
visited.has(\`\${r},\${c}\`);
// or a number key: r * cols + c` }
  ]
},
{
  id: "heap", title: "Heap / priority queue",
  items: [
    { h: "There's no built-in PriorityQueue", java: `PriorityQueue<Integer> pq = new PriorityQueue<>();
PriorityQueue<int[]> pq = new PriorityQueue<>((a,b) -> a[0]-b[0]);`, ts: `// Options, easiest first:
// 1. Small inputs: sort an array and take from the end
// 2. Bucket sort when values are bounded (Top K Frequent)
// 3. On LeetCode itself these are available without imports:
const pq = new MinPriorityQueue<number>();          // also MaxPriorityQueue
pq.enqueue(5); pq.dequeue(); pq.front(); pq.size(); pq.isEmpty();
const byDist = new PriorityQueue<number[]>((a, b) => a[0] - b[0]);
// (they are NOT available on this practice page)` },
    { h: "A small MinHeap you can paste", ts: `class MinHeap<T> {
    private a: T[] = [];
    constructor(private less: (x: T, y: T) => boolean) {}
    get size() { return this.a.length; }
    peek(): T | undefined { return this.a[0]; }
    push(v: T): void {
        const a = this.a; a.push(v);
        let i = a.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (!this.less(a[i], a[p])) break;
            [a[i], a[p]] = [a[p], a[i]]; i = p;
        }
    }
    pop(): T | undefined {
        const a = this.a; if (!a.length) return undefined;
        const top = a[0], last = a.pop()!;
        if (a.length) {
            a[0] = last;
            let i = 0;
            while (true) {
                const l = 2 * i + 1, r = l + 1; let m = i;
                if (l < a.length && this.less(a[l], a[m])) m = l;
                if (r < a.length && this.less(a[r], a[m])) m = r;
                if (m === i) break;
                [a[i], a[m]] = [a[m], a[i]]; i = m;
            }
        }
        return top;
    }
}
const h = new MinHeap<number>((x, y) => x < y);     // max-heap: x > y` }
  ]
},
{
  id: "strings", title: "Strings and characters",
  items: [
    { h: "Reading", java: `s.length(); s.charAt(i);
s.substring(l, r); s.toCharArray();`, ts: `s.length;               // property
s[i];  s.charAt(i);     // a 1-letter string
s.slice(l, r);          // [l, r), negatives count from the end
s.substring(l, r);
[...s];  s.split("");   // to array of characters
s.indexOf("ab");  s.includes("ab");
s.startsWith("a");  s.endsWith("z");` },
    { h: "Building and changing", java: `StringBuilder sb = new StringBuilder();
sb.append(x); sb.reverse(); sb.toString();`, ts: `// Strings are immutable: s[i] = "x" silently does nothing
const parts: string[] = [];
parts.push("a"); parts.push("b");
parts.join("");                 // the StringBuilder pattern
[...s].reverse().join("");      // reverse a string
s.toLowerCase();  s.toUpperCase();  s.trim();
s.replaceAll("a", "b");
s.repeat(3);  s.padStart(5, "0");
\`total: \${n}\`;                 // template string (backticks)` },
    { h: "char arithmetic", java: `char c = s.charAt(i);
int idx = c - 'a';
char next = (char)(c + 1);
Character.isDigit(c);`, ts: `const idx = s.charCodeAt(i) - 97;          // 'a' is 97
const next = String.fromCharCode(c.charCodeAt(0) + 1);
const counts = new Array(26).fill(0);
counts[ch.charCodeAt(0) - 97]++;
/[0-9]/.test(c);   /[a-z]/i.test(c);   /[a-z0-9]/i.test(c);
Number("42");  parseInt("42", 10);  String(42);
+"7";              // unary plus: "7" -> 7` },
    { h: "Regex: match and capture groups", java: `Pattern p = Pattern.compile("(\\\\w+): (.*)");
Matcher m = p.matcher(s);
if (m.matches()) m.group(1);`, ts: `const re = /^(\\w+): (.*)$/;          // ^ and $ make it match the whole string
const m = re.exec(s);                   // RegExpExecArray | null
if (m) { m[0]; m[1]; m[2]; }            // whole match, group 1, group 2
re.test(s);                             // just true / false
s.match(/\\d+/g);                        // every match as string[] (or null)
/\\d{4}-\\d{2}/                          // \\d digit, \\w word char, \\s space, {n} n times
s.split(/\\s+/);  s.replace(/a/g, "b");` },
    { h: "Comparing", java: `a.equals(b);  a.compareTo(b);`, ts: `a === b;               // compares content for strings
a < b;                 // works, by UTF-16 code
a.localeCompare(b);    // -1, 0, 1: use in sort` }
  ]
},
{
  id: "loops", title: "Loops",
  items: [
    { h: "The for forms", java: `for (int i = 0; i < n; i++)
for (int x : arr)`, ts: `for (let i = 0; i < n; i++) { }
for (const x of arr) { }              // values: use this one
for (const [i, x] of arr.entries()) { } // index and value
for (const ch of s) { }               // characters of a string
for (const [k, v] of map) { }
for (const key in obj) { }            // keys of a plain object only
// for...in on an array gives STRING indexes "0","1"... avoid it` },
    { h: "while, break, labels", ts: `while (lo <= hi) { }
do { } while (cond);
outer: for (const row of grid) {
    for (const cell of row) {
        if (cell === 0) continue outer;
        if (cell === 9) break outer;
    }
}` }
  ]
},
{
  id: "spread", title: "Spread, rest and destructuring",
  items: [
    { h: "Spread ...", ts: `const copy = [...arr];
const merged = [...a, ...b, 99];
const chars = [...s];                    // string -> characters
const unique = [...new Set(arr)];
const values = [...map.values()];
const big = Math.max(...arr);            // fine up to ~100k elements
const o2 = { ...o, name: "new" };        // copy object, override a field` },
    { h: "Destructuring", ts: `const [a, b] = pair;
const [first, ...rest] = arr;            // rest is an array
[a, b] = [b, a];                         // swap, no temp
const { val, next } = node;
for (const [start, end] of intervals) { }
const [r, c] = queue[head];` },
    { h: "Rest parameters and defaults", java: `int sum(int... nums)`, ts: `function sum(...nums: number[]): number { return nums.reduce((s, x) => s + x, 0); }
function dfs(node: TreeNode | null, depth = 0) { }   // default value` }
  ]
},
{
  id: "sorting", title: "Sorting",
  items: [
    { h: "Always pass a comparator for numbers", java: `Arrays.sort(a);
list.sort((x, y) -> y - x);
Collections.sort(list);`, ts: `[10, 9, 1].sort();               // [1, 10, 9] !! sorts as strings
nums.sort((a, b) => a - b);      // ascending (sorts IN PLACE)
nums.sort((a, b) => b - a);      // descending
words.sort();                    // strings: fine without one
words.sort((a, b) => a.localeCompare(b));
const sorted = nums.toSorted((a, b) => a - b);   // copy, original unchanged` },
    { h: "By field or several keys", java: `Arrays.sort(iv, (x, y) -> x[0] - y[0]);
Comparator.comparing(...).thenComparing(...)`, ts: `intervals.sort((x, y) => x[0] - y[0]);
people.sort((a, b) => a.age - b.age || a.name.localeCompare(b.name));
// || moves on to the next key when the first gives 0
[...s].sort().join("");          // sort letters of a word` },
    { h: "Ways to write the comparator", java: `list.sort((a, b) -> a - b);
list.sort((a, b) -> {
    int diff = a - b;
    return diff;
});
list.sort(Integer::compare);
Comparator<Integer> desc = (a, b) -> b - a;
list.sort(desc);`, ts: `const nums = [5, 2, 9, 1];

// 1. Short arrow: no braces, the value after => is returned automatically
nums.sort((a, b) => a - b);

// 2. Arrow with a body in {}: you have to write return yourself
nums.sort((a, b) => {
    const diff = a - b;
    return diff;   // negative = a first, positive = b first, 0 = keep order
});
// Forget the return and it gives undefined, so the sort does nothing useful

// 3. A function defined elsewhere, passed by name (like Integer::compare)
function ascending(a: number, b: number): number {
    return a - b;
}
nums.sort(ascending);    // not ascending(): pass the function, don't call it
console.log(nums);       // [1, 2, 5, 9]

// 3b. A named arrow stored in a const (like a Comparator variable)
const descending = (a: number, b: number): number => b - a;
nums.sort(descending);
console.log(nums);       // [9, 5, 2, 1]` }
  ]
},
{
  id: "objects", title: "Objects and Record",
  items: [
    { h: "Plain object as a dictionary", ts: `const pairs: Record<string, string> = { ")": "(", "]": "[" };
pairs[")"];                       // "("
")" in pairs;                     // has key
Object.keys(o);  Object.values(o);  Object.entries(o);
// Keys are always strings. For counting and lookups in algorithms,
// prefer Map: any key type, .size, no surprise inherited keys.` }
  ]
},
{
  id: "functions", title: "Functions and closures",
  items: [
    { h: "Ways to write a function", java: `static int add(int a, int b) { ... }
(a, b) -> a + b`, ts: `function add(a: number, b: number): number { return a + b; }
const add2 = (a: number, b: number) => a + b;      // arrow function
const square = (x: number): number => { return x * x; };` },
    { h: "Helper inside a function (DFS)", ts: `function numIslands(grid: string[][]): number {
    const rows = grid.length;            // the helper can see these
    function dfs(r: number, c: number): void {
        if (r < 0 || r >= rows) return;
        dfs(r + 1, c);
    }
    let count = 0;
    // ...
    return count;
}` },
    { h: "Memoised recursion", ts: `const memo = new Map<number, number>();
function ways(n: number): number {
    if (n <= 1) return 1;
    if (memo.has(n)) return memo.get(n)!;
    const res = ways(n - 1) + ways(n - 2);
    memo.set(n, res);
    return res;
}` }
  ]
},
{
  id: "errors", title: "Errors: try / catch / throw",
  items: [
    { h: "try / catch / finally", java: `try {
    int n = Integer.parseInt(s);
} catch (NumberFormatException e) {
    System.out.println(e.getMessage());
} finally {
    cleanup();
}`, ts: `function parse(s: string): number {
    const n = Number(s);    // Number() and parseInt() return NaN instead of throwing
    if (Number.isNaN(n)) throw new Error(\`not a number: \${s}\`);
    return n;
}

try {
    console.log(parse("42"));
    console.log(parse("abc"));   // throws, so the next line never runs
    console.log("not reached");
} catch (e) {
    // e is unknown: TS can't know what was thrown
    if (e instanceof Error) console.log("caught:", e.message);
} finally {
    console.log("finally always runs");
}` },
    { h: "One catch block: check the type inside", java: `try { ... }
catch (IllegalArgumentException | IllegalStateException e) { ... }
catch (IOException e) { ... }`, ts: `function risky(kind: number): void {
    if (kind === 1) throw new RangeError("out of range");
    if (kind === 2) throw new TypeError("wrong type");
    if (kind === 3) throw "a plain string";   // legal, but always throw an Error
}

for (const kind of [1, 2, 3]) {
    try {
        risky(kind);
    } catch (e) {                 // only one catch, and it can't name a type
        if (e instanceof RangeError || e instanceof TypeError) {
            console.log("bad input:", e.message);
        } else if (e instanceof Error) {
            console.log("other error:", e.message);
        } else {
            console.log("not an Error:", e);
        }
    }
}` },
    { h: "Custom errors and rethrowing", java: `class NotFoundException extends RuntimeException {
    final int id;
    NotFoundException(int id) {
        super("no item " + id);
        this.id = id;
    }
}
catch (Exception e) { throw e; }`, ts: `class NotFoundError extends Error {
    constructor(public id: number) {
        super(\`no item \${id}\`);
        this.name = "NotFoundError";   // shows up in messages and logs
    }
}

function find(id: number): string {
    if (id !== 1) throw new NotFoundError(id);
    return "item 1";
}

try {
    find(7);
} catch (e) {
    if (e instanceof NotFoundError) console.log(e.name, e.id, e.message);
    else throw e;                      // rethrow what you can't handle
}` },
    { h: "No checked exceptions", java: `void read() throws IOException { ... }
// callers must catch or declare it`, ts: `// There's no throws clause, and nothing makes a caller catch.
// Any function can throw, so for expected failures return a result instead:
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function safeParse(text: string): Result<unknown> {
    try {
        return { ok: true, value: JSON.parse(text) };   // JSON.parse does throw
    } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
}

const r = safeParse("{bad json}");
if (r.ok) console.log(r.value);
else console.log("failed:", r.error);   // TS knows error exists on this branch` },
    { h: "catch without a variable, cause, and finally", java: `catch (Exception ignored) { }
throw new RuntimeException("load failed", e);
try { return 1; } finally { ... }`, ts: `// Leave out (e) when you don't use the error
try { JSON.parse("{"); } catch { console.log("ignored a parse error"); }

// Wrap and rethrow, keeping the original error as the cause
function load(): void {
    try {
        JSON.parse("{");
    } catch (e) {
        throw new Error("load failed", { cause: e });
    }
}
try {
    load();
} catch (e) {
    if (e instanceof Error) console.log(e.message, "<-", (e.cause as Error).message);
}

// finally runs even after a return. As in Java, never return from finally.
function f(): string {
    try { return "from try"; } finally { console.log("finally runs first"); }
}
console.log(f());` },
    { h: "try/catch vs .catch with Promises", java: `try { f.get(); } catch (ExecutionException e) { ... }
f.exceptionally(e -> "fallback");`, ts: `const fail = async (): Promise<string> => { throw new Error("network down"); };

// 1. try/catch around await reads like normal code. Use it most of the time.
try {
    await fail();
} catch (e) {
    console.log("try/catch:", e instanceof Error ? e.message : e);
}

// 2. .catch on the Promise is handy inline, for example to fall back to a value
const value = await fail().catch(() => "fallback");
console.log(".catch:", value);

// try/catch can't catch a Promise you didn't await
try {
    fail();            // no await: it fails later, outside the try
} catch {
    console.log("never runs");   // shows up as an uncaught error instead
}` }
  ]
},
{
  id: "async", title: "async / await and Promises",
  items: [
    { h: "Promises and async functions", java: `CompletableFuture<String> f =
    CompletableFuture.supplyAsync(() -> "hi");
f.thenApply(s -> s + "!")
 .thenAccept(System.out::println);
String s = f.join();   // blocks the thread`, ts: `// A Promise<T> is like CompletableFuture<T>: a value that arrives later.
const p: Promise<string> = Promise.resolve("hi");
p.then(s => s + "!").then(s => console.log(s));   // like thenApply / thenAccept
// (.then callbacks run later, after the code below)

// An async function always returns a Promise. await unwraps it like join(),
// but it only pauses this function, never the thread.
async function greet(name: string): Promise<string> {
    return "hi " + name;               // wrapped in a Promise for you
}
const msg = await greet("ana");        // top-level await works in the Playground
console.log(msg);                      // "hi ana"` },
    { h: "Making a Promise: sleep and setTimeout", java: `Thread.sleep(200);
CompletableFuture<User> f = new CompletableFuture<>();
f.complete(user);  f.completeExceptionally(ex);`, ts: `// new Promise gives you resolve (complete) and reject (completeExceptionally)
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchUser(id: number): Promise<{ id: number; name: string }> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (id < 0) reject(new Error("bad id"));
            else resolve({ id, name: "user" + id });
        }, 100);
    });
}

await sleep(200);                  // waits without blocking anything else
console.log(await fetchUser(7));   // { id: 7, name: "user7" }` },
    { h: "Errors: try/catch around await", java: `try { f.get(); }
catch (ExecutionException e) { ... }
f.exceptionally(e -> fallback);`, ts: `async function loadConfig(ok: boolean): Promise<string> {
    if (!ok) throw new Error("config missing");   // a throw becomes a rejected Promise
    return "config";
}

try {
    const cfg = await loadConfig(false);   // the rejection is thrown here
    console.log(cfg);
} catch (e) {
    // e is unknown: check it before reading .message
    console.log(e instanceof Error ? e.message : String(e));
} finally {
    console.log("done either way");
}

// Without await, use .catch (like exceptionally)
loadConfig(false).catch(e => console.log("caught:", e.message));` },
    { h: "Sequential vs parallel", java: `// sequential
int a = f1().join(); int b = f2().join();
// parallel
CompletableFuture.allOf(f1, f2).join();`, ts: `const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
async function slowDouble(n: number): Promise<number> {
    await sleep(100);
    return n * 2;
}

// Sequential: each await waits for the one before. About 300 ms.
let start = Date.now();
const a = await slowDouble(1);
const b = await slowDouble(2);
const c = await slowDouble(3);
console.log([a, b, c], Date.now() - start, "ms");

// Parallel: start all three, then wait for all of them. About 100 ms.
start = Date.now();
const [x, y, z] = await Promise.all([slowDouble(1), slowDouble(2), slowDouble(3)]);
console.log([x, y, z], Date.now() - start, "ms");

// Over an array: map starts every call at once
const doubled = await Promise.all([1, 2, 3].map(slowDouble));
// One at a time instead: for (const n of nums) { await slowDouble(n); }
// arr.forEach(async n => ...) does NOT wait for anything: avoid it
console.log(doubled);` },
    { h: "Promise.all, allSettled, race and any", java: `CompletableFuture.allOf(a, b).join();
CompletableFuture.anyOf(a, b).join();
f.orTimeout(1, TimeUnit.SECONDS);`, ts: `const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const after = async <T>(ms: number, value: T): Promise<T> => { await sleep(ms); return value; };
const failAfter = async (ms: number): Promise<never> => { await sleep(ms); throw new Error("failed after " + ms); };

// all: every result, in order. Rejects as soon as one fails.
const both: [number, string] = await Promise.all([after(50, 1), after(10, "two")]);
console.log(both);                     // [1, "two"]

// allSettled: never rejects, and says how each one ended
const results = await Promise.allSettled([after(10, "ok"), failAfter(20)]);
for (const r of results) {
    if (r.status === "fulfilled") console.log("value:", r.value);
    else console.log("error:", r.reason.message);
}

// race: the first to finish, success or failure. Handy for timeouts.
function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
    const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(\`timed out after \${ms} ms\`)), ms));
    return Promise.race([work, timeout]);
}
console.log(await withTimeout(after(10, "fast enough"), 100));

// any: the first success. Rejects only if every one fails.
console.log(await Promise.any([failAfter(5), after(20, "first success")]));` },
    { h: "Typing async code", ts: `// An async function's return type is always Promise<...>
async function count(): Promise<number> { return 3; }
async function log(msg: string): Promise<void> { console.log(msg); }
const load = async (id: number): Promise<string> => \`item \${id}\`;

// Awaited<T> unwraps a Promise type
type Count = Awaited<ReturnType<typeof count>>;   // number

class Api {
    private cache = new Map<string, string>();

    async get(key: string): Promise<string> {     // async methods work the same way
        const hit = this.cache.get(key);
        if (hit !== undefined) return hit;
        const value = await Promise.resolve(key.toUpperCase());   // pretend network call
        this.cache.set(key, value);
        return value;
    }
}

console.log(await new Api().get("a"), await load(1), await count());
await log("done");

// A common bug: forgetting await gives you the Promise, not the value
const oops = new Api().get("b");   // Promise<string>, not string
console.log(oops);                 // Promise {}` },
    { h: "One thread: what runs when", java: `// Java: real threads, synchronized, locks`, ts: `console.log("1 sync");
setTimeout(() => console.log("4 timer"), 0);                // runs after the current work
Promise.resolve().then(() => console.log("3 promise then")); // runs before timers
console.log("2 sync");

// JavaScript runs your code on one thread, so there's no synchronized and no locks.
// await lets other work run in between, but never at the same time as your code.
// A long loop blocks everything, timers and awaits included.` }
  ]
},
{
  id: "classes", title: "Classes, interfaces and generics",
  items: [
    { h: "Class", java: `class Node {
    int val; Node next;
    Node(int val) { this.val = val; }
}`, ts: `class Node {
    val: number;
    next: Node | null = null;
    constructor(val: number) { this.val = val; }
}
// Shorthand: parameter properties
class Point {
    constructor(public x: number, private y: number) {}
}
// Always this.x inside methods; there's no implicit this` },
    { h: "A class with private state (design problems)", java: `class Limiter {
    private final Map<String, Deque<Long>> log = new HashMap<>();
    private final int limit;
    Limiter(int limit) { this.limit = limit; }
    boolean allow(String u, long now) { ... }
}`, ts: `class Limiter {
    private log = new Map<string, number[]>();   // field with an initial value
    constructor(private limit: number) {}         // parameter property = field + assignment
    allow(user: string, now: number): boolean {
        const times = this.log.get(user) ?? [];
        // ...
        return times.length < this.limit;
    }
    clear(): void { this.log.clear(); }           // void: returns nothing
}
const lim = new Limiter(3);
lim.allow("a", 0);` },
    { h: "Interface and type", java: `interface Shape { double area(); }`, ts: `interface Edge { to: number; weight: number; optional?: string; }
type Pair = [number, number];
const e: Edge = { to: 3, weight: 7 };   // no class needed: shapes are structural` },
    { h: "Generics", java: `<T> T first(List<T> list)`, ts: `function first<T>(arr: T[]): T | undefined { return arr[0]; }
const m = new Map<string, number[]>();
class Box<T> { constructor(public value: T) {} }` },
    { h: "ListNode and TreeNode (as on LeetCode)", ts: `class ListNode {
    val: number; next: ListNode | null;
    constructor(val?: number, next?: ListNode | null) {
        this.val = val ?? 0; this.next = next ?? null;
    }
}
class TreeNode {
    val: number; left: TreeNode | null; right: TreeNode | null;
    constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
        this.val = val ?? 0; this.left = left ?? null; this.right = right ?? null;
    }
}
const dummy = new ListNode(0, head);` }
  ]
},
{
  id: "null", title: "null, undefined, ?. and ??",
  items: [
    { h: "The operators", java: `if (node != null && node.left != null)
x != null ? x : 0`, ts: `node?.left?.val;           // undefined instead of a NullPointerException
x ?? 0;                    // 0 only when x is null or undefined
x || 0;                    // 0 when x is ANY falsy value (0, "", NaN too)
m.get(k)!;                 // ! tells TS "not null here"; no runtime check
let maybe: number | null = null;
function f(opt?: number) { }   // opt is number | undefined` },
    { h: "Truthy and falsy", ts: `// Falsy: false, 0, -0, "", null, undefined, NaN. Everything else is truthy.
if (count) { }        // false when count is 0! Use count > 0 if 0 matters
if (node) { }         // fine for objects
if (arr.length) { }   // fine: "not empty"
if (!m.get(k)) { }    // true for missing AND for 0` }
  ]
},
{
  id: "narrowing", title: "Checking types at runtime",
  items: [
    { h: "typeof, Array.isArray, in", java: `if (x instanceof String s) { ... }
if (x instanceof List<?> list) { ... }`, ts: `typeof x === "string"     // also "number", "boolean", "object", "function", "undefined"
typeof null === "object"  // !! check x !== null too
Array.isArray(x)          // the only reliable array check
"key" in obj              // has this key
x instanceof Map          // works for classes
// After a check, TS narrows the type inside the if:
function len(x: string | string[]): number {
    if (typeof x === "string") return x.length;   // x: string here
    return x.length;                              // x: string[] here
}` },
    { h: "unknown, as and type guards", ts: `function f(v: unknown) {
    if (typeof v === "object" && v !== null && !Array.isArray(v)) {
        const obj = v as Record<string, unknown>;   // as: a cast, no runtime check
    }
}
// A type guard: a function whose true result narrows the type for the caller
function isObject(v: unknown): v is Record<string, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}` },
    { h: "Recursive and literal types", java: `enum State { CLOSED, OPEN }`, ts: `type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Nested = number | Nested[];
type State = "closed" | "open" | "half-open";   // used like an enum
let s: State = "open";
s = "shut";                                     // compile error` }
  ]
},
{
  id: "numbers", title: "Numbers and math",
  items: [
    { h: "Integer division and rounding", java: `int mid = (lo + hi) / 2;
a % b;`, ts: `const mid = Math.floor((lo + hi) / 2);   // 7 / 2 is 3.5 in TS!
(lo + hi) >> 1;                            // also works for non-negative ints
Math.trunc(-7 / 2);                        // -3 (rounds toward 0, like Java)
Math.floor(-7 / 2);                        // -4
-7 % 3;                                    // -1 (same sign as Java)
((x % n) + n) % n;                         // always non-negative` },
    { h: "Limits and overflow", java: `Integer.MAX_VALUE; Long.MAX_VALUE;`, ts: `Infinity;  -Infinity;               // handy starting values for min/max
Number.MAX_SAFE_INTEGER;             // 2^53 - 1: integers are exact up to here
// No int overflow wrap-around: 2**31 is just 2147483648
// Past 2^53 you lose precision; use bigint: 2n ** 64n
Number.isInteger(x);  isNaN(x);
(1 << 31);                            // bitwise ops work on 32-bit ints: -2147483648` },
    { h: "Math", ts: `Math.max(a, b, c);  Math.min(...arr);
Math.abs(x);  Math.sqrt(x);  x ** 2;  Math.pow(x, 2);
Math.floor(x);  Math.ceil(x);  Math.round(x);
Math.random();                        // [0, 1)
(0.1 + 0.2).toFixed(2);               // "0.30"` }
  ]
},
{
  id: "linked-lists", title: "Linked lists",
  items: [
    { h: "Walking a list", java: `ListNode cur = head;
while (cur != null) { cur = cur.next; }`, ts: `let cur = head;                    // type: ListNode | null
while (cur) {                      // stops at null
    console.log(cur.val);
    cur = cur.next;
}
let len = 0;
for (let n = head; n; n = n.next) len++;` },
    { h: "Dummy head (merging, removing)", ts: `const dummy = new ListNode(0, head);   // a node before the real head
let tail: ListNode = dummy;             // annotate so it can hold any node
tail.next = new ListNode(5);
tail = tail.next;
return dummy.next;                       // the real head, even if it changed` },
    { h: "Reverse in place", ts: `let prev: ListNode | null = null, cur = head;
while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
}
return prev;` },
    { h: "Fast and slow pointers", ts: `let slow = head, fast = head;
while (fast && fast.next) {
    slow = slow!.next;          // ! because TS can't tell slow isn't null
    fast = fast.next.next;
    if (slow === fast) return true;   // === compares node identity
}
// Remove nth from end: move one pointer n steps ahead, then move both
node.next = node.next!.next;          // skip a node` }
  ]
},
{
  id: "trees", title: "Binary trees",
  items: [
    { h: "Recursive DFS", java: `int depth(TreeNode n) {
    if (n == null) return 0;
    return 1 + Math.max(depth(n.left), depth(n.right));
}`, ts: `function depth(n: TreeNode | null): number {
    if (!n) return 0;
    return 1 + Math.max(depth(n.left), depth(n.right));
}
// swap children
[root.left, root.right] = [root.right, root.left];
// pass limits down (validate BST)
function ok(n: TreeNode | null, lo: number, hi: number): boolean {
    if (!n) return true;
    return lo < n.val && n.val < hi && ok(n.left, lo, n.val) && ok(n.right, n.val, hi);
}
ok(root, -Infinity, Infinity);` },
    { h: "BFS level by level", ts: `const levels: number[][] = [];
let level: TreeNode[] = root ? [root] : [];
while (level.length) {
    levels.push(level.map(n => n.val));
    level = level.flatMap(n => [n.left, n.right])
                 .filter((c): c is TreeNode => c !== null);
}` },
    { h: "Iterative DFS with a stack", ts: `const stack: TreeNode[] = root ? [root] : [];
while (stack.length) {
    const n = stack.pop()!;
    if (n.right) stack.push(n.right);
    if (n.left) stack.push(n.left);
}` }
  ]
},
{
  id: "grids", title: "2D grids and graphs",
  items: [
    { h: "Grid basics", java: `char[][] grid; grid.length; grid[0].length;
int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};`, ts: `const rows = grid.length, cols = grid[0].length;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
for (const [dr, dc] of DIRS) {
    const r2 = r + dr, c2 = c + dc;
    if (r2 < 0 || c2 < 0 || r2 >= rows || c2 >= cols) continue;
}
grid[r][c] = "0";                  // grid cells here are strings: "1" / "0"
const seen = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));` },
    { h: "Adjacency list", java: `List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());`, ts: `const adj: number[][] = Array.from({ length: n }, () => []);
for (const [a, b] of edges) adj[a].push(b);
const indegree = new Array<number>(n).fill(0);
if (--indegree[next] === 0) ready.push(next);   // ++ / -- work like Java` }
  ]
},
{
  id: "patterns", title: "Binary search, backtracking and DP",
  items: [
    { h: "Binary search", ts: `let lo = 0, hi = nums.length - 1;
while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);     // not (lo + hi) / 2
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
}
return -1;` },
    { h: "Backtracking", ts: `const result: number[][] = [];
const path: number[] = [];
function explore(start: number, remaining: number): void {
    if (remaining === 0) { result.push([...path]); return; }   // copy! not path itself
    for (let i = start; i < nums.length; i++) {
        path.push(nums[i]);
        explore(i, remaining - nums[i]);
        path.pop();                                            // undo the choice
    }
}` },
    { h: "DP table", java: `int[] dp = new int[n + 1];
Arrays.fill(dp, Integer.MAX_VALUE);`, ts: `const dp = new Array<number>(amount + 1).fill(Infinity);
dp[0] = 0;
for (let a = 1; a <= amount; a++)
    for (const c of coins)
        if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
return dp[amount] === Infinity ? -1 : dp[amount];
// rolling variables when only the last two values matter
let prev = 0, prev2 = 0;
[prev2, prev] = [prev, Math.max(prev, prev2 + x)];` }
  ]
},
{
  id: "gotchas", title: "Gotchas coming from Java",
  items: [
    { h: "Things that bite", ts: `// 1. === not ==. == converts types: 0 == "" is true.
// 2. Arrays/objects compare by reference: [1] === [1] is false.
//    Compare with JSON.stringify(a) === JSON.stringify(b) or a loop.
// 3. No int: 5 / 2 is 2.5. Use Math.floor.
// 4. sort() without a comparator sorts numbers as strings.
// 5. Strings are immutable and s[i] = "x" fails silently.
// 6. new Array(n).fill([]) shares ONE inner array.
// 7. Reading past the end gives undefined, not an exception: a[99].
// 8. Map.get on a missing key is undefined; m.get(k) + 1 is NaN.
// 9. array.shift() is O(n): use a head index for big BFS queues.
// 10. for...in gives keys as strings; use for...of for values.
// 11. Types are erased at run time: no overloading, no instanceof on interfaces.
// 12. typeof x === "number" / "string" / "object" (null is "object" too).` }
  ]
}
];
