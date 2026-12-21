{
// ---------- storage (progress lives in this browser's localStorage) ----------
const store = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} },
  del(key) { try { localStorage.removeItem(key); } catch (e) {} }
};
const codeKey = p => "lc-code-" + p.slug;
let solved = new Set(store.get("lc-solved", []));
let tried = new Set(store.get("lc-tried", []));

// ---------- small helpers ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const paramNames = p => p.inNames || p.params.split(",").map(s => s.split(":")[0].trim());
const showVal = v => JSON.stringify(v);
const argList = args => args.map(showVal).join(", ");
const inputText = (p, args) => {
  // Design problems show the calls in order: new Cls(...), method(...), ...
  if (p.adapter === "design") return args[0].map((op, i) => (i === 0 ? "new " : "") + op + "(" + argList(args[1][i] || []) + ")").join("; ");
  if (p.call) return p.fn + "(" + argList(args) + ")";
  return paramNames(p).map((n, i) => n + " = " + showVal(args[i])).join(", ");
};

// ---------- quick smooth scrolling ----------
// The browser's own smooth scroll can't be sped up, so this animates the scroll itself.
// A jump takes at most 0.2 seconds (short jumps are quicker).
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const glides = new Map();   // scrolling area -> its running animation frame
function glideTo(box, top) {   // box is a scrolling element, or window for the whole page
  const isWin = box === window;
  const from = isWin ? scrollY : box.scrollTop;
  const max = isWin ? document.documentElement.scrollHeight - innerHeight : box.scrollHeight - box.clientHeight;
  top = Math.max(0, Math.min(top, max));
  const dist = top - from;
  const set = y => { if (isWin) window.scrollTo(0, y); else box.scrollTop = y; };
  cancelAnimationFrame(glides.get(box));
  glides.delete(box);
  if (reduceMotion() || Math.abs(dist) < 2) return set(top);
  const ms = Math.min(200, 100 + Math.abs(dist) / 16);
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // slow, fast, slow
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / ms);
    set(from + dist * ease(t));
    if (t < 1) glides.set(box, requestAnimationFrame(step)); else glides.delete(box);
  };
  glides.set(box, requestAnimationFrame(step));
}
// Scrolls so el's top lands at the top of whatever scrolls it, below any sticky bar
// (its CSS scroll-margin-top).
function glideToEl(el) {
  let box = el.parentElement;
  while (box && box !== document.body && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  if (!box || box === document.body) return glideTo(window, el.getBoundingClientRect().top + scrollY - margin);
  glideTo(box, el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - margin);
}
// Stop a jump as soon as the user scrolls themselves.
["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, () => {
  glides.forEach(id => cancelAnimationFrame(id));
  glides.clear();
}, { passive: true }));

// ---------- playground: free TypeScript with no problem or tests ----------
const PLAY_STARTER = `// Playground: write any TypeScript and press Run (Ctrl/Cmd + Enter).
// console.log output shows below. Your code is saved in this browser.

interface Shape {
    area(): number;
}

class Circle implements Shape {
    constructor(private radius: number) {}
    area(): number { return Math.PI * this.radius ** 2; }
}

class Rect implements Shape {
    constructor(public w: number, public h: number) {}
    area(): number { return this.w * this.h; }
}

enum Color { Red, Green, Blue }

const largest = <T extends Shape>(shapes: T[]): T => {
    return shapes.reduce((a, b) => (b.area() > a.area() ? b : a));
};

const shapes: Shape[] = [new Circle(1), new Rect(2, 3)];
console.log(largest(shapes));
console.log(Color[Color.Green], new Map([["a", 1]]), [...new Set([1, 1, 2])]);
`;
const PLAY = { slug: "playground", title: "Playground", playground: true };
// The playground gets ListNode and TreeNode too: the top of the test harness defines them.
const HARNESS_NODES = HARNESS.slice(0, HARNESS.indexOf("var __logs"));
const isPlay = p => !!(p && p.playground);
const starter = p => isPlay(p) ? PLAY_STARTER : makeStub(p);
const runLabel = () => isPlay(cur) ? "Run" : "Run tests";

// ---------- groups, header and the Practice cards ----------
const groups = [];
PROBLEMS.forEach((p, i) => {
  p.n = i + 1;
  const name = p.group || p.pattern;
  let g = groups.find(x => x.name === name);
  if (!g) groups.push(g = { name, items: [] });
  g.items.push(p);
});
const REF = "ts-quickref";
const PRACTICE = "practice";
const GUIDE_SLUG = "ts-for-java";   // the long guide; a topic is #ts-for-java/topic-id
const isGuideSlug = s => s === GUIDE_SLUG || String(s).startsWith(GUIDE_SLUG + "/");
const JAVA_SLUG = "java-classes";   // the Java classes page; a topic is #java-classes/topic-id
const isJavaSlug = s => s === JAVA_SLUG || String(s).startsWith(JAVA_SLUG + "/");
const DOC_IDS = ["ref", "guide", "java", "practice"];   // the full-width pages
let view = "problem";   // "problem", "ref", "guide", "java" or "practice"
const status = p => solved.has(p.slug) ? "done" : tried.has(p.slug) ? "tried" : "";
const statusText = { done: "Solved", tried: "Started", "": "Not started" };

