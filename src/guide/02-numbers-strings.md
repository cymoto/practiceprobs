# numbers | Numbers: there is no int

## Every number is a double

`number` is a 64-bit floating point value, the same as Java's `double`. There is no `int` and no `long`. Whole numbers are stored exactly up to 2^53, which is about 9×10^15 (9,007,199,254,740,991). That's far larger than `int` and covers almost every LeetCode problem.

The big practical difference: **dividing two whole numbers does not round**. In Java `7 / 2` is `3`. In TypeScript it is `3.5`. Whenever you want integer division, you must round yourself.

```java
int half = 7 / 2;          // 3
int mid = (lo + hi) / 2;
```

```ts
console.log(7 / 2);                 // 3.5, not 3!
console.log(Math.floor(7 / 2));     // 3
console.log(Math.trunc(7 / 2));     // 3

const lo = 0, hi = 9;
const mid = Math.floor((lo + hi) / 2);
console.log(mid);                   // 4

// Classic bug: using a non-integer as an array index gives undefined.
const letters = ["a", "b", "c"];
console.log(letters[3 / 2]);              // undefined (index 1.5 doesn't exist)
console.log(letters[Math.floor(3 / 2)]);  // "b"
```

## Math.floor versus Math.trunc with negative numbers

Java's integer division rounds **toward zero**. `Math.trunc` does the same. `Math.floor` rounds **down**, toward negative infinity. They only differ for negative results, but that is exactly where bugs hide.

```ts
console.log(Math.trunc(-7 / 2));   // -3, same as Java's -7 / 2
console.log(Math.floor(-7 / 2));   // -4
console.log(Math.trunc(7 / 2), Math.floor(7 / 2));   // 3 3 (same for positives)

// Other rounding helpers
console.log(Math.ceil(7 / 2));     // 4
console.log(Math.round(2.5));      // 3
console.log(Math.round(-2.5));     // -2 (rounds half up, toward +infinity)
```

## The % operator and negative numbers

`%` works like Java: the result takes the sign of the left side, so `-7 % 3` is `-1`. When you need a result that is always between `0` and `m - 1` (for circular arrays or hashing), add `m` and take `%` again.

```ts
console.log(7 % 3);     // 1
console.log(-7 % 3);    // -1, same as Java

const positiveMod = (value: number, modulus: number): number => {
    return ((value % modulus) + modulus) % modulus;
};
console.log(positiveMod(-7, 3));   // 2

// Moving left around a circular array of length 5:
const length = 5;
const currentIndex = 0;
console.log(positiveMod(currentIndex - 1, length));   // 4
```

## Overflow and the 10^9 + 7 problems

Java's `int` wraps around silently when it overflows. A JavaScript number does not wrap. Above 2^53 it starts **losing precision**: it rounds to the nearest number it can store. That is usually fine for sums, but it breaks problems that multiply big numbers and then take `% 1_000_000_007`, because `a * b` can be bigger than 2^53 before you get to take the remainder.

Use `Number.MAX_SAFE_INTEGER` to know where exact integers end, and use `bigint` (or split the multiplication) when a product can pass it.

```ts
console.log(Number.MAX_SAFE_INTEGER);              // 9007199254740991 (2^53 - 1)
console.log(2 ** 53 === 2 ** 53 + 1);              // true: precision is gone

const MOD = 1_000_000_007;                          // underscores are allowed in numbers
const bigA = 999_999_999, bigB = 999_999_999;
console.log((bigA * bigB) % MOD);                  // 63: wrong, the product passed 2^53 first

// bigint: exact integers of any size. Write n after the number, and don't mix with number.
const exact = (BigInt(bigA) * BigInt(bigB)) % BigInt(MOD);
console.log(exact);                                 // 64n: the right answer
console.log(Number(exact));                         // 64, back to a normal number
```

## Checking 32-bit limits yourself

Some problems, like Reverse Integer and String to Integer (atoi), say "return 0 if the result goes outside the 32-bit signed range". Java code for these often relies on `int` wrapping around, or on catching the moment it overflows. A TypeScript number never wraps, so write the check out: compare with the two limits after each step.

