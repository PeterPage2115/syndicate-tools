// Builds the member edition, syndicate-family-panel.user.js, from the leader script:
//   npm install   (once, for acorn)
//   node tools/build-member.js
// 1. Its own Tampermonkey header, and EDITION "member" (MEMBER = true).
// 2. Every `if (MEMBER …)` / `MEMBER ? a : b` is settled: only the member side stays, and an always-taken `if` that ends in
//    `return` drops the rest of its block.
// 3. Inside reporter(), declarations nothing uses any more are removed with their comments, again and again until none are
//    left. So the leader parts (Discord, reports, war planner, recruits, ranks, scans, extras) aren't in the file at all.
var fs = require("fs"), path = require("path"), acorn = require("acorn");
var root = path.join(__dirname, ".."), src = fs.readFileSync(path.join(root, "syndicate-activity-reporter.user.js"), "utf8").replace(/\r\n/g, "\n");
var version = (src.match(/^\/\/ @version\s+(\S+)/m) || [])[1];
if (!version) { throw new Error("no @version in the leader script"); }
var url = "https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-family-panel.user.js";
var header = [
  "// ==UserScript==",
  "// @name         Syndicate Family Panel",
  "// @namespace    syndicate-tools-member",
  "// @version      " + version,
  "// @description  Your own panel beside Mafia Reborn: best missions, gang war, timers, what you gained today, your activity points and your damage.",
  "// @match        https://mafiareborn.com/*",
  "// @grant        none",
  "// @run-at       document-idle",
  "// @updateURL    " + url,
  "// @downloadURL  " + url,
  "// ==/UserScript=="
].join("\n");
var end = src.indexOf("// ==/UserScript==");
var code = src.slice(end + "// ==/UserScript==".length);
var flag = 'var EDITION = "leader", MEMBER = EDITION === "member";';
if (code.split(flag).length !== 2) { throw new Error("EDITION switch not found exactly once"); }
code = code.replace(flag, 'var EDITION = "member", MEMBER = true;');

function parse(t) { return acorn.parse(t, { ecmaVersion: 2022, sourceType: "script", ranges: true }); }
function kids(n) {
  var out = [];
  Object.keys(n).forEach(function (k) {
    if (k === "range" || k === "loc") { return; }
    var v = n[k];
    if (Array.isArray(v)) { v.forEach(function (x) { if (x && typeof x.type === "string") { out.push(x); } }); }
    else if (v && typeof v.type === "string") { out.push(v); }
  });
  return out;
}
// true / false when a test is settled by MEMBER = true, otherwise undefined.
function settle(n) {
  if (n.type === "Identifier" && n.name === "MEMBER") { return true; }
  if (n.type === "UnaryExpression" && n.operator === "!") { var v = settle(n.argument); return v === undefined ? undefined : !v; }
  if (n.type === "LogicalExpression") {
    var l = settle(n.left);
    if (n.operator === "||") { return l === true ? true : l === false ? settle(n.right) : undefined; }
    if (n.operator === "&&") { return l === false ? false : l === true ? settle(n.right) : undefined; }
  }
  return undefined;
}
function inner(t, n) { return n.type === "BlockStatement" ? t.slice(n.start + 1, n.end - 1) : t.slice(n.start, n.end); }
function returns(n) {
  if (n.type === "ReturnStatement") { return true; }
  return n.type === "BlockStatement" && n.body.length > 0 && returns(n.body[n.body.length - 1]);
}
// One pass of settling: edits that don't overlap, applied from the end.
function settlePass(t) {
  var ast = parse(t), edits = [];
  (function walk(n, parentBody) {
    if (n.type === "IfStatement") {
      var v = settle(n.test);
      if (v !== undefined) {
        var keep = v ? n.consequent : n.alternate, to = n.end;
        if (v && !n.alternate && returns(n.consequent) && parentBody) { // nothing after it in the block can run
          var last = parentBody[parentBody.length - 1]; to = last.end;
        }
        edits.push({ s: n.start, e: to, t: keep ? inner(t, keep) : "" });
        return;
      }
    }
    if (n.type === "ConditionalExpression") {
      var c = settle(n.test);
      if (c !== undefined) { var b = c ? n.consequent : n.alternate; edits.push({ s: n.start, e: n.end, t: "(" + t.slice(b.start, b.end) + ")" }); return; }
    }
    var body = n.type === "BlockStatement" || n.type === "Program" ? n.body : null;
    kids(n).forEach(function (k) { walk(k, body); });
  })(ast, null);
  edits.sort(function (a, b) { return b.s - a.s; });
  var lastStart = Infinity;
  edits.forEach(function (x) { if (x.e <= lastStart) { t = t.slice(0, x.s) + x.t + t.slice(x.e); lastStart = x.s; } });
  return { t: t, n: edits.length };
}
for (var i = 0; i < 50; i++) { var r = settlePass(code); code = r.t; if (!r.n) { break; } }