// Highlights the header button for what's showing. A problem counts as Practice.
function renderHeader() {
  const on = view === "problem" ? (isPlay(cur) ? "play" : "practice") : view;
  document.querySelectorAll(".site nav a").forEach(a => {
    a.classList.toggle("on", a.dataset.view === on);
    if (a.dataset.view === on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.body.classList.toggle("compact", view === "problem");
}

let practiceBuilt = false;
function renderPractice() {
  $("practice").innerHTML = `
    <h2>Practice</h2>
    <p class="lead">${PROBLEMS.length} interview problems, grouped by pattern. Pick one to open it with its own editor and hidden tests. Progress is saved in this browser.</p>
    <div class="prog"><div class="track"><i style="width:${solved.size / PROBLEMS.length * 100}%"></i></div><span>${solved.size} of ${PROBLEMS.length} solved</span></div>
    ${groups.map(g => `<section><h3>${esc(g.name)}</h3><div class="cards">${g.items.map(p => {
      const st = status(p);
      return `<a class="pcard ${st}" href="#${p.slug}">
        <span class="t">${p.n}. ${esc(p.title)}</span>
        <span class="m"><span class="d ${p.diff.toLowerCase()}">${p.diff}</span>${g.name !== p.pattern ? `<span>${esc(p.pattern)}</span>` : ""}
          <span class="st"><span class="mark ${st}"></span>${statusText[st]}</span></span>
      </a>`;
    }).join("")}</div></section>`).join("")}`;
  practiceBuilt = true;
}
// Called whenever progress changes: keeps the header and the cards up to date.
function renderList() {
  renderHeader();
  if (practiceBuilt) renderPractice();
}

// Back to the cards, and the problems on either side, above the problem's title.
function renderCrumbs(p) {
  if (isPlay(p)) { $("crumbs").innerHTML = ""; return; }
  const i = PROBLEMS.indexOf(p), prev = PROBLEMS[i - 1], next = PROBLEMS[i + 1];
  $("crumbs").innerHTML = `<a href="#${PRACTICE}">&larr; All problems</a><span class="sp"></span><span class="nav">` +
    (prev ? `<a href="#${prev.slug}" title="${esc(prev.title)}">&lsaquo; Prev</a>` : "") +
    (next ? `<a href="#${next.slug}" title="${esc(next.title)}">Next &rsaquo;</a>` : "") + `</span>`;
}

// Shows one of the full-width pages (quick reference, guide or practice) under the header.
function showDoc(id) {
  if (cur) editor.save();
  $("app").classList.add("refmode");
  DOC_IDS.forEach(d => { $(d).hidden = d !== id; });
}
function showPractice(fromHash) {
  view = "practice";
  showDoc("practice");
  renderPractice();
  $("practice").scrollTop = 0;
  if (!fromHash && location.hash !== "#" + PRACTICE) history.replaceState(null, "", "#" + PRACTICE);
  store.set("lc-last", PRACTICE);
  renderHeader();
}

// ---------- problem panel ----------
let cur = null;
function renderPlayground() {
  renderCrumbs(PLAY);
  $("pn").textContent = "Playground";
  $("meta").innerHTML = `<span>Your own TypeScript</span>`;
  $("desc").innerHTML = `
    <p>Write any TypeScript here and press <b>Run</b> (or Ctrl/Cmd + Enter). There's no problem and no tests: whatever you <code>console.log</code> shows in the output below.</p>
    <h4>What works</h4>
    <ul class="cons">
      <li>As many classes, interfaces, types, enums and functions as you like, with generics</li>
      <li>Modern syntax: spread, destructuring, <code>?.</code>, <code>??</code>, getters, static and <code>#private</code> members</li>
      <li><code>async</code> / <code>await</code>, including at the top level, and <code>setTimeout</code></li>
      <li><code>Map</code>, <code>Set</code>, <code>ListNode</code> and <code>TreeNode</code></li>
    </ul>
    <h4>Good to know</h4>
    <ul class="cons">
      <li>Type errors are listed in the output, but the code still runs, as in the TypeScript Playground.</li>
      <li>Everything is one file, so there are no imports. The run stops after 5 seconds, timers included.</li>
      <li>Your code is saved in this browser. <b>Reset code</b> brings back the example.</li>
    </ul>`;
  $("ansBtn").hidden = true;
  $("ans").hidden = true;
  $("ans").innerHTML = "";
  $("results").innerHTML = `<p class="hint">Press <b>Run</b> to run your code. Output shows here.</p>`;
  document.querySelector("#info .panel").scrollTop = 0;
}

function renderProblem(p) {
  if (isPlay(p)) return renderPlayground();
  renderCrumbs(p);
  $("ansBtn").hidden = false;
  $("pn").textContent = `${p.n}. ${p.title}`;
  $("meta").innerHTML = `<span class="d ${p.diff.toLowerCase()}">${p.diff}</span><span>${esc(p.pattern)}</span><a href="${esc(sourceUrl(p))}" target="_blank" rel="noopener">${esc(sourceName(p))}</a>`;
  $("desc").innerHTML = p.desc.map(d => `<p>${md(d)}</p>`).join("") +
    p.ex.map((e, i) => `<div class="ex"><h4>Example ${i + 1}</h4><pre><b>Input:</b> ${esc(e[0])}\n<b>Output:</b> ${esc(e[1])}${e[2] ? "\n<b>Why:</b> " + esc(e[2]) : ""}</pre></div>`).join("") +
    `<h4>Constraints</h4><ul class="cons">${p.cons.map(c => `<li><code>${esc(c)}</code></li>`).join("")}</ul>` +
    (p.args && p.args.includes("tree") ? `<p class="small">Trees are written level by level, with <code>null</code> for a missing child. <code>TreeNode</code> is already defined for you.</p>` : "") +
    (p.args && p.args.includes("list") || p.adapter === "cycle" ? `<p class="small">Lists are shown as arrays. <code>ListNode</code> is already defined for you.</p>` : "");
  $("ansBtn").textContent = "Show answer";
  $("ans").hidden = true;
  $("ans").innerHTML = `
    <h4>Key idea</h4><p>${md(p.idea)}</p>
    <div class="cx"><div><span>Time</span><b>${esc(p.time)}</b></div><div><span>Space</span><b>${esc(p.space)}</b></div></div>
    <div class="codehead"><h4>Solution</h4><button id="copyAns" class="ghost">Copy</button></div>
    <pre class="sol" id="sol">${esc(p.ans)}</pre>`;
  if (window.monaco) monaco.editor.colorize(p.ans, "typescript", { tabSize: 4 }).then(html => { if (cur === p) $("sol").innerHTML = html; });
  $("copyAns").onclick = async () => {
    try { await navigator.clipboard.writeText(p.ans); $("copyAns").textContent = "Copied"; }
    catch (e) { $("copyAns").textContent = "Couldn't copy"; }
    setTimeout(() => { if ($("copyAns")) $("copyAns").textContent = "Copy"; }, 1500);
  };
  $("results").innerHTML = `<p class="hint">Press <b>Run tests</b> to check your code against ${p.tests.length} hidden tests.</p>`;
  document.querySelector("#info .panel").scrollTop = 0;
}

function select(slug, fromHash) {
  if (slug === REF) return showRef(fromHash);
  if (slug === PRACTICE) return showPractice(fromHash);
  if (isGuideSlug(slug)) return showDocPage("guide", slug, fromHash);
  if (isJavaSlug(slug)) return showDocPage("java", slug, fromHash);
  const p = slug === PLAY.slug ? PLAY : PROBLEMS.find(x => x.slug === slug) || PROBLEMS[0];
  if (cur && cur !== p) editor.save();
  if (playWorker && !isPlay(p)) { playWorker.stop(); $("run").disabled = false; }
  view = "problem";
  $("app").classList.remove("refmode");
  DOC_IDS.forEach(d => { $(d).hidden = true; });
  cur = p;
  store.set("lc-last", p.slug);
  if (!isPlay(p)) store.set("lc-last-problem", p.slug);
  $("run").textContent = runLabel();
  $("outTitle").textContent = isPlay(p) ? "Output" : "Test results";
  if (!fromHash && location.hash !== "#" + p.slug) history.replaceState(null, "", "#" + p.slug);
  renderList();
  renderProblem(p);
  editor.open(p);
  resetArm(false);
}

// ---------- editor: Monaco when it loads, a plain textarea if it doesn't ----------
const VS = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs";
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
};
const LIB = `declare class ListNode { val: number; next: ListNode | null; constructor(val?: number, next?: ListNode | null); }
declare class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null; constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null); }`;

const editor = {
  kind: "loading",
  models: new Map(),
  text(p) { return store.get(codeKey(p), null) ?? starter(p); },
  open(p) {
    if (this.kind === "monaco") {
      let m = this.models.get(p.slug);
      if (!m) {
        m = monaco.editor.createModel(this.text(p), "typescript", monaco.Uri.parse(`file:///${p.slug}.ts`));
        let t;
        m.onDidChangeContent(() => { clearTimeout(t); t = setTimeout(() => this.saveModel(p, m), 400); });
        this.models.set(p.slug, m);
      }
      this.ed.setModel(m);
    } else if (this.kind === "plain") {
      this.ta.value = this.text(p);
      this.ta.dataset.slug = p.slug;
    }
  },
  saveModel(p, m) {
    const v = m.getValue();
    if (v === starter(p)) store.del(codeKey(p)); else store.set(codeKey(p), v);
    if (!isPlay(p) && v !== starter(p) && !tried.has(p.slug)) { tried.add(p.slug); store.set("lc-tried", [...tried]); renderList(); }
  },
  save() {
    if (!cur) return;
    if (this.kind === "monaco") { const m = this.models.get(cur.slug); if (m) this.saveModel(cur, m); }
    else if (this.kind === "plain" && this.ta.dataset.slug === cur.slug) this.saveModel(cur, { getValue: () => this.ta.value });
  },
  value() { return this.kind === "monaco" ? this.ed.getValue() : this.kind === "plain" ? this.ta.value : null; },
  reset(p) {
    store.del(codeKey(p));
    if (this.kind === "monaco") { const m = this.models.get(p.slug); if (m) m.setValue(starter(p)); }
    else if (this.kind === "plain") this.ta.value = starter(p);
  },
  // Type errors for the playground, as "Line n: message" (Monaco only).
  async typeErrors() {
    if (this.kind !== "monaco") return [];
    const m = this.models.get(cur.slug);
    const getWorker = await monaco.languages.typescript.getTypeScriptWorker();
    const w = await getWorker(m.uri);
    const diags = await w.getSemanticDiagnostics(m.uri.toString());
    const text = d => typeof d.messageText === "string" ? d.messageText : d.messageText.messageText;
    return diags.map(d => `Line ${d.start === undefined ? "?" : m.getPositionAt(d.start).lineNumber}: ${text(d)}`);
  },
  async compile() {
    const p = cur;
    if (this.kind === "monaco") {
      const m = this.models.get(p.slug);
      const getWorker = await monaco.languages.typescript.getTypeScriptWorker();
      const w = await getWorker(m.uri);
      const syn = await w.getSyntacticDiagnostics(m.uri.toString());
      if (syn.length) {
        const d = syn[0], line = m.getPositionAt(d.start).lineNumber;
        const msg = typeof d.messageText === "string" ? d.messageText : d.messageText.messageText;
        throw new Error(`Syntax error on line ${line}: ${msg}`);
      }
      const out = await w.getEmitOutput(m.uri.toString());
      return out.outputFiles[0].text;
    }
    if (!window.ts) await loadScript("https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js");
    const r = ts.transpileModule(this.ta.value, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
    if (r.diagnostics && r.diagnostics.length) {
      const d = r.diagnostics[0], line = d.file ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : "?";
      throw new Error(`Syntax error on line ${line}: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`);
    }
    return r.outputText;
  }
};

function loadScript(src) {
  return new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => fail(new Error("Couldn't load the TypeScript compiler.")); document.head.appendChild(s); });
}

function startPlain() {
  if (editor.kind !== "loading") return;
  editor.kind = "plain";
  const ta = document.createElement("textarea");
  ta.spellcheck = false;
  ta.setAttribute("aria-label", "Code editor");
  ta.addEventListener("keydown", e => {
    if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); }
  });
  let t;
  ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => editor.save(), 400); });
  $("editor").innerHTML = "";
  $("editor").appendChild(ta);
  editor.ta = ta;
  editor.open(cur);
}