```ts
const INT_MAX = 2 ** 31 - 1;   //  2147483647, Java's Integer.MAX_VALUE
const INT_MIN = -(2 ** 31);    // -2147483648, Java's Integer.MIN_VALUE

const reverseInteger = (value: number): number => {
    const sign = value < 0 ? -1 : 1;
    let remaining = Math.abs(value);
    let reversed = 0;
    while (remaining > 0) {
        reversed = reversed * 10 + (remaining % 10);
        remaining = Math.floor(remaining / 10);
    }
    reversed *= sign;
    if (reversed > INT_MAX || reversed < INT_MIN) return 0;   // the explicit range check
    return reversed;
};

console.log(reverseInteger(123));          // 321
console.log(reverseInteger(-120));         // -21
console.log(reverseInteger(1534236469));   // 0: 9646324351 doesn't fit in 32 bits
```

## Modular arithmetic: 10^9 + 7 done safely

Many counting problems say "return the answer modulo 10^9 + 7". Adding two numbers below the modulus is always safe (the sum stays far below 2^53), so `(a + b) % MOD` is fine. **Multiplying** two such numbers is not, as the section above showed. There are two safe ways to multiply:

- Convert to `bigint` just for the multiplication, then back. It's simple and exact, but `bigint` is several times slower than `number`, so keep the rest of the code in plain numbers.
- Split one number into a high and a low part, so that no partial product passes 2^53. It's fast and needs no `bigint`.

```ts
const MOD = 1_000_000_007;

// Way 1: bigint only around the multiplication
const mulModBig = (a: number, b: number): number => {
    return Number((BigInt(a) * BigInt(b)) % BigInt(MOD));
};

// Way 2: split b into its top bits and its low 16 bits.
// a * high16 stays below about 2^46, so every step is exact.
const mulMod = (a: number, b: number): number => {
    const high16 = Math.floor(b / 65536);
    const low16 = b % 65536;
    return ((a * high16 % MOD) * 65536 + a * low16) % MOD;
};

// Fast exponentiation: base^exponent % MOD in O(log exponent) multiplications
const powMod = (base: number, exponent: number): number => {
    let result = 1;
    base %= MOD;
    while (exponent > 0) {
        if (exponent % 2 === 1) result = mulMod(result, base);
        base = mulMod(base, base);
        exponent = Math.floor(exponent / 2);
    }
    return result;
};

console.log(mulModBig(999_999_999, 999_999_999));   // 64
console.log(mulMod(999_999_999, 999_999_999));      // 64: same answer, no bigint
console.log(powMod(2, 10));                         // 1024
console.log(powMod(2, 1_000_000));                  // 235042059

// bigint has its own operators; both sides must be bigint
const bigTen = 10n;
console.log(bigTen ** 20n, 7n / 2n);                // 100000000000000000000n 3n (bigint division rounds toward zero)
```

## Infinity, MAX_VALUE and the MIN_VALUE trap

Where Java code starts a minimum at `Integer.MAX_VALUE`, use `Infinity`. Where it starts a maximum at `Integer.MIN_VALUE`, use `-Infinity`. They compare correctly with every number and are easy to read.

Watch out for `Number.MIN_VALUE`. Unlike Java's `Integer.MIN_VALUE`, it is **not** the most negative number. It is the smallest number **above zero** (about 5e-324). Using it as "minus infinity" is a common bug.

```java
int best = Integer.MAX_VALUE;
int worst = Integer.MIN_VALUE;
```

```ts
let smallestSeen = Infinity;
let largestSeen = -Infinity;
for (const value of [4, -2, 9]) {
    smallestSeen = Math.min(smallestSeen, value);
    largestSeen = Math.max(largestSeen, value);
}
console.log(smallestSeen, largestSeen);   // -2 9

console.log(Number.MIN_VALUE);            // 5e-324: tiny and POSITIVE
console.log(Number.MIN_VALUE > 0);        // true, so don't use it as "minus infinity"
console.log(Number.MAX_VALUE);            // 1.7976931348623157e+308
console.log(Infinity > Number.MAX_VALUE); // true
```

## Converting between strings and numbers

