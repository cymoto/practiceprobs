// Builds index.html from the files in src/. Run: node build.js
const fs = require("fs");
const path = require("path");
const src = f => fs.readFileSync(path.join(__dirname, "src", f), "utf8");

// ---------- the "TypeScript for Java programmers" guide ----------
// The guide is written as plain text in src/guide/*.md (read in file-name order), so code
// needs no escaping. The format is a small subset of Markdown:
//   # id | Title          starts a topic (the id is used in links: #ts-for-java/id)
//   ## Heading            starts an item inside the topic
//   plain lines           a paragraph (blank line ends it). `code` and **bold** work
//   - item                a bullet list
//   | a | b |             a table (first row is the header, |---| rows are skipped)
//   > text                a "watch out" note
//   ```java / ```ts       code. ts blocks get a Run button; ```ts norun doesn't
function parseGuide(text) {
  const sections = [];
  let section = null, item = null, para = [], list = null, table = null, note = [];
  const target = () => (item ? item.blocks : section.intro);
  const flush = () => {
    if (para.length) { target().push({ type: "p", text: para.join(" ") }); para = []; }
    if (list) { target().push({ type: "ul", items: list }); list = null; }
    if (table) { target().push({ type: "table", rows: table }); table = null; }
    if (note.length) { target().push({ type: "note", text: note.join(" ") }); note = []; }
  };
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = line.match(/^```(\w+)(?:\s+(norun))?\s*$/);
    if (fence) {
      if (!section) throw new Error("Guide code block before the first # topic line: " + line);
      flush();
      const code = [];
      while (++i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i]);
      if (i >= lines.length) throw new Error("Unclosed code block in the guide near: " + line);
      target().push({ type: "code", lang: fence[1] === "ts" ? "typescript" : fence[1], run: fence[1] === "ts" && !fence[2], code: code.join("\n") });
      continue;
    }
    let m;
    if ((m = line.match(/^# ([\w-]+) \| (.+)$/))) {
      flush();
      section = { id: m[1], title: m[2].trim(), intro: [], items: [] };
      sections.push(section);
      item = null;
    } else if ((m = line.match(/^## (.+)$/))) {
      if (!section) throw new Error("Guide heading before the first # topic line: " + line);
      flush();
      item = { h: m[1].trim(), blocks: [] };
      section.items.push(item);
    } else if (/^\s*$/.test(line)) {
      flush();
    } else if ((m = line.match(/^- (.+)$/))) {
      if (para.length || table || note.length) flush();
      (list = list || []).push(m[1]);
    } else if (/^\|/.test(line)) {
      if (para.length || list || note.length) flush();
      if (/^\|[\s|:-]+\|\s*$/.test(line)) continue;   // the |---| separator row
      const cells = line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
      (table = table || []).push(cells);
    } else if ((m = line.match(/^> ?(.*)$/))) {
      if (para.length || list || table) flush();
      note.push(m[1]);
    } else {
      if (list) { list[list.length - 1] += " " + line.trim(); continue; }
      para.push(line.trim());
    }
    if (!section) throw new Error("Guide text before the first # topic line: " + line);
  }
  flush();
  return sections;
}
const guideDir = path.join(__dirname, "src", "guide");
const guideText = fs.readdirSync(guideDir).filter(f => f.endsWith(".md")).sort()
  .map(f => fs.readFileSync(path.join(guideDir, f), "utf8")).join("\n");
const GUIDE = parseGuide(guideText);
// The Java classes page uses the same format, from src/java/*.md. Java blocks can also be
// followed by ```output (what the program prints) or ```error (the compiler's message).
const javaDir = path.join(__dirname, "src", "java");
const JAVA_GUIDE = parseGuide(fs.readdirSync(javaDir).filter(f => f.endsWith(".md")).sort()
  .map(f => fs.readFileSync(path.join(javaDir, f), "utf8")).join("\n"));

const script = [
  src("problems1.js"),
  src("problems2.js"),
  src("problems3.js"),
  src("stub.js"),
  src("quickref.js"),
  "const GUIDE = " + JSON.stringify(GUIDE) + ";",
  "const JAVA_GUIDE = " + JSON.stringify(JAVA_GUIDE) + ";",
  "const HARNESS = " + JSON.stringify(src("harness.js")) + ";",
  "const PLAY_RUNNER = " + JSON.stringify(src("playrunner.js")) + ";",
  src("app.js")
].join("\n");

// Keep "</script" out of the inline script so the HTML parser can't end it early.
const safe = script.replace(/<\/script/gi, "<\\/script");
const html = src("page.html").replace("/*__DATA__*/", () => safe);
fs.writeFileSync(path.join(__dirname, "public", "index.html"), html);
console.log("Wrote public/index.html (" + Math.round(html.length / 1024) + " KB, guide: " + GUIDE.length + " topics, " +
  GUIDE.reduce((n, s) => n + s.items.length, 0) + " items, java: " + JAVA_GUIDE.length + " topics)");
module.exports = { parseGuide };