function startMonaco() {
  window.MonacoEnvironment = {
    getWorkerUrl: () => URL.createObjectURL(new Blob(
      [`self.MonacoEnvironment={baseUrl:'${VS}/../'};importScripts('${VS}/base/worker/workerMain.js');`],
      { type: "text/javascript" }))
  };
  const fallback = setTimeout(startPlain, 20000);
  require.config({ paths: { vs: VS } });
  require(["vs/editor/editor.main"], () => {
    if (editor.kind !== "loading") return;
    clearTimeout(fallback);
    const tsd = monaco.languages.typescript.typescriptDefaults;
    tsd.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ESNext, // Monaco 0.52 has no ES2022 member; a missing one falls back to ES5
      module: monaco.languages.typescript.ModuleKind.ESNext,
      strict: true, noEmitOnError: false, allowNonTsExtensions: true,
      moduleDetection: 3 // every file is its own module, so problems don't clash
    });
    tsd.addExtraLib(LIB, "file:///lc-globals.d.ts");
    monaco.editor.defineTheme("lc-light", { base: "vs", inherit: true, rules: [], colors: { "editor.background": "#ffffff", "editorLineNumber.foreground": "#9aa6a9", "editor.lineHighlightBackground": "#eef4f3", "editorCursor.foreground": "#0d7a70" } });
    monaco.editor.defineTheme("lc-dark", { base: "vs-dark", inherit: true, rules: [], colors: { "editor.background": "#15191b", "editorLineNumber.foreground": "#56666a", "editor.lineHighlightBackground": "#1c2528", "editorCursor.foreground": "#2fcbb6" } });
    $("editor").innerHTML = "";
    editor.ed = monaco.editor.create($("editor"), {
      theme: isDark() ? "lc-dark" : "lc-light",
      automaticLayout: true, fontSize: 14, fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      minimap: { enabled: false }, scrollBeyondLastLine: false, tabSize: 4, padding: { top: 12 }
    });
    editor.ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, run);
    editor.kind = "monaco";
    editor.open(cur);
    if (cur.ans) monaco.editor.colorize(cur.ans, "typescript", { tabSize: 4 }).then(html => { $("sol").innerHTML = html; });
    colorRef();
    colorGuide();
    const theme = () => { monaco.editor.setTheme(isDark() ? "lc-dark" : "lc-light"); colorRef(); colorGuide(); };
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", theme);
  }, () => { clearTimeout(fallback); startPlain(); });
}