`Number(text)` converts a whole string and gives `NaN` if any of it isn't a number. `parseInt(text, 10)` reads digits from the start and stops at the first non-digit. Always pass the `10` so the text is read in base 10. To go the other way, use `String(value)` or `value.toString()`. `toString(2)` gives binary.

```ts
console.log(Number("42"));          // 42
console.log(Number("42px"));        // NaN
console.log(parseInt("42px", 10));  // 42
console.log(parseInt("101", 2));    // 5 (read as binary)
console.log(String(42) + "!");      // "42!"
console.log((5).toString(2));       // "101"
console.log((255).toString(16));    // "ff"
console.log((3.14159).toFixed(2));  // "3.14" (a string)

// A single digit character to its number value:
const digitChar = "7";
console.log(Number(digitChar), digitChar.charCodeAt(0) - 48);   // 7 7
```

## Useful Math functions

The `Math` object holds the same helpers as Java's `Math` class. `Math.max` and `Math.min` take any number of arguments, and with the spread operator (`...`) they accept a whole array.

```ts
console.log(Math.max(3, 9, 4));     // 9
const values = [3, 9, 4];
console.log(Math.max(...values));   // 9: spread turns the array into arguments
console.log(Math.min(...values));   // 3
console.log(Math.abs(-5));          // 5
console.log(Math.sqrt(16));         // 4
console.log(2 ** 10);               // 1024 (** is "to the power of")
console.log(Math.pow(2, 10));       // 1024
console.log(Math.log2(8));          // 3
console.log(Math.hypot(3, 4));      // 5

// With an empty array, Math.max gives -Infinity instead of throwing.
console.log(Math.max(...[]));       // -Infinity
```

> `Math.max(...hugeArray)` can crash with "Maximum call stack size exceeded" on big arrays, because every element becomes a separate argument. The limit depends on the engine: it can be as low as about 65,000 items. `array.push(...otherBigArray)` has the same limit. For big arrays, use a loop or `reduce`.

## Floating point surprises

Because every number is a double, decimal fractions behave exactly like Java's `double`. Compare decimals with a small tolerance, never with `===`.

```ts
console.log(0.1 + 0.2);                                   // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);                           // false
console.log(Math.abs((0.1 + 0.2) - 0.3) < 1e-9);          // true
console.log(Number.isInteger(5), Number.isInteger(5.5));  // true false
```

# bits | Bit operations

## Bit operators work on 32-bit integers

The bit operators (`&`, `|`, `^`, `~`, `<<`, `>>`, `>>>`) first convert the number to a **32-bit signed integer**, exactly like Java's `int`, do the operation, and convert back. So bit tricks from Java work the same way, but only up to 32 bits. For bigger masks, use `bigint` or multiplication.

```ts
console.log(5 & 3);        // 1    (0101 & 0011)
console.log(5 | 3);        // 7
console.log(5 ^ 3);        // 6
console.log(~5);           // -6
console.log(1 << 4);       // 16
console.log(-16 >> 2);     // -4   (keeps the sign)
console.log(-16 >>> 2);    // 1073741820 (fills with zeros, like Java's >>>)

console.log(1 << 31);      // -2147483648: the sign bit, same as Java's int
console.log(1 << 32);      // 1, not 4294967296! Only the low 5 bits of the shift count are used
console.log(2 ** 32);      // 4294967296: use ** for big powers of two
```

## Common bit tricks

These come up in problems like Single Number, Counting Bits and Subsets.

```ts
const value = 13;   // binary 1101

console.log((value & 1) === 1);           // true: odd
console.log((value >> 2) & 1);            // 1: bit 2 is set
console.log(value | (1 << 1));            // 15: set bit 1
console.log(value & ~(1 << 0));           // 12: clear bit 0
console.log(value & (value - 1));         // 12: removes the lowest set bit

const countSetBits = (number: number): number => {
    let count = 0;
    while (number !== 0) {
        number &= number - 1;   // drop the lowest set bit
        count++;
    }
    return count;
};
console.log(countSetBits(13));            // 3

// XOR cancels pairs: the single number left over
console.log([4, 1, 2, 1, 2].reduce((acc, x) => acc ^ x, 0));   // 4

// Fast floor for non-negative numbers below 2^31 (you'll see it in other people's code)
console.log((7 + 8) >> 1);                 // 7, same as Math.floor(15 / 2)
console.log(Math.floor(-3 / 2), -3 >> 1);  // -2 -2
```

