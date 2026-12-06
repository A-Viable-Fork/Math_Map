#!/usr/bin/env node
// Role: the MM-DR-009 release drift sentinel. Given the Android binding rows, the MM-DR-005 re-pin (project commits
//   per path at android-16.0.0_r4 and android-17.0.0_r1, and the LineageOS 24.0 fork commits) and the enforcing
//   units located by hand (units.json), it fetches every file holding a unit at each ref, extracts each unit, and
//   classifies each binding row at each ref as file_same, unit_same, unit_moved_or_gone, or review.
// Contract: node drift.mjs --units units.json --repin repin.json [--cache DIR] [--dump DIR] [--out drift-run.json]
//   [--no-callees]. Node 22, no dependencies. Fetches from android.googlesource.com (Gitiles ?format=TEXT, base64) and
//   raw.githubusercontent.com, verifies every fetched file against the re-pin's sha256 and stops on a mismatch. A
//   unit is located by its signature (brace languages: the declaration, matched with flexible white space, then the
//   balanced body) or by a statement pattern (SELinux policy, seapp_contexts). Two unit texts are the same when they
//   are equal after comments and white space are removed; byte equality is reported beside it. Unless --no-callees,
//   a unit whose text is unchanged in a changed file also has its same-file callees compared (one level, by name), and
//   a changed callee sends the row to review.
// Invariant: the script never decides whether a change bears on a row. A row with a changed unit or callee is
//   "review", for a person; unit_changed_no_bearing and unit_changed_bears are never written by this script. It sees
//   only the located units and their callees: a rule or method added elsewhere in the file is invisible to it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const FROM = "android-16.0.0_r4", TO = "android-17.0.0_r1", FORK = "lineage-24.0";
const REFS = [TO, FORK];

function args() {
  const a = process.argv.slice(2), o = {};
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) o[a[i].slice(2)] = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : true;
  return o;
}
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");

// ---------- fetching ----------
function relPath(row) {
  const prefix = row.project.replace(/^platform\//, "") + "/";
  if (!row.path.startsWith(prefix)) throw new Error(`path ${row.path} outside project ${row.project}`);
  return row.path.slice(prefix.length);
}
function source(row, ref) {
  // Returns { repo, commit, url, b64, sha256 } for a re-pin row at a ref.
  const rel = relPath(row);
  if (ref === FROM || ref === TO) {
    return { repo: `android.googlesource.com/${row.project}`, commit: row.commit[ref], sha256: row.sha256[ref], b64: true,
      url: `https://android.googlesource.com/${row.project}/+/${row.commit[ref]}/${rel}?format=TEXT` };
  }
  const l = row.lineage24;
  if (l && l.fork && !l.sameAsAosp17) {
    return { repo: `github.com/${l.project}`, commit: l.commit, sha256: l.sha256, b64: false,
      url: `https://raw.githubusercontent.com/${l.project}/${l.commit}/${rel}` };
  }
  // The fork carries AOSP 17's bytes here (aosp remote, or a fork whose file equals android-17.0.0_r1).
  const s = source(row, TO);
  return { ...s, viaAosp17: true, forkProject: l && l.fork ? l.project : null, forkCommit: l && l.fork ? l.commit : null };
}
async function fetchBytes(src, cacheDir) {
  const cf = cacheDir ? path.join(cacheDir, src.sha256) : null;
  if (cf && fs.existsSync(cf)) return fs.readFileSync(cf);
  let err;
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(src.url);
      if (r.ok) {
        let b = Buffer.from(await r.arrayBuffer());
        if (src.b64) b = Buffer.from(b.toString("latin1"), "base64");
        if (sha(b) !== src.sha256) throw new Error(`sha256 mismatch for ${src.url}: got ${sha(b)}, re-pin says ${src.sha256}`);
        if (cf) { fs.mkdirSync(cacheDir, { recursive: true }); fs.writeFileSync(cf, b); }
        return b;
      }
      err = new Error(`HTTP ${r.status} ${src.url}`);
    } catch (e) { err = e; if (/mismatch/.test(e.message)) throw e; }
    await new Promise((s) => setTimeout(s, 800 * (i + 1)));
  }
  throw err;
}

