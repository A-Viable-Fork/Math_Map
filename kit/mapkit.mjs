#!/usr/bin/env node
// Role: a map of your own. Makes, checks, tests, searches and combines map entries in a folder that belongs to
//   whoever runs it, alone or together with packs from other maps.
// Contract: `node mapkit.mjs help` lists the commands. The map folder is --map FOLDER, else ./my-map, else the
//   current folder. FORMAT.md describes every file. Exit 1 when a check fails or a chain fails a rule asked of it.
//   Node 18 or later, no dependencies, no network.
// Invariant: evidence is worked out, never typed in: a claim is "tested" only while a passing run matches the
//   entry, its words, its code and its check byte for byte; a failing run makes it "contradicted"; a quote found in
//   a kept source makes it "sourced"; anything else is "unchecked". Only `run` starts a program, and only the
//   commands written in this map's own entries, never one from a pack.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { join, resolve, relative, dirname, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { assemble, loadPack, emptyWords, FORMAT } from "./engine/mathmap.mjs";
import { rank, weaker } from "./engine/evidence.mjs";
import { compose, describe } from "./engine/compose.mjs";
import { searchWords, nearest } from "./engine/wordsearch.mjs";
import { plan, amount, show } from "./engine/possible.mjs";

export const VERSION = 2;

const TEXT = ["description", "input", "output", "preserved", "broken"];
const SIDES = ["preserved", "broken", "output"];
const KINDS = ["Transformer", "Constructor", "Correspondence"];
const ROLES = ["requires", "establishes", "keeps", "destroys", "silent"];
const CLASSES = ["state", "step", "trace", "relational", "hyperproperty"];
const ENTRY_KEYS = ["id", "name", "kind", "tags", ...TEXT, "conditions", "actsOn", "invariants", "hypotheses", "counterexamples", "receipts", "context", "code", "checks", "writer", "about", "note", "uses"];
const PARTS = ["takes", "needs", "gives"];
const WORD_KEYS = Object.keys(emptyWords());
const sha = (x) => createHash("sha256").update(x).digest("hex");
const flat = (s) => String(s || "").replace(/\s+/g, " ").trim();
const has = (text, phrase) => !!flat(phrase) && flat(text).toLowerCase().includes(flat(phrase).toLowerCase());
const arr = (x) => (Array.isArray(x) ? x : []);
const readJson = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch (e) { throw new Error(`${f}: ${e.code === "ENOENT" ? "no such file" : `not valid JSON (${e.message})`}`); } };
const write = (f, x) => writeFileSync(f, JSON.stringify(x, null, 2) + "\n");
const jsonIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => join(dir, f)) : []);

// ---- reading a map folder

export function readMap(dir) {
  const conf = readJson(join(dir, "map.json"));
  if (conf.format !== "math-map-local/1") throw new Error(`${join(dir, "map.json")}: format must be "math-map-local/1"`);
  const faults = [];
  const words = { ...emptyWords(), ...(existsSync(join(dir, "words.json")) ? readJson(join(dir, "words.json")) : {}) };
  for (const k of Object.keys(words)) if (!WORD_KEYS.includes(k)) faults.push(`words.json: unknown part "${k}"`);
  const entries = jsonIn(join(dir, "entries")).flatMap((f) => [readJson(f)].flat().map((e) => ({ ...e, file: relative(dir, f) })));
  const things = jsonIn(join(dir, "things")).flatMap((f) => (readJson(f).entries || []).map((t) => ({ ...t, file: relative(dir, f) })));
  const runs = existsSync(join(dir, "runs.json")) ? readJson(join(dir, "runs.json")) : [];
  const tries = existsSync(join(dir, "tries.json")) ? readJson(join(dir, "tries.json")) : [];
  const packs = [];
  for (const u of conf.uses || []) {
    const f = resolve(dir, u.file);
    if (!existsSync(f)) { faults.push(`map.json uses ${u.file}, which is not there`); continue; }
    if (u.sha256 && sha(readFileSync(f)) !== u.sha256) faults.push(`${u.file} is not the pack this map was written against (its fingerprint changed). Read what changed, then run: use ${u.file}`);
    packs.push(loadPack(f));
  }
  return { dir, conf, words, entries, things, runs, tries, packs, faults, root: resolve(dir, conf.root || "..") };
}

// ---- evidence of this map's own claims

const shownKey = (s) => { const i = s.indexOf(":"); return i < 0 ? { field: s } : { field: s.slice(0, i), invariant: s.slice(i + 1) }; };
const inside = (M, f) => { const p = resolve(M.root, f), r = relative(M.root, p); return r && !r.startsWith("..") && !isAbsolute(r) ? p : null; };

// An entry's promise. uses is in it only where the entry has one, so runs made with kit version 1 still count.
const contractOf = (e) => ({ ...Object.fromEntries(["id", ...TEXT, "conditions", "actsOn", "invariants", "hypotheses"].map((k) => [k, e[k] ?? null])), ...(e.uses ? { uses: e.uses } : {}) });
const promise = (e) => sha(JSON.stringify(contractOf(e))).slice(0, 24);

// How often a move was tried as it is written now. A reading: it raises no level.
export function triesOf(M, id) {
  const e = M.entries.find((x) => x.id === id); if (!e) return "tries are not known here";
  const all = M.tries.filter((t) => t.entry === id), now = all.filter((t) => t.promise === promise(e)), ok = now.filter((t) => t.result === "worked").length, old = all.length - now.length;
  return `${now.length ? `worked ${ok} of ${now.length}` : "never tried"}${old ? `, and ${old} on an earlier wording` : ""}`;
}
const sureness = (M, id) => { const e = M.entries.find((x) => x.id === id), now = e ? M.tries.filter((t) => t.entry === id && t.promise === promise(e)) : []; return now.length ? now.filter((t) => t.result === "worked").length / now.length : -1; };

// What a run of one check was a run of: the entry's contract, the meaning of the words it names, the code and the check.
export function fingerprint(M, e, c) {
  const ids = new Set([...SIDES.flatMap((s) => arr(e.invariants?.[s]).map((x) => x.invariant)), ...arr(e.hypotheses).map((h) => h.predicate)]);
  const all = [M.words, ...M.packs.map((p) => p.words)];
  const meaning = [...ids].sort().map((id) => all.flatMap((w) => [...w.invariants, ...w.predicates]).find((w) => w.id === id) || id);
  const files = [...new Set([...arr(e.code?.files), ...arr(c.files)])].sort().map((f) => { const p = inside(M, f); return [f, p && existsSync(p) ? sha(readFileSync(p)) : "missing"]; });
  return sha(JSON.stringify({ contract: contractOf(e), meaning, files, run: c.run, shows: c.shows })).slice(0, 24);
}

