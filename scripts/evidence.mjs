// Role: evidence per claim. Says, for each field of an entry and each named-invariant claim, how well it is
//   supported, so a chain can report the weakest claim it rests on.
// Contract: exports LEVELS, rank(level), weaker(a, b), strictReadings(REVIEW?), and evidence(P) returning { field(e, f), claim(e, f,
//   invariant), grades }. Levels, weakest first: contradicted (a check found it wrong: an audit grade of wrong
//   or a Mathlib conflict, not since corrected), unsupported (checked; no source supports it), unchecked
//   (landed or authored, never checked), imprecise (right idea, a detail wrong), sourced (a verbatim quote
//   supports it: an audit grade of confirmed, an addition's or a correction's receipts, a generated entry's
//   receipts marked as stating the whole field (D10), a receipted link),
//   formal (Mathlib states it: an exact link covering the whole field or naming the invariant, or a general
//   link whose premise field is itself formal; or lean/ proves it: an exact claim in mapfill/lean.js naming the
//   invariant, or the whole-field claims, all proved according to lean/AUDIT.json, over receipted definitions). A
//   field of the fill review read again under the strict rule takes the strict reading's verdict (strictReadings).
//   A D10 field on which the two merged rounds' readings conflict (e.conflicts) is unchecked until a receipt
//   settles it or Mathlib states it whole. A relation between invariants passes evidence along at the
//   weaker of the claim's level and the relation's (receipts: sourced; a definitional basis: formal).
// Invariant: read-only. A level summarizes recorded evidence; it is never raised by argument alone.
import { createRequire } from "node:module";
import { status as leanStatus } from "./lean.mjs";

const require = createRequire(import.meta.url);
export const LEVELS = ["contradicted", "unsupported", "unchecked", "imprecise", "sourced", "formal"];
const RANK = { contradicted: 0, unsupported: 1, unchecked: 1, imprecise: 2, sourced: 3, formal: 4 };
export const rank = (l) => RANK[l];
export const weaker = (a, b) => (rank(a) <= rank(b) ? a : b);
const stronger = (a, b) => (rank(a) >= rank(b) ? a : b);
const FROM_GRADE = { wrong: "contradicted", unsupported: "unsupported", imprecise: "imprecise", confirmed: "sourced" };

// The strict second reading of the fill review (audit/strict/, scripts/strict.mjs): the blind sample's grades (a grade made
// after a new source was windowed, where there is one) and the targeted sweep's. Under the strict rule [ruling: operator,
// 2026-11-13] a field read again takes the second reading's verdict, upward or downward; a home's reading covers every
// entry the home fills. Returns a Map "id.field" to verdict.
export function strictReadings(REVIEW = require("../audit/fill-review-0_1.js").REVIEW) {
  const out = new Map();
  const sample = require("../audit/strict/sample-0_2.json"), reading = require("../audit/strict/reading-0_2.js").READING, sweep = require("../audit/strict/sweep-0_2.js").SWEEP;
  const covers = Object.fromEntries(REVIEW.map((g) => [g.id, [g.id, ...(g.covers || [])]]));
  const set = (id, f, v) => { for (const x of covers[id] || [id]) out.set(`${x}.${f}`, v); };
  for (const it of sample.items) { const g = reading.grades[it.id]; if (g) set(it.entry, it.field, (g.fetched || g).verdict); }
  for (const [k, g] of Object.entries(sweep.grades)) { const [id, f] = k.split("."); set(id, f, g.verdict); }
  return out;
}

