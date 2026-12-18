// Runs inside a Web Worker for the Playground, before the user's code. It sends
// console output and errors to the page. Every name starts with __ so it can't clash
// with what the user writes. The page wraps the user's code in an async function.
var __lines = 0;

// Shows a value the way a browser console would, roughly: Map(1) {"a" => 1}, Rect {w: 2}.
var __show = function (v, depth, seen) {
  if (v === null) return "null";
  if (v === undefined) return "undefined";
  var t = typeof v;
  if (t === "string") return depth ? JSON.stringify(v) : v;
  if (t === "number" || t === "boolean") return String(v);
  if (t === "bigint") return v + "n";
  if (t === "symbol") return v.toString();
  if (t === "function") return /^class[\s{]/.test(Function.prototype.toString.call(v)) ? "[class " + (v.name || "anonymous") + "]" : "[Function " + (v.name || "anonymous") + "]";
  if (v instanceof Error) return __errText(v);
  if (seen.indexOf(v) >= 0) return "[Circular]";
  if (depth > 4) return Array.isArray(v) ? "[Array]" : "[Object]";
  seen = seen.concat([v]);
  var inner = function (x) { return __show(x, depth + 1, seen); };
  var list = function (items, max) {
    var shown = items.slice(0, max);
    if (items.length > max) shown.push("... " + (items.length - max) + " more");
    return shown.join(", ");
  };
  if (Array.isArray(v)) return "[" + list(v.map(inner), 100) + "]";
  if (v instanceof Map) return "Map(" + v.size + ") {" + list(Array.from(v, function (e) { return inner(e[0]) + " => " + inner(e[1]); }), 100) + "}";
  if (v instanceof Set) return "Set(" + v.size + ") {" + list(Array.from(v, inner), 100) + "}";
  if (v instanceof Date) return isNaN(v) ? "Invalid Date" : v.toISOString();
  if (v instanceof RegExp) return String(v);
  if (typeof Promise !== "undefined" && v instanceof Promise) return "Promise {}";
  var proto = Object.getPrototypeOf(v);
  var name = proto && proto !== Object.prototype && proto.constructor && proto.constructor.name ? proto.constructor.name + " " : "";
  var keys = Object.keys(v);
  var body = list(keys.map(function (k) { return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ": " + inner(v[k]); }), 50);
  return name + "{" + (body ? " " + body + " " : "") + "}";
};

var __errText = function (e) {
  if (e instanceof Error) return (e.name || "Error") + ": " + e.message;
  return "Uncaught " + __show(e, 1, []);
};

var __send = function (level, args) {
  __lines++;
  if (__lines > 1000) {
    if (__lines === 1001) postMessage({ type: "log", level: "warn", text: "Output stopped after 1000 lines." });
    return;
  }
  var text = Array.prototype.map.call(args, function (a) { return typeof a === "string" ? a : __show(a, 0, []); }).join(" ");
  postMessage({ type: "log", level: level, text: text });
};
["log", "info", "debug", "warn", "error", "table", "dir", "trace"].forEach(function (level) {
  var kind = level === "warn" || level === "error" ? level : "log";
  console[level] = function () { __send(kind, arguments); };
});
console.assert = function (ok) {
  if (!ok) __send("error", ["Assertion failed:"].concat(Array.prototype.slice.call(arguments, 1)));
};

// Errors thrown later, in timers or promise callbacks
self.addEventListener("error", function (e) {
  e.preventDefault();
  postMessage({ type: "error", text: e.error ? __errText(e.error) : e.message });
});
self.addEventListener("unhandledrejection", function (e) {
  e.preventDefault();
  postMessage({ type: "error", text: __errText(e.reason) });
});