// The state of one check: never run, out of date, failed, passed, or could not run. Any current failure counts,
// whoever else saw it pass, until the entry or its code changes.
export function checkState(M, e, c) {
  const mine = M.runs.filter((r) => r.entry === e.id && r.check === c.id);
  if (!mine.length) return { state: "never run" };
  const fp = fingerprint(M, e, c), now = mine.filter((r) => r.fingerprint === fp && r.result !== "could not run");
  if (!now.length) return { state: mine.some((r) => r.fingerprint === fp) ? "could not run" : "out of date" };
  const by = [...new Set(now.filter((r) => r.result === "passed").map((r) => r.by))];
  const lastBy = new Map(now.map((r) => [r.by, r]));
  const failed = [...lastBy.values()].filter((r) => r.result === "failed");
  if (failed.length) return { state: "failed", by: failed.map((r) => r.by), alsoPassed: by };
  return { state: "passed", by, independent: !!e.writer && by.some((b) => b !== e.writer) };
}

function levels(M, e) {
  const quoted = (r) => { const p = join(M.dir, "sources", r.file || ""); return !relative(join(M.dir, "sources"), p).startsWith("..") && existsSync(p) && statSync(p).isFile() && has(readFileSync(p, "utf8"), r.quote); };
  const checks = arr(e.checks).map((c) => ({ c, s: checkState(M, e, c) }));
  const level = (field, invariant) => {
    const basis = []; let l = "unchecked";
    const on = checks.filter(({ c }) => arr(c.shows).some((x) => { const k = shownKey(x); return k.field === field && k.invariant === invariant; }));
    for (const { c, s } of on) basis.push(`check ${c.id}: ${s.state}${s.by ? ` by ${s.by.join(", ")}` : ""}${s.state === "passed" && !s.independent ? " (nobody but the writer yet)" : ""}`);
    const r = arr(e.receipts).filter((x) => x.field === field && x.invariant === invariant && quoted(x));
    if (r.length) { l = "sourced"; basis.push(`quoted from ${[...new Set(r.map((x) => x.file))].join(", ")}`); }
    else if (on.length && on.every(({ s }) => s.state === "passed")) l = "tested";
    if (on.some(({ s }) => s.state === "failed")) l = "contradicted";
    return { level: l, basis };
  };
  const evidence = Object.fromEntries(["name", ...TEXT].map((f) => [f, TEXT.includes(f) ? level(f, undefined).level : "unchecked"]));
  const claims = SIDES.flatMap((f) => arr(e.invariants?.[f]).map((x) => ({ field: f, invariant: x.invariant, ...level(f, x.invariant) })));
  return { evidence, claims };
}

// This map as a pack: what the checker reads, and what `pack` writes for somebody else.
export function toPack(M) {
  const rel = (r) => ({ ...r, evidence: r.definitional ? "formal" : "unchecked" });
  const entries = M.entries.map((e) => {
    const { file, code, checks, invariants, hypotheses, counterexamples, about, context, ...rest } = e;
    return { ...rest, origin: "local", tier: "local", otherNames: { names: [] },
      invariants: Object.fromEntries(SIDES.map((s) => [s, arr(invariants?.[s]).map((x) => x.invariant)])),
      phrases: Object.fromEntries(SIDES.map((s) => [s, Object.fromEntries(arr(invariants?.[s]).map((x) => [x.invariant, x.phrase]))])),
      hypotheses: arr(hypotheses).map(({ field, phrase, ...h }) => ({ ...h, own: { field, phrase } })), ...levels(M, e) };
  });
  const words = { ...M.words, relations: M.words.relations.map(rel),
    context: [...M.words.context, ...M.entries.filter((e) => e.context).map((e) => ({ entry: e.id, ...e.context }))],
    counterexamples: [...M.words.counterexamples, ...M.entries.flatMap((e) => arr(e.counterexamples).map(({ field, phrase, ...c }) => ({ entry: e.id, name: e.name, ...c, own: { field, phrase } })))] };
  return { format: FORMAT, name: M.conf.name, prefix: M.conf.prefix, entries, words };
}
export const together = (M) => assemble([...M.packs, toPack(M)]);

// ---- the check