export function evidence(P) {
  const REVIEW = require("../audit/fill-review-0_1.js").REVIEW;
  const grades = Object.fromEntries([...require("../audit/grades-0_1.js").GRADES, ...require("../audit/targeted-0_1.js").TARGETED, ...REVIEW.flatMap((g) => [g, ...(g.covers || []).map((id) => ({ ...g, id }))]), ...require("../audit/landed-review-0_1.js").REVIEW].map((g) => [g.id, g]));
  const strict = strictReadings(REVIEW);
  const links = P.formal.links, V = P.vocabulary;
  const LA = leanStatus(), LC = require("../mapfill/lean.js").CLAIMS;
  const proved = (c) => LA?.decls?.[c.decl]?.status === "proved";
  const field = (e, f) => {
    const basis = [];
    const conflict = links.some((k) => k.entry === e.id && k.field === f && k.match === "conflicts");
    // A resolved misalignment flag realigns the content to the name, so the name's misalignment grade is superseded.
    const corrected = (e.corrected || []).includes(f) || (f === "name" && !!e.flagResolved);
    let level = "unchecked";
    if (e.origin === "added") { level = "sourced"; basis.push("addition receipts"); }
    // A generated entry's field is sourced when its round's receipts marked "field" together state the whole field.
    if (e.origin === "generated" && (e.receipts || []).some((r) => r.field === f && r.states === "field")) { level = "sourced"; basis.push("round receipts stating the field"); }
    const st = strict.get(`${e.id}.${f}`);
    const g = st ? { verdict: st } : grades[e.id]?.fields?.[f];
    if (st) basis.push("strict reading");
    if (corrected) { level = "sourced"; basis.push("correction receipts"); }
    else if (g) { level = e.origin === "added" ? stronger(level, FROM_GRADE[g.verdict]) : FROM_GRADE[g.verdict]; basis.push(`audit: ${g.verdict}`); if (g.verdict === "wrong") level = "contradicted"; }
    if (conflict && !corrected) { level = "contradicted"; basis.push("Mathlib conflict"); }
    if (level !== "contradicted") for (const k of links.filter((k) => k.entry === e.id && k.field === f && k.whole && k.match === "exact")) { level = "formal"; basis.push(`Mathlib ${k.decl}`); }
    const whole = LC.filter((c) => c.entry === e.id && c.field === f && c.whole);
    if (level !== "contradicted" && whole.length && whole.every(proved)) { level = "formal"; basis.push(...whole.map((c) => `Lean ${c.decl}`)); }
    const open = (e.conflicts || []).filter((c) => c.field === f && !c.settledBy);
    if (open.length && level !== "formal" && level !== "contradicted") { level = "unchecked"; basis.push("the merged rounds' readings conflict"); }
    return { level, basis };
  };
  const claim = (e, f, inv) => {
    const basis = [];
    const ls = V.LINKS.filter((l) => l.entry === e.id && l.field === f && l.invariant === inv);
    let level = ls.some((l) => l.receipts) ? "sourced" : null;
    if (level) basis.push("receipted link");
    if (ls.some((l) => !l.receipts)) { const fe = field(e, f); level = level ? stronger(level, fe.level) : fe.level; basis.push(`field ${f}: ${fe.level}`); }
    if (!level) level = "unchecked";
    for (const k of links.filter((k) => k.entry === e.id && k.field === f && k.invariant === inv)) {
      if (k.match === "conflicts") { level = "contradicted"; basis.push(`Mathlib conflict ${k.decl}`); break; }
      if (k.match === "exact") { level = "formal"; basis.push(`Mathlib ${k.decl}`); }
      if (k.match === "general" && k.premise) { const pe = field(e, k.premise).level, l = weaker("formal", pe); if (rank(l) > rank(level)) { level = l; } basis.push(`Mathlib ${k.decl} given ${k.premise} (${pe})`); }
    }
    if (level !== "contradicted") for (const c of LC.filter((c) => c.entry === e.id && c.field === f && c.invariant === inv && c.match === "exact" && proved(c))) { level = "formal"; basis.push(`Lean ${c.decl}`); }
    return { level, basis };
  };
  const relation = (r) => (r.receipts?.length ? "sourced" : "formal");
  return { field, claim, relation, grades };
}