// ---------- running the hidden tests in a Web Worker ----------
let running = null;
async function run() {
  if (running || editor.kind === "loading" || view === "ref") return;
  if (isPlay(cur)) return runPlayground();
  const p = cur;
  editor.save();
  $("run").disabled = true;
  $("run").textContent = "Running…";
  $("results").innerHTML = `<p class="hint">Running ${p.tests.length} tests…</p>`;
  let js;
  try {
    js = (await editor.compile())
      .replace(/^export\s*\{\s*\};?\s*$/gm, "")
      .replace(/^export\s+(default\s+)?(?=(async\s+)?(function|const|let|var|class))/gm, "");
  } catch (e) {
    finish(p, { fatal: e.message, tests: [] });
    return;
  }
  const cfg = { fn: p.fn, cmp: p.cmp || "exact", args: p.args || [], out: p.out || "", adapter: p.adapter || "", tests: p.tests.map(t => ({ a: t[0], e: t[1] })) };
  const src = HARNESS + "\n;\n" + js + `\n;__run(typeof ${p.fn} === "function" ? ${p.fn} : undefined, ${JSON.stringify(cfg)});`;
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  const w = new Worker(url);
  const state = { tests: [], setup: [] };
  running = w;
  const stop = () => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); running = null; };
  const timer = setTimeout(() => { stop(); state.timeout = true; finish(p, state); }, 5000);
  w.onmessage = e => {
    const m = e.data;
    if (m.type === "setup") state.setup = m.logs;
    else if (m.type === "test") state.tests[m.i] = m;
    else if (m.type === "fatal") { stop(); state.fatal = m.msg; finish(p, state); }
    else if (m.type === "done") { stop(); finish(p, state); }
  };
  w.onerror = e => { e.preventDefault(); stop(); state.fatal = e.message || "Your code threw an error before the tests could start."; finish(p, state); };
}

// ---------- running the playground ----------
// Compiles the whole file, wraps it in an async function so top-level await works,
// and runs it in a Web Worker. Output streams in as it's logged.
const strip = js => js
  .replace(/^export\s*\{\s*\};?\s*$/gm, "")
  .replace(/^export\s+(default\s+)?(?=(async\s+)?(function|const|let|var|class|enum|abstract))/gm, "");
let playWorker = null;

async function runPlayground() {
  const p = cur;
  editor.save();
  if (playWorker) playWorker.stop();
  $("run").disabled = true;
  $("run").textContent = "Running…";
  const out = { code: editor.value(), lines: [], typeErrors: [] };
  lastRuns[p.slug] = out;

  let js;
  try {
    js = strip(await editor.compile());
    out.typeErrors = await editor.typeErrors();
  } catch (e) {
    out.lines.push({ level: "error", text: e.message });
    out.status = "error";
    showPlayOutput(out);
    $("run").disabled = false;
    $("run").textContent = runLabel();
    return;
  }

  const src = PLAY_RUNNER + "\n;\n" + HARNESS_NODES + "\n;(async () => {\n" + js +
    "\n})().then(() => postMessage({ type: \"done\" }), e => postMessage({ type: \"error\", text: __errText(e), done: true }));";
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  const w = new Worker(url);
  const t0 = performance.now();
  out.status = "running";
  showPlayOutput(out);
  let finished = false;
  const done = status => {
    if (finished) return;
    finished = true;
    out.status = status;
    out.ms = Math.round(performance.now() - t0);
    $("run").disabled = false;
    $("run").textContent = runLabel();
    showPlayOutput(out);
  };
  const handle = { stop() { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); if (playWorker === handle) playWorker = null; } };
  playWorker = handle;
  // Stop after 5 seconds: an endless loop if the code never finished, otherwise just leftover timers.
  const timer = setTimeout(() => { handle.stop(); if (!finished) done("timeout"); }, 5000);
  w.onmessage = e => {
    const m = e.data;
    if (m.type === "log") out.lines.push({ level: m.level, text: m.text });
    else if (m.type === "error") { out.lines.push({ level: "error", text: m.text }); if (m.done) return done("error"); out.later = true; }
    else if (m.type === "done") return done(out.lines.some(l => l.level === "error") ? "error" : "ok");
    if (p === cur) showPlayOutput(out);
  };
  w.onerror = e => { e.preventDefault(); out.lines.push({ level: "error", text: e.message || "Your code threw an error." }); done("error"); };
}