export function check(M) {
  const F = [...M.faults], N = [];
  const px = M.conf.prefix, own = new RegExp(`^${px}\\.[a-z0-9]+(-[a-z0-9]+)*$`);
  if (!/^[a-z][a-z0-9]*$/.test(px || "") || /^d\d+$/.test(px)) return { faults: [`map.json: prefix must be one short lowercase word`], notes: [] };
  for (const p of M.packs) if (p.prefix === px) F.push(`the pack ${p.name} uses this map's own prefix, ${px}`);
  const mine = (id, what) => { if (!own.test(id || "")) F.push(`${what} ${id}: an id here is ${px}. and lowercase words joined by hyphens`); };
  // Words first: the shapes the checker relies on.
  const W = M.words, bad = [];
  for (const k of WORD_KEYS) if (["carriers", "units"].includes(k) ? !W[k] || typeof W[k] !== "object" || Array.isArray(W[k]) : !Array.isArray(W[k])) bad.push(`words.json: ${k} must be ${["carriers", "units"].includes(k) ? "an object" : "a list"}`);
  for (const e of M.entries) {
    if (!e.id) bad.push(`${e.file}: an entry has no id`);
    for (const k of Object.keys(e)) if (k !== "file" && !ENTRY_KEYS.includes(k)) F.push(`${e.id}: unknown part "${k}"`);
    for (const k of ["tags", "hypotheses", "counterexamples", "receipts", "checks"]) if (e[k] !== undefined && !Array.isArray(e[k])) bad.push(`${e.id}: ${k} must be a list`);
    for (const s of Object.keys(e.invariants || {})) if (!SIDES.includes(s) || !Array.isArray(e.invariants[s])) bad.push(`${e.id}: invariants has preserved, broken and output, each a list`);
    if (e.uses !== undefined && (!e.uses || typeof e.uses !== "object" || Array.isArray(e.uses) || Object.entries(e.uses).some(([k, v]) => ![...PARTS, "loses"].includes(k) || !Array.isArray(v) || v.some((x) => !x || typeof x !== "object")))) bad.push(`${e.id}: uses has takes, needs, gives and loses, each a list`);
    if (e.actsOn && !(Array.isArray(e.actsOn.input) && Array.isArray(e.actsOn.output))) bad.push(`${e.id}: actsOn needs an input list and an output list`);
  }
  if (bad.length) return { faults: [...F, ...bad], notes: N };
  const P = together(M); F.push(...P.faults);
  const inv = Object.fromEntries(P.words.invariants.map((v) => [v.id, v])), pred = new Set(P.words.predicates.map((v) => v.id)), C = P.words.carriers;
  const tags = new Set(P.words.tags.map((t) => t.id));
  for (const [k, parent] of Object.entries(W.carriers)) {
    mine(k, "carrier");
    if (parent !== null && !(parent in C)) F.push(`carrier ${k}: unknown parent ${parent}`);
    const seen = new Set(); for (let x = k; x; x = C[x]) { if (seen.has(x)) { bad.push(`carrier ${k}: its parents go round in a circle`); break; } seen.add(x); }
  }
  if (bad.length) return { faults: [...F, ...bad], notes: N };
  const number = (x, at) => { try { if (typeof x !== "string") throw new Error(`the amount ${x} must be in quotes, so that it stays exact`); return amount(x); } catch (err) { F.push(`${at}: ${err.message}`); return null; } };
  for (const [k, u] of Object.entries(W.units)) { if (!(k in C)) F.push(`units: unknown kind ${k}`); if (!flat(u)) F.push(`units: ${k} needs a unit, such as cm or L`); }
  const once = (list, what) => { const s = new Set(); for (const x of list) { mine(x.id, what); if (s.has(x.id)) F.push(`${what} ${x.id}: defined twice`); s.add(x.id); if (what !== "tag" && !(x.carrier in C)) F.push(`${what} ${x.id}: unknown carrier ${x.carrier}`); if (!flat(x.definition)) F.push(`${what} ${x.id}: needs a definition`); } };
  once(W.invariants, "invariant"); once(W.predicates, "predicate"); once(W.tags, "tag");
  for (const v of W.invariants) { if (!v.name) F.push(`invariant ${v.id}: needs a name`); if (!CLASSES.includes(v.class)) F.push(`invariant ${v.id}: class must be one of ${CLASSES.join(", ")}`); }
  for (const r of W.relations) {
    const at = `relation ${r.from} to ${r.to}`;
    for (const k of [r.from, r.to]) if (!inv[k]) F.push(`${at}: unknown invariant ${k}`);
    if (!["implies", "equivalent"].includes(r.kind)) F.push(`${at}: kind must be implies or equivalent`);
    if (r.kind === "implies" && !["state", "preservation"].includes(r.over)) F.push(`${at}: say what the implication is over, state or preservation`);
    if (!flat(r.definitional) && !flat(r.because)) F.push(`${at}: needs "because", or "definitional" when the definitions alone give it`);
  }
  for (const r of W.implications) {
    const at = `implication ${r.from} to ${r.to}`;
    for (const k of [r.from, r.to]) if (!pred.has(k)) F.push(`${at}: unknown predicate ${k}`);
    if (!flat(r.definitional) && !flat(r.because)) F.push(`${at}: needs "because", or "definitional" when the definitions alone give it`);
  }
  for (const m of W.measures) {
    mine(m.id, "measure"); if (!flat(m.unit) || !flat(m.definition)) F.push(`measure ${m.id}: needs a unit and a definition`);
    if (W.measures.filter((x) => x.id === m.id).length > 1) F.push(`measure ${m.id}: defined twice`);
    if (!m.of || typeof m.of !== "object" || Array.isArray(m.of)) { bad.push(`measure ${m.id}: "of" says how much one of each kind holds`); continue; }
    for (const [k, n] of Object.entries(m.of)) { if (!(k in C)) F.push(`measure ${m.id}: unknown kind ${k}`); number(n, `measure ${m.id}, ${k}`); }
  }
  if (bad.length) return { faults: [...F, ...bad], notes: N };
  // Entries.
  const ids = new Set(), things = Object.fromEntries(M.things.map((t) => [t.id, t]));
  const isa = (k, t) => { for (let x = k; x; x = C[x]) if (x === t) return true; return false; };
  for (const e of M.entries) {
    const at = e.id; mine(e.id, "entry");
    if (ids.has(e.id)) F.push(`${at}: defined twice`); ids.add(e.id);
    for (const k of ["name", ...TEXT]) if (!flat(e[k])) F.push(`${at}: ${k} is empty (write "Nothing." if that is the claim)`); else if (/\bTODO\b/.test(e[k])) F.push(`${at}: ${k} still says TODO`);
    if (!KINDS.includes(e.kind)) F.push(`${at}: kind must be one of ${KINDS.join(", ")}`);
    for (const t of arr(e.tags)) if (!tags.has(t)) F.push(`${at}: unknown tag ${t}`);
    if (!e.actsOn) F.push(`${at}: needs actsOn, the kinds of object it takes and gives`);
    for (const k of [...arr(e.actsOn?.input), ...arr(e.actsOn?.output)]) if (!(k in C)) F.push(`${at}: unknown carrier ${k}`);
    const side = {};
    for (const s of SIDES) for (const x of arr(e.invariants?.[s])) {
      const v = inv[x.invariant];
      if (!v) { F.push(`${at}: ${s} names unknown invariant ${x.invariant}`); continue; }
      if (!has(e[s], x.phrase)) F.push(`${at}: the phrase for ${x.invariant} ("${flat(x.phrase)}") is not in its ${s} text`);
      if ((side[x.invariant] ||= []).includes(s)) F.push(`${at}: ${x.invariant} is listed twice under ${s}`); side[x.invariant].push(s);
      if (v.carrier !== "operation" && ![...arr(e.actsOn?.input), ...arr(e.actsOn?.output)].some((k) => isa(k, v.carrier))) F.push(`${at}: ${x.invariant} belongs to ${v.carrier}, which this entry does not act on`);
    }
    for (const [k, s] of Object.entries(side)) if (s.includes("broken") && s.length > 1) F.push(`${at}: ${k} is both broken and ${s.filter((x) => x !== "broken").join(" and ")}`);
    if (e.uses) {
      const whole = F.length;
      for (const p of PARTS) {
        const seen = new Set();
        for (const x of arr(e.uses[p])) {
          const w = `${at} uses, ${p} ${x.kind}`;
          for (const k of Object.keys(x)) if (!["kind", "amount"].includes(k)) F.push(`${w}: unknown part "${k}"`);
          if (!(x.kind in C)) F.push(`${w}: unknown kind`);
          if (x.amount === undefined && p !== "needs") F.push(`${w}: needs an amount`);
          if (x.amount !== undefined && number(x.amount, w) === 0n) F.push(`${w}: an amount of nothing says nothing; leave it out`);
          if (seen.has(x.kind)) F.push(`${w}: written twice`); seen.add(x.kind);
          const side = p === "takes" ? "input" : p === "gives" ? "output" : null;
          if (side && !arr(e.actsOn?.[side]).includes(x.kind)) F.push(`${w}: is not in its actsOn ${side}`);
        }
      }
      const M2 = Object.fromEntries(P.words.measures.map((m) => [m.id, m]));
      for (const x of arr(e.uses.loses)) { const w = `${at} uses, loses ${x.measure}`; for (const k of Object.keys(x)) if (!["measure", "amount", "as"].includes(k)) F.push(`${w}: unknown part "${k}"`); if (!M2[x.measure]) F.push(`${w}: unknown measure`); if (!flat(x.as)) F.push(`${w}: say what it is lost as`); number(x.amount, w); }
      if (F.length === whole) for (const m of P.words.measures) {
        const sum = (p) => arr(e.uses[p]).reduce((n, x) => n + amount(x.amount) * amount(m.of[x.kind] ?? "0"), 0n), one = amount("1");
        const into = sum("takes"), out = sum("gives"), lost = arr(e.uses.loses).filter((x) => x.measure === m.id).reduce((n, x) => n + amount(x.amount) * one, 0n);
        if (into === out + lost) continue;
        const gap = into - out - lost, t = (n) => { const r = n / one, more = n % one; return `${show(r)}${more ? " and a little" : ""} ${m.unit}`; };
        F.push(`${at}: ${m.id} does not add up: ${t(into)} go in, ${t(out)} come out and ${t(lost)} are lost, so ${gap > 0n ? `${t(gap)} are unaccounted for` : `${t(-gap)} come from nowhere`}`);
      }
    }
    if (e.context) {
      const c = e.context, ls = [...arr(c.raises), ...arr(c.clears), ...arr(c.forbids)];
      if (!ls.length || !flat(c.basis)) F.push(`${at}: context needs a basis, and raises, clears or forbids at least one label`);
      for (const k of Object.keys(c)) if (!["raises", "clears", "forbids", "basis"].includes(k)) F.push(`${at}: context has unknown part "${k}"`);
    }
    const rows = arr(e.hypotheses), seen = new Set();
    for (const h of rows) {
      const w = `${at} ${h.role} ${h.predicate}`;
      for (const k of Object.keys(h)) if (!["role", "predicate", "field", "phrase", "given", "note"].includes(k)) F.push(`${w}: unknown part "${k}"`);
      if (!ROLES.includes(h.role)) F.push(`${w}: role must be one of ${ROLES.join(", ")}`);
      if (!pred.has(h.predicate)) F.push(`${w}: unknown predicate`);
      if (![...TEXT, "conditions"].includes(h.field) || !has(e[h.field], h.phrase)) F.push(`${w}: its phrase is not in the entry's ${h.field || "(no field named)"} text`);
      for (const g of arr(h.given)) if (!pred.has(g)) F.push(`${w}: given names unknown predicate ${g}`);
      if (seen.has(w)) F.push(`${w}: written twice`); seen.add(w);
      if (h.role === "destroys" && rows.some((x) => x.predicate === h.predicate && ["establishes", "keeps"].includes(x.role))) F.push(`${w}: another row says it is kept or established`);
    }
    for (const c of arr(e.counterexamples)) { if (!rows.some((h) => h.role === "requires" && h.predicate === c.drops)) F.push(`${at}: a counterexample drops ${c.drops}, which the entry does not require`); if (!flat(c.witness)) F.push(`${at}: a counterexample needs a witness`); }
    const claimed = (x) => { const k = shownKey(x); return k.invariant === undefined ? TEXT.includes(k.field) : arr(e.invariants?.[k.field]).some((y) => y.invariant === k.invariant); };
    for (const r of arr(e.receipts)) {
      if (!claimed(r.invariant ? `${r.field}:${r.invariant}` : r.field)) F.push(`${at}: a receipt supports ${r.field}${r.invariant ? `:${r.invariant}` : ""}, which the entry does not claim`);
      const p = join(M.dir, "sources", r.file || "");
      if (relative(join(M.dir, "sources"), p).startsWith("..") || !existsSync(p) || !statSync(p).isFile()) F.push(`${at}: no kept source sources/${r.file}`);
      else if (!has(readFileSync(p, "utf8"), r.quote)) F.push(`${at}: the quote "${flat(r.quote).slice(0, 50)}" is not in sources/${r.file}`);
    }
    for (const f of [...arr(e.code?.files), ...arr(e.checks).flatMap((c) => arr(c.files))]) { const p = inside(M, f); if (!p) F.push(`${at}: ${f} is outside the project folder`); else if (!existsSync(p)) F.push(`${at}: no file ${f}`); }
    const cids = new Set();
    for (const c of arr(e.checks)) {
      const w = `${at} check ${c.id}`;
      if (!c.id || cids.has(c.id)) F.push(`${w}: needs an id of its own`); cids.add(c.id);
      if (!arr(c.run).length || c.run.some((x) => typeof x !== "string")) F.push(`${w}: run is a list, the program and then its arguments`);
      if (!arr(c.files).length) F.push(`${w}: files must name the test's own files, so a changed test counts as a new one`);
      if (!arr(c.shows).length) F.push(`${w}: shows must name the claims it tests`);
      for (const x of arr(c.shows)) if (!claimed(x)) F.push(`${w}: shows ${x}, which the entry does not claim`);
    }
    if (arr(e.checks).length && !arr(e.code?.files).length) F.push(`${at}: has checks and names no code files`);
    if (arr(e.checks).length && !flat(e.writer)) F.push(`${at}: needs writer, so a run by somebody else can be told apart`);
    if (e.about) {
      const t = things[e.about.thing];
      if (!t) F.push(`${at}: about names no thing ${e.about.thing}`);
      else {
        if (e.about.operation && !arr(t.operations).includes(e.about.operation)) F.push(`${at}: ${t.id} lists no operation "${e.about.operation}"`);
        for (const a of arr(e.about.assumes)) if (!arr(t.assumes).some((x) => x.id === a)) F.push(`${at}: ${t.id} lists no assumption ${a}`);
      }
    }
  }
  for (const v of W.invariants) if (!M.entries.some((e) => SIDES.some((s) => arr(e.invariants?.[s]).some((x) => x.invariant === v.id)))) N.push(`invariant ${v.id} is used by no entry`);
  return { faults: F, notes: N };
}

