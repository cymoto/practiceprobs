# practiceprobs

A practice page for 40 interview problems: 30 common LeetCode problems (Two Sum to Coin Change), grouped by pattern, plus 10 practical ones from outside LeetCode (classnames, deep merge, rate limiter, circuit breaker and more).

A black and teal header (the motorcycle cat from sup.cycat.dev) has five buttons, and each one shows its own page under the header. With no `#address` the site opens on the quick reference.

- **Intro to TS** (`#ts-for-java`) is the long guide: 32 topics that explain, with Java side by side, everything that works differently when you solve LeetCode problems in TypeScript. Every example has a **Run** button that shows its output, and a **Copy** button. Each topic has its own link, like `#ts-for-java/sorting`.
- **TS Quick Ref** (`#ts-quickref`) gives TS syntax for Java users: arrays, stacks, queues, maps, sets, heaps, strings, loops, spread, sorting, errors, async and more, with a table of contents. It covers everything the answers use.
- **Java Classes** (`#java-classes`) explains the Java "cannot be referenced from a static context" error and how to avoid it: building objects with `new` and calling them from `main`, fields and constructors, where to put other classes (own file, same file, static nested), when to use `static`, and LeetCode-style `Solution` classes called from `main`. Every example is a complete program with a **Copy** button and what it prints.
- **Playground** (`#playground`) is a free editor: write any TypeScript (several classes, interfaces, generics, enums, async/await) and press **Run** to see its `console.log` output, runtime errors and type errors. Your playground code is saved too.
- **Practice** (`#practice`) shows every problem as a card, grouped by pattern, with its difficulty and whether you've solved or started it. A card opens the problem's own page (`#two-sum`), with All problems, Prev and Next links above the title.

On a problem page:

- Write TypeScript in the editor. The starter code has the problem statement in a comment and the function stub.
- **Run tests** (or Ctrl/Cmd + Enter) runs hidden test cases in a Web Worker, so tests never live in your code. Infinite loops stop after 5 seconds.
- **Show answer** reveals a reference solution, its time and space complexity, and the key idea.
- Your code and which problems you've solved are saved in your browser's localStorage. **Reset code** restores the starter code for one problem.
- **Copy for review** copies the problem, your code and your latest test results (with expected vs. actual for failures), ready to paste into a chat for a review.
- Collapse the description with its ‹ button (or **Focus editor**), or drag the bars to resize the description and the results. The layout is saved too. The header shrinks to one row on problem pages and the Playground to leave the editor room.

## Open it

`public/index.html` is the whole site. Open it in a browser, or serve the folder (`npx serve public`).
The editor (Monaco) and the TypeScript compiler load from jsDelivr, so it needs an internet connection.

## Change it

The page is built from the files in `src/`:

| File | What it holds |
|---|---|
| `src/problems1.js`, `src/problems2.js` | The 30 LeetCode problems: statement, examples, hidden tests, answer |
| `src/problems3.js` | The 10 problems from outside LeetCode, including class-style design problems |
| `src/quickref.js` | The TypeScript quick reference |
| `src/java/*.md` | The Java Classes page, in the same format as the guide. A ```` ```output ```` block after Java code shows what it prints, and ```` ```error ```` shows the compiler's message |
| `tools/check-java.js` | Compiles and runs every Java example and checks it prints exactly its output block. Needs a JDK |
| `src/guide/*.md` | The TypeScript for Java programmers guide, as plain text (format described at the top of `build.js`) |
| `tools/check-guide.js` | Type-checks and runs every guide example and prints its output. Needs the `typescript` package |
| `src/stub.js` | Builds the starter code shown in the editor |
| `src/playrunner.js` | Runs inside the Web Worker for the Playground: captures console output and errors |
| `src/harness.js` | Runs inside the Web Worker: builds lists and trees, calls your function, compares results |
| `src/app.js` | The page: header and pages, practice cards, editor, running tests, saving progress |
| `src/page.html` | HTML and CSS |

After editing, run `node build.js` to regenerate `public/index.html`, then commit both.

After editing the Java page, run `node tools/check-java.js`.

After editing the guide, run `node tools/check-guide.js` and check that each example's comments still match its output. `node tools/check-guide.js errors` lists only examples with type or run-time errors, and flags any that wouldn't compile with LeetCode's settings (ES2024, strict mode off).

To add a problem, copy an entry in `src/problems2.js`. Each test is `[args, expected]`. For a class-style problem, set `adapter: "design"` and write each test as `[[ops, argLists], outputs]`, where the first op builds the class. Set `cmp: "sort"` when the answer can be in any order, or `cmp: "groups"` when both the groups and their contents can be in any order.

## Deploy

`wrangler.jsonc` deploys `public/` as a Cloudflare Worker with static assets named `practiceprobs`, on the custom domain `practice.cycat.dev`:

```
npx wrangler deploy
```