function showPlayOutput(out) {
  if (!isPlay(cur)) return;
  const head = {
    running: `<div class="sum"><b>Running…</b></div>`,
    ok: `<div class="sum good"><b>Ran in ${out.ms} ms</b></div>`,
    error: `<div class="sum bad"><b>Error</b>${out.ms !== undefined ? `<span>after ${out.ms} ms</span>` : ""}</div>`,
    timeout: `<div class="sum bad"><b>Stopped after 5 seconds</b><span>Is there an endless loop?</span></div>`
  }[out.status] || "";
  const types = out.typeErrors.length
    ? `<div class="logs types"><h5>${out.typeErrors.length} type error${out.typeErrors.length > 1 ? "s" : ""} (the code ran anyway)</h5><pre>${esc(out.typeErrors.slice(0, 20).join("\n"))}</pre></div>` : "";
  const lines = out.lines.length
    ? `<pre class="console">${out.lines.map(l => `<div class="${l.level}">${esc(l.text) || " "}</div>`).join("")}</pre>`
    : out.status === "running" ? "" : `<p class="hint">No output. Use <code>console.log(...)</code> to print values.</p>`;
  const box = $("results");
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 30;
  box.innerHTML = head + types + lines;
  if (atBottom) box.scrollTop = box.scrollHeight;
}

// The latest run of each problem, kept so "Copy for review" can include it.
const lastRuns = {};

function finish(p, state) {
  $("run").disabled = false;
  $("run").textContent = runLabel();
  lastRuns[p.slug] = { state, code: editor.value() };
  if (p !== cur) return;
  const total = p.tests.length;
  const passed = state.tests.filter(t => t && t.pass).length;
  const all = !state.fatal && !state.timeout && passed === total;
  if (all && !solved.has(p.slug)) { solved.add(p.slug); store.set("lc-solved", [...solved]); }
  if (!tried.has(p.slug)) { tried.add(p.slug); store.set("lc-tried", [...tried]); }
  renderList();

  let head;
  if (state.fatal) head = `<div class="sum bad"><b>Couldn't run your code</b><pre>${esc(state.fatal)}</pre></div>`;
  else if (all) head = `<div class="sum good"><b>All ${total} tests passed</b><span>Solved and saved. Open Show answer to compare approaches.</span></div>`;
  else head = `<div class="sum bad"><b>${passed} of ${total} tests passed</b>${state.timeout ? `<span>Stopped after 5 seconds: is there an infinite loop, or is it too slow?</span>` : ""}</div>`;

  const setup = state.setup && state.setup.length ? `<div class="logs"><h5>Console (outside the function)</h5><pre>${esc(state.setup.join("\n"))}</pre></div>` : "";
  const rows = state.fatal ? "" : p.tests.map((t, i) => {
    const r = state.tests[i];
    const status = !r ? "skip" : r.pass ? "pass" : "fail";
    const label = !r ? (state.timeout ? "Not run" : "Not run") : r.pass ? "Pass" : "Fail";
    const body = `<dl>
        <dt>Input</dt><dd><code>${esc(inputText(p, t[0]))}</code></dd>
        <dt>Expected</dt><dd><code>${esc(showVal(t[1]))}</code>${p.cmp === "sort" || p.cmp === "groups" ? ` <span class="small">(any order)</span>` : ""}</dd>
        ${r ? (r.err ? `<dt>Error</dt><dd class="err"><code>${esc(r.err)}</code></dd>` : `<dt>Your output</dt><dd><code>${esc(r.got)}</code></dd>`) : ""}
        ${r && r.logs.length ? `<dt>Console</dt><dd><pre>${esc(r.logs.join("\n"))}</pre></dd>` : ""}
      </dl>`;
    return `<details class="row ${status}" ${status === "fail" ? "open" : ""}><summary><span class="pill">${label}</span>Test ${i + 1}${r ? `<span class="ms">${r.ms} ms</span>` : ""}</summary>${body}</details>`;
  }).join("");
  $("results").innerHTML = head + setup + rows;
}

// ---------- copy for review ----------
// Builds a block to paste into a chat: the problem, your code and your latest test results.
function resultsText(p) {
  const run = lastRuns[p.slug];
  if (!run) return "Not run yet.";
  const s = run.state;
  const total = p.tests.length;
  if (s.fatal) return "Couldn't run the code:\n" + s.fatal;
  const passed = s.tests.filter(t => t && t.pass).length;
  const lines = [`${passed} of ${total} tests passed${s.timeout ? " (stopped after 5 seconds: possible infinite loop or too slow)" : ""}.`];
  p.tests.forEach((t, i) => {
    const r = s.tests[i];
    if (!r) { lines.push(`- Test ${i + 1}: not run`); return; }
    if (r.pass) { lines.push(`- Test ${i + 1}: pass`); return; }
    lines.push(`- Test ${i + 1}: FAIL`);
    lines.push(`  Input: ${inputText(p, t[0])}`);
    lines.push(`  Expected: ${showVal(t[1])}${p.cmp === "sort" || p.cmp === "groups" ? " (any order)" : ""}`);
    lines.push(r.err ? `  Error: ${r.err}` : `  Got: ${r.got}`);
  });
  const code = editor.value();
  if (code !== run.code) lines.push("(The code was edited after this run.)");
  return lines.join("\n");
}

function playText(out) {
  if (!out) return "Not run yet.";
  const parts = [];
  if (out.typeErrors.length) parts.push("Type errors:", ...out.typeErrors);
  parts.push(...(out.lines.length ? out.lines.map(l => (l.level === "log" ? "" : l.level.toUpperCase() + ": ") + l.text) : ["(no output)"]));
  if (out.status === "timeout") parts.push("(stopped after 5 seconds)");
  if (editor.value() !== out.code) parts.push("(The code was edited after this run.)");
  return parts.join("\n");
}

function reviewText(p) {
  if (isPlay(p)) return [
    "Review my TypeScript: correctness, style, and how to improve it.",
    "",
    "```ts",
    (editor.value() || "").trimEnd(),
    "```",
    "",
    "Output from my last run:",
    playText(lastRuns[p.slug]),
  ].join("\n");
  return [
    `${p.title} (${sourceName(p)}, ${p.diff}, ${p.pattern})`,
    sourceUrl(p),
    "",
    "Review my solution: correctness, time/space complexity, and how to improve it.",
    "",
    "My code:",
    "```ts",
    (editor.value() || "").trimEnd(),
    "```",
    "",
    "Latest test results:",
    resultsText(p),
  ].join("\n");
}