// ---- running checks

export function runChecks(M, { only, by, now = () => new Date().toISOString() }) {
  const out = [];
  for (const e of M.entries) for (const c of arr(e.checks)) {
    if (only && e.id !== only) continue;
    const before = fingerprint(M, e, c), [cmd, ...args] = c.run;
    const r = spawnSync(cmd, args, { cwd: M.root, encoding: "utf8", timeout: (c.seconds || 120) * 1000 });
    const result = r.error || r.signal ? "could not run" : r.status === 0 ? "passed" : r.status === 2 ? "could not run" : "failed";
    const changed = fingerprint(M, e, c) !== before;
    const rec = { entry: e.id, check: c.id, result: changed ? "could not run" : result, by, at: now(), fingerprint: before, ...(r.status === null ? {} : { exit: r.status }) };
    M.runs.push(rec);
    out.push({ ...rec, said: changed ? "a file it is about changed while it ran" : flat(r.error?.message || (result !== "passed" ? (r.stderr || r.stdout || "").slice(-400) : "")) });
  }
  write(join(M.dir, "runs.json"), M.runs);
  return out;
}

// ---- what is left to do

export function todo(M) {
  const L = [], pack = toPack(M);
  const by = Object.fromEntries(M.entries.map((e) => [e.id, e]));
  const group = (title, rows) => { if (rows.length) L.push(`${title} (${rows.length})`, ...rows.map((r) => `  ${r}`)); };
  const bad = [], stale = [], none = [], self = [];
  for (const p of pack.entries) {
    for (const c of p.claims) {
      const what = `${p.id}: ${c.field} ${c.invariant}`;
      if (c.level === "contradicted") bad.push(`${what} (${c.basis.join("; ")})`);
      else if (c.level === "unchecked") (c.basis.some((b) => /out of date|could not run|never run/.test(b)) ? stale : none).push(c.basis.length ? `${what} (${c.basis.join("; ")})` : what);
    }
    for (const c of arr(by[p.id].checks)) { const s = checkState(M, by[p.id], c); if (s.state === "passed" && !s.independent) self.push(`${p.id} ${c.id} (run by ${s.by.join(", ")})`); }
  }
  group("Found wrong: fix the code or the entry", bad);
  group("Has a check that needs running", stale);
  group("Has neither a check nor a source", none);
  group("Passed, and only its writer has run it", self);
  const covered = new Set(M.entries.filter((e) => e.about?.operation).map((e) => `${e.about.thing}|${e.about.operation}`));
  group("Operations of listed things with no entry", M.things.flatMap((t) => arr(t.operations).filter((o) => !covered.has(`${t.id}|${o}`)).map((o) => `${t.id}: ${o}`)));
  group("Assumptions nothing covers", M.things.flatMap((t) => arr(t.assumes).filter((a) => (a.covered_by || "uncovered") === "uncovered").map((a) => `${a.id}: ${flat(a.text)}`)));
  return L.length ? L : ["Nothing is waiting."];
}