## Unsigned results: >>> 0

Every bit operator gives back a **signed** 32-bit number. That's a problem for Reverse Bits and Number of 1 Bits, where LeetCode expects an unsigned answer between 0 and 2^32 - 1. Java has the same issue and solves it with `>>>` and `Integer.toUnsignedLong`. In TypeScript, `value >>> 0` reinterprets any 32-bit result as unsigned, and `>>>` also shifts without dragging the sign bit along.

```ts
console.log(1 << 31);             // -2147483648 (signed)
console.log((1 << 31) >>> 0);     // 2147483648 (the same bits, read as unsigned)
console.log(-1 >>> 0);            // 4294967295: all 32 bits set

const reverseBits = (input: number): number => {
    let result = 0;
    for (let bit = 0; bit < 32; bit++) {
        result = (result << 1) | (input & 1);   // take the lowest bit of input
        input >>>= 1;                            // >>> so the sign bit doesn't spread
    }
    return result >>> 0;                         // read the answer as unsigned
};
console.log(reverseBits(43261596));    // 964176192
console.log(reverseBits(4294967293));  // 3221225471

const hammingWeight = (input: number): number => {
    let count = 0;
    while (input !== 0) {
        count += input & 1;
        input >>>= 1;   // with >> this would loop forever on numbers with the top bit set
    }
    return count;
};
console.log(hammingWeight(4294967293));   // 31
```

## Treat >> 1 with care

`(lo + hi) >> 1` is a popular way to find a midpoint, but it converts to 32 bits, so it breaks above 2^31. `Math.floor((lo + hi) / 2)` is always safe, because a sum of two indexes can't get anywhere near 2^53. Unlike Java, `lo + hi` can't overflow, so the `lo + (hi - lo) / 2` trick isn't needed (it still works if you add `Math.floor`).

```ts
const low = 2_000_000_000, high = 2_100_000_000;
console.log((low + high) >> 1);              // -97483648: broken, the sum passed 2^31
console.log(Math.floor((low + high) / 2));   // 2050000000: correct
```

# strings | Strings and characters

## Strings are immutable, like Java

A string can't be changed after it's made. Every method that looks like it changes a string, such as `toUpperCase` or `replace`, returns a new string. There is no `StringBuilder`. You build strings with `+=`, which modern engines make fast, or by pushing pieces to an array and calling `join` at the end.

```java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) sb.append(i).append(",");
String result = sb.toString();
```

```ts
let built = "";
for (let i = 0; i < 3; i++) built += i + ",";
console.log(built);                  // "0,1,2,"

const pieces: string[] = [];
for (let i = 0; i < 3; i++) pieces.push(String(i));
console.log(pieces.join(","));       // "0,1,2"

const original = "hello";
const shouted = original.toUpperCase();
console.log(original, shouted);      // hello HELLO: the original didn't change
```

## Reading characters

`text.length` is a property, not a method. `text[i]` reads one character as a string of length 1 (like `charAt(i)`). Reading past the end gives `undefined`, not an exception. Writing `text[i] = "x"` isn't allowed: TypeScript rejects it, because strings can't be changed.

```ts
const word = "kayak";
console.log(word.length);          // 5 (no parentheses)
console.log(word[0]);              // "k"
console.log(word.charAt(1));       // "a"
console.log(word.at(-1));          // "k": at() accepts negative indexes from the end
console.log(word[10]);             // undefined, no exception

// To change a character, convert to an array, change it, and join again.
const letters = word.split("");
letters[0] = "K";
console.log(letters.join(""));     // "Kayak"
```

## Characters as numbers: charCodeAt and fromCharCode

In Java a `char` is a number, so `c - 'a'` just works. In TypeScript a character is a string, so you must ask for its code first with `charCodeAt`. This is how you turn letters into indexes `0` to `25`, the classic trick for anagram and frequency problems.

```java
int index = c - 'a';
char next = (char) (c + 1);
int[] counts = new int[26];
counts[c - 'a']++;
```

