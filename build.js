// Builds index.html from the files in src/. Run: node build.js
const fs = require("fs");
const path = require("path");
const src = f => fs.readFileSync(path.join(__dirname, "src", f), "utf8");

const script = [
  src("problems1.js"),
  src("problems2.js"),
  src("problems3.js"),
  src("stub.js"),
  src("quickref.js"),
  "const HARNESS = " + JSON.stringify(src("harness.js")) + ";",
  "const PLAY_RUNNER = " + JSON.stringify(src("playrunner.js")) + ";",
  src("app.js")
].join("\n");

// Keep "</script" out of the inline script so the HTML parser can't end it early.
const safe = script.replace(/<\/script/gi, "<\\/script");
const html = src("page.html").replace("/*__DATA__*/", () => safe);
fs.writeFileSync(path.join(__dirname, "public", "index.html"), html);
console.log("Wrote public/index.html (" + Math.round(html.length / 1024) + " KB)");