// ---- the part of a map somebody else needs

export function packFor(M, only) {
  const p = toPack(M), P = together(M);
  if (only) { const miss = only.filter((id) => !p.entries.some((e) => e.id === id)); if (miss.length) throw new Error(`no such entries here: ${miss.join(", ")}`); p.entries = p.entries.filter((e) => only.includes(e.id)); }
  const keep = new Set(p.entries.map((e) => e.id)), use = { inv: new Set(), pred: new Set(), car: new Set(), tag: new Set(), noun: new Set() };
  for (const e of p.entries) {
    delete e.note; delete e.writer; delete e.otherNames;
    if (e.receipts) e.receipts = e.receipts.map((r) => ({ ...r }));
    for (const s of SIDES) for (const v of e.invariants[s]) use.inv.add(v);
    for (const h of e.hypotheses) { use.pred.add(h.predicate); for (const g of h.given || []) use.pred.add(g); }
    for (const k of [...e.actsOn.input, ...e.actsOn.output]) use.car.add(k);
    for (const t of arr(e.tags)) use.tag.add(t);
    for (const p of PARTS) for (const x of arr(e.uses?.[p])) { use.car.add(x.kind); use.noun.add(x.kind); }
    for (const c of e.claims) c.basis = c.basis.map((b) => b.replace(/ by .*$/, ""));
  }
  const W = P.words, words = emptyWords();
  words.invariants = W.invariants.filter((v) => use.inv.has(v.id));
  words.predicates = W.predicates.filter((v) => use.pred.has(v.id));
  for (const v of [...words.invariants, ...words.predicates]) use.car.add(v.carrier);
  for (const k of [...use.car]) for (let x = k; x; x = W.carriers[x]) use.car.add(x);
  words.carriers = Object.fromEntries(Object.entries(W.carriers).filter(([k]) => use.car.has(k)));
  words.relations = W.relations.filter((r) => use.inv.has(r.from) && use.inv.has(r.to));
  words.implications = W.implications.filter((r) => use.pred.has(r.from) && use.pred.has(r.to));
  words.context = W.context.filter((c) => keep.has(c.entry));
  words.counterexamples = W.counterexamples.filter((c) => keep.has(c.entry));
  // A measure travels whole or not at all: cut down to the kinds sent, it would clash with its own full copy.
  const lost = new Set(p.entries.flatMap((e) => arr(e.uses?.loses).map((x) => x.measure)));
  words.measures = W.measures.filter((m) => lost.has(m.id) || Object.keys(m.of).some((k) => use.noun.has(k)));
  for (const m of words.measures) for (const k of Object.keys(m.of)) for (let x = k; x; x = W.carriers[x]) words.carriers[x] = W.carriers[x];
  words.units = Object.fromEntries(Object.entries(W.units).filter(([k]) => k in words.carriers));
  words.tags = W.tags.filter((t) => use.tag.has(t.id));
  return { ...p, words };
}

// ---- what can be made

// What is on hand: a file { "taken": date, "have": { kind: "amount" } }, or KIND=AMOUNT,KIND on the command line. null
// means it is there and nobody has counted it.
export function onHand(text, C) {
  const raw = existsSync(text) ? readJson(text).have : Object.fromEntries(text.split(",").map((x) => x.trim()).filter(Boolean).map((x) => { const [k, n] = x.split("="); return [k.trim(), n === undefined ? "1" : n.trim() === "?" ? null : n.trim()]; }));
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(`${text}: "have" must list kinds and amounts`);
  const have = new Map(), uncounted = [];
  for (const [k, n] of Object.entries(raw)) { if (!(k in C)) throw new Error(`on hand: unknown kind ${k}; see: words`); if (n === null) uncounted.push(k); else have.set(k, amount(n)); }
  return { have, uncounted };
}

// The moves of every entry read here. A need met by a kind is also met by any kind of it on its own.
export function movesOf(P) {
  const C = P.words.carriers, below = (k) => Object.keys(C).filter((x) => { for (let y = x; y; y = C[y]) if (y === k) return true; return false; });
  const map = (l) => new Map(arr(l).map((x) => [x.kind, amount(x.amount ?? "1")]));
  return P.entries.filter((e) => e.uses && e.tier !== "flagged").flatMap((e) => {
    let kinds = [new Map()];
    for (const [k, n] of map(e.uses.needs)) kinds = kinds.flatMap((m) => below(k).map((x) => { const c = new Map(m); const had = c.get(x) || 0n; return c.set(x, had > n ? had : n); }));
    if (kinds.length > 500) throw new Error(`${e.id}: its needs can be met in ${kinds.length} ways, too many to look through; name narrower kinds`);
    return kinds.map((needs) => ({ id: e.id, takes: map(e.uses.takes), needs, gives: map(e.uses.gives) }));
  });
}

