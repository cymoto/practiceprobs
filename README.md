# practiceprobs

A practice page for 40 interview problems: 30 common LeetCode problems (Two Sum to Coin Change), grouped by pattern, plus 10 practical ones from outside LeetCode (classnames, deep merge, rate limiter, circuit breaker and more).

- Pick a problem on the left to read it, with examples and constraints.
- Write TypeScript in the editor on the right. The starter code has the problem statement in a comment and the function stub.
- **Run tests** (or Ctrl/Cmd + Enter) runs hidden test cases in a Web Worker, so tests never live in your code. Infinite loops stop after 5 seconds.
- **Show answer** reveals a reference solution, its time and space complexity, and the key idea.
- Your code and which problems you've solved are saved in your browser's localStorage. **Reset code** restores the starter code for one problem.
- **Copy for review** copies the problem, your code and your latest test results (with expected vs. actual for failures), ready to paste into a chat for a review.
- Collapse the problem list or the problem panel with their « buttons, or drag the bars between panels to resize them. **Focus editor** collapses both at once. The layout is saved too.
- **Playground** at the top of the list is a free editor: write any TypeScript (several classes, interfaces, generics, enums, async/await) and press **Run** to see its `console.log` output, runtime errors and type errors. Your playground code is saved too.
- **TypeScript quick reference** at the top of the list gives TS syntax for Java users: arrays, stacks, queues, maps, sets, heaps, strings, loops, spread, sorting and more, with a table of contents. It covers everything the 30 answers use.
- **TypeScript for Java programmers** under the quick reference is the long guide: 32 topics that explain, with Java side by side, everything that works differently when you solve LeetCode problems in TypeScript (numbers, strings, spread, slice and splice, sorting with compare functions, Map and Set, null and undefined, heaps, queues, tries, LeetCode's own compiler settings and more). Every example has a **Run** button that shows its output, and a **Copy** button. Each topic has its own link, like `#ts-for-java/sorting`.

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
| `src/guide/*.md` | The TypeScript for Java programmers guide, as plain text (format described at the top of `build.js`) |
| `tools/check-guide.js` | Type-checks and runs every guide example and prints its output. Needs the `typescript` package |
| `src/stub.js` | Builds the starter code shown in the editor |
| `src/playrunner.js` | Runs inside the Web Worker for the Playground: captures console output and errors |
| `src/harness.js` | Runs inside the Web Worker: builds lists and trees, calls your function, compares results |
| `src/app.js` | The page: sidebar, editor, running tests, saving progress |
| `src/page.html` | HTML and CSS |

After editing, run `node build.js` to regenerate `public/index.html`, then commit both.

After editing the guide, run `node tools/check-guide.js` and check that each example's comments still match its output. `node tools/check-guide.js errors` lists only examples with type or run-time errors, and flags any that wouldn't compile with LeetCode's settings (ES2024, strict mode off).

To add a problem, copy an entry in `src/problems2.js`. Each test is `[args, expected]`. For a class-style problem, set `adapter: "design"` and write each test as `[[ops, argLists], outputs]`, where the first op builds the class. Set `cmp: "sort"` when the answer can be in any order, or `cmp: "groups"` when both the groups and their contents can be in any order.

## Deploy

`wrangler.jsonc` deploys `public/` as a Cloudflare Worker with static assets named `practiceprobs`, on the custom domain `practice.cycat.dev`:

```
npx wrangler deploy
```
