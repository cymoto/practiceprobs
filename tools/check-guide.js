// Checks every runnable example in the guide (src/guide/*.md).
// For each ```ts block it reports type errors and runs the code the same way the page does
// (same console formatting, ListNode and TreeNode defined), then prints the output.
// Needs the typescript package: npm i -g typescript (or run with NODE_PATH pointing at it).
// Run: node tools/check-guide.js            prints every example's output
//      node tools/check-guide.js errors     prints only examples with type or run-time errors
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ts = require("typescript");
const root = path.join(__dirname, "..");
const { parseGuide } = require(path.join(root, "build.js"));   // also rebuilds public/index.html

const guideDir = path.join(root, "src", "guide");
const text = fs.readdirSync(guideDir).filter(f => f.endsWith(".md")).sort()
  .map(f => fs.readFileSync(path.join(guideDir, f), "utf8")).join("\n");
const sections = parseGuide(text);
const runner = fs.readFileSync(path.join(root, "src", "playrunner.js"), "utf8");
const harness = fs.readFileSync(path.join(root, "src", "harness.js"), "utf8");
const nodes = harness.slice(0, harness.indexOf("var __logs"));
const LIB = `declare class ListNode { val: number; next: ListNode | null; constructor(val?: number, next?: ListNode | null); }
declare class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null; constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null); }`;
const options = { strict: true, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, lib: ["lib.esnext.d.ts", "lib.dom.d.ts"], moduleDetection: ts.ModuleDetectionKind.Force, noEmit: true, skipLibCheck: true };

const onlyErrors = process.argv[2] === "errors";
const examples = [];
for (const s of sections) for (const it of s.items) for (const b of it.blocks) if (b.type === "code" && b.lang === "typescript") examples.push({ where: `${s.title} > ${it.h}`, code: b.code, run: b.run });

// Type check all examples at once, each as its own module file
const files = new Map(examples.map((e, i) => [`/ex${i}.ts`, e.code]));
files.set("/lib-globals.d.ts", LIB);
const host = ts.createCompilerHost(options);
const origGet = host.getSourceFile;
host.getSourceFile = (name, lang) => files.has(name) ? ts.createSourceFile(name, files.get(name), lang) : origGet(name, lang);
host.fileExists = name => files.has(name) || ts.sys.fileExists(name);
host.readFile = name => files.get(name) ?? ts.sys.readFile(name);
const program = ts.createProgram([...files.keys()], options, host);
// A second pass with LeetCode's settings (--strict false, ES2024 library), to flag examples that wouldn't compile there.
const leetOptions = { ...options, strict: false, lib: ["lib.es2024.d.ts", "lib.dom.d.ts"] };
const leetProgram = ts.createProgram([...files.keys()], leetOptions, host);
const leetErrors = new Map();
for (const d of ts.getPreEmitDiagnostics(leetProgram)) {
  if (!d.file || !files.has(d.file.fileName)) continue;
  const list = leetErrors.get(d.file.fileName) || [];
  list.push(ts.flattenDiagnosticMessageText(d.messageText, " "));
  leetErrors.set(d.file.fileName, list);
}
const typeErrors = new Map();
for (const d of ts.getPreEmitDiagnostics(program)) {
  if (!d.file || !files.has(d.file.fileName)) { console.log("GLOBAL:", ts.flattenDiagnosticMessageText(d.messageText, " ")); continue; }
  const line = d.file.getLineAndCharacterOfPosition(d.start).line + 1;
  const list = typeErrors.get(d.file.fileName) || [];
  list.push(`line ${line}: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`);
  typeErrors.set(d.file.fileName, list);
}

let problems = 0;
(async () => {
  for (let i = 0; i < examples.length; i++) {
    const ex = examples[i];
    const errs = typeErrors.get(`/ex${i}.ts`) || [];
    const out = [];
    if (ex.run) {
      const js = ts.transpileModule(ex.code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText
        .replace(/^export\s*\{\s*\};?\s*$/gm, "");
      let finished;
      const done = new Promise(r => (finished = r));
      const ctx = { postMessage: m => { if (m.type === "log" || m.type === "error") out.push((m.type === "error" ? "ERROR " : "") + m.text); if (m.type === "done" || m.done) finished(); }, self: null, performance, structuredClone, setTimeout, console: {} };
      ctx.self = ctx;
      ctx.addEventListener = () => {};
      vm.createContext(ctx);
      try {
        vm.runInContext(runner + "\n;" + nodes + "\n;(async () => {\n" + js + "\n})().then(() => postMessage({ type: 'done' }), e => postMessage({ type: 'error', text: __errText(e), done: true }));", ctx, { timeout: 10000 });
        await Promise.race([done, new Promise(r => setTimeout(r, 10000))]);
      } catch (e) { out.push("ERROR " + e.message); }
    }
    const bad = (ex.run && errs.length) || out.some(l => l.startsWith("ERROR ") && !/Maximum call stack/.test(l));
    if (bad) problems++;
    if (onlyErrors && !bad) continue;
    console.log(`\n=== #${i} ${ex.where}${ex.run ? "" : " (norun)"}`);
    for (const e of errs) console.log("  TYPE " + e);
    for (const e of leetErrors.get(`/ex${i}.ts`) || []) console.log("  NOT ON LEETCODE (ES2024, non-strict): " + e);
    for (const l of out) console.log("  | " + l);
  }
  console.log(`\n${examples.length} examples, ${problems} with problems`);
})();