export function can(M, goalText, haveText) {
  const P = together(M), C = P.words.carriers, unit = (k) => (P.words.units[k] ? ` ${P.words.units[k]}` : ""), list = (m) => [...m].map(([k, n]) => `${show(n)}${unit(k)} of ${k}`).join(" and ");
  const [kind, n] = goalText.split("="); if (!(kind in C)) throw new Error(`unknown kind ${kind}; see: words`);
  const goal = new Map([[kind, amount(n ?? "1")]]), { have, uncounted } = onHand(haveText, C), moves = movesOf(P), L = [];
  if (goal.get(kind) === 0n) throw new Error("the goal must be more than nothing");
  if (!moves.length) return { answer: "no", lines: ["No entry here says what it uses, so nothing can be worked out. FORMAT.md describes \"uses\"."] };
  let r = plan({ moves, have, goal }), answer = r.answer;
  if (answer === "no" && uncounted.length) {
    // The largest amount any smallest stock asks for is as good as endless.
    const most = new Map(have); for (const k of uncounted) most.set(k, r.short.reduce((m, s) => { const x = s.missing.get(k) || 0n; return x > m ? x : m; }, 0n));
    const again = plan({ moves, have: most, goal }); if (again.answer === "yes") { r = again; answer = "maybe"; }
  }
  const names = Object.fromEntries(P.entries.map((e) => [e.id, e.name]));
  if (answer === "too big") return { answer, lines: [`Not settled: this stopped after ${r.looked} possibilities. Ask for a smaller amount, or a part of it.`] };
  if (answer === "no") {
    if (!r.short.length) return { answer, lines: [`No: no entry here gives ${kind}.`] };
    L.push(`No, not with what is on hand. Any one of these would do:`);
    for (const s of r.short.slice(0, 3)) L.push(`  ${list(s.missing)} more, then ${s.steps.join(", ")}`);
    if (r.short.length > 3) L.push(`  (and ${r.short.length - 3} other ways)`);
    return { answer, lines: L, short: r.short };
  }
  const steps = r.steps;
  if (!steps.length) return { answer, steps, lines: [`Yes: it is already on hand.`] };
  const h = compose(steps, P, { given: [], requireHypotheses: true, predicates: P.predicates }).hypotheses;
  const broken = h.requirements.filter((x) => x.verdict === "violated"), open = h.requirements.filter((x) => x.verdict === "unknown");
  if (broken.length) answer = "maybe";
  L.push(broken.length ? "The amounts allow it, and one of its conditions is broken on the way:" : answer === "maybe" ? `Perhaps. Count this first: ${uncounted.join(", ")}` : "Yes:");
  steps.forEach((id, i) => L.push(`  ${i + 1}. ${id}  ${names[id]}  (${triesOf(M, id)})`));
  for (const x of broken) L.push(`  broken at step ${x.step}: ${x.predicate} (${x.detail})`);
  for (const x of open) L.push(`  make sure before step ${x.step}: ${x.predicate}`);
  const weak = [...new Set(steps)].sort((a, b) => sureness(M, a) - sureness(M, b))[0];
  L.push(`  least sure step: ${weak} (${triesOf(M, weak)})`);
  return { answer, steps, lines: L };
}

// ---- commands

const HELP = `A map of your own (kit version ${VERSION}). Commands (add --map FOLDER when the map is not in ./my-map):

  init FOLDER --prefix WORD [--name "..."]   start an empty map; WORD begins every id you make
  use PACK.json                              read another map beside yours (a library or somebody's pack)
  words [text]                               the kinds, invariants, predicates and tags you can use
  find everyday words                        search your entries and the packs'
  show ID                                    one entry or thing in full, with what each claim rests on
  new ID "Name"                              a blank entry to fill in
  near ID                                    the closest entries to one of yours, so nothing is written twice
  check                                      find mistakes in your files
  run [ID] --by NAME                         run your entries' checks and record the result
  chain ID,ID,... [--given P,Q] [--require INV,INV] [--require-hypotheses] [--json]
                                             put entries in order: what fits, what survives, what is missing
  can KIND[=AMOUNT] --have FILE              whether what is on hand can become this, the steps, or what is short
                                             (--have also takes a list: KIND=30,KIND=4,KIND; KIND=? is uncounted)
  tried ID worked|failed --by NAME [--note "..."]
                                             record one real try of a move
  todo                                       what is wrong, untested, or has no entry yet
  import FILE.json                           keep a list of things (states, assumptions, guarantees) as it is
  things                                     the things kept, with their operations and open assumptions
  pack OUT.json [--only ID,ID]               write entries for somebody else to use`;

