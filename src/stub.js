// Where a problem comes from: LeetCode, or another source for the extra problems.
function sourceName(p) { return p.lc ? `LeetCode ${p.lc}` : p.src.name; }
function sourceUrl(p) { return p.lc ? `https://leetcode.com/problems/${p.slug}/` : p.src.url; }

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
  c.push(`${p.lc ? p.lc + ". " : ""}${p.title} (${p.diff})`);
  c.push(sourceUrl(p));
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
  // Most problems are one function. Some give their own starter code (a class, or type
  // aliases above the function).
  const body = p.stub || (p.pre ? p.pre + "\n\n" : "") + `const ${p.fn} = (${p.params}): ${p.ret} => {\n    // Write your code here\n\n    return ${p.def};\n};\n`;
  return comment + "\n\n" + body;
}