// ---------- lexing helpers ----------
// Scan state machine over C-like text: returns an array marking each index as code (0), comment (1) or literal (2).
function classify(text, lang) {
  const n = text.length, m = new Uint8Array(n);
  let i = 0;
  const hashComments = lang === "te";
  while (i < n) {
    const c = text[i], d = text[i + 1];
    if (hashComments) {
      if (c === "#") { while (i < n && text[i] !== "\n") m[i++] = 1; continue; }
      i++; continue;
    }
    if (c === "/" && d === "/") { while (i < n && text[i] !== "\n") m[i++] = 1; continue; }
    if (c === "/" && d === "*") { m[i] = m[i + 1] = 1; i += 2; while (i < n && !(text[i] === "*" && text[i + 1] === "/")) m[i++] = 1; if (i < n) { m[i] = m[i + 1] = 1; i += 2; } continue; }
    if (lang === "rs" && c === "r" && (d === "#" || d === '"') && !/\w/.test(text[i - 1] || "")) {
      const mm = /^r(#*)"/.exec(text.slice(i, i + 10));
      if (mm) { const close = '"' + mm[1]; const j = text.indexOf(close, i + mm[0].length); const e = j < 0 ? n : j + close.length; for (; i < e; i++) m[i] = 2; continue; }
    }
    if ((lang === "kt" || lang === "java") && c === '"' && d === '"' && text[i + 2] === '"') {
      const j = text.indexOf('"""', i + 3); const e = j < 0 ? n : j + 3; for (; i < e; i++) m[i] = 2; continue;
    }
    if (c === '"') { m[i++] = 2; while (i < n && text[i] !== '"' && text[i] !== "\n") { if (text[i] === "\\") m[i++] = 2; m[i++] = 2; } if (i < n) m[i++] = 2; continue; }
    if (c === "'") {
      const mm = /^'(\\u\{[0-9a-fA-F]+\}|\\.[0-9a-fA-F]{0,5}|[^\\'\n])'/.exec(text.slice(i, i + 12));
      if (mm) { for (let k = 0; k < mm[0].length; k++) m[i++] = 2; continue; }
      i++; continue; // a Rust lifetime or a stray quote
    }
    i++;
  }
  return m;
}
function normalize(text, lang) {
  const m = classify(text, lang);
  let out = "";
  for (let i = 0; i < text.length; i++) if (m[i] !== 1) out += text[i];
  // Keep one space between two word characters, drop every other run of white space outside literals.
  return out.replace(/\s+/g, " ").replace(/ ?([^\w ]) ?/g, "$1").trim();
}
function escapeFlex(sig) {
  // A signature matched with any white space between tokens, including none around punctuation.
  const toks = sig.trim().split(/\s+/);
  return toks.map((t) => t.split(/(?=[^\w])|(?<=[^\w])/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*")).join("\\s+");
}
function lineOf(text, idx) { let n = 1; for (let i = 0; i < idx; i++) if (text.charCodeAt(i) === 10) n++; return n; }
function lineStart(text, idx) { const j = text.lastIndexOf("\n", idx - 1); return j + 1; }

function langOf(file) {
  if (/\.te$|seapp_contexts$|_contexts$/.test(file)) return "te";
  if (file.endsWith(".rs")) return "rs";
  if (file.endsWith(".kt")) return "kt";
  if (file.endsWith(".java")) return "java";
  return "cpp";
}

// Find a unit; returns { start, end, text } or null.
function extract(text, unit, mask) {
  const lang = langOf(unit.file);
  const re = new RegExp(unit.kind === "regex" ? unit.signature : (unit.kind === "stmt" ? "(^|[\\s;])" : "(^|[^\\w.])") + (unit.kind === "regex" ? "" : escapeFlex(unit.signature)), "gm");
  const hits = [];
  let mm;
  while ((mm = re.exec(text))) {
    const at = mm.index + (mm[1] ? mm[1].length : 0);
    if (mask[at] === 0) hits.push(at);
    if (mm[0].length === 0) re.lastIndex++;
  }
  const nth = unit.nth || 0;
  for (let h = nth; h < hits.length; h++) {
    const at = hits[h];
    const r = unit.kind === "stmt" || lang === "te" ? stmtExtent(text, at, mask, unit) : braceExtent(text, at, mask);
    if (r) { const s = lineStart(text, at); return { start: s, end: r, text: text.slice(s, r), hits: hits.length }; }
    if (unit.nth !== undefined) return null;
  }
  return null;
}
function braceExtent(text, at, mask) {
  let i = at, paren = 0;
  for (; i < text.length; i++) {
    if (mask[i]) continue;
    const c = text[i];
    if (c === "(") paren++;
    else if (c === ")") paren--;
    else if (paren === 0 && c === ";") return null; // a declaration without a body
    else if (paren === 0 && c === "{") break;
  }
  if (i >= text.length) return null;
  let depth = 0;
  for (; i < text.length; i++) {
    if (mask[i]) continue;
    if (text[i] === "{") depth++;
    else if (text[i] === "}") { depth--; if (depth === 0) return i + 1; }
  }
  return null;
}
function stmtExtent(text, at, mask, unit) {
  if (unit.until) { const j = text.indexOf(unit.until, at); return j < 0 ? null : j + unit.until.length; }
  if (unit.extent === "line") { const j = text.indexOf("\n", at); return j < 0 ? text.length : j; }
  let i = at, paren = 0, brace = 0, sawParen = false;
  for (; i < text.length; i++) {
    if (mask[i]) continue;
    const c = text[i];
    if (c === "(") { paren++; sawParen = true; }
    else if (c === ")") { paren--; if (paren === 0 && brace === 0 && unit.extent === "macro") return i + 1; }
    else if (c === "{") brace++;
    else if (c === "}") brace--;
    else if (c === ";" && paren === 0 && brace === 0) return i + 1;
    else if (c === "\n" && paren === 0 && brace === 0 && sawParen && unit.extent !== "semicolon") return i;
  }
  return text.length;
}

// Same-file callees: the methods a unit calls by name that are declared in the same file. A unit whose own text is
// unchanged may delegate its decision to one of these; their text is compared too (one level, by name).
const KEYWORDS = new Set("if for while switch catch return synchronized new sizeof throw else case when assert super this typeof match loop Some Ok Err Box Vec".split(" "));
function calleeNames(text, lang, self) {
  const m = classify(text, lang), names = new Set(); const re = /([A-Za-z_]\w*)\s*\(/g; let mm;
  while ((mm = re.exec(text))) if (!m[mm.index] && !KEYWORDS.has(mm[1]) && mm[1] !== self) names.add(mm[1]);
  return [...names];
}
function declsOf(text, mask, name, lang) {
  const re = new RegExp(`\\b${name}\\s*\\(`, "g"); const out = []; let mm;
  while ((mm = re.exec(text))) {
    if (mask[mm.index]) continue;
    const ls = lineStart(text, mm.index); const before = text.slice(ls, mm.index).replace(/\s+$/, "");
    if (!/([\w>\]*&]|::)$/.test(before) || /->$/.test(before) || /(^|[^\w])(return|new|else|throw|case|await|=|\.)$/.test(before) || /[=.(,!&|?:]\s*[\w.]*$/.test(before.replace(/::\w*$/, ""))) continue;
    const end = braceExtent(text, mm.index, mask);
    if (end) out.push(normalize(text.slice(ls, end), lang));
  }
  return out.join("\n");
}

function nameOf(sig) {
  const mm = /([A-Za-z_][\w]*)\s*(<[^>]*>)?\s*\(/.exec(sig);
  return mm ? mm[1] : null;
}

// ---------- main ----------
async function main() {
  const o = args();
  if (!o.units || !o.repin) { console.error("usage: node drift.mjs --units units.json --repin repin.json [--cache DIR] [--dump DIR] [--out FILE]"); process.exit(2); }
  const U = JSON.parse(fs.readFileSync(o.units, "utf8"));
  const R = JSON.parse(fs.readFileSync(o.repin, "utf8"));
  const byPath = new Map(R.rows.map((r) => [r.path, r]));
  const texts = new Map(); // key ref|path -> {text, src}
  async function getText(p, ref) {
    const k = ref + "|" + p;
    if (texts.has(k)) return texts.get(k);
    const row = byPath.get(p);
    if (!row) throw new Error(`no re-pin row for ${p}`);
    const src = source(row, ref);
    const b = await fetchBytes(src, o.cache);
    const v = { text: b.toString("utf8"), src };
    v.mask = classify(v.text, langOf(p));
    texts.set(k, v);
    return v;
  }
  // Prefetch every file in parallel.
  const need = new Set();
  for (const r of U.rows) for (const u of r.units || []) for (const ref of [FROM, ...REFS]) need.add(ref + "|" + u.file);
  const list = [...need]; let k = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (k < list.length) { const [ref, p] = list[k++].split("|"); await getText(p, ref); } }));

  const out = { tool: "drift.mjs", refs: { from: FROM, to: [TO, FORK] }, generatedFromUnits: sha(fs.readFileSync(o.units)), sources: [], rows: [] };
  const seenSrc = new Set();
  for (const r of U.rows) {
    const rowOut = { row: r.row, entry: r.entry, api: r.api, byRef: {} };
    if (!r.units || r.units.length === 0) {
      for (const ref of REFS) rowOut.byRef[ref] = { class: r.status === "unlocated" ? "unlocated" : "no_unit", reason: r.status === "unlocated" ? "no unit was located for this row" : "the row names no enforcement point file" };
      out.rows.push(rowOut); continue;
    }
    const files = [...new Set(r.units.map((u) => u.file))];
    for (const ref of REFS) {
      const fileChanged = [];
      for (const f of files) {
        const a = await getText(f, FROM), b = await getText(f, ref);
        if (a.src.sha256 !== b.src.sha256) fileChanged.push(f);
        for (const s of [a.src, b.src]) { const key = s.url; if (!seenSrc.has(key)) { seenSrc.add(key); out.sources.push({ repo: s.repo, commit: s.commit, path: f, sha256: s.sha256 }); } }
      }
      const units = [];
      for (const u of r.units) {
        const a = await getText(u.file, FROM), b = await getText(u.file, ref);
        const ua = extract(a.text, u, a.mask), ub = extract(b.text, u, b.mask);
        const lang = langOf(u.file);
        const rec = { id: u.id, file: u.file, signature: u.signature };
        if (!ua) { rec.state = "not_found_at_from"; units.push(rec); continue; }
        rec.from = { lines: [lineOf(a.text, ua.start), lineOf(a.text, ua.end)], sha256: sha(ua.text), normSha256: sha(normalize(ua.text, lang)) };
        if (!ub) {
          rec.state = "moved_or_gone";
          const nm = u.kind === "regex" ? null : nameOf(u.signature);
          if (nm) {
            const re = new RegExp(`\\b${nm}\\s*\\(`, "g"); const where = []; let mm;
            while ((mm = re.exec(b.text))) if (!b.mask[mm.index]) where.push(lineOf(b.text, mm.index));
            rec.nameAt = where.slice(0, 20);
          }
          // The unit's normalized text elsewhere in the file.
          rec.bodyElsewhere = normalize(b.text, lang).includes(normalize(ua.text, lang));
          units.push(rec); continue;
        }
        rec.to = { lines: [lineOf(b.text, ub.start), lineOf(b.text, ub.end)], sha256: sha(ub.text), normSha256: sha(normalize(ub.text, lang)) };
        rec.state = rec.from.sha256 === rec.to.sha256 ? "same" : rec.from.normSha256 === rec.to.normSha256 ? "same_modulo_whitespace_or_comments" : "changed";
        if (lang !== "te" && rec.state !== "changed" && a.src.sha256 !== b.src.sha256) {
          const self = u.kind === "regex" ? null : nameOf(u.signature);
          const changed = [];
          for (const nm of calleeNames(ua.text, lang, self)) {
            const da = declsOf(a.text, a.mask, nm, lang), db = declsOf(b.text, b.mask, nm, lang);
            if (da && da !== db) changed.push(db ? nm : nm + " (declaration gone)");
          }
          if (changed.length) rec.calleesChanged = changed;
        }
        if (o.dump && rec.state !== "same") {
          const d = path.join(o.dump, ref, `row${String(r.row).padStart(2, "0")}-${u.id}`);
          fs.mkdirSync(path.dirname(d), { recursive: true });
          fs.writeFileSync(d + ".from", ua.text); fs.writeFileSync(d + ".to", ub.text);
        }
        units.push(rec);
      }
      let cls, reason;
      if (units.some((x) => x.state === "not_found_at_from")) { cls = "unit_error"; reason = "a unit was not found at the pinned release; units.json is wrong"; }
      else if (fileChanged.length === 0) { cls = "file_same"; reason = "every file holding a unit has the same hash"; }
      else if (units.some((x) => x.state === "moved_or_gone")) { cls = "unit_moved_or_gone"; reason = "a unit's signature is no longer found: " + units.filter((x) => x.state === "moved_or_gone").map((x) => x.id).join(", "); }
      else if (!o["no-callees"] && units.some((x) => x.calleesChanged)) { cls = "review"; reason = "every unit's text unchanged, but a same-file method a unit calls changed; a person decides: " + units.filter((x) => x.calleesChanged).map((x) => x.id + " -> " + x.calleesChanged.join("/")).join(", "); }
      else if (units.every((x) => x.state === "same" || x.state === "same_modulo_whitespace_or_comments")) {
        cls = "unit_same"; const ws = units.filter((x) => x.state !== "same").map((x) => x.id);
        reason = "files changed, every unit's text unchanged" + (ws.length ? "; white space or comments changed in " + ws.join(", ") : "");
      } else { cls = "review"; reason = "a unit's text changed; a person decides whether it bears: " + units.filter((x) => x.state === "changed").map((x) => x.id).join(", "); }
      rowOut.byRef[ref] = { class: cls, reason, filesChanged: fileChanged, units };
    }
    out.rows.push(rowOut);
  }
  const tally = {};
  for (const ref of REFS) { tally[ref] = {}; for (const r of out.rows) { const c = r.byRef[ref].class; tally[ref][c] = (tally[ref][c] || 0) + 1; } }
  out.tally = tally;
  const s = JSON.stringify(out, null, 1) + "\n";
  if (o.out) fs.writeFileSync(o.out, s); else process.stdout.write(s);
  console.error(JSON.stringify(tally));
}
export { extract, normalize, classify, langOf, escapeFlex, declsOf };
if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