let copyTimer;
$("review").onclick = async () => {
  if (!cur || view === "ref" || editor.kind === "loading") return;
  let label;
  try { await navigator.clipboard.writeText(reviewText(cur)); label = "Copied"; }
  catch (e) { label = "Couldn't copy"; }
  $("review").textContent = label;
  $("review").classList.toggle("done", label === "Copied");
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { $("review").textContent = "Copy for review"; $("review").classList.remove("done"); }, 1600);
};

// ---------- buttons ----------
let armTimer;
function resetArm(on) {
  clearTimeout(armTimer);
  $("reset").classList.toggle("armed", on);
  $("reset").textContent = on ? "Click again to reset" : "Reset code";
  if (on) armTimer = setTimeout(() => resetArm(false), 3000);
}
$("reset").onclick = () => {
  if (!$("reset").classList.contains("armed")) return resetArm(true);
  resetArm(false);
  editor.reset(cur);
  if (isPlay(cur)) { $("results").innerHTML = `<p class="hint">The example is back.</p>`; return; }
  solved.delete(cur.slug); tried.delete(cur.slug);
  store.set("lc-solved", [...solved]); store.set("lc-tried", [...tried]);
  renderList();
  $("results").innerHTML = `<p class="hint">Starter code restored and this problem's progress cleared.</p>`;
};
$("run").onclick = run;
$("ansBtn").onclick = () => {
  const show = $("ans").hidden;
  $("ans").hidden = !show;
  $("ansBtn").textContent = show ? "Hide answer" : "Show answer";
  if (show) glideToEl($("ans"));
};
addEventListener("hashchange", () => {
  let s = location.hash.slice(1);
  try { s = decodeURIComponent(s); } catch (e) {}
  if (!s) return;
  if (s === REF) { if (view !== "ref") select(s, true); }
  else if (s === PRACTICE) { if (view !== "practice") select(s, true); }
  else if (isGuideSlug(s) || isJavaSlug(s)) select(s, true);   // also jumps to a topic inside the page
  else if (view !== "problem" || !cur || s !== cur.slug) select(s, true);
});
document.querySelector(".site").addEventListener("click", e => {
  const a = e.target.closest("a[href^='#']");
  if (!a || a.hash !== location.hash) return;
  e.preventDefault();
  select(a.hash.slice(1));
  const open = DOC_IDS.map($).find(d => !d.hidden);
  if (open) glideTo(open, 0);
});
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && editor.kind === "plain") { e.preventDefault(); run(); } });
addEventListener("pagehide", () => editor.save());

// ---------- TypeScript quick reference ----------
let refBuilt = false;
function buildRef() {
  $("ref").innerHTML = `
    <h2 class="sr">TypeScript quick reference</h2>
    <nav class="toc" aria-label="Topics">${QUICKREF.map(s => `<button data-go="q-${s.id}">${esc(s.title)}</button>`).join("")}</nav>
    ${QUICKREF.map(s => `<section id="q-${s.id}"><h3>${esc(s.title)}</h3>${s.items.map(it => `
      <div class="qi"><h4>${esc(it.h)}</h4>
        <div class="${it.java ? "pair" : "solo"}">
          ${it.java ? `<div class="code java"><div class="lbl">Java</div><pre data-lang="java">${esc(it.java)}</pre></div>` : ""}
          <div class="code ts"><div class="lbl">TypeScript</div><pre data-lang="typescript">${esc(it.ts)}</pre></div>
        </div>
      </div>`).join("")}</section>`).join("")}`;
  $("ref").querySelector(".toc").addEventListener("click", e => {
    const b = e.target.closest("button[data-go]");
    if (!b) return;
    const sec = document.getElementById(b.dataset.go);
    $("ref").style.setProperty("--tocH", ($("ref").querySelector(".toc").offsetHeight + 8) + "px");
    glideToEl(sec);
  });
  refBuilt = true;
  colorRef();
}
function colorRef() {
  if (!window.monaco || !refBuilt) return;
  colorCode($("ref"));
}
// Syntax colours for every <pre data-lang> inside el, using Monaco's colorizer.
function colorCode(el) {
  el.querySelectorAll("pre[data-lang]").forEach(pre => {
    const text = pre.dataset.raw || pre.textContent;
    pre.dataset.raw = text;
    monaco.editor.colorize(text, pre.dataset.lang, { tabSize: 4 }).then(html => { pre.innerHTML = html; });
  });
}
function showRef(fromHash) {
  view = "ref";
  if (!refBuilt) buildRef();
  showDoc("ref");
  if (!fromHash && location.hash !== "#" + REF) history.replaceState(null, "", "#" + REF);
  store.set("lc-last", REF);
  renderHeader();
}


