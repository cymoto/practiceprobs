// Builds the starter code for a problem: the statement in a comment, then the function stub.
function plainText(s) {
  return s.replace(/\*\*/g, "").replace(/`/g, "");
}
function wrapLines(text, width) {
  const words = text.split(" "), lines = [];
  let line = "";
  for (const w of words) {
    if (line && (line + " " + w).length > width) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  if (line) lines.push(line);
  return lines;
}
function makeStub(p) {
  const c = [];
  c.push(`${p.lc}. ${p.title} (${p.diff})`);
  c.push(`https://leetcode.com/problems/${p.slug}/`);
  c.push("");
  p.desc.forEach((para, i) => {
    if (i) c.push("");
    c.push(...wrapLines(plainText(para), 68));
  });
  c.push("");
  p.ex.forEach((e, i) => {
    c.push(`Example ${i + 1}:  ${e[0]}`);
    c.push(`           → ${e[1]}`);
  });
  c.push("");
  c.push("Constraints:");
  p.cons.forEach(x => c.push("  " + x));
  if (p.note) { c.push(""); c.push(...p.note); }
  const comment = "/*\n" + c.map(l => (" * " + l).trimEnd()).join("\n") + "\n */";
  const body = `function ${p.fn}(${p.params}): ${p.ret} {\n    // Write your code here\n\n    return ${p.def};\n}\n`;
  return comment + "\n\n" + body;
}
