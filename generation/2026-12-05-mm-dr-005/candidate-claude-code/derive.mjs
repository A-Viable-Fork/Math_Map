#!/usr/bin/env node
// Role: derives the per-device base table (MM-DR-005, Q4) from a LineageOS device tree checked out at a commit,
//   the trees its lineage.dependencies names (recursively), the vendor repository its makefiles inherit, and
//   optional base checkouts (LineageOS forks of AOSP projects). Rules are data, in rules.json.
// Contract: node derive.mjs --rules rules.json --checkouts DIR --device REPO --codename NAME [--base DIR]
//   [--base-repos name=dir,...]. Every repository is read through git at its HEAD commit (`git ls-tree`,
//   `git cat-file`), never through the working tree, so blob-less partial clones work and uncommitted edits are
//   ignored. Writes one JSON document to stdout: the closure read, the rows (one per function in rules.json),
//   the files cited with their sha256, the includes left unresolved, and the failed lookups.
// Invariant: deterministic (no clock, no network beyond the lazy blob fetches git makes for files it reads;
//   output sorted); a vendor repository's file bytes are read only for the generated makefiles named in
//   rules.json `vendorReadable`, every other vendor file is recorded by path and git object id only; a function
//   no rule decides is unknown, never absent.
"use strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? acc.concat([[a.slice(2), all[i + 1]]]) : acc), []));
for (const k of ["rules", "checkouts", "device", "codename"]) if (!args[k]) { console.error(`missing --${k}`); process.exit(2); }
const RULES = JSON.parse(fs.readFileSync(args.rules, "utf8"));

const git = (dir, ...a) => execFileSync("git", ["-C", dir, ...a], { maxBuffer: 1 << 30 });
const sha256 = b => crypto.createHash("sha256").update(b).digest("hex");
const failed = [];

// ---------- repositories ----------
const repos = new Map(); // name -> { name, dir, owner, target, commit, files: Map(path -> {oid}), vendor, cache }
function openRepo(name, owner, target, dir, vendor) {
  if (repos.has(name)) return repos.get(name);
  if (!fs.existsSync(dir)) { failed.push({ what: "checkout", repo: `${owner}/${name}`, path: dir, note: "not present in --checkouts" }); return null; }
  const commit = git(dir, "rev-parse", "HEAD").toString().trim();
  const files = new Map();
  for (const line of git(dir, "ls-tree", "-r", "HEAD").toString().split("\n")) {
    const m = /^(\d+) (\w+) ([0-9a-f]+)\t(.*)$/.exec(line); if (!m) continue;
    files.set(m[4], { mode: m[1], type: m[2], oid: m[3] });
  }
  const r = { name, owner, dir, target, commit, files, vendor: !!vendor, cache: new Map() };
  repos.set(name, r); return r;
}
function readBytes(r, p) {
  const f = r.files.get(p); if (!f || f.type !== "blob") return null;
  if (r.vendor && !RULES.vendorReadable.some(g => new RegExp(g).test(p))) throw new Error(`refusing to read vendor file ${r.name}/${p}`);
  if (!r.cache.has(p)) r.cache.set(p, git(r.dir, "cat-file", "blob", f.oid));
  return r.cache.get(p);
}
const readText = (r, p) => { const b = readBytes(r, p); return b == null ? null : b.toString("utf8"); };