const label = (e) => `${e.id}  ${e.name}`;
function cli(argv) {
  const a = [...argv], opt = (k) => { const i = a.indexOf(k); if (i < 0) return undefined; const v = a[i + 1]; if (v === undefined || v.startsWith("--")) throw new Error(`${k} needs a value`); a.splice(i, 2); return v; };
  const flag = (k) => { const i = a.indexOf(k); if (i < 0) return false; a.splice(i, 1); return true; };
  const say = (...x) => console.log(...x), list = (s) => (s ? s.split(",").map((x) => x.trim()).filter(Boolean) : undefined);
  const mapAt = opt("--map"), cmd = a.shift();
  if (!cmd || ["help", "--help", "-h"].includes(cmd)) return say(HELP);
  const o = { prefix: opt("--prefix"), name: opt("--name"), by: opt("--by"), have: opt("--have"), note: opt("--note"), given: list(opt("--given")), require: list(opt("--require")), only: list(opt("--only")), json: flag("--json"), strict: flag("--require-hypotheses") };
  const stray = a.find((x) => x.startsWith("--")); if (stray) throw new Error(`unknown option ${stray}; see: help`);

  if (cmd === "init") {
    const dir = resolve(a[0] || "my-map");
    if (!/^[a-z][a-z0-9]*$/.test(o.prefix || "") || /^d\d+$/.test(o.prefix)) throw new Error(`init needs --prefix WORD: one short lowercase word that will begin every id, such as shop (d1, d2 and so on belong to the library)`);
    if (existsSync(join(dir, "map.json"))) throw new Error(`${dir} already holds a map`);
    for (const d of ["entries", "things", "sources"]) mkdirSync(join(dir, d), { recursive: true });
    write(join(dir, "map.json"), { format: "math-map-local/1", name: o.name || `${o.prefix} map`, prefix: o.prefix, root: "..", uses: [] });
    write(join(dir, "words.json"), emptyWords()); write(join(dir, "runs.json"), []);
    return say(`Started an empty map in ${dir}. Every id begins with "${o.prefix}." The folder above it is the project whose code the entries describe (root in map.json).`);
  }
  const dir = resolve(mapAt || (existsSync("my-map/map.json") ? "my-map" : "."));
  if (!existsSync(join(dir, "map.json"))) throw new Error(`no map in ${dir}; start one with init, or name it with --map`);

  if (cmd === "use") {
    if (!a[0]) throw new Error("use needs a pack file");
    const f = resolve(a[0]), p = loadPack(f), conf = readJson(join(dir, "map.json")), rel = relative(dir, f);
    conf.uses = [...(conf.uses || []).filter((u) => resolve(dir, u.file) !== f), { file: rel, sha256: sha(readFileSync(f)) }];
    write(join(dir, "map.json"), conf);
    const c = check(readMap(dir)).faults;
    say(`Now reads ${p.name}: ${p.entries.length} entries.${c.length ? ` ${c.length} fault(s) to look at: run check.` : ""}`);
    return;
  }
  const M = readMap(dir);

  if (cmd === "check") {
    const { faults, notes } = check(M);
    for (const f of faults) say(`FAULT ${f}`); for (const n of notes) say(`note  ${n}`);
    const n = {}; if (!faults.length) for (const c of toPack(M).entries.flatMap((e) => e.claims)) n[c.level] = (n[c.level] || 0) + 1;
    say(faults.length ? `${faults.length} fault(s).` : `No faults. ${M.entries.length} entries, ${M.things.length} things; claims: ${Object.entries(n).map(([k, v]) => `${v} ${k}`).join(", ") || "none"}.`);
    if (faults.length) process.exitCode = 1;
    return;
  }
  if (cmd === "import") {
    if (!a[0]) throw new Error("import needs a file");
    const raw = readFileSync(resolve(a[0])), j = JSON.parse(raw), es = arr(j.entries);
    if (!es.length || es.some((t) => !t.id || !Array.isArray(t.operations) || !Array.isArray(t.assumes) || !Array.isArray(t.guarantees))) throw new Error("this is not a list of things: each needs an id, operations, assumes and guarantees");
    const had = new Set(M.things.map((t) => t.id)), twice = es.filter((t) => had.has(t.id)).map((t) => t.id);
    if (twice.length) throw new Error(`already kept: ${twice.join(", ")}`);
    const g = new Set(es.flatMap((t) => t.guarantees.map((x) => x.id))), loose = es.flatMap((t) => t.assumes.filter((x) => x.covered_by && x.covered_by !== "uncovered" && !g.has(x.covered_by)).map((x) => `${x.id} says it is covered by ${x.covered_by}, which is not there`));
    const name = a[0].split(/[\\/]/).pop(); if (existsSync(join(dir, "things", name))) throw new Error(`things/${name} exists already; nothing was changed`);
    writeFileSync(join(dir, "things", name), raw);
    say(`Kept ${es.length} things as they are, in things/${name}: ${es.reduce((n, t) => n + t.operations.length, 0)} operations, ${es.reduce((n, t) => n + t.assumes.length, 0)} assumptions, ${es.reduce((n, t) => n + t.guarantees.length, 0)} guarantees.`);
    for (const x of loose) say(`  ${x}`);
    return say(`An operation becomes combinable once it has an entry whose "about" names it. todo lists the ones without.`);
  }
  if (cmd === "things") { for (const t of M.things) say(`${t.id}  ${t.name}\n    operations: ${t.operations.join("; ")}\n    open assumptions: ${t.assumes.filter((x) => (x.covered_by || "uncovered") === "uncovered").length} of ${t.assumes.length}`); return M.things.length ? undefined : say("No things kept."); }
  if (cmd === "new") {
    const [id, name] = a;
    if (!id || !new RegExp(`^${M.conf.prefix}\\.[a-z0-9]+(-[a-z0-9]+)*$`).test(id)) throw new Error(`an id here is ${M.conf.prefix}. and lowercase words joined by hyphens`);
    const f = join(dir, "entries", `${id}.json`); if (existsSync(f) || M.entries.some((e) => e.id === id)) throw new Error(`${id} exists already`);
    write(f, { id, name: name || "TODO", kind: "Transformer", tags: [], description: "TODO what it does, in one or two sentences", input: "TODO what it is given, and what must already be true", output: "TODO what it gives back, and what a refusal looks like", preserved: "TODO what is the same afterwards", broken: "TODO what may be different afterwards", actsOn: { input: [], output: [] }, invariants: { preserved: [], broken: [], output: [] }, hypotheses: [], checks: [] });
    return say(`Wrote ${relative(process.cwd(), f)}. Replace every TODO; check refuses the entry until then.`);
  }
  if (cmd === "run") {
    if (!o.by) throw new Error("run needs --by NAME: who is running the checks. A pass by the entry's own writer is shown as only that");
    const F = check(M).faults; if (F.length) throw new Error(`fix the map first (${F.length} fault(s)): run check`);
    if (a[0] && !M.entries.some((e) => e.id === a[0])) throw new Error(`no entry ${a[0]} here`);
    const R = runChecks(M, { only: a[0], by: o.by });
    for (const r of R) say(`${r.result.toUpperCase().padEnd(14)}${r.entry} ${r.check}${r.said ? `\n    ${r.said}` : ""}`);
    if (!R.length) say("No checks to run.");
    if (R.some((r) => r.result !== "passed")) process.exitCode = 1;
    return;
  }
  if (cmd === "todo") return say(todo(M).join("\n"));

  if (cmd === "tried") {
    const [id, result] = a, e = M.entries.find((x) => x.id === id);
    if (!e) throw new Error(`no entry ${id} here`);
    if (!["worked", "failed"].includes(result)) throw new Error("say whether it worked or failed: tried ID worked --by NAME");
    if (!o.by) throw new Error("tried needs --by NAME");
    M.tries.push({ entry: id, result, by: o.by, at: new Date().toISOString(), promise: promise(e), ...(o.note ? { note: o.note } : {}) });
    write(join(dir, "tries.json"), M.tries);
    return say(`${id}: ${triesOf(M, id)}. What really came out, and what was used, belongs in your inventory.`);
  }

  const { faults } = check(M);
  if (cmd === "can") {
    if (faults.length) throw new Error(`fix the map first (${faults.length} fault(s)): run check`);
    if (!a[0] || !o.have) throw new Error("can needs a kind and what is on hand: can KIND --have FILE");
    const r = can(M, a[0], o.have); say(o.json ? JSON.stringify({ answer: r.answer, steps: r.steps }, null, 1) : r.lines.join("\n"));
    if (r.answer !== "yes") process.exitCode = 1;
    return;
  }
  const P = together(M), all = Object.fromEntries(P.entries.map((e) => [e.id, e]));
  if (cmd === "find") {
    const r = searchWords(P.entries, a.join(" "), { limit: 10 });
    if (!r.close) return say(P.entries.length ? "Nothing here is close to these words." : "There are no entries to search yet.");
    for (const x of r.entries) say(`${label(all[x.id])}${all[x.id].tier === "flagged" ? "  (known wrong, do not use)" : ""}\n    ${flat(all[x.id].description).slice(0, 160)}`);
    return;
  }
  if (cmd === "near") {
    const e = all[a[0]]; if (!e) throw new Error(`no entry ${a[0]}`);
    const r = nearest(e, { entries: P.entries.filter((x) => x.id !== e.id), limit: 8 });
    for (const x of r.entries) say(`${label(all[x.id])}  (shares: ${x.shared.slice(0, 8).join(", ")})`);
    return r.entries.length ? undefined : say("Nothing else shares its words.");
  }
  if (cmd === "words") {
    const q = a.join(" ").toLowerCase().split(/\s+/).filter(Boolean), hit = (...t) => { const x = t.join(" ").toLowerCase(); return q.every((w) => x.includes(w)); }, W = P.words;
    let shown = 0;
    const section = (t, rows) => { shown += rows.length; if (rows.length) say(`${t}\n${rows.map((r) => `  ${r}`).join("\n")}`); };
    section("Kinds of object (carriers)", Object.entries(W.carriers).filter(([k, p]) => hit(k, p || "")).map(([k, p]) => `${k}${p ? `, a kind of ${p}` : ""}${W.units[k] ? `, counted in ${W.units[k]}` : ""}`));
    section("Measures (what must add up)", W.measures.filter((v) => hit(v.id, v.definition)).map((v) => `${v.id} [${v.unit}] ${flat(v.definition)}`));
    section("Invariants (what can survive or break)", W.invariants.filter((v) => hit(v.id, v.name, v.definition, v.carrier)).map((v) => `${v.id} [${v.carrier}, ${v.class || "state"}] ${flat(v.definition)}`));
    section("Predicates (what can hold of an input)", W.predicates.filter((v) => hit(v.id, v.definition, v.carrier)).map((v) => `${v.id} [${v.carrier}] ${flat(v.definition)}`));
    section("Tags", W.tags.filter((t) => hit(t.id, t.definition)).map((t) => `${t.id}: ${flat(t.definition)}`));
    if (!shown) say(q.length ? "No word here has all of that in it. Try fewer words, or add your own to words.json." : "No words yet. Add your own to words.json; FORMAT.md says how.");
    return;
  }
  if (cmd === "show") {
    const t = M.things.find((x) => x.id === a[0]), e = all[a[0]];
    if (!e && t) return say(JSON.stringify(t, null, 1));
    if (!e) throw new Error(`no entry or thing ${a[0]}`);
    say(`${label(e)}\n  ${e.kind}; ${e.tier}${e.tier === "flagged" ? ", known wrong, do not use" : ""}`);
    for (const f of [...TEXT, "conditions"]) if (e[f]) say(`  ${f}: ${flat(e[f])} [${e.evidence?.[f] || "unchecked"}]`);
    if (e.actsOn) say(`  takes ${e.actsOn.input.join(", ") || "nothing"}; gives ${e.actsOn.output.join(", ") || "nothing"}`);
    for (const c of arr(e.claims)) say(`  ${c.field} ${c.invariant} [${c.level}]${c.basis.length ? ` ${c.basis.join("; ")}` : ""}`);
    const u = (x) => `${x.amount ?? "1"}${P.words.units[x.kind] ? ` ${P.words.units[x.kind]}` : ""} of ${x.kind}`;
    if (e.uses) { for (const [p, t] of [["takes", "uses up"], ["needs", "needs, and leaves"], ["gives", "makes"]]) if (arr(e.uses[p]).length) say(`  ${t}: ${e.uses[p].map(u).join(", ")}`); for (const x of arr(e.uses.loses)) say(`  loses: ${x.amount} ${P.words.measures.find((m) => m.id === x.measure)?.unit || ""} of ${x.measure} as ${x.as}`); say(`  tries: ${triesOf(M, e.id)}`); }
    for (const h of arr(e.hypotheses)) say(`  ${h.role} ${h.predicate}`);
    return;
  }
  if (cmd === "chain") {
    if (faults.length) throw new Error(`fix the map first (${faults.length} fault(s)): run check`);
    const ids = list(a.join(",")); if (!ids?.length) throw new Error("chain needs entry ids, in order: chain ID,ID");
    const unknown = (o.require || []).filter((v) => !P.words.invariants.some((x) => x.id === v)); if (unknown.length) throw new Error(`--require names no invariant ${unknown.join(", ")}; see: words`);
    const flagged = ids.filter((id) => all[id]?.tier === "flagged");
    const r = compose(ids, P, { ...(o.require ? { require: o.require } : {}), given: o.given || [], requireHypotheses: o.strict, predicates: P.predicates });
    if (r.error) throw new Error(r.error);
    say(o.json ? JSON.stringify({ ...r, ...(flagged.length ? { flagged } : {}) }, null, 1) : describe(r).replaceAll("the map is silent", "its entry is silent"));
    if (flagged.length && !o.json) say(`  known wrong, do not use: ${flagged.join(", ")}`);
    if (r.hypotheses.failed || flagged.length || (r.policy && r.policy.verdict === "violation stated")) process.exitCode = 1;
    return;
  }
  if (cmd === "pack") {
    if (faults.length) throw new Error(`fix the map first (${faults.length} fault(s)): run check`);
    if (!a[0]) throw new Error("pack needs a file to write");
    const p = packFor(M, o.only), f = resolve(a[0]); if (existsSync(f)) throw new Error(`${a[0]} exists already; nothing was changed`);
    write(f, p);
    return say(`Wrote ${a[0]}: ${p.entries.length} entries and the words they use. It leaves out code paths, check commands, run records, tries, things, names of people and notes. Entry texts and quotes go in as written, so read them before sending.\nFingerprint: ${sha(readFileSync(f))}`);
  }
  throw new Error(`no command ${cmd}; see: help`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { cli(process.argv.slice(2)); } catch (e) { console.log(`mapkit: ${e.message}`); process.exitCode = 1; }
}