// ---------- the long pages: "TypeScript for Java programmers" and "Java classes" ----------
// GUIDE comes from src/guide/*.md and JAVA_GUIDE from src/java/*.md (see build.js). Both pages
// are built the same way. Every TypeScript example gets a Run button that compiles it and runs
// it in a Web Worker, like the Playground. Java examples can't run in the browser, so the Java
// page shows what each one prints (an ```output block, checked by tools/check-java.js).
const DOCS = {
  guide: {
    slug: GUIDE_SLUG, sections: GUIDE, prefix: "g", title: "TypeScript for Java programmers",
    lead: `Everything that works differently from Java when you solve LeetCode problems in TypeScript, explained step by step with examples you can run. ${GUIDE.length} topics.`
  },
  java: {
    slug: JAVA_SLUG, sections: JAVA_GUIDE, prefix: "j", title: "Java: classes, objects and main", copyJava: true,
    lead: `How to write your own classes and use them from main without the "cannot be referenced from a static context" error. Every example is a complete program, shown with what it prints. ${JAVA_GUIDE.length} topics.`
  }
};
const built = { guide: false, java: false };
const guideExamples = [];   // example number -> code (TypeScript, or Java for its Copy button)
function guideBlocks(blocks, doc) {
  let html = "";
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "p") html += `<p>${md(b.text)}</p>`;
    else if (b.type === "ul") html += `<ul>${b.items.map(t => `<li>${md(t)}</li>`).join("")}</ul>`;
    else if (b.type === "note") html += `<p class="gnote"><b>Watch out:</b> ${md(b.text)}</p>`;
    else if (b.type === "table") html += `<div class="gtable scroll"><table><thead><tr>${b.rows[0].map(c => `<th>${md(c)}</th>`).join("")}</tr></thead><tbody>${
      b.rows.slice(1).map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    else if (b.type === "code") html += guideCode(b, doc);
  }
  return html;
}
// What a Java program prints (```output) or the compiler error it gets (```error).
function fixedOutput(b) {
  const bad = b.lang === "error";
  return `<div class="gout${bad ? " bad" : ""}"><h5>${bad ? "javac says" : "Prints"}</h5><pre class="console">${
    b.code.split("\n").map(l => `<div class="${bad ? "error" : "log"}">${esc(l) || " "}</div>`).join("")}</pre></div>`;
}
function guideCode(b, doc) {
  if (b.lang === "output" || b.lang === "error") return fixedOutput(b);
  const isTs = b.lang === "typescript";
  const label = isTs ? "TypeScript" : b.lang === "java" ? "Java" : b.lang === "shell" ? "Terminal" : b.lang;
  let buttons = "";
  let out = "";
  if (isTs || (b.lang === "java" && doc.copyJava)) {
    const n = guideExamples.push(b.code) - 1;
    buttons = `<button class="ghost copyex" data-ex="${n}">Copy</button>` + (isTs && b.run ? `<button class="runex" data-ex="${n}" title="Run this example and show its console output">Run</button>` : "");
    if (isTs && b.run) out = `<div class="gout" id="gout-${n}" hidden></div>`;
  }
  return `<div class="gcode"><div class="code ${isTs ? "ts" : "java"}"><div class="lbl"><span class="grow">${esc(label)}</span>${buttons}</div><pre data-lang="${esc(b.lang)}">${esc(b.code)}</pre></div>${out}</div>`;
}
function buildDoc(key) {
  const doc = DOCS[key], el = $(key), S = doc.sections;
  el.innerHTML = `
    <h2>${esc(doc.title)}</h2>
    <p class="lead">${esc(doc.lead)}</p>
    <div class="gbar">
      <select class="gjump" aria-label="Jump to a topic"><option value="">Jump to a topic…</option>${S.map((s, i) => `<option value="${s.id}">${i + 1}. ${esc(s.title)}</option>`).join("")}</select>
      <button class="gtop ghost">Back to top</button>
    </div>
    <ol class="gtoc">${S.map(s => `<li><a href="#${doc.slug}/${s.id}">${esc(s.title)}</a></li>`).join("")}</ol>
    ${S.map((s, i) => `<section id="${doc.prefix}-${s.id}">
      <h3>${i + 1}. ${esc(s.title)}</h3>
      ${s.intro.length ? `<div class="intro">${guideBlocks(s.intro, doc)}</div>` : ""}
      ${s.items.map(it => `<div class="gi"><h4>${esc(it.h)}</h4>${guideBlocks(it.blocks, doc)}</div>`).join("")}
    </section>`).join("")}`;
  el.querySelector(".gjump").onchange = e => { if (e.target.value) goToDocTopic(key, e.target.value); e.target.value = ""; };
  el.querySelector(".gtop").onclick = () => { glideTo(el, 0); glideTo(window, 0); history.replaceState(null, "", "#" + doc.slug); };
  el.addEventListener("click", e => {
    const tocLink = e.target.closest(".gtoc a");
    if (tocLink) { e.preventDefault(); return goToDocTopic(key, tocLink.hash.split("/")[1]); }
    const run = e.target.closest("button.runex");
    if (run) return runGuideExample(+run.dataset.ex, run);
    const copy = e.target.closest("button.copyex");
    if (copy) {
      const label = text => { copy.textContent = text; setTimeout(() => { copy.textContent = "Copy"; }, 1400); };
      navigator.clipboard.writeText(guideExamples[+copy.dataset.ex]).then(() => label("Copied"), () => label("Couldn't copy"));
    }
  });
  built[key] = true;
  colorGuide();
}
// Colours the code on every long page built so far (once Monaco has loaded).
function colorGuide() {
  if (!window.monaco) return;
  Object.keys(built).forEach(key => { if (built[key]) colorCode($(key)); });
}
// Headings scroll to just below the sticky topic bar.
function placeDocBar(key) {
  const bar = $(key).querySelector(".gbar");
  $(key).style.setProperty("--tocH", (bar.offsetHeight + 8) + "px");
}
function goToDocTopic(key, id, instant) {
  const doc = DOCS[key];
  const sec = document.getElementById(doc.prefix + "-" + id);
  if (!sec) return;
  placeDocBar(key);
  if (instant) sec.scrollIntoView({ block: "start" }); else glideToEl(sec);
  history.replaceState(null, "", `#${doc.slug}/${id}`);
}
function showDocPage(key, slug, fromHash) {
  const doc = DOCS[key];
  const wasOpen = view === key;
  view = key;
  if (!built[key]) buildDoc(key);
  showDoc(key);
  placeDocBar(key);
  const topic = slug.slice(doc.slug.length + 1);
  if (topic) requestAnimationFrame(() => goToDocTopic(key, topic, !wasOpen));
  else {
    if (wasOpen) { glideTo($(key), 0); if (!wide()) glideTo(window, 0); }
    if (location.hash !== "#" + doc.slug) history.replaceState(null, "", "#" + doc.slug);
  }
  store.set("lc-last", doc.slug);
  renderHeader();
}

// Compiles one example. Uses Monaco's TypeScript worker when the editor has loaded,
// otherwise the TypeScript compiler from the CDN (the same fallback the editor uses).
const guideModels = new Map();
async function compileExample(n) {
  const code = guideExamples[n];
  if (editor.kind === "monaco") {
    let m = guideModels.get(n);
    if (!m) { m = monaco.editor.createModel(code, "typescript", monaco.Uri.parse(`file:///guide-example-${n}.ts`)); guideModels.set(n, m); }
    const getWorker = await monaco.languages.typescript.getTypeScriptWorker();
    const w = await getWorker(m.uri);
    const out = await w.getEmitOutput(m.uri.toString());
    m.dispose();   // don't leave the example in the TypeScript worker, where it would slow the main editor
    guideModels.delete(n);
    return out.outputFiles[0].text;
  }
  if (!window.ts) await loadScript("https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js");
  return ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
}

