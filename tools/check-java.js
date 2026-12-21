// Checks every Java example on the Java classes page (src/java/*.md).
// Each ```java block is compiled with javac. Blocks that start with "// File: X.java" and
// sit next to each other are compiled together as one program (one file each).
// When the program is followed by an ```output block, its main is run and what it prints
// must match that block exactly. When it is followed by an ```error block, javac must fail
// with exactly that message.
// Needs a JDK (javac and java on the PATH). Run: node tools/check-java.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const root = path.join(__dirname, "..");
const { parseGuide } = require(path.join(root, "build.js"));   // also rebuilds public/index.html

const dir = path.join(root, "src", "java");
const text = fs.readdirSync(dir).filter(f => f.endsWith(".md")).sort()
  .map(f => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
const sections = parseGuide(text);

const fileName = code => {
  const m = code.match(/^\/\/ File: (\w+\.java)/);
  if (m) return m[1];
  const pub = code.match(/public class (\w+)/);
  return (pub ? pub[1] : "Main") + ".java";
};

// Group the blocks of each item into programs.
const programs = [];
for (const s of sections) for (const it of s.items) {
  let current = null, prevJava = false;
  for (const b of it.blocks) {
    if (b.type === "code" && b.lang === "java") {
      const joins = current && prevJava && /^\/\/ File:/.test(b.code) && /^\/\/ File:/.test(current.files[current.files.length - 1].code);
      if (!joins) { current = { where: `${s.title} > ${it.h}`, files: [], expect: null }; programs.push(current); }
      current.files.push({ name: fileName(b.code), code: b.code });
      prevJava = true;
      continue;
    }
    if (b.type === "code" && (b.lang === "output" || b.lang === "error") && current && !current.expect) {
      current.expect = { kind: b.lang, text: b.code };
    }
    prevJava = false;
  }
}

let problems = 0;
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "check-java-"));
programs.forEach((p, i) => {
  const work = path.join(tmpRoot, "p" + i);
  fs.mkdirSync(work);
  for (const f of p.files) fs.writeFileSync(path.join(work, f.name), f.code + "\n");
  const names = p.files.map(f => f.name);
  const javac = spawnSync("javac", ["-Xlint:none", ...names], { cwd: work, encoding: "utf8" });
  const compileOut = (javac.stderr + javac.stdout).replace(/^Picked up JAVA_TOOL_OPTIONS.*\n/m, "").trimEnd();
  let result, ok;
  if (p.expect && p.expect.kind === "error") {
    ok = javac.status !== 0 && compileOut === p.expect.text.trimEnd();
    result = compileOut;
  } else if (javac.status !== 0) {
    ok = false;
    result = compileOut;
  } else if (p.expect) {
    const mainFile = p.files.find(f => /static void main\(/.test(f.code));
    const mainClass = mainFile.code.match(/public class (\w+)/)[1];
    const run = spawnSync("java", ["-cp", ".", mainClass], { cwd: work, encoding: "utf8", timeout: 10000 });
    result = run.stdout.trimEnd() + (run.stderr.replace(/^Picked up JAVA_TOOL_OPTIONS.*\n?/m, "").trim() ? "\nSTDERR: " + run.stderr : "");
    ok = run.status === 0 && run.stdout.trimEnd() === p.expect.text.trimEnd();
  } else {
    ok = true;
    result = "(compiled, nothing to compare)";
  }
  if (!ok) problems++;
  console.log(`${ok ? "ok  " : "FAIL"} #${i} ${p.where} [${names.join(", ")}]`);
  if (!ok) console.log("  expected:\n" + (p.expect ? p.expect.text : "(clean compile)") + "\n  got:\n" + result + "\n");
});
fs.rmSync(tmpRoot, { recursive: true, force: true });
console.log(`\n${programs.length} programs, ${problems} problem(s)`);
process.exit(problems ? 1 : 0);
