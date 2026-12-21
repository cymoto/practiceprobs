// TypeScript quick reference for someone who knows Java.
// Each item: h (heading), ts (TypeScript code), optional java (the Java you'd write), optional note.
const QUICKREF = [
{
  id: "types", title: "Variables and types",
  items: [
    { h: "Reading the syntax on this page", ts: `// The few pieces of syntax that every snippet on this page uses.

// let = a variable you can change, const = one you can't (like final).
// The type is worked out from the value, or written after a colon.
let count = 0;
const name: string = "Ada";

// [ ] makes an array (an ArrayList you can grow). [5] is an array holding one item.
const empty: number[] = [];      // new ArrayList<Integer>()
const one = [5];                 // List.of(5), but you can still push to it
const nums = [3, 1, 2];
nums.push(4);                    // add to the end: [3, 1, 2, 4]
console.log(nums.length, nums[0], one, empty);   // 4 3 [5] []

// { } with key: value pairs makes an object, a quick record without a class
const point = { x: 1, y: 2 };
console.log(point.x + point.y);  // 3

// => makes a function (a lambda). x => x * 2 is Java's x -> x * 2
const double = (x: number) => x * 2;
console.log(nums.map(double));   // [6, 2, 4, 8]

// === is the normal equals (never use ==). Strings compare by content.
console.log("ab" === "a" + "b"); // true

// A missing value is undefined, not an exception: nums[10] is undefined
console.log(nums[10]);           // undefined` },
    { h: "Declaring variables", java: `int n = 5;
final String name = "a";
var list = new ArrayList<Integer>();`, ts: `let n = 5;             // can be reassigned. The type (number) is worked out from the 5
// const can't be reassigned, like final (the contents of an object or array still can change)
const name = "a";
let total: number = 0; // type written explicitly, after a colon: name: type
// never use var: it ignores block scope, so it leaks out of loops and ifs
for (var i = 0; i < 3; i++) { }
console.log(i);        // 3: the var still exists after the loop
for (let j = 0; j < 3; j++) { }
// console.log(j);     // error: j only exists inside the loop, as in Java` },
    { h: "Basic types", java: `int, long, double  ->  one type
char               ->  no char type
boolean, String`, ts: `// These are type names: they go after a colon, as in let x: number = 1
number    // every int, long and double (64-bit float)
string    // a "char" is just a string of length 1
boolean
bigint    // 123n, for exact huge integers
null, undefined   // two "nothing" values: undefined is what you get for a missing value
any       // turns type checking off; avoid
unknown   // like Object: check the type before using it` },
    { h: "Array, tuple and type aliases", ts: `const nums: number[] = [1, 2, 3];          // like int[] or List<Integer>
const grid: number[][] = [[1, 2], [3, 4]];  // array of arrays, like int[][]
const pair: [number, string] = [1, "a"];   // tuple: fixed length, a type for each slot
type Point = [number, number];             // type = a new name for a type (Java has no alias)
type Id = number | string;                 // union: the value is either one` }
  ]
},
{
  id: "arrays", title: "Arrays (ArrayList)",
  items: [
    { h: "Creating", java: `int[] a = new int[n];            // zeros
List<Integer> list = new ArrayList<>();
int[][] g = new int[r][c];`, ts: `const a = new Array<number>(n).fill(0);   // n slots, then fill every slot with 0
const list: number[] = [];                  // empty and growable, like new ArrayList<>()

// Array.from({ length: r }, fn) makes r slots and calls fn once per slot,
// so every row is its own new array. Like a for loop that adds new int[c] each time.
const g = Array.from({ length: r }, () => new Array<number>(c).fill(0));
// NOT new Array(r).fill([]): fill puts the SAME array object in every slot,
// so changing g[0] would change every row
const lists: number[][] = Array.from({ length: n }, () => []);   // n empty lists

// The function also gets the index as its second argument. _ means "not used".
const range = Array.from({ length: 5 }, (_, i) => i);   // [0,1,2,3,4]` },
    { h: "Adding, removing, reading", java: `list.add(x);  list.get(i);  list.size();
list.remove(list.size() - 1);
list.add(0, x);`, ts: `a.push(x);          // add to end, like list.add(x) (returns the new length)
a.pop();            // remove from end and return it (undefined if empty, no exception)
a.unshift(x);       // add to front, like list.add(0, x)   (O(n): shifts everything)
a.shift();          // remove from front, like list.remove(0) (O(n))
a[i];  a.length;    // like list.get(i) and list.size(); length is a property, no ()
a.at(-1);           // last element; negative indexes count back from the end
a.splice(i, 1);     // at index i, remove 1 element (returns the removed ones as an array)
a.splice(i, 0, x);  // at index i, remove 0 elements and insert x` },
    { h: "Searching and checking", java: `list.contains(x);  list.indexOf(x);`, ts: `a.includes(x);               // boolean, like list.contains(x)
a.indexOf(x);                // -1 if missing
// v => v > 3 is an arrow function (a lambda): v -> v > 3 in Java
a.find(v => v > 3);          // first match, or undefined if none
a.findIndex(v => v > 3);     // index of the first match, -1 if none
a.some(v => v < 0);          // any match?  like stream().anyMatch(...)
a.every(v => v >= 0);        // all match?  like stream().allMatch(...)` },
    { h: "Copying and slicing", java: `Arrays.copyOfRange(a, l, r);
new ArrayList<>(list);`, ts: `a.slice(l, r);       // copy of [l, r): from index l up to, not including, r
a.slice();           // full copy
[...a];              // full copy: ... spreads a's items into a new [ ] array
a.concat(b);  [...a, ...b];   // join two arrays into a new one
a.reverse();         // reverses IN PLACE (changes a)
a.toReversed();      // returns a reversed copy, a stays the same` },
    { h: "Streams equivalents", java: `list.stream().map(x -> x * 2).collect(...)
list.stream().filter(x -> x > 0)...
list.stream().mapToInt(i->i).sum();`, ts: `// These work right on the array: no .stream() and no .collect() needed.
a.map(x => x * 2);                    // new array with each value doubled
a.filter(x => x > 0);                 // new array with only the values that pass
// reduce: sum starts at 0 (the second argument), and for each x it becomes sum + x
a.reduce((sum, x) => sum + x, 0);    // always give the start value
a.forEach((x, i) => { /* ... */ });   // the second parameter is the index
a.join(",");                          // "1,2,3"
a.flat();                             // [[1],[2,3]] -> [1,2,3]` }
  ]
},
{
  id: "stack-queue", title: "Stack, queue and deque",
  items: [
    { h: "Stack: just an array", java: `Deque<Integer> st = new ArrayDeque<>();
st.push(x); st.pop(); st.peek(); st.isEmpty();`, ts: `const st: number[] = [];
st.push(x);           // push onto the top (the end of the array)
st.pop();             // remove and return the top; undefined if empty
st[st.length - 1];    // peek  (or st.at(-1)); the top is the last element
st.length === 0;      // isEmpty` },
    { h: "Queue for BFS", java: `Queue<Integer> q = new ArrayDeque<>();
q.offer(x); q.poll();`, ts: `// Simple version. Fine for small inputs (shift is O(n), see the fast version below).
// [start] is an array literal: square brackets make an array, so this is an array
// holding exactly one item, the start node. Java: new ArrayDeque<>(List.of(start))
const q = [start];
while (q.length) {             // q.length is how many items are in the queue. 0 counts as
                               // false, so this reads "while the queue isn't empty"
    const node = q.shift()!;   // shift() removes and returns the FIRST item, like poll().
                               // shift() could return undefined (on an empty array), so
                               // the ! tells TypeScript "it isn't undefined here".
                               // ! is only for the compiler: nothing is checked at run time.
    // ...visit node, then q.push(next) for each neighbour (push adds at the end, like offer)
}
// Walk-through, with start = A and A's neighbours B and C:
//   q = [A]       take A, push B and C  -> q = [B, C]
//   q = [B, C]    take B (no neighbours) -> q = [C]
//   q = [C]       take C                 -> q = []   length is 0, so the loop ends

// Fast version: keep a head index instead of shifting
const queue = [start];         // again an array holding just the start node
// head is the index of the next item to take. Items before it count as removed,
// but nothing is actually deleted, so taking an item is O(1).
for (let head = 0; head < queue.length; head++) {   // stops when head reaches the end
    const node = queue[head];                       // "poll": read the item at head
    // neighbours(node) returns an array. The ... spreads it into separate arguments,
    // so push gets each neighbour on its own, like queue.addAll(neighbours(node))
    queue.push(...neighbours(node));
}
// Same graph: queue = [A], head 0 takes A -> [A, B, C]; head 1 takes B; head 2 takes C;
// head 3 = queue.length, so the loop ends. A and B are still in the array, just skipped.

// Or process level by level (handy when you need the depth)
let level = [root];                // an array holding just the root: depth 0
while (level.length) {             // until a level comes out empty
    const next: TreeNode[] = [];   // the level below, starting as an empty array
    for (const n of level) { /* push children into next */ }   // n is each node in level
    level = next;                  // move down one level
}` },
    { h: "Deque", ts: `// No built-in deque (no ArrayDeque). On a plain array:
//   push/pop at the back are O(1)
//   unshift/shift at the front are O(n), because every item has to move
// For a monotonic deque (sliding window max), store indexes in an array
// and move a head pointer forward instead of calling shift()
// (the same trick as the fast BFS queue above):
const dq: number[] = [];        // holds indexes
let front = 0;                  // dq[front] is the front; items before it count as removed
dq.push(0); dq.push(1); dq.push(2);   // add at the back, like offerLast: O(1)
dq.pop();                       // remove from the back, like pollLast: O(1). Live items: 0, 1
front++;                        // remove from the front, like pollFirst: O(1). Live items: 1
dq[front];                      // peekFirst: 1
dq[dq.length - 1];              // peekLast: 1
front === dq.length;            // isEmpty: false` }
  ]
},
{
  id: "maps", title: "Map (HashMap)",
  items: [
    { h: "Basics", java: `Map<String, Integer> m = new HashMap<>();
m.put(k, v); m.get(k); m.containsKey(k);
m.remove(k); m.size();
m.getOrDefault(k, 0);`, ts: `const m = new Map<string, number>();
m.set(k, v);          // put; returns the map, so you can chain .set().set()
m.get(k);             // value or undefined (never throws)
m.has(k);             // containsKey
m.delete(k);          // remove
m.size;               // a property, not a method
// ?? gives the right side only when the left is null or undefined
m.get(k) ?? 0;        // getOrDefault(k, 0)` },
    { h: "Counting and grouping", java: `m.merge(k, 1, Integer::sum);
m.computeIfAbsent(k, x -> new ArrayList<>()).add(v);`, ts: `// Count: read the old count (0 if the key is missing), add 1, store it back
m.set(k, (m.get(k) ?? 0) + 1);            // count

// Group: make an empty list the first time the key shows up...
if (!groups.has(k)) groups.set(k, []);    // group
// ...then add to it. get() returns T | undefined, so TypeScript won't let you call
// .push on it directly. The ! says "it's there", which is safe after the line above.
groups.get(k)!.push(v);                   // ! = "I know it's there"` },
    { h: "Looping", java: `for (Map.Entry<K,V> e : m.entrySet())
for (K k : m.keySet())`, ts: `// Each entry comes out as a [key, value] pair. const [k, v] unpacks the pair
// into two variables (destructuring), like e.getKey() and e.getValue().
for (const [k, v] of m) { }          // same as m.entries()
for (const k of m.keys()) { }
for (const v of m.values()) { }
[...m.values()];                      // to an array: ... spreads the values into [ ]
// [...m] is an array of [key, value] pairs; b[1] - a[1] compares the values
[...m].sort((a, b) => b[1] - a[1]);   // entries sorted by value, descending
new Map([["a", 1], ["b", 2]]);        // from pairs
// Map remembers insertion order
for (const [k, v] of m) if (v < 0) m.delete(k);   // deleting while looping is safe
// (in Java this throws ConcurrentModificationException)` },
    { h: "Keys are compared like ===", ts: `const m = new Map<number[], number>();
m.set([1, 2], 5);
m.get([1, 2]);        // undefined! a different array object
// (Arrays have no equals/hashCode like Java's List, so keys match only if
//  they're the very same object.)

// Use a string key for pairs, coordinates and sorted letters
const key = r + "," + c;        // or \`\${r},\${c}\`: a template string, like String.format
const seen = new Map<string, number>();` }
  ]
},
{
  id: "sets", title: "Set (HashSet)",
  items: [
    { h: "Basics", java: `Set<Integer> s = new HashSet<>();
s.add(x); s.contains(x); s.remove(x); s.size();`, ts: `const s = new Set<number>();
s.add(x);  s.has(x);  s.delete(x);  s.size;   // add, contains, remove, size()
const fromArr = new Set(nums);          // removes duplicates, like new HashSet<>(list)
const back = [...fromArr];              // to array: ... spreads the set's values into [ ]
for (const x of s) { }                  // like for (int x : s)
// add() returns the set, not a boolean. To check "was it new?":
if (s.has(x)) return true; s.add(x);` },
    { h: "Visited grid cells", ts: `const visited = new Set<string>();
// Backticks make a template string: \${r} is replaced by r's value, so this is "2,3".
// A string key works because two equal strings are the same key; two arrays aren't.
visited.add(\`\${r},\${c}\`);
visited.has(\`\${r},\${c}\`);
// Or a number key, which is faster: row * cols + col is different for every cell
const visitedIds = new Set<number>();
visitedIds.add(r * cols + c);
visitedIds.has(r * cols + c);` }
  ]
},
{
  id: "heap", title: "Heap / priority queue",
  items: [
    { h: "There's no built-in PriorityQueue", java: `PriorityQueue<Integer> pq = new PriorityQueue<>();
PriorityQueue<int[]> pq = new PriorityQueue<>((a,b) -> a[0]-b[0]);`, ts: `// Options, easiest first:
// 1. Small inputs: sort an array and take from the end
const tasks = [5, 1, 4];
tasks.sort((a, b) => b - a);    // biggest first, so the smallest ends up last
tasks.pop();                    // 1: the smallest, like pq.poll()
// 2. Bucket sort when values are bounded (Top K Frequent):
//    one list per count, then read the lists from the highest count down
const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
for (const [value, count] of counts) buckets[count].push(value);
// 3. On LeetCode itself these are available without imports:
const pq = new MinPriorityQueue<number>();          // also MaxPriorityQueue
// enqueue = offer, dequeue = poll, front = peek
pq.enqueue(5); pq.dequeue(); pq.front(); pq.size(); pq.isEmpty();
// (a, b) => a[0] - b[0] is the comparator, like (a, b) -> a[0] - b[0] in Java
const byDist = new PriorityQueue<number[]>((a, b) => a[0] - b[0]);
// (they are NOT available on this practice page: use the MinHeap below)` },
    { h: "A small MinHeap you can paste", ts: `class MinHeap<T> {
    // The heap lives in an array: the children of index i are at 2i+1 and 2i+2
    private a: T[] = [];
    // less is a function you pass in, like a Comparator: true when x should come out first
    constructor(private less: (x: T, y: T) => boolean) {}
    get size() { return this.a.length; }  // a getter: read it as h.size, no ()
    peek(): T | undefined { return this.a[0]; }   // smallest item, undefined when empty
    push(v: T): void {
        const a = this.a; a.push(v);      // add at the end...
        let i = a.length - 1;
        while (i > 0) {                   // ...then move it up while it beats its parent
            const p = (i - 1) >> 1;       // parent index; >> 1 halves and rounds down
            if (!this.less(a[i], a[p])) break;
            [a[i], a[p]] = [a[p], a[i]]; i = p;   // swap the two without a temp variable
        }
    }
    pop(): T | undefined {
        const a = this.a; if (!a.length) return undefined;   // empty heap
        // a.pop() is T | undefined; ! says it isn't, which is true because a isn't empty
        const top = a[0], last = a.pop()!;
        if (a.length) {
            a[0] = last;                  // move the last item to the top...
            let i = 0;
            while (true) {                // ...then move it down while a child beats it
                // left child, right child, and m = the smallest of the three so far
                const l = 2 * i + 1, r = l + 1; let m = i;
                if (l < a.length && this.less(a[l], a[m])) m = l;
                if (r < a.length && this.less(a[r], a[m])) m = r;
                if (m === i) break;       // neither child is smaller: done
                [a[i], a[m]] = [a[m], a[i]]; i = m;
            }
        }
        return top;
    }
}
const h = new MinHeap<number>((x, y) => x < y);     // max-heap: x > y
h.push(3); h.push(1); h.push(2);
h.pop();     // 1: the smallest comes out first, like pq.poll()
h.peek();    // 2: the smallest left, without removing it, like pq.peek()
h.size;      // 2: a getter, so no ()` }
  ]
},
{
  id: "strings", title: "Strings and characters",
  items: [
    { h: "Reading", java: `s.length(); s.charAt(i);
s.substring(l, r); s.toCharArray();`, ts: `s.length;               // property, like s.length() but without ()
s[i];  s.charAt(i);     // a 1-letter string (there's no char type)
s.slice(l, r);          // [l, r), negatives count from the end
s.substring(l, r);      // like Java's substring
[...s];  s.split("");   // to array of characters: ... spreads the string's letters into [ ]
s.indexOf("ab");  s.includes("ab");   // includes is contains
s.startsWith("a");  s.endsWith("z");` },
    { h: "Building and changing", java: `StringBuilder sb = new StringBuilder();
sb.append(x); sb.reverse(); sb.toString();`, ts: `// Strings are immutable: s[i] = "x" is a compile error in TypeScript.
// To change one letter, copy the string to an array, change it, and join it again:
const letters = [...s];         // like s.toCharArray()
letters[0] = "X";
const changed = letters.join("");
// There's no StringBuilder. Collect the pieces in an array, then join them:
const parts: string[] = [];     // an empty array of strings
parts.push("a"); parts.push("b");   // like sb.append("a").append("b")
parts.join("");                 // the StringBuilder pattern: "ab"
// [...s] splits s into letters, reverse() flips the array, join("") glues it back
[...s].reverse().join("");      // reverse a string
s.toLowerCase();  s.toUpperCase();  s.trim();
s.replaceAll("a", "b");
s.repeat(3);  s.padStart(5, "0");   // "ab".repeat(3) is "ababab"; "7".padStart(3, "0") is "007"
// Backticks make a template string: \${n} is replaced by n's value, like String.format
\`total: \${n}\`;                 // template string (backticks)` },
    { h: "char arithmetic", java: `char c = s.charAt(i);
int idx = c - 'a';
char next = (char)(c + 1);
Character.isDigit(c);`, ts: `// charCodeAt(i) gives the character's number, like (int) s.charAt(i)
const idx = s.charCodeAt(i) - 97;          // 'a' is 97
// String.fromCharCode turns a number back into a 1-letter string, like (char) n
const next = String.fromCharCode(c.charCodeAt(0) + 1);
const counts = new Array(26).fill(0);      // like new int[26]
counts[ch.charCodeAt(0) - 97]++;           // ch is a 1-letter string, so take its code at index 0
// /.../ is a regex; .test(c) is true when it matches, like Character.isDigit(c)
/[0-9]/.test(c);   /[a-z]/i.test(c);   /[a-z0-9]/i.test(c);   // i = ignore case
Number("42");  parseInt("42", 10);  String(42);   // Integer.parseInt and String.valueOf
+"7";              // unary plus: "7" -> 7` },
    { h: "Regex: match and capture groups", java: `Pattern p = Pattern.compile("(\\\\w+): (.*)");
Matcher m = p.matcher(s);
if (m.matches()) m.group(1);`, ts: `// A regex goes between slashes: /.../ is like Pattern.compile("...")
const re = /^(\\w+): (.*)$/;          // ^ and $ make it match the whole string
const m = re.exec(s);                   // the match, or null if it doesn't match
if (m) { m[0]; m[1]; m[2]; }            // whole match, group 1, group 2 (like m.group(1))
re.test(s);                             // just true / false
s.match(/\\d+/g);                        // every match as string[] (or null); g = "find all"
/\\d{4}-\\d{2}/                          // \\d digit, \\w word char, \\s space, {n} n times
s.split(/\\s+/);  s.replace(/a/g, "b");   // split on runs of spaces; replace every a with b` },
    { h: "Comparing", java: `a.equals(b);  a.compareTo(b);`, ts: `a === b;               // compares content for strings (no .equals needed)
a < b;                 // works, by UTF-16 code: "apple" < "banana" is true
a.localeCompare(b);    // negative, 0 or positive, like compareTo: use in sort` }
  ]
},
{
  id: "loops", title: "Loops",
  items: [
    { h: "The for forms", java: `for (int i = 0; i < n; i++)
for (int x : arr)`, ts: `for (let i = 0; i < n; i++) { }
for (const x of arr) { }              // values: use this one (Java's for (int x : arr))
// entries() gives [index, value] pairs; [i, x] unpacks each pair into two variables
for (const [i, x] of arr.entries()) { } // index and value
for (const ch of s) { }               // characters of a string
for (const [k, v] of map) { }         // key and value, like Map.Entry
for (const key in obj) { }            // keys of a plain object only
// for...in on an array gives STRING indexes "0","1"... avoid it:
for (const i in [10, 20]) console.log(i + 1);   // "01", then "11": i is a string, so + glues text` },
    { h: "while, break, labels", ts: `while (lo <= hi) { }
do { } while (cond);
// Labels work just like Java: continue/break the OUTER loop from the inner one
outer: for (const row of grid) {
    for (const cell of row) {
        if (cell === 0) continue outer;   // skip to the next row
        if (cell === 9) break outer;      // leave both loops
    }
}` }
  ]
},
{
  id: "spread", title: "Spread, rest and destructuring",
  items: [
    { h: "Spread ...", ts: `// ... "spreads" an array, set, map or string out into its separate items
const copy = [...arr];                   // new ArrayList<>(list)
const merged = [...a, ...b, 99];         // all of a, then all of b, then 99
const chars = [...s];                    // string -> characters
const unique = [...new Set(arr)];        // Set drops duplicates, spread turns it back into an array
const values = [...map.values()];
// Math.max takes separate numbers, not an array, so spread the array into arguments
const big = Math.max(...arr);            // fine up to ~100k elements
const o2 = { ...o, name: "new" };        // copy object, override a field` },
    { h: "Destructuring", ts: `// Destructuring unpacks an array or object into variables in one line.
const [a, b] = pair;                     // a = pair[0], b = pair[1]
const [first, ...rest] = arr;            // rest is an array: everything after the first
[a, b] = [b, a];                         // swap, no temp
const { val, next } = node;              // val = node.val, next = node.next
for (const [start, end] of intervals) { }   // each interval is [start, end]
const [r, c] = queue[head];              // a queue of [row, col] pairs` },
    { h: "Rest parameters and defaults", java: `int sum(int... nums)`, ts: `// ...nums collects all the arguments into an array, like int... nums
const sum = (...nums: number[]): number => { return nums.reduce((s, x) => s + x, 0); };
// sum(1, 2, 3) is 6
const dfs = (node: TreeNode | null, depth = 0) => { };   // default value: dfs(root) means depth 0` }
  ]
},
{
  id: "sorting", title: "Sorting",
  items: [
    { h: "Always pass a comparator for numbers", java: `Arrays.sort(a);
list.sort((x, y) -> y - x);
Collections.sort(list);`, ts: `// sort() with no comparator turns every item into a string and sorts those
[10, 9, 1].sort();               // [1, 10, 9] !! sorts as strings
// (a, b) => a - b is a comparator, like (a, b) -> a - b in Java.
// sort hands it two items, a and b, and looks only at the SIGN of the number it returns:
//   negative -> a goes before b
//   positive -> b goes before a
//   0        -> they count as equal, so they keep their current order
// Ascending with a - b, for a = 3 and b = 7:
//   3 - 7 = -4: negative, so a (3) goes first -> 3, 7
//   and for a = 7, b = 3: 7 - 3 = 4: positive, so b (3) goes first -> 3, 7 again
nums.sort((a, b) => a - b);      // ascending (sorts IN PLACE, like Arrays.sort)
// Descending with b - a flips the sign. For a = 3 and b = 7:
//   7 - 3 = 4: positive, so b (7) goes first -> 7, 3
nums.sort((a, b) => b - a);      // descending
words.sort();                    // strings: fine without one
words.sort((a, b) => a.localeCompare(b));
const sorted = nums.toSorted((a, b) => a - b);   // copy, original unchanged

// Several lines inside sort: put { } after =>, and then you must write return yourself
nums.sort((a, b) => {
    const difference = a - b;
    return difference;           // negative: a first, positive: b first, 0: keep order
});

// Defined outside as a named arrow function, then passed in by name
const descending = (a: number, b: number): number => {
    return b - a;
};
nums.sort(descending);           // no () after the name: sort calls it for you` },
    { h: "Comparator over several lines, or defined outside", java: `// Several lines inside sort: braces and return
people.sort((a, b) -> {
    int ageDifference = a.age - b.age;
    if (ageDifference != 0) return ageDifference;
    return a.name.compareTo(b.name);
});

// Defined outside, passed in
Comparator<Person> byAge = (a, b) -> a.age - b.age;
people.sort(byAge);`, ts: `type Person = { name: string; age: number };
const people: Person[] = [
    { name: "Cy", age: 30 },
    { name: "Al", age: 25 },
    { name: "Bo", age: 30 },
];

// 1. One line inside sort: no { }, so the value after => is returned automatically
people.sort((a, b) => a.age - b.age);

// 2. Several lines inside sort: with { } you must write return yourself
people.sort((a, b) => {
    const ageDifference = a.age - b.age;
    if (ageDifference !== 0) {
        return ageDifference;      // different ages: younger first
    }
    if (a.name < b.name) return -1;   // same age: alphabetical by name
    if (a.name > b.name) return 1;
    return 0;
});
console.log(people.map(person => person.name));   // ["Al", "Bo", "Cy"]
// Forget the return and the comparator gives undefined. TypeScript flags it:
// people.sort((a, b) => { a.age - b.age; });     // error: braces but no return

// 3. Defined outside as a named arrow function, then passed in by name
const byAgeOldestFirst = (a: Person, b: Person): number => b.age - a.age;
people.sort(byAgeOldestFirst);     // no () after the name: sort calls it for you
console.log(people.map(person => person.name));   // ["Bo", "Cy", "Al"]

// The same named comparator, written over several lines
const byName = (a: Person, b: Person): number => {
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
};
people.sort(byName);
console.log(people.map(person => person.name));   // ["Al", "Bo", "Cy"]` },
    { h: "By field or several keys", java: `Arrays.sort(iv, (x, y) -> x[0] - y[0]);
Comparator.comparing(...).thenComparing(...)`, ts: `// Each interval is a [start, end] array, so x[0] is its start
intervals.sort((x, y) => x[0] - y[0]);
people.sort((a, b) => a.age - b.age || a.name.localeCompare(b.name));
// || moves on to the next key when the first gives 0
// (0 counts as false, so a.age - b.age || ... only uses the name when the ages are equal.
//  Java: Comparator.comparing(p -> p.age).thenComparing(p -> p.name))
[...s].sort().join("");          // sort letters of a word: "cab" -> ["c","a","b"] -> "abc"` },

  ]
},
{
  id: "objects", title: "Objects and Record",
  items: [
    { h: "Plain object as a dictionary", ts: `// { key: value, ... } is an object literal: a quick dictionary without a class.
// Record<string, string> is its type: string keys, string values, like Map<String, String>
const pairs: Record<string, string> = { ")": "(", "]": "[" };
pairs[")"];                       // "(": look up a key with [ ]
")" in pairs;                     // has key, like containsKey
// arrays of the keys, of the values, and of [key, value] pairs
Object.keys(o);  Object.values(o);  Object.entries(o);
// Keys are always strings. For counting and lookups in algorithms,
// prefer Map: any key type, .size, no surprise inherited keys.` }
  ]
},
{
  id: "functions", title: "Functions and closures",
  items: [
    { h: "Ways to write a function", java: `static int add(int a, int b) { ... }
(a, b) -> a + b`, ts: `// A normal function. Types go after each name, the return type after the ( )
function add(a: number, b: number): number { return a + b; }
// An arrow function stored in a const, like a lambda. With no { }, the value after => is returned
const add2 = (a: number, b: number) => a + b;      // arrow function
// With { } you write return yourself
const square = (x: number): number => { return x * x; };
// All three are called the same way:
add(1, 2);      // 3
add2(1, 2);     // 3
square(3);      // 9` },
    { h: "Helper inside a function (DFS)", ts: `const numIslands = (grid: string[][]): number => {
    const rows = grid.length;            // the helper can see these
    // A function inside a function. It can read rows and grid directly,
    // so you don't pass them in or make them fields (Java would need a field or a lambda).
    const dfs = (r: number, c: number): void => {
        if (r < 0 || r >= rows) return;
        dfs(r + 1, c);
    };
    let count = 0;
    // ...
    return count;
};` },
    { h: "Memoised recursion", ts: `const memo = new Map<number, number>();   // answers we've already worked out
const ways = (n: number): number => {
    if (n <= 1) return 1;
    // get() is number | undefined. After has(n) we know it's there, so ! says "not undefined"
    if (memo.has(n)) return memo.get(n)!;
    const res = ways(n - 1) + ways(n - 2);
    memo.set(n, res);                      // save it so we never work it out twice
    return res;
};` }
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
}`, ts: `const parse = (s: string): number => {
    const n = Number(s);    // Number() and parseInt() return NaN instead of throwing
    if (Number.isNaN(n)) throw new Error(\`not a number: \${s}\`);
    return n;
};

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
catch (IOException e) { ... }`, ts: `const risky = (kind: number): void => {
    if (kind === 1) throw new RangeError("out of range");
    if (kind === 2) throw new TypeError("wrong type");
    if (kind === 3) throw "a plain string";   // legal, but always throw an Error
};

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

const find = (id: number): string => {
    if (id !== 1) throw new NotFoundError(id);
    return "item 1";
};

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

const safeParse = (text: string): Result<unknown> => {
    try {
        return { ok: true, value: JSON.parse(text) };   // JSON.parse does throw
    } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
};

const r = safeParse("{bad json}");
if (r.ok) console.log(r.value);
else console.log("failed:", r.error);   // TS knows error exists on this branch` },
    { h: "catch without a variable, cause, and finally", java: `catch (Exception ignored) { }
throw new RuntimeException("load failed", e);
try { return 1; } finally { ... }`, ts: `// Leave out (e) when you don't use the error
try { JSON.parse("{"); } catch { console.log("ignored a parse error"); }

// Wrap and rethrow, keeping the original error as the cause
const load = (): void => {
    try {
        JSON.parse("{");
    } catch (e) {
        throw new Error("load failed", { cause: e });
    }
};
try {
    load();
} catch (e) {
    if (e instanceof Error) console.log(e.message, "<-", (e.cause as Error).message);
}

// finally runs even after a return. As in Java, never return from finally.
const f = (): string => {
    try { return "from try"; } finally { console.log("finally runs first"); }
};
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
const greet = async (name: string): Promise<string> => {
    return "hi " + name;               // wrapped in a Promise for you
};
const msg = await greet("ana");        // top-level await works in the Playground
console.log(msg);                      // "hi ana"` },
    { h: "Making a Promise: sleep and setTimeout", java: `Thread.sleep(200);
CompletableFuture<User> f = new CompletableFuture<>();
f.complete(user);  f.completeExceptionally(ex);`, ts: `// new Promise gives you resolve (complete) and reject (completeExceptionally)
const sleep = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

const fetchUser = (id: number): Promise<{ id: number; name: string }> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (id < 0) reject(new Error("bad id"));
            else resolve({ id, name: "user" + id });
        }, 100);
    });
};

await sleep(200);                  // waits without blocking anything else
console.log(await fetchUser(7));   // { id: 7, name: "user7" }` },
    { h: "Errors: try/catch around await", java: `try { f.get(); }
catch (ExecutionException e) { ... }
f.exceptionally(e -> fallback);`, ts: `const loadConfig = async (ok: boolean): Promise<string> => {
    if (!ok) throw new Error("config missing");   // a throw becomes a rejected Promise
    return "config";
};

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
const slowDouble = async (n: number): Promise<number> => {
    await sleep(100);
    return n * 2;
};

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
console.log(doubled);   // [2, 4, 6]

// One at a time instead, in order: await inside a for...of loop
for (const n of [1, 2, 3]) {
    console.log(await slowDouble(n));   // 2, then 4, then 6, about 100 ms apart
}
// arr.forEach(async n => ...) does NOT wait for anything: avoid it` },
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
const withTimeout = <T>(work: Promise<T>, ms: number): Promise<T> => {
    const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(\`timed out after \${ms} ms\`)), ms));
    return Promise.race([work, timeout]);
};
console.log(await withTimeout(after(10, "fast enough"), 100));

// any: the first success. Rejects only if every one fails.
console.log(await Promise.any([failAfter(5), after(20, "first success")]));` },
    { h: "Typing async code", ts: `// An async function's return type is always Promise<...>
const count = async (): Promise<number> => { return 3; };
const log = async (msg: string): Promise<void> => { console.log(msg); };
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
// A long loop blocks everything, timers and awaits included:
setTimeout(() => console.log("timer"), 0);
const until = Date.now() + 200;
while (Date.now() < until) { }       // busy for 200 ms: the timer can't run until this ends
console.log("loop done");            // prints before "timer"` }
  ]
},
{
  id: "classes", title: "Classes, interfaces and generics",
  items: [
    { h: "Class", java: `class Node {
    int val; Node next;
    Node(int val) { this.val = val; }
}`, ts: `class Node {
    val: number;                   // a field: name, colon, type (no int/String in front)
    next: Node | null = null;      // Node | null: either a Node or null, starts as null
    constructor(val: number) { this.val = val; }   // the constructor is always called constructor
}
// Shorthand: parameter properties
// public/private in front of a constructor parameter makes it a field and assigns it,
// so this is the whole class: new Point(1, 2) has x = 1 and y = 2
class Point {
    constructor(public x: number, private y: number) {}
}
// Always this.x inside methods; there's no implicit this
class Counter {
    count = 0;
    increment(): void {
        this.count++;      // must say this.count. Plain count++ is an error (no such variable)
    }
}
const clicks = new Counter();
clicks.increment();
clicks.count;              // 1` },
    { h: "A class with private state (design problems)", java: `class Limiter {
    private final Map<String, Deque<Long>> log = new HashMap<>();
    private final int limit;
    Limiter(int limit) { this.limit = limit; }
    boolean allow(String u, long now) { ... }
}`, ts: `class Limiter {
    private log = new Map<string, number[]>();   // field with an initial value
    constructor(private limit: number) {}         // parameter property = field + assignment
    allow(user: string, now: number): boolean {
        // ?? []: use an empty array when the user isn't in the map yet (get gave undefined)
        const times = this.log.get(user) ?? [];
        // ...
        return times.length < this.limit;         // fields always need this.
    }
    clear(): void { this.log.clear(); }           // void: returns nothing
}
const lim = new Limiter(3);
lim.allow("a", 0);` },
    { h: "Interface and type", java: `interface Shape { double area(); }`, ts: `// ?: marks an optional field: an Edge may or may not have it
interface Edge { to: number; weight: number; optional?: string; }
type Pair = [number, number];             // a name for "array of exactly two numbers"
// No class needed: any object with the right fields IS an Edge ("structural" typing)
const e: Edge = { to: 3, weight: 7 };   // no class needed: shapes are structural` },
    { h: "Generics", java: `<T> T first(List<T> list)`, ts: `// <T> works like Java. T | undefined: arr[0] is undefined when the array is empty
const first = <T>(arr: T[]): T | undefined => { return arr[0]; };
const m = new Map<string, number[]>();
class Box<T> { constructor(public value: T) {} }   // new Box(5) is a Box<number>` },
    { h: "ListNode and TreeNode (as on LeetCode)", ts: `class ListNode {
    val: number; next: ListNode | null;
    // val?: the ? makes the parameter optional, so new ListNode() works too
    constructor(val?: number, next?: ListNode | null) {
        // ?? uses the right side when the left is undefined: missing val becomes 0
        this.val = val ?? 0; this.next = next ?? null;
    }
}
class TreeNode {
    val: number; left: TreeNode | null; right: TreeNode | null;
    constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
        this.val = val ?? 0; this.left = left ?? null; this.right = right ?? null;
    }
}
const dummy = new ListNode(0, head);   // a 0 node pointing at head` }
  ]
},
{
  id: "null", title: "null, undefined, ?. and ??",
  items: [
    { h: "The operators", java: `if (node != null && node.left != null)
x != null ? x : 0`, ts: `// ?. stops and gives undefined if the thing before it is null or undefined
node?.left?.val;           // undefined instead of a NullPointerException
x ?? 0;                    // 0 only when x is null or undefined, else x
x || 0;                    // 0 when x is ANY falsy value (0, "", NaN too)
m.get(k)!;                 // ! tells TS "not null here"; no runtime check
let maybe: number | null = null;   // | null: this variable may also hold null
const f = (opt?: number) => { };   // opt is number | undefined: f() and f(5) both work` },
    { h: "Truthy and falsy", ts: `// Unlike Java, if ( ) accepts any value, not just a boolean.
// Falsy: false, 0, -0, "", null, undefined, NaN. Everything else is truthy.
if (count) { }        // false when count is 0! Use count > 0 if 0 matters
if (node) { }         // fine for objects: means node != null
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
// string | string[] means x is either a string or an array of strings
const len = (x: string | string[]): number => {
    if (typeof x === "string") return x.length;   // x: string here
    return x.length;                              // x: string[] here
};` },
    { h: "unknown, as and type guards", ts: `// unknown: could be anything, and TS won't let you use it until you check
const f = (v: unknown) => {
    if (typeof v === "object" && v !== null && !Array.isArray(v)) {
        const obj = v as Record<string, unknown>;   // as: a cast, no runtime check
    }
};
// A type guard: a function whose true result narrows the type for the caller.
// The return type v is Record<...> means "a boolean, and true means v is that type"
const isObject = (v: unknown): v is Record<string, unknown> => {
    return typeof v === "object" && v !== null && !Array.isArray(v);
};` },
    { h: "Recursive and literal types", java: `enum State { CLOSED, OPEN }`, ts: `// A type can refer to itself: a Json value is null, a boolean, a number, a string,
// an array of Json values, or an object whose values are Json
type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Nested = number | Nested[];                // 5, [1, [2, 3]], ...
// A union of exact strings: only these three values are allowed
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
(lo + hi) >> 1;                            // shift right 1 bit: halves and rounds down (ints >= 0)
Math.trunc(-7 / 2);                        // -3 (rounds toward 0, like Java)
Math.floor(-7 / 2);                        // -4
-7 % 3;                                    // -1 (same sign as Java)
((x % n) + n) % n;                         // always non-negative, like Math.floorMod(x, n)` },
    { h: "Limits and overflow", java: `Integer.MAX_VALUE; Long.MAX_VALUE;`, ts: `Infinity;  -Infinity;               // handy starting values for min/max (like Integer.MAX_VALUE)
Number.MAX_SAFE_INTEGER;             // 2^53 - 1: integers are exact up to here
2 ** 31;                             // 2147483648: no int overflow wrap-around
2 ** 53 + 1 === 2 ** 53;              // true: past 2^53 you lose precision
2n ** 64n;                            // 18446744073709551616n: bigint stays exact
Number.isInteger(x);  isNaN(x);
(1 << 31);                            // bitwise ops work on 32-bit ints: -2147483648` },
    { h: "Math", ts: `Math.max(a, b, c);  Math.min(...arr);   // ...arr spreads the array into separate arguments
Math.abs(x);  Math.sqrt(x);  x ** 2;  Math.pow(x, 2);   // ** is "to the power of"
Math.floor(x);  Math.ceil(x);  Math.round(x);
Math.random();                        // [0, 1)
(0.1 + 0.2).toFixed(2);               // "0.30": a string with 2 decimals` }
  ]
},
{
  id: "linked-lists", title: "Linked lists",
  items: [
    { h: "Walking a list", java: `ListNode cur = head;
while (cur != null) { cur = cur.next; }`, ts: `let cur = head;                    // type: ListNode | null
while (cur) {                      // stops at null (null counts as false)
    console.log(cur.val);
    cur = cur.next;
}
let len = 0;
// Same loop in a for: start at head, keep going while n isn't null, step to n.next
for (let n = head; n; n = n.next) len++;` },
    { h: "Dummy head (merging, removing)", ts: `const dummy = new ListNode(0, head);   // a node before the real head
let tail: ListNode = dummy;             // annotate so it can hold any node
tail.next = new ListNode(5);            // attach a node after tail...
tail = tail.next;                       // ...and move tail onto it
return dummy.next;                       // the real head, even if it changed` },
    { h: "Reverse in place", ts: `let prev: ListNode | null = null, cur = head;   // prev: the reversed part so far
while (cur) {
    const next = cur.next;   // remember the rest of the list
    cur.next = prev;         // point this node backwards
    prev = cur;              // the reversed part now starts at cur
    cur = next;              // move on
}
return prev;                 // the new head` },
    { h: "Fast and slow pointers", ts: `let slow = head, fast = head;
while (fast && fast.next) {       // keep going while fast and the node after it aren't null
    slow = slow!.next;          // ! because TS can't tell slow isn't null
    fast = fast.next.next;      // fast moves 2 steps for every 1 of slow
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
}`, ts: `// TreeNode | null: the parameter is a node or null (an empty subtree)
const depth = (n: TreeNode | null): number => {
    if (!n) return 0;             // !n is true when n is null
    return 1 + Math.max(depth(n.left), depth(n.right));
};
// swap children: both values on the right are read first, then assigned on the left
[root.left, root.right] = [root.right, root.left];
// pass limits down (validate BST)
const ok = (n: TreeNode | null, lo: number, hi: number): boolean => {
    if (!n) return true;
    return lo < n.val && n.val < hi && ok(n.left, lo, n.val) && ok(n.right, n.val, hi);
};
ok(root, -Infinity, Infinity);    // no limits at the root` },
    { h: "BFS level by level", ts: `const levels: number[][] = [];
let level: TreeNode[] = root ? [root] : [];   // start with the root, or nothing for an empty tree
while (level.length) {                         // until a level is empty
    levels.push(level.map(n => n.val));        // the values on this level
    // flatMap: turn each node into [left, right] and join all those into one array.
    // Missing children are null, so filter keeps only real nodes.
    // (c): c is TreeNode tells TypeScript the result has no nulls, so the type is TreeNode[]
    level = level.flatMap(n => [n.left, n.right])
                 .filter((c): c is TreeNode => c !== null);
}` },
    { h: "Iterative DFS with a stack", ts: `const stack: TreeNode[] = root ? [root] : [];   // empty tree: empty stack
while (stack.length) {                          // while the stack isn't empty
    const n = stack.pop()!;                     // ! : pop() can't be undefined, length > 0
    if (n.right) stack.push(n.right);           // push right first...
    if (n.left) stack.push(n.left);             // ...so left comes off first
}` }
  ]
},
{
  id: "grids", title: "2D grids and graphs",
  items: [
    { h: "Grid basics", java: `char[][] grid; grid.length; grid[0].length;
int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};`, ts: `const rows = grid.length, cols = grid[0].length;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // down, up, right, left
for (const [dr, dc] of DIRS) {     // unpack each [row change, col change] pair
    const r2 = r + dr, c2 = c + dc;
    if (r2 < 0 || c2 < 0 || r2 >= rows || c2 >= cols) continue;   // off the grid
}
grid[r][c] = "0";                  // grid cells here are strings: "1" / "0"
// a rows x cols table of false, each row its own array (see Arrays: Creating)
const seen = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));` },
    { h: "Adjacency list", java: `List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());`, ts: `const adj: number[][] = Array.from({ length: n }, () => []);   // n empty lists
for (const [a, b] of edges) adj[a].push(b);    // each edge is an [a, b] pair: a -> b
const indegree = new Array<number>(n).fill(0);
// --x lowers x first, then compares: "one fewer prerequisite, and now none are left?"
if (--indegree[next] === 0) ready.push(next);   // ++ / -- work like Java` }
  ]
},
{
  id: "patterns", title: "Binary search, backtracking and DP",
  items: [
    { h: "Binary search", ts: `let lo = 0, hi = nums.length - 1;   // two variables declared on one line
while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);     // not (lo + hi) / 2: that can give 3.5
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
}
return -1;` },
    { h: "Backtracking", ts: `const result: number[][] = [];   // every answer found, each one an array
const path: number[] = [];       // the choices made so far
const explore = (start: number, remaining: number): void => {
    // [...path] makes a copy. Pushing path itself would store the same array,
    // which keeps changing as we go, like adding a list to a list in Java
    if (remaining === 0) { result.push([...path]); return; }   // copy! not path itself
    for (let i = start; i < nums.length; i++) {
        path.push(nums[i]);
        explore(i, remaining - nums[i]);
        path.pop();                                            // undo the choice
    }
};` },
    { h: "DP table", java: `int[] dp = new int[n + 1];
Arrays.fill(dp, Integer.MAX_VALUE);`, ts: `const dp = new Array<number>(amount + 1).fill(Infinity);   // Infinity = "not reachable yet"
dp[0] = 0;
for (let a = 1; a <= amount; a++)
    for (const c of coins)
        if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
return dp[amount] === Infinity ? -1 : dp[amount];
// rolling variables when only the last two values matter
let prev = 0, prev2 = 0;
// Both right-hand values are worked out first, then assigned, so no temp is needed:
// new prev2 = old prev, new prev = max(old prev, old prev2 + x)
[prev2, prev] = [prev, Math.max(prev, prev2 + x)];` }
  ]
},
{
  id: "gotchas", title: "Gotchas coming from Java",
  items: [
    { h: "Things that bite", ts: `// 1. === not ==. == converts types first:
0 == "";                        // true in JavaScript (TypeScript flags this comparison)
0 === "";                       // false
// 2. Arrays and objects compare by reference:
[1] === [1];                    // false: two different arrays
JSON.stringify([1]) === JSON.stringify([1]);   // true: compares the contents
// 3. There's no int:
5 / 2;                          // 2.5
Math.floor(5 / 2);              // 2
// 4. sort() without a comparator sorts numbers as strings:
[10, 9, 1].sort();              // [1, 10, 9]
[10, 9, 1].sort((a, b) => a - b);   // [1, 9, 10]
// 5. Strings are immutable:
// s[0] = "x";                  // compile error: copy to an array, change it, join it
// 6. fill with an array puts ONE shared inner array in every slot:
const rows = new Array(2).fill([]);
rows[0].push(1);                // rows is now [[1], [1]]: both rows changed
const realRows: number[][] = Array.from({ length: 2 }, () => []);   // two separate arrays
// 7. Reading past the end gives undefined, not an exception:
[1, 2, 3][99];                  // undefined
// 8. Map.get on a missing key is undefined:
const m = new Map<string, number>();
m.get("k");                     // undefined
(m.get("k") ?? 0) + 1;          // 1 (m.get("k") + 1 would be NaN)
// 9. shift() is O(n): for big BFS queues, move a head index instead
const queue = [1, 2, 3];
let head = 0;
const next = queue[head++];     // 1, in O(1): like queue.shift() without moving anything
// 10. for...in gives keys as strings; for...of gives the values:
for (const x of [7, 8]) { }     // x is 7, then 8
// 11. Types are erased at run time, so there's no instanceof on an interface:
interface Shape { area(): number }
// if (thing instanceof Shape)  // error: Shape only exists while compiling
// 12. typeof tells you the run-time kind of a value:
typeof 5;                       // "number"
typeof "a";                     // "string"
typeof null;                    // "object" (an old quirk: null isn't really an object)` }
  ]
}
];