// files cited: key -> receipt
const cited = new Map();
function cite(r, p, kind) {
  const key = `${r.name}:${p}`;
  if (!cited.has(key)) {
    const f = r.files.get(p);
    const rec = { repo: `${r.owner}/${r.name}`, commit: r.commit, path: p, kind };
    if (r.vendor && !RULES.vendorReadable.some(g => new RegExp(g).test(p))) {
      rec.sha256 = null; rec.gitBlobId = f ? f.oid : null; rec.licence = "proprietary: path and hash only";
    } else {
      const b = readBytes(r, p); rec.sha256 = sha256(b);
      const spdx = /SPDX-License-Identifier:\s*([^\s*>]+)/.exec(b.toString("utf8").split("\n").slice(0, 40).join("\n"));
      const head = b.toString("utf8").split("\n").slice(0, 40).join("\n");
      rec.licence = spdx ? spdx[1]
        : /Licensed under the Apache License,\s*(\n[\s*#/]*)?Version 2\.0/.test(head) ? "Apache-2.0 (licence notice, no SPDX tag)"
        : (r.vendor ? "NOASSERTION (generated file, no licence header)" : "NOASSERTION (no licence header in file)");
    }
    cited.set(key, rec);
  }
  return cited.get(key);
}

// ---------- closure ----------
const dev = openRepo(args.device, "LineageOS", null, path.join(args.checkouts, args.device));
if (!dev) { console.error("device checkout missing"); process.exit(2); }
const queue = [dev];
while (queue.length) {
  const r = queue.shift();
  const txt = readText(r, "lineage.dependencies");
  if (txt == null) continue;
  cite(r, "lineage.dependencies", "manifest");
  for (const d of JSON.parse(txt)) {
    const owner = d.remote && d.remote !== "github" ? d.remote : "LineageOS";
    const n = openRepo(d.repository, owner, d.target_path, path.join(args.checkouts, d.repository));
    if (n) { if (!n.target) n.target = d.target_path; queue.push(n); }
  }
}
// the device tree's own target path follows the LineageOS naming convention android_device_<oem>_<codename>
{ const m = /^android_device_([^_]+)_(.+)$/.exec(args.device); if (!m) { console.error("device repository name does not follow android_device_<oem>_<codename>"); process.exit(2); } dev.target = `device/${m[1]}/${m[2]}`; }

// map a source path (as makefiles name it) to [repo, path-in-repo]
function resolve(p) {
  let best = null;
  for (const r of repos.values()) if (r.target && (p === r.target || p.startsWith(r.target + "/")) && (!best || r.target.length > best.target.length)) best = r;
  if (best) return [best, p.slice(best.target.length + 1)];
  // vendor repositories by convention (TheMuppets): vendor/<oem>/<device> -> proprietary_vendor_<oem>_<device>
  const m = /^vendor\/([^/]+)\/([^/]+)\/(.*)$/.exec(p);
  if (m && RULES.vendorRepoPattern && new RegExp(RULES.vendorMakefile).test(m[3])) {
    const name = RULES.vendorRepoPattern.replace("{oem}", m[1]).replace("{device}", m[2]);
    const r = openRepo(name, RULES.vendorOwner, `vendor/${m[1]}/${m[2]}`, path.join(args.checkouts, name), true);
    if (r) return [r, m[3]];
  }
  return null;
}

// ---------- makefile reader ----------
const mk = { packages: [], copies: [], assigns: [], calls: [], texts: [], unresolved: [], files: [] };
const vars = new Map(); // literal assignments seen so far
function expand(s, local) {
  return s.replace(/\$\(([A-Za-z0-9_]+)\)/g, (all, v) => (v === "LOCAL_PATH" || v === "LOCAL_DIR") ? local : vars.has(v) ? vars.get(v) : all);
}
const assumedUnset = new Set();
function evalCond(line, local) {
  const t = line.trim(); let m;
  const val = s => { const e = expand(s.trim(), local); return e.replace(/\$\(([A-Za-z0-9_]+)\)/g, (a, v) => { assumedUnset.add(v); return ""; }).replace(/^"|"$/g, ""); };
  if ((m = /^(ifeq|ifneq)\s*\((.*),(.*)\)\s*$/.exec(t))) { const eq = val(m[2]) === val(m[3]); return m[1] === "ifeq" ? eq : !eq; }
  if ((m = /^(ifdef|ifndef)\s+(\S+)/.exec(t))) { const d = vars.has(m[2]) && vars.get(m[2]) !== ""; if (!vars.has(m[2])) assumedUnset.add(m[2]); return m[1] === "ifdef" ? d : !d; }
  return null;
}
const seenMk = new Set();
function readMk(r, p, via) {
  const key = `${r.name}:${p}`; if (seenMk.has(key)) return; seenMk.add(key);
  const txt = readText(r, p);
  if (txt == null) { failed.push({ what: "makefile", repo: `${r.owner}/${r.name}`, commit: r.commit, path: p, via }); return; }
  cite(r, p, "makefile"); mk.files.push(key);
  const local = path.posix.dirname(r.target + "/" + p);
  const lines = txt.replace(/\\\n/g, " ").split("\n");
  const stack = []; // {active, cond}
  const active = () => stack.every(s => s.active);
  const conds = () => stack.map(s => s.cond);
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/(^|[^\\])#.*$/, "$1").trimEnd(); const t = raw.trim(); if (!t) continue;
    if (/^(ifeq|ifneq|ifdef|ifndef)\b/.test(t)) { mk.texts.push({ repo: r.name, path: p, conditions: conds(), text: t, active: active() }); const v = evalCond(t, local); stack.push({ active: v !== false, cond: t + (v == null ? " [not evaluated]" : "") }); continue; }
    if (/^else\b/.test(t)) { const s = stack[stack.length - 1]; if (s) { s.active = !s.active; s.cond = "else of " + s.cond; } continue; }
    if (/^endif\b/.test(t)) { stack.pop(); continue; }
    const where = { repo: r.name, path: p, conditions: conds() };
    mk.texts.push({ ...where, text: t, active: active() });
    if (!active()) continue;
    let m;
    if ((m = /^\$\(call\s+inherit-product(?:-if-exists)?\s*,\s*(.+?)\)\s*$/.exec(t)) || (m = /^-?include\s+(.+)$/.exec(t))) {
      const target = expand(m[1].trim(), local);
      if (/\$\(/.test(target)) { mk.unresolved.push({ from: `${r.name}/${p}`, include: target, reason: "unexpanded variable" }); continue; }
      const res = resolve(target);
      if (!res) { mk.unresolved.push({ from: `${r.name}/${p}`, include: target, reason: "outside the closure" }); continue; }
      readMk(res[0], res[1], `${r.name}/${p}`); continue;
    }
    if ((m = /^\$\(call\s+(.+)\)\s*$/.exec(t))) { mk.calls.push({ ...where, text: m[1] }); continue; }
    if ((m = /^([A-Za-z0-9_]+)\s*(:=|\+=|\?=|=)\s*(.*)$/.exec(t))) {
      const [, v, op, value0] = m; const value = expand(value0, local).replace(/\s+/g, " ").trim();
      if (op === "+=" && vars.has(v)) vars.set(v, (vars.get(v) + " " + value).trim()); else if (op !== "?=" || !vars.has(v)) vars.set(v, value);
      mk.assigns.push({ ...where, var: v, op, value });
      if (v === "PRODUCT_PACKAGES") for (const tok of value.split(/\s+/).filter(Boolean)) mk.packages.push({ ...where, token: tok });
      if (v === "PRODUCT_COPY_FILES") for (const tok of value.split(/\s+/).filter(Boolean)) { const [src, dst] = tok.split(":"); mk.copies.push({ ...where, src, dst }); }
    }
  }
}
// entry points: the product makefile and the board config
const productMk = `lineage_${args.codename}.mk`;
readMk(dev, productMk, "entry");
readMk(dev, "BoardConfig.mk", "entry");
// device-tree makefiles that only Android.bp/soong reaches are not read; the rules say which variables they need.

// ---------- other facts ----------
const closureRepos = () => [...repos.values()].filter(r => !r.vendor);
const blobs = []; // proprietary-files entries
for (const r of closureRepos()) for (const p of [...r.files.keys()].filter(p => /(^|\/)proprietary-(files|firmware)[^/]*\.txt$/.test(p)).sort()) {
  let section = "";
  for (const line of readText(r, p).split("\n")) {
    const t = line.trim(); if (!t) continue; if (t.startsWith("#")) { section = t.replace(/^#\s*/, ""); continue; }
    const [spec, ...hashes] = t.replace(/^-/, "").split("|"); const [srcdst, ...flags] = spec.split(";"); const [src, dst] = srcdst.split(":");
    blobs.push({ repo: r.name, file: p, section, src, dst: dst || src, flags, pinnedSha1: hashes });
  }
}
const overlayBools = [];
for (const r of closureRepos()) for (const p of [...r.files.keys()].filter(p => /(^|\/)overlay[^/]*\/.*\.xml$/.test(p)).sort()) {
  const t = readText(r, p);
  // an overlay counts only if the build includes it: a runtime overlay by its package name in PRODUCT_PACKAGES,
  // a static overlay by its directory in DEVICE_PACKAGE_OVERLAYS / PRODUCT_PACKAGE_OVERLAYS
  const dir = p.slice(0, p.indexOf("/res/")); const bp = dir ? readText(r, dir + "/Android.bp") : null;
  const pkg = bp ? (/name:\s*"([^"]+)"/.exec(bp) || [])[1] : null;
  const top = p.split("/")[0]; const full = `${r.target}/${top}`;
  const included = pkg ? mk.packages.some(x => x.token === pkg)
    : mk.assigns.some(a => /PACKAGE_OVERLAYS$/.test(a.var) && a.value.split(/\s+/).includes(full));
  if (!included) { continue; }
  for (const m of t.matchAll(/<(bool|boolean|integer|int|string)\s+name="([^"]+)"(?:[^>]*?\svalue="([^"]*)")?[^>]*?(?:\/>|>([^<]*)<\/\1>)/g)) overlayBools.push({ repo: r.name, path: p, name: m[2], value: (m[3] ?? m[4] ?? "").trim() });
}
const vintf = [];
for (const r of closureRepos()) for (const p of [...r.files.keys()].filter(p => /(^|\/)(vintf|manifest)[^/]*\/[^/]*\.xml$|(^|\/)vintf\/.*\.xml$/.test(p) && !/res\//.test(p)).sort()) {
  const t = readText(r, p); for (const m of t.matchAll(/<hal\b[\s\S]*?<name>([^<]+)<\/name>/g)) vintf.push({ repo: r.name, path: p, name: m[1].trim() });
}
// kernel config: TARGET_KERNEL_SOURCE + TARGET_KERNEL_CONFIG fragments, later fragments override earlier
const kconfig = new Map(); const kfiles = []; let kernelVersion = null;
{
  const src = vars.get("TARGET_KERNEL_SOURCE"); const frags = (vars.get("TARGET_KERNEL_CONFIG") || "").split(/\s+/).filter(Boolean);
  const res = src ? resolve(src) : null;
  if (!res) failed.push({ what: "kernel source", path: src || "(TARGET_KERNEL_SOURCE unset)" });
  else {
    const [kr] = res; const base = res[1] ? res[1] + "/" : "";
    for (const f of frags) {
      const p = `${base}arch/arm64/configs/${f}`; const t = readText(kr, p);
      if (t == null) { failed.push({ what: "kernel config fragment", repo: `${kr.owner}/${kr.name}`, commit: kr.commit, path: p }); continue; }
      cite(kr, p, "kernel config"); kfiles.push(`${kr.name}:${p}`);
      for (const line of t.split("\n")) { let m; if ((m = /^(CONFIG_[A-Z0-9_]+)=(.*)$/.exec(line))) kconfig.set(m[1], { value: m[2], repo: kr.name, path: p }); else if ((m = /^# (CONFIG_[A-Z0-9_]+) is not set/.exec(line))) kconfig.set(m[1], { value: "n", repo: kr.name, path: p }); }
    }
    const mkf = readText(kr, `${base}Makefile`);
    if (mkf) { const g = k => (new RegExp(`^${k}\\s*=\\s*(\\S*)`, "m").exec(mkf) || [])[1]; kernelVersion = { value: `${g("VERSION")}.${g("PATCHLEVEL")}.${g("SUBLEVEL")}`, repo: kr.name, path: `${base}Makefile` }; cite(kr, `${base}Makefile`, "makefile"); }
  }
}
// base checkouts (optional): name -> repo
const baseRepos = new Map();
if (args["base-repos"]) for (const kv of args["base-repos"].split(",")) { const [n, d] = kv.split("="); const r = openRepo(n, RULES.baseOwner?.[n] ?? "LineageOS", null, d); if (r) baseRepos.set(n, r); }
// the base checkouts are not part of the device closure
for (const n of baseRepos.keys()) repos.get(n).base = true;

// ---------- rule evaluation ----------
// a match is { repo, path, detail, conditions? }
function evaluate(c) {
  const out = [];
  const re = s => new RegExp(s);
  if (c.all) { const parts = c.all.map(evaluate); return parts.every(p => p.length) ? parts.flat() : []; }
  if (c.any) return c.any.map(evaluate).flat();
  if (c.not) return evaluate(c.not).length ? [] : [{ detail: "negated condition holds", repo: null }];
  if (c.mkPackage) for (const x of mk.packages) if (re(c.mkPackage).test(x.token)) out.push({ repo: x.repo, path: x.path, detail: `PRODUCT_PACKAGES ${x.token}`, conditions: x.conditions });
  if (c.mkCopy) for (const x of mk.copies) if (re(c.mkCopy).test(x.src || "")) out.push({ repo: x.repo, path: x.path, detail: `PRODUCT_COPY_FILES ${x.src}`, conditions: x.conditions });
  if (c.mkAssign) for (const x of mk.assigns) if (re(c.mkAssign.var).test(x.var) && re(c.mkAssign.value ?? "").test(x.value) && (!c.mkAssign.unconditional || !x.conditions.length)) out.push({ repo: x.repo, path: x.path, detail: `${x.var} ${x.op} ${x.value}`.slice(0, 300), conditions: x.conditions });
  if (c.mkCall) for (const x of mk.calls) if (re(c.mkCall).test(x.text)) out.push({ repo: x.repo, path: x.path, detail: `$(call ${x.text})`, conditions: x.conditions });
  if (c.mkText) for (const x of mk.texts) if (re(c.mkText).test(x.text)) out.push({ repo: x.repo, path: x.path, detail: x.text.slice(0, 300), conditions: x.conditions });
  if (c.blob) for (const x of blobs) if (re(c.blob).test(x.src) || re(c.blob).test(x.dst)) out.push({ repo: x.repo, path: x.file, detail: `blob ${x.dst}${x.pinnedSha1.length ? " pinned sha1 " + x.pinnedSha1.join(",") : ""}`, blob: x });
  if (c.overlay) for (const x of overlayBools) if (x.name === c.overlay.name && re(c.overlay.value ?? "^true$").test(x.value)) out.push({ repo: x.repo, path: x.path, detail: `overlay ${x.name}=${x.value}` });
  if (c.vintfHal) for (const x of vintf) if (re(c.vintfHal).test(x.name)) out.push({ repo: x.repo, path: x.path, detail: `vintf hal ${x.name}` });
  if (c.kconfig) { const k = kconfig.get(c.kconfig); if (k && (c.is ?? "y|m").split("|").includes(k.value)) out.push({ repo: k.repo, path: k.path, detail: `${c.kconfig}=${k.value}` }); }
  if (c.deviceFile) for (const r of closureRepos()) for (const p of r.files.keys()) if (re(c.deviceFile).test(p)) out.push({ repo: r.name, path: p, detail: "file present" });
  if (c.vendorFile) for (const r of repos.values()) if (r.vendor) for (const p of r.files.keys()) if (re(c.vendorFile).test(p)) out.push({ repo: r.name, path: p, detail: `vendor file listed (git blob ${r.files.get(p).oid})` });
  if (c.baseFile) { const r = baseRepos.get(c.baseFile.repo); if (!r) failed.push({ what: "base checkout", repo: c.baseFile.repo, note: "not supplied" }); else if (r.files.has(c.baseFile.path)) out.push({ repo: r.name, path: c.baseFile.path, detail: "file present in base" }); else failed.push({ what: "base file", repo: `${r.owner}/${r.name}`, commit: r.commit, path: c.baseFile.path }); }
  if (c.baseText) { const r = baseRepos.get(c.baseText.repo); if (!r) failed.push({ what: "base checkout", repo: c.baseText.repo, note: "not supplied" }); else { const t = readText(r, c.baseText.path); if (t == null) failed.push({ what: "base file", repo: `${r.owner}/${r.name}`, commit: r.commit, path: c.baseText.path }); else { const m = re(c.baseText.regex).exec(t); if (m) out.push({ repo: r.name, path: c.baseText.path, detail: m[0].trim().slice(0, 200), value: m[1] }); } } }
  // de-duplicate deterministically
  const seen = new Set(); return out.filter(x => { const k = JSON.stringify(x); if (seen.has(k)) return false; seen.add(k); return true; });
}
function valueOf(v) {
  if (v.mkVar) { const hits = mk.assigns.filter(a => a.var === v.mkVar && !a.conditions.length); const last = hits[hits.length - 1]; return last ? { value: last.value, repo: last.repo, path: last.path } : null; }
  if (v.kernelVersion) return kernelVersion;
  if (v.baseText) { const m = evaluate({ baseText: v.baseText }); return m.length ? { value: m[0].value, repo: m[0].repo, path: m[0].path } : null; }
  if (v.repoHead) return { value: dev.commit, repo: dev.name, path: null };
  if (v.vintfTargetLevel || v.fcmSupportedBy) {
    let hit = null;
    for (const r of closureRepos()) for (const p of [...r.files.keys()].filter(p => /(^|\/)vintf\/[^/]*\.xml$|(^|\/)manifest[^/]*\.xml$/.test(p) && !/res\//.test(p)).sort()) {
      const m = /<manifest\b[^>]*type="device"[^>]*target-level="([^"]+)"|<manifest\b[^>]*target-level="([^"]+)"[^>]*type="device"/.exec(readText(r, p));
      if (m && !hit) hit = { value: m[1] || m[2], repo: r.name, path: p };
    }
    if (!hit || v.vintfTargetLevel) return hit;
    return { value: v.fcmSupportedBy.includes(hit.value) ? "yes" : "no", repo: hit.repo, path: hit.path };
  }
  return null;
}

const rows = [];
for (const fn of RULES.functions) {
  const rs = RULES.rules.filter(r => r.function === fn.id);
  const fired = { present: [], absent: [] }; const values = {}; const components = new Map(); const ruleLog = [];
  for (const rule of rs) {
    if (rule.effect === "value") {
      const v = valueOf(rule.value); ruleLog.push({ rule: rule.id, fired: !!v });
      if (v) { values[rule.name] = v.value; if (v.path) { const r = repos.get(v.repo); const c = cite(r, v.path, rule.kind || "makefile"); components.set(`${v.repo}:${v.path}`, { ...c }); } }
      continue;
    }
    const matches = evaluate(rule.when); ruleLog.push({ rule: rule.id, fired: matches.length > 0, effect: rule.effect });
    if (!matches.length) continue;
    fired[rule.effect].push({ rule: rule.id, matches });
    for (const m of matches) {
      if (!m.repo) continue; const r = repos.get(m.repo);
      const c = cite(r, m.path, rule.kind || kindOf(m.path));
      const comp = components.get(`${m.repo}:${m.path}`) || { ...c, evidence: [] };
      comp.evidence = [...new Set([...(comp.evidence || []), `${rule.id}: ${m.detail}${m.conditions && m.conditions.length ? " [under: " + m.conditions.join(" & ") + "]" : ""}`])].sort();
      components.set(`${m.repo}:${m.path}`, comp);
    }
  }
  let present, how;
  if (fn.decidable === "value") { present = Object.keys(values).length ? "value" : "unknown"; how = present === "value" ? "read: value rules" : "no value rule fired"; }
  else if (fired.present.length && fired.absent.length) { present = "unknown"; how = `conflict: present by ${fired.present.map(f => f.rule).join(",")}, absent by ${fired.absent.map(f => f.rule).join(",")}`; }
  else if (fired.present.length) { present = "present"; how = `read: ${fired.present.map(f => f.rule).join(", ")}`; }
  else if (fired.absent.length) { present = "absent"; how = `read: ${fired.absent.map(f => f.rule).join(", ")}`; }
  else { present = "unknown"; how = rs.length ? `no rule fired (${rs.map(r => r.id).join(", ")})` : "no rule decides this function"; }
  const firedRules = [...fired.present, ...fired.absent].map(f => rs.find(r => r.id === f.rule));
  const unevaluated = [...components.values()].some(c => (c.evidence || []).some(e => /not evaluated/.test(e)));
  const verdict = present === "unknown" ? "UNVERIFIED" : unevaluated ? "NEEDS REFINEMENT"
    : (present === "value" ? rs.filter(r => r.effect === "value") : firedRules).every(r => /^checked/.test(r.status)) ? "CONFIRMED" : "PLAUSIBLE";
  rows.push({
    device: args.codename,
    base: RULES.base,
    function: fn.id,
    scope: fn.scope,
    components: [...components.values()].sort((a, b) => (a.repo + a.path).localeCompare(b.repo + b.path)),
    present, presentEvidence: how,
    ...(Object.keys(values).length ? { values } : {}),
    works: [],
    d9: fn.d9 || [],
    rules: ruleLog,
    note: fn.tableNote || "",
    verdict
  });
}
function kindOf(p) {
  if (/proprietary-/.test(p)) return "blob path"; if (/overlay/.test(p)) return "overlay"; if (/vintf|manifest.*\.xml$/.test(p)) return "manifest";
  if (/configs\/.*(defconfig|\.config)$/.test(p)) return "kernel config"; if (/\.mk$|Android\.bp$/.test(p)) return "makefile"; return "other";
}

const closure = [...repos.values()].filter(r => !r.base).map(r => ({ repo: `${r.owner}/${r.name}`, commit: r.commit, targetPath: r.target, vendor: r.vendor })).sort((a, b) => a.repo.localeCompare(b.repo));
const base = [...baseRepos.values()].map(r => ({ repo: `${r.owner}/${r.name}`, commit: r.commit })).sort((a, b) => a.repo.localeCompare(b.repo));
const out = {
  derivedBy: "derive.mjs (MM-DR-005 candidate), rules.json",
  rulesSha256: sha256(fs.readFileSync(args.rules)),
  device: args.codename,
  base: RULES.base,
  closure, baseCheckouts: base,
  makefilesRead: mk.files.sort(),
  unresolvedIncludes: mk.unresolved.sort((a, b) => (a.from + a.include).localeCompare(b.from + b.include)),
  variablesAssumedUnset: [...assumedUnset].sort(),
  rows,
  receipts: [...cited.values()].sort((a, b) => (a.repo + a.path).localeCompare(b.repo + b.path)),
  failedLookups: failed.map(f => JSON.stringify(f)).filter((v, i, a) => a.indexOf(v) === i).sort().map(s => JSON.parse(s))
};
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