// Runs one example in a Web Worker and shows its console output under the code.
const guideRuns = new Map();   // example number -> the running worker's stop function
async function runGuideExample(n, button) {
  const box = $("gout-" + n);
  if (guideRuns.has(n)) guideRuns.get(n)();
  box.hidden = false;
  box.className = "gout";
  box.innerHTML = `<h5>Running…</h5>`;
  button.disabled = true;
  let js;
  try {
    js = strip(await compileExample(n));
  } catch (e) {
    button.disabled = false;
    box.className = "gout bad";
    box.innerHTML = `<h5>Couldn't compile</h5><pre class="console"><div class="error">${esc(e.message)}</div></pre>`;
    return;
  }
  const src = PLAY_RUNNER + "\n;\n" + HARNESS_NODES + "\n;(async () => {\n" + js +
    "\n})().then(() => postMessage({ type: \"done\" }), e => postMessage({ type: \"error\", text: __errText(e), done: true }));";
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  const w = new Worker(url);
  const lines = [];
  const t0 = performance.now();
  let finished = false;
  const show = status => {
    const ms = Math.round(performance.now() - t0);
    const head = { running: "Running…", ok: `Output (ran in ${ms} ms)`, error: `Error after ${ms} ms`, timeout: "Stopped after 5 seconds" }[status];
    box.className = "gout" + (status === "error" || status === "timeout" ? " bad" : "");
    box.innerHTML = `<h5>${head}</h5>` + (lines.length
      ? `<pre class="console">${lines.map(l => `<div class="${l.level}">${esc(l.text) || " "}</div>`).join("")}</pre>`
      : status === "running" ? "" : `<p class="hint">No output.</p>`);
  };
  const stop = () => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); guideRuns.delete(n); button.disabled = false; };
  const done = status => { if (finished) return; finished = true; stop(); show(status); };
  guideRuns.set(n, stop);
  const timer = setTimeout(() => done("timeout"), 5000);
  w.onmessage = e => {
    const m = e.data;
    if (m.type === "log") lines.push({ level: m.level, text: m.text });
    else if (m.type === "error") { lines.push({ level: "error", text: m.text }); if (m.done) return done("error"); }
    else if (m.type === "done") return done(lines.some(l => l.level === "error") ? "error" : "ok");
    show("running");
  };
  w.onerror = e => { e.preventDefault(); lines.push({ level: "error", text: e.message || "The example threw an error." }); done("error"); };
}

// ---------- layout: collapse and resize the panels ----------
const layout = Object.assign({ info: 440, out: 34, infoFold: false, outFold: false }, store.get("lc-layout", {}));
const wide = () => matchMedia("(min-width: 901px)").matches;
function applyLayout() {
  const a = $("app");
  const infoW = layout.infoFold ? 44 : layout.info;
  a.style.gridTemplateColumns = wide() ? `${infoW}px 6px minmax(0,1fr)` : "";
  $("info").classList.toggle("folded", layout.infoFold);
  $("gut2").classList.toggle("off", layout.infoFold);
  $("out").classList.toggle("folded", layout.outFold);
  $("out").style.height = layout.outFold ? "" : layout.out + "%";
  $("gut3").classList.toggle("off", layout.outFold);
  $("outFold").title = $("outFold").ariaLabel = layout.outFold ? "Show the test results" : "Collapse the test results";
  const focused = layout.infoFold;
  $("focus").classList.toggle("on", focused);
  $("focus").textContent = focused ? "Show description" : "Focus editor";
  store.set("lc-layout", layout);
}
document.addEventListener("click", e => {
  const f = e.target.closest("[data-fold]"), u = e.target.closest("[data-unfold]");
  if (f) { layout[f.dataset.fold + "Fold"] = true; applyLayout(); }
  if (u) { layout[u.dataset.unfold + "Fold"] = false; applyLayout(); }
});
$("focus").onclick = () => {
  layout.infoFold = !layout.infoFold;
  applyLayout();
};
$("outFold").onclick = () => { layout.outFold = !layout.outFold; applyLayout(); };

// Drag a gutter to resize. Arrow keys work too when it has focus.
function gutter(el, apply) {
  el.addEventListener("pointerdown", e => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    el.classList.add("drag");
    const move = ev => apply(ev);
    const up = () => { el.classList.remove("drag"); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); store.set("lc-layout", layout); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  });
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
gutter($("gut2"), e => {
  const left = $("info").getBoundingClientRect().left;
  layout.info = clamp(e.clientX - left, 260, Math.max(300, innerWidth - left - 320));
  applyLayout();
});
gutter($("gut3"), e => {
  const box = document.querySelector("#work .split").getBoundingClientRect();
  layout.out = clamp((box.bottom - e.clientY) / box.height * 100, 12, 85);
  applyLayout();
});
const keyStep = (key, fn) => e => { if (key[e.key] !== undefined) { e.preventDefault(); fn(key[e.key]); applyLayout(); } };
$("gut2").addEventListener("keydown", keyStep({ ArrowLeft: -20, ArrowRight: 20 }, d => layout.info = clamp(layout.info + d, 260, 1000)));
$("gut3").addEventListener("keydown", keyStep({ ArrowUp: 4, ArrowDown: -4 }, d => layout.out = clamp(layout.out + d, 12, 85)));
addEventListener("resize", applyLayout);
applyLayout();

// ---------- start ----------
{
  // With no #address the site opens on the quick reference.
  let first = location.hash.slice(1) || REF;
  try { first = decodeURIComponent(first); } catch (e) {}
  if (first === REF || first === PRACTICE || isGuideSlug(first) || isJavaSlug(first)) { select(store.get("lc-last-problem", PROBLEMS[0].slug), true); select(first, true); }  // a problem is loaded underneath
  else select(first, true);
}
if (window.require && window.require.config) startMonaco(); else startPlain();
}