// Names a piece of code uses (not the names it declares, not property names).
function uses(n, out) {
  if (!n || typeof n.type !== "string") { return out; }
  if (n.type === "Identifier") { out[n.name] = true; return out; }
  if (n.type === "MemberExpression") { uses(n.object, out); if (n.computed) { uses(n.property, out); } return out; }
  if (n.type === "Property" || n.type === "MethodDefinition") { if (n.computed) { uses(n.key, out); } uses(n.value, out); return out; }
  if (n.type === "FunctionDeclaration" || n.type === "FunctionExpression") { n.params.forEach(function (p) { uses(p, out); }); uses(n.body, out); return out; }
  if (n.type === "VariableDeclarator") { uses(n.init, out); return out; }
  if (n.type === "LabeledStatement" || n.type === "BreakStatement" || n.type === "ContinueStatement") { if (n.body) { uses(n.body, out); } return out; }
  kids(n).forEach(function (k) { uses(k, out); });
  return out;
}
// Calls known to only read: Date.now(), Math.*, and string methods on location.pathname.
function readOnlyCall(n) {
  var c = n.callee, name = function (x) { return x.type === "Identifier" ? x.name : x.type === "MemberExpression" && !x.computed ? name(x.object) + "." + x.property.name : "?"; }, nm = name(c);
  return nm === "Date.now" || nm === "Promise.resolve" || /^Math\.\w+$/.test(nm) || /^location\.pathname\.\w+$/.test(nm);
}
function pure(init) { // a declaration that does nothing but declare (calls and `new` count as doing something)
  var ok = true;
  (function walk(n) {
    if (!ok || !n || typeof n.type !== "string") { return; }
    if (n.type === "FunctionExpression" || n.type === "ArrowFunctionExpression") { return; }
    if (n.type === "CallExpression" && readOnlyCall(n)) { n.arguments.forEach(walk); return; }
    if (n.type === "CallExpression" || n.type === "NewExpression" || n.type === "AssignmentExpression" || n.type === "UpdateExpression") { ok = false; return; }
    kids(n).forEach(walk);
  })(init);
  return ok;
}
function prune(t) {
  var ast = parse(t), fn = ast.body.filter(function (n) { return n.type === "FunctionDeclaration" && n.id.name === "reporter"; })[0];
  if (!fn) { throw new Error("reporter() not found"); }
  var stmts = fn.body.body, decl = {}, need = {}, todo = [];
  stmts.forEach(function (st, i) {
    var names = st.type === "FunctionDeclaration" ? [st.id.name]
      : st.type === "VariableDeclaration" && st.declarations.every(function (d) { return d.id.type === "Identifier" && pure(d.init); }) ? st.declarations.map(function (d) { return d.id.name; })
      : null;
    if (names) { names.forEach(function (nm) { (decl[nm] = decl[nm] || []).push(i); }); } else { todo.push(i); }
  });
  var keep = {};
  // Code outside reporter() (the bit that adds it to the page) counts as used too.
  ast.body.forEach(function (n) { if (n !== fn) { Object.keys(uses(n, {})).forEach(function (k) { need[k] = true; }); } });
  while (todo.length) {
    var i = todo.pop();
    if (keep[i]) { continue; }
    keep[i] = true;
    Object.keys(uses(stmts[i], {})).forEach(function (nm) {
      if (need[nm]) { return; }
      need[nm] = true;
      (decl[nm] || []).forEach(function (j) { todo.push(j); });
    });
  }
  var drop = stmts.filter(function (st, i) { return !keep[i]; });
  // A kept `var a = 1, b = 2;` loses the names nothing uses (all of them are plain values, see pure()).
  var trims = [];
  stmts.forEach(function (st, i) {
    if (!keep[i] || st.type !== "VariableDeclaration" || st.declarations.length < 2 || !decl[st.declarations[0].id.name]) { return; }
    var used = st.declarations.filter(function (d) { return need[d.id.name]; });
    if (used.length && used.length < st.declarations.length) {
      trims.push({ s: st.start, e: st.end, t: st.kind + " " + used.map(function (d) { return t.slice(d.start, d.end); }).join(", ") + ";" });
    }
  });
  if (!drop.length && !trims.length) { return { t: t, n: 0 }; }
  var lines = t.split("\n"), starts = [0];
  for (var k = 0; k < lines.length - 1; k++) { starts.push(starts[k] + lines[k].length + 1); }
  var lineOf = function (pos) { var lo = 0, hi = starts.length - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (starts[mid] <= pos) { lo = mid; } else { hi = mid - 1; } } return lo; };
  var gone = {};
  drop.forEach(function (st) {
    var a = lineOf(st.start), b = lineOf(st.end - 1);
    var before = lines[a].slice(0, st.start - starts[a]), after = lines[b].slice(st.end - starts[b]);
    if (/\S/.test(before) || /\S/.test(after.replace(/^\s*\/\/.*$/, ""))) { throw new Error("declaration shares a line: " + lines[a].slice(0, 80)); }
    for (var x = a; x <= b; x++) { gone[x] = true; }
    for (var y = a - 1; y >= 0 && /^\s*\/\//.test(lines[y]) && !gone[y]; y--) { gone[y] = true; } // its comment
  });
  // Trim shared lines first (from the end, so earlier positions stay right), then drop whole lines.
  trims.sort(function (a, b) { return b.s - a.s; }).forEach(function (x) { t = t.slice(0, x.s) + x.t + t.slice(x.e); });
  if (trims.length) { return { t: t, n: trims.length }; } // line numbers moved: drop on the next pass
  return { t: lines.filter(function (l, i) { return !gone[i]; }).join("\n"), n: drop.length };
}
var removed = 0;
for (var j = 0; j < 100; j++) { var p = prune(code); code = p.t; removed += p.n; if (!p.n) { break; } }

