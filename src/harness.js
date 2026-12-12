// Runs inside a Web Worker, before the user's code. Every name starts with __ so it
// can't clash with what the user writes. ListNode and TreeNode are attached to self.
self.ListNode = class ListNode {
  constructor(val, next) { this.val = val === undefined ? 0 : val; this.next = next === undefined ? null : next; }
};
self.TreeNode = class TreeNode {
  constructor(val, left, right) {
    this.val = val === undefined ? 0 : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
  }
};

var __logs = [];
var __fmt = function (v) {
  if (v === undefined) return "undefined";
  if (typeof v === "number" && !isFinite(v)) return String(v);
  try {
    return JSON.stringify(v, function (k, x) {
      if (x instanceof Map) return Object.fromEntries(x);
      if (x instanceof Set) return Array.from(x);
      if (x === undefined) return null;
      if (typeof x === "number" && !isFinite(x)) return String(x);
      return x;
    });
  } catch (e) { return String(v); }
};
(function () {
  var cap = function () {
    if (__logs.length < 50) __logs.push(Array.prototype.map.call(arguments, function (a) { return typeof a === "string" ? a : __fmt(a); }).join(" "));
  };
  console.log = cap; console.info = cap; console.warn = cap; console.error = cap; console.debug = cap;
})();

var __toList = function (arr) {
  var head = null;
  for (var i = arr.length - 1; i >= 0; i--) head = new self.ListNode(arr[i], head);
  return head;
};
var __fromList = function (head) {
  if (head !== null && (typeof head !== "object" || !("val" in head))) return head;
  var out = [], n = head;
  while (n) {
    out.push(n.val);
    if (out.length > 10000) { out.push("... (list never ends: is there a cycle?)"); break; }
    n = n.next;
  }
  return out;
};
var __toTree = function (arr) {
  if (!arr.length || arr[0] === null) return null;
  var root = new self.TreeNode(arr[0]), queue = [root], i = 1;
  while (queue.length && i < arr.length) {
    var node = queue.shift();
    if (i < arr.length && arr[i] !== null) { node.left = new self.TreeNode(arr[i]); queue.push(node.left); }
    i++;
    if (i < arr.length && arr[i] !== null) { node.right = new self.TreeNode(arr[i]); queue.push(node.right); }
    i++;
  }
  return root;
};
var __fromTree = function (root) {
  if (root !== null && (typeof root !== "object" || !("val" in root))) return root;
  var out = [], queue = [root];
  while (queue.length) {
    var node = queue.shift();
    if (node) { out.push(node.val); queue.push(node.left, node.right); }
    else out.push(null);
    if (out.length > 20000) break;
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
};
var __cycleList = function (vals, pos) {
  var head = __toList(vals);
  if (pos < 0) return head;
  var tail = head, target = null, i = 0;
  while (tail) { if (i === pos) target = tail; if (!tail.next) break; tail = tail.next; i++; }
  if (tail) tail.next = target;
  return head;
};

var __key = function (v) { return JSON.stringify(v); };
var __byKey = function (a, b) { var x = __key(a), y = __key(b); return x < y ? -1 : x > y ? 1 : 0; };
var __norm = function (v, cmp) {
  if (!Array.isArray(v)) return v;
  if (cmp === "sort") return v.slice().sort(__byKey);
  if (cmp === "groups") return v.map(function (g) { return Array.isArray(g) ? g.slice().sort(__byKey) : g; }).sort(__byKey);
  return v;
};
var __same = function (a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!__same(a[i], b[i])) return false;
    return true;
  }
  // Plain objects: same keys (in any order) and the same value for each key.
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var j = 0; j < ka.length; j++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[j]) || !__same(a[ka[j]], b[ka[j]])) return false;
    }
    return true;
  }
  return false;
};

// Design problems: args are [ops, argLists] as on LeetCode. The first op builds the
// class, every later op calls a method. The result is one output per op (null for the
// constructor and for methods that return nothing).
var __design = function (Cls, ops, argLists) {
  var out = [], obj = null;
  for (var i = 0; i < ops.length; i++) {
    var a = argLists[i] || [];
    if (i === 0) { obj = new Cls(...a); out.push(null); continue; }
    if (typeof obj[ops[i]] !== "function") throw new TypeError("The class has no method named " + ops[i] + ". Keep the method names from the starter code.");
    var r = obj[ops[i]].apply(obj, a);
    out.push(r === undefined ? null : r);
  }
  return out;
};

var __call = function (fn, cfg, args) {
  var types = cfg.args || [];
  if (cfg.adapter === "cycle") return fn(__cycleList(args[0], args[1]));
  if (cfg.adapter === "design") return __design(fn, args[0], args[1]);
  var real = args.map(function (a, i) {
    if (types[i] === "list") return __toList(a);
    if (types[i] === "tree") return __toTree(a);
    return a;
  });
  var got = fn.apply(null, real);
  if (cfg.out === "list") return __fromList(got === undefined ? undefined : got);
  if (cfg.out === "tree") return __fromTree(got === undefined ? undefined : got);
  return got;
};

var __run = function (fn, cfg) {
  var setupLogs = __logs;
  if (typeof fn !== "function") {
    postMessage({ type: "fatal", msg: "There's no " + (cfg.adapter === "design" ? "class" : "function") + " named " + cfg.fn + ". Keep the name from the starter code." });
    return;
  }
  postMessage({ type: "setup", logs: setupLogs });
  cfg.tests.forEach(function (t, i) {
    __logs = [];
    var got, err = null, pass = false, t0 = Date.now();
    try {
      got = __call(fn, cfg, JSON.parse(JSON.stringify(t.a)));
      pass = __same(__norm(got, cfg.cmp), __norm(t.e, cfg.cmp));
    } catch (e) {
      err = e && e.name ? e.name + ": " + e.message : String(e);
      if (e instanceof RangeError && /call stack/i.test(e.message)) err += " (recursion too deep: check your base case)";
    }
    postMessage({ type: "test", i: i, pass: pass, got: err ? null : __fmt(got), err: err, logs: __logs, ms: Date.now() - t0 });
  });
  postMessage({ type: "done" });
};