```ts
const A_CODE = "a".charCodeAt(0);         // 97

const letter = "d";
const letterIndex = letter.charCodeAt(0) - A_CODE;
console.log(letterIndex);                 // 3

console.log(String.fromCharCode(A_CODE + 2));   // "c": number back to a character

// Counting letters with an array of 26 zeros
const letterCounts = (text: string): number[] => {
    const counts = new Array<number>(26).fill(0);
    for (let i = 0; i < text.length; i++) {
        counts[text.charCodeAt(i) - A_CODE]++;
    }
    return counts;
};
const counts = letterCounts("banana");
console.log(counts[0], counts[1], counts[13]);   // 3 1 2  (a, b, n)

// A common anagram key: the counts joined into one string
console.log(letterCounts("listen").join(",") === letterCounts("silent").join(","));   // true
```

## Comparing and checking characters

Strings compare with `<`, `>`, `<=`, `>=` by their character codes, so letter and digit range checks read naturally. Regular expressions are the short way to ask "is this a letter or digit?", like Java's `Character.isLetterOrDigit`. A regular expression can be written straight into the code between slashes: `/[a-z0-9]/i` is the same as Java's `Pattern.compile("[a-z0-9]", Pattern.CASE_INSENSITIVE)`, and `.test(text)` is like `.matcher(text).find()`.

```ts
const character = "q";
console.log(character >= "a" && character <= "z");   // true: lower case letter
console.log("7" >= "0" && "7" <= "9");                // true: digit
console.log(/[a-z0-9]/i.test("Q"));                   // true: letter or digit, any case
console.log(/\s/.test(" "));                          // true: whitespace
console.log("Q".toLowerCase(), "q".toUpperCase());    // q Q

// Valid Palindrome: keep only letters and digits, lower case
const sentence = "A man, a plan, a canal: Panama";
const cleaned = sentence.toLowerCase().replace(/[^a-z0-9]/g, "");
console.log(cleaned);                                 // amanaplanacanalpanama
```

## Slicing and searching strings

`slice(start, end)` returns the characters from `start` up to but not including `end`, like Java's `substring`. It accepts negative numbers, which count from the end. `substring` also exists but doesn't take negatives, so `slice` is the one to remember.

```ts
const text = "typescript";
console.log(text.slice(0, 4));        // "type"
console.log(text.slice(4));           // "script" (to the end)
console.log(text.slice(-6));          // "script" (last 6 characters)
console.log(text.indexOf("script"));  // 4 (-1 if not found)
console.log(text.includes("type"));   // true, like contains()
console.log(text.startsWith("type"), text.endsWith("pt"));   // true true
console.log(text.lastIndexOf("t"));   // 9
```

## Splitting, joining and other everyday methods

`split` turns a string into an array, `join` turns an array back into a string. `[...text]` also splits a string into characters.

```ts
console.log("a,b,c".split(","));               // ["a", "b", "c"]
console.log("hello".split(""));                // ["h", "e", "l", "l", "o"]
console.log([..."hello"]);                     // the same, using spread
console.log("  the sky  is blue ".trim().split(/\s+/));   // ["the", "sky", "is", "blue"]
console.log(["x", "y"].join(""));              // "xy"
console.log("ab".repeat(3));                   // "ababab"
console.log("5".padStart(3, "0"));             // "005"
console.log("a-b-c".replaceAll("-", "+"));     // "a+b+c"
console.log("a-b-c".replace("-", "+"));        // "a+b-c": replace with a string only does the first

// Reversing a string: there is no reverse() on strings
console.log("hello".split("").reverse().join(""));   // "olleh"

// Sorting the letters of a word (group anagrams uses this as a key)
console.log([..."listen"].sort().join(""));    // "eilnst"
```

## Template literals

Backtick strings can span lines and can hold any expression inside `${ }`. They replace `String.format` and long `+` chains, and they make good composite keys.

```ts
const row = 2, column = 5;
console.log(`cell (${row}, ${column})`);         // cell (2, 5)
console.log(`next row is ${row + 1}`);           // next row is 3
const cellKey = `${row},${column}`;              // "2,5": a common Set or Map key
console.log(cellKey);
```