// Comments about the leader parts go too: a whole comment block when any line of it is about them, or a comment after code.
var LEADER = /discord|webhook|leadership|leader|recruit|report|leaderboard|backup|elevenlabs|weekly|planner|invite|shout-out|ping|attendance|debrief|posted|post |posts /i;
(function () {
  var lines = code.split("\n"), out = [], i = 0;
  while (i < lines.length) {
    if (/^\s*\/\//.test(lines[i])) {
      var j = i; while (j < lines.length && /^\s*\/\//.test(lines[j])) { j++; }
      var block = lines.slice(i, j);
      if (!block.some(function (l) { return LEADER.test(l); })) { out = out.concat(block); }
      i = j; continue;
    }
    var m = lines[i].match(/^(.*[;{}),])(\s+\/\/ [^"'`]*)$/);
    out.push(m && LEADER.test(m[2]) ? m[1] : lines[i]);
    i++;
  }
  code = out.join("\n");
})();
var out = header + code;
parse(out.slice(header.length)); // still valid
fs.writeFileSync(path.join(root, "syndicate-family-panel.user.js"), out);
console.log("Built syndicate-family-panel.user.js v" + version + ": " + removed + " leader declarations removed, " + Math.round(out.length / 1024) + " KB, " + out.split("\n").length + " lines");
