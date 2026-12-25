// Role: the build. Generates the published forms of the map from its sources: map.json (every entry,
//   machine-readable), domains/*.md (readable), audit.json (grades), README.md (the design),
//   STATUS.md (what the data holds, dated by the commit built from), MANIFEST.json and SHA256SUMS.
// Contract: `node scripts/build.mjs` writes them; `--check` fails if any differs from what would be written
//   (the commit stamp aside). Sources: source/math_map.md, mapfill/, audit/, excerpts/. Exports build(),
//   relationOf(iso) (the landed ISO / DEP / CS field as a relation) and clustersOf(entries).
//   Hypothesis rows (mapfill/predicates.js) go on each entry as hypotheses and hypothesisCounterexamples, each
//   row with its evidence level; the predicate vocabulary and implications go in map.json under predicates. Other names
//   (mapfill/othernames.js) go on an entry as otherNames { names, grade: authored, use: finding only }, apart from its fields.
// Invariant: generated files are never edited by hand.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, anchorable } from "./mathmap.mjs";
import { evidence, LEVELS, strictReadings } from "./evidence.mjs";
import { status as leanStatus } from "./lean.mjs";
import { leads as misalignLeads } from "./misalign.mjs";
import { forEntry as hypothesisRows, data as predicateData } from "./predicates.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const sha = (t) => createHash("sha256").update(t).digest("hex");

// Trust tiers, strongest evidence first: flagged (known wrong), audited (graded field by field against
// sources; its worst verdict is given), receipted (an addition, every claim quoted), landed (as written),
// authored (a fill, unreviewed), generated (a graded generation round's design contract, unreviewed field by
// field). Links to Mathlib (mapfill/formal.js) are a separate axis, reported per claim.
const FIELDS6 = ["name", "description", "input", "output", "preserved", "broken"];
const ROUTE_FIELDS = ["statement", "hypotheses", "status"];
const worst = (g) => { const vs = FIELDS6.map((f) => g.fields[f].verdict); return vs.includes("wrong") ? "wrong" : vs.includes("imprecise") ? "imprecise" : vs.every((v) => v === "confirmed") ? "confirmed" : "partly unsupported"; };

// The landed ISO / DEP / CS field, three parts: an isomorphism cluster (with a note), a departure note, and a clone
// status. "- / - / Unlinked" says nothing and is dropped; a field that is not three parts is kept whole as a note.
// Landed text, unchecked like every landed field.
export function relationOf(iso) {
  const t = (iso || "").trim();
  if (!t || t === "- / - / Unlinked") return null;
  const parts = t.split(" / ");
  if (parts.length !== 3) return { note: t };
  const v = (x) => (x.trim() === "-" ? null : x.trim());
  const [i, departure, cloneStatus] = parts.map(v);
  const r = {};
  if (i) { const m = i.match(/^(ISO-[A-Z0-9-]+?)(?:\s*\((.*)\))?$/); r.cluster = m ? m[1] : null; if (m?.[2]) r.clusterNote = m[2]; if (!m) r.iso = i; }
  if (departure) r.departure = departure;
  if (cloneStatus && cloneStatus !== "Unlinked") r.cloneStatus = cloneStatus;
  return Object.keys(r).length ? r : null;
}

// Isomorphism clusters: every cluster id the entries name, with its members, and the landed cluster index's row where
// the map has one (Domain 1 only). The index text is landed and unchecked.
export function clustersOf(entries) {
  const src = readFileSync(join(ROOT, "source/math_map.md"), "utf8");
  const at = src.indexOf("## ISOMORPHISM CLUSTER INDEX"), end = src.indexOf("\n## ", at + 5);
  const index = {};
  if (at >= 0) {
    const block = src.slice(at, end < 0 ? undefined : end);
    let head = null;
    for (const line of block.split("\n")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (cells[0] === "Cluster ID") { head = cells; continue; }
      if (head && /^ISO-/.test(cells[0] || "")) index[cells[0]] = Object.fromEntries(head.slice(1).map((h, k) => [h.replace(/^Domain 1 Entry$/, "entries").replace(/^Entries$/, "entries").replace(/^Cross-Domain Partners$/, "partners").toLowerCase(), cells[k + 1]]));
    }
  }
  const out = {};
  for (const e of entries) if (e.relation?.cluster) (out[e.relation.cluster] ||= { members: [] }).members.push(e.id);
  for (const [id, row] of Object.entries(index)) (out[id] ||= { members: [] }).index = row;
  return Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
}

export function build() {
  const P = parse();
  const gradeOf = Object.fromEntries([...require("../audit/grades-0_1.js").GRADES, ...require("../audit/targeted-0_1.js").TARGETED, ...require("../audit/fill-review-0_1.js").REVIEW.flatMap((g) => [g, ...(g.covers || []).map((id) => ({ ...g, id }))]), ...require("../audit/landed-review-0_1.js").REVIEW].map((g) => [g.id, g]));
  const grades = Object.fromEntries(Object.entries(gradeOf).map(([id, g]) => [id, worst(g)]));
  const E = evidence(P);
  const { CLAIMS: LC, DEFS: LD } = require("../mapfill/lean.js"), LA = leanStatus();
  const leanSrc = readdirSync(join(ROOT, "lean/MathMap")).filter((f) => f.endsWith(".lean")).map((f) => [`lean/MathMap/${f}`, readFileSync(join(ROOT, "lean/MathMap", f), "utf8")]);
  const leanFile = (decl) => { const short = decl.split(".").pop(); return leanSrc.find(([, t]) => new RegExp(`^(theorem|def|structure|abbrev)\\s+(\\S+\\.)?${short.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "m").test(t))?.[0] ?? null; };
  const commit = (() => { try { return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT }).toString().trim(); } catch { return "unknown"; } })();
  const HY = hypothesisRows(P, E), PD = predicateData();
  const ANDROID = require("../mapfill/android.js");
  const NIXOS = require("../mapfill/nixos.js");
  const ON = new Map(require("../mapfill/othernames.js").OTHER_NAMES.map((o) => [o.id, o.names]));
  const entries = P.entries.map((e) => {
    const o = { id: e.id, domain: e.domain, name: e.name, kind: e.kind, tags: e.tags, description: e.description,
      input: e.input, output: e.output, preserved: e.preserved, broken: e.broken, complexity: e.complexity || null,
      status: e.status || null, origin: e.origin, anchorable: anchorable(e) };
    if (e.reading) o.reading = e.reading;
    const rel = relationOf(e.iso);
    if (rel) o.relation = rel;
    if (e.unknown) o.unknown = true;
    if (e.flag) o.flag = { kind: e.flag.kind, evidence: e.flag.evidence };
    if (e.pointer) o.landedAs = e.pointer;
    if (e.receipts) o.receipts = e.receipts.map((r) => ({ ...(r.field ? { field: r.field, states: r.states, round: r.round, ...(r.source ? { source: r.source, locator: r.locator } : {}), ...(r.against ? { against: r.against } : {}) } : {}), file: r.file, quote: r.quote }));
    // A statement-bearing generated entry (D10, mapfill/d10-abc.js): its statement, hypotheses, known status,
    // relations, sources and obstacle, the merge's provenance, and evidence for the three claim fields.
    if (e.origin === "generated" && "statement" in e) o.route = { status: e.knownStatus, statement: e.statement, hypotheses: e.hypotheses, relations: e.relations, sources: e.sources,
      ...(e.unsourced ? { unsourced: e.unsourced } : {}), ...(e.obstacle ? { obstacle: e.obstacle } : {}), round: e.round, from: e.from, kept: e.kept, basis: e.basis, fieldFrom: e.fieldFrom,
      ...(e.otherReading ? { otherReading: e.otherReading } : {}), ...(e.conflicts ? { conflicts: e.conflicts } : {}), ...(e.relationText ? { relationText: e.relationText } : {}),
      evidence: Object.fromEntries(ROUTE_FIELDS.map((f) => [f, E.field(e, f).level])) };
    if (e.invariants) o.invariants = e.invariants;
    if (e.actsOn) o.actsOn = e.actsOn;
    if (e.facets?.length > 1) o.facets = e.facets;
    const ab = ANDROID.BINDINGS.filter((b) => b.entry === e.id);
    if (ab.length) o.android = { tag: ANDROID.PIN.tag, bindings: ab.map((b) => ({ api: b.api, path: b.path, platformAssurance: b.platformAssurance, contractAssurance: b.contractAssurance, breaks: b.breaks, note: b.note })) };
    const nb = NIXOS.BINDINGS.filter((b) => b.entry === e.id);
    if (nb.length) o.nixos = { nixpkgs: NIXOS.PIN.nixpkgs, bindings: nb.map((b) => ({ variant: b.variant, mechanism: b.mechanism, options: b.nixosOptions, path: b.path, platformAssurance: b.platformAssurance, contractAssurance: b.contractAssurance, breaks: b.breaks, verdict: b.verdict, note: b.note })) };
    o.evidence = Object.fromEntries(FIELDS6.map((f) => [f, E.field(e, f).level]));
    if (e.invariants) o.claims = ["preserved", "broken", "output"].flatMap((f) => e.invariants[f].map((v) => ({ field: f, invariant: v, ...E.claim(e, f, v) })));
    if (e.corrected) o.corrected = { fields: e.corrected, landed: e.landedFields, reason: e.correction.reason, receipts: e.correction.receipts };
    if (e.flagResolved) o.flagResolved = { kind: e.flagResolved.kind, evidence: e.flagResolved.evidence };
    const lc = LC.filter((c) => c.entry === e.id);
    if (lc.length) o.lean = lc.map((c) => ({ field: c.field, decl: c.decl, match: c.match, status: LA?.decls?.[c.decl]?.status ?? "unaudited", ...(c.invariant ? { invariant: c.invariant } : {}), ...(c.whole ? { whole: true } : {}), note: c.note, file: leanFile(c.decl) }));
    if (e.formal) o.formal = e.formal.map((k) => ({ ...k, url: `https://github.com/leanprover-community/mathlib4/blob/${P.formal.mathlib.commit}/${k.file}` }));
    if (e.conditions) { o.conditions = e.conditions; o.counterexamples = e.counterexamples; o.conditionReceipts = e.conditionReceipts; }
    if (HY.rows[e.id]) o.hypotheses = HY.rows[e.id];
    if (HY.cx[e.id]) o.hypothesisCounterexamples = HY.cx[e.id];
    // Other names (mapfill/othernames.js): for finding only, never merged into a field and never a claim (ms1).
    if (ON.has(e.id)) o.otherNames = { names: ON.get(e.id), grade: "authored", use: "finding only" };
    const g = grades[e.id];
    o.tier = e.flag ? "flagged" : e.flagResolved ? "receipted" : g ? "audited" : e.origin === "added" ? "receipted" : e.origin === "fill" ? "authored" : e.origin === "generated" ? "generated" : "landed";
    if (g) { o.auditVerdict = e.corrected ? worst({ fields: Object.fromEntries(FIELDS6.map((f) => [f, e.corrected.includes(f) || (f === "name" && e.flagResolved) ? { verdict: "confirmed" } : gradeOf[e.id].fields[f]])) }) : g; if (e.corrected) o.landedAuditVerdict = g; }
    return o;
  });
  const { GRADES } = require("../audit/grades-0_1.js");
  const { TARGETED } = require("../audit/targeted-0_1.js");
  const audit = { sample: { seed: 20260929, note: "A fixed stratified random sample, graded field by field against cited sources.", grades: GRADES },
    targeted: TARGETED, fillReview: require("../audit/fill-review-0_1.js").REVIEW, landedReview: require("../audit/landed-review-0_1.js").REVIEW };
  const files = {};
  const map = { about: "A typed map of mathematical transformations: input, output, preserved and broken invariants, functional tags. Landed entries, an authored fill layer, and receipted additions; every entry states its origin.",
    builtFrom: { commit }, domains: P.domains, vocabulary: P.vocab, domainTags: P.addedTags, invariants: { carriers: P.vocabulary.CARRIERS, terms: P.vocabulary.INVARIANTS, relations: P.vocabulary.RELATIONS, receiptedLinks: P.vocabulary.LINKS.filter((l) => l.receipts) },
    origins: { map: "as landed", fill: "authored from standard mathematics, not reviewed against sources", "clone:<id>": "a pointer resolved to its home entry", added: "an entry the map lacked, each claim receipted by a verbatim quote (receipts)", generated: "an entry from a graded generation round, its claims unchecked unless a round receipt states the whole field (route, for D10)" },
    counts: { entries: entries.length, anchorable: entries.filter((e) => e.anchorable).length, byOrigin: entries.reduce((a, e) => { const k = e.origin.startsWith("clone:") ? "clone" : e.origin; a[k] = (a[k] || 0) + 1; return a; }, {}),
      byTier: entries.reduce((a, e) => { a[e.tier] = (a[e.tier] || 0) + 1; return a; }, {}), withConditions: entries.filter((e) => e.conditions).length, corrected: entries.filter((e) => e.corrected).length,
      fieldEvidence: Object.fromEntries(LEVELS.map((l) => [l, entries.reduce((n, e) => n + FIELDS6.filter((f) => e.evidence[f] === l).length, 0)])),
      routeFieldEvidence: Object.fromEntries(LEVELS.map((l) => [l, entries.reduce((n, e) => n + (e.route ? ROUTE_FIELDS.filter((f) => e.route.evidence[f] === l).length : 0), 0)])),
      lean: { toolchain: LA?.toolchain, claims: LC.length, entries: new Set(LC.map((c) => c.entry)).size, definitions: LD.length,
        proved: LC.filter((c) => LA?.decls?.[c.decl]?.status === "proved").length, stated: LC.filter((c) => LA?.decls?.[c.decl]?.status === "stated").length },
      claimEvidence: Object.fromEntries(LEVELS.map((l) => [l, entries.reduce((n, e) => n + (e.claims || []).filter((c) => c.level === l).length, 0)])),
      hypotheses: { predicates: PD.PREDICATES.length, rows: PD.HYPOTHESES.length, entries: Object.keys(HY.rows).length, implications: PD.IMPLIES.length, counterexamples: PD.COUNTEREXAMPLES.length, held: PD.HELD.length,
        byRole: Object.fromEntries(["requires", "establishes", "keeps", "destroys", "silent"].map((role) => [role, PD.HYPOTHESES.filter((r) => r.role === role).length])),
        byEvidence: Object.fromEntries(LEVELS.map((l) => [l, Object.values(HY.rows).flat().filter((r) => r.evidence === l).length]).filter(([, n]) => n)) },
      formal: { mathlibCommit: P.formal.mathlib.commit, entries: entries.filter((e) => e.formal).length, links: P.formal.links.length,
        byMatch: P.formal.links.reduce((a, k) => { a[k.match] = (a[k.match] || 0) + 1; return a; }, {}) } },
    predicates: { terms: PD.PREDICATES, implications: HY.implications },
    clusters: clustersOf(entries),
    entries: entries.map((e) => e.receipts ? e : e) };
  files["map.json"] = JSON.stringify(map, null, 1) + "\n";
  files["audit.json"] = JSON.stringify(audit, null, 1) + "\n";
  for (const d of Object.keys(P.domains)) {
    const L = [`# ${d}: ${P.domains[d].name}`, "", `Built from commit ${commit}. Origins: map (as landed), fill (authored, unreviewed), clone:<id> (resolved pointer), added (receipted), generated (a graded generation round's design contract).`, ""];
    for (const e of entries.filter((x) => x.domain === d)) {
      L.push(`## ${e.id} ${e.name}`, "", `*${e.kind}; ${e.tags.join(", ")}; origin: ${e.origin}; tier: ${e.tier}${e.auditVerdict ? ` (${e.auditVerdict})` : ""}${e.flag ? `; flagged: ${e.flag.kind}` : ""}*`, "", e.description, "",
        `- input: ${e.input ?? "-"}`, `- output: ${e.output ?? "-"}`, `- preserved: ${e.preserved ?? "-"}`, `- broken: ${e.broken ?? "-"}`, `- complexity: ${e.complexity ?? "-"}`);
      if (e.actsOn) L.push(`- acts on: ${e.actsOn.input.join(", ")} to ${e.actsOn.output.join(", ")}`);
      if (e.invariants) L.push(`- named invariants: preserved ${e.invariants.preserved.join(", ") || "none"}; broken ${e.invariants.broken.join(", ") || "none"}${e.invariants.output.length ? `; produced ${e.invariants.output.join(", ")}` : ""}`);
      L.push(`- evidence: ${FIELDS6.map((f) => `${f} ${e.evidence[f]}`).join(", ")}`);
      if (e.corrected) L.push(`- corrected: ${e.corrected.fields.join(", ")}. ${e.corrected.reason} Landed: ${e.corrected.fields.map((f) => `${f} "${e.corrected.landed[f]}"`).join("; ")}.`);
      if (e.conditions) L.push(`- conditions: ${e.conditions}`);
      for (const k of e.lean || []) L.push(`- Lean (${k.match}, ${k.status}, on ${k.field}${k.invariant ? `: ${k.invariant}` : ""}): \`${k.decl}\` in \`${k.file}\`. ${k.note}`);
      for (const k of e.formal || []) L.push(`- Mathlib (${k.match}, on ${k.field}): [\`${k.decl}\`](${k.url})${k.twin ? `, with its additive twin \`${k.twin}\`` : ""}. ${k.note}`);
      for (const k of e.counterexamples || []) L.push(`- counterexample: ${k.case}`);
      if (e.hypotheses) L.push(`- hypotheses: ${["requires", "establishes", "keeps", "destroys", "silent"].map((role) => [role === "silent" ? "silent on" : role, e.hypotheses.filter((r) => r.role === role)]).filter(([, rs]) => rs.length).map(([role, rs]) => `${role} ${rs.map((r) => `${r.predicate} [${r.evidence}]${r.claim ? ` (for "${r.claim.phrase}")` : ""}`).join(", ")}`).join("; ")}`);
      for (const k of e.hypothesisCounterexamples || []) L.push(`- without ${k.drops}: ${k.witness}`);
      if (e.relation) L.push(`- relation (landed, unchecked): ${[e.relation.cluster && `cluster ${e.relation.cluster}${e.relation.clusterNote ? ` (${e.relation.clusterNote})` : ""}`, e.relation.iso, e.relation.departure && `departure: ${e.relation.departure}`, e.relation.cloneStatus, e.relation.note].filter(Boolean).join("; ")}`);
      if (e.reading) L.push(`- reading: ${e.reading}`);
      if (e.route) {
        const R = e.route;
        L.push(`- status: ${R.status}`, `- statement: ${R.statement}`, `- hypotheses: ${R.hypotheses}`);
        if (R.obstacle) L.push(`- obstacle: ${R.obstacle}`);
        L.push(`- route evidence: ${Object.entries(R.evidence).map(([f, l]) => `${f} ${l}`).join(", ")}`);
        L.push(`- merged (${R.round}) from ${Object.entries(R.from).map(([r, id]) => `${r} ${id}`).join(" and ")}; text kept from ${R.kept}${Object.keys(R.from).length > 1 ? `, ${R.basis}` : ""}`);
        for (const c of R.conflicts || []) L.push(`- conflict on ${c.field}${c.settledBy ? ` (settled by ${c.settledBy})` : " (unsettled; the field stays unchecked)"}: ${c.note}`);
        if (R.otherReading) for (const [f, t] of Object.entries(R.otherReading.fields)) L.push(`- other reading (${R.otherReading.round} ${R.otherReading.id}, ${f}): ${t}`);
        if (R.relations.length) L.push(`- relations: ${R.relations.map((r) => `${r.kind} ${r.to}`).join("; ")}`);
        if (R.relationText) L.push(`- relation prose (ABC-ROUTES-001, ids renumbered): ${R.relationText}`);
        for (const s of R.sources) L.push(`- source (${s.check}): ${s.cite}; at ${s.at} [${s.ref}]`);
        if (R.unsourced) L.push(`- sources: none (${R.unsourced})`);
      }
      if (e.receipts) for (const r of e.receipts) L.push(`- receipt${r.field ? ` (${r.field}, ${r.states === "field" ? "states the field" : "states part"}${r.against ? `, written against ${r.against}'s reading` : ""}; ${r.round}${r.source ? `, ${r.source} ${r.locator}` : ""})` : ""} (${r.file}): "${r.quote}"`);
      L.push("");
    }
    files[`domains/${d}.md`] = L.join("\n");
  }
  // README.md is the design and stays timeless: no counts, pins or dates. Everything that changes with the data
  // goes in STATUS.md below, derived from the same build.
  // The "Where this fits" section between the layers markers is written by Repo-Infrastructure's
  // tools/readme-layers.mjs, not here: the build keeps whatever the README holds there.
  const layersBlock = (() => {
    try { const m = readFileSync(join(ROOT, "README.md"), "utf8").match(/<!-- layers:begin -->[\s\S]*?<!-- layers:end -->/); return m ? [m[0], ""] : []; } catch { return []; }
  })();
  files["README.md"] = [
    "# Math map", "",
    "A typed map of mathematical transformations. Each entry gives an operation's input, output, preserved invariants and broken invariants, with functional tags from a controlled vocabulary. Every entry states where its content came from and how far it has been checked, and every field carries its own evidence level, so a use of the map can go only as far as its evidence does. Chains of entries compose: a checker reports whether each join fits, which invariants survive, and the weakest claim the chain rests on.", "",
    ...layersBlock,
    "The machinery is general. The map is data: a landed source kept verbatim, an overlay that fills, corrects, adds and links it, and audit grades. Domains, entries, invariants and their bindings to platforms are rows in that data; the parser, evidence levels, composition checker, build and query tools work over whatever rows are there. One domain, systems and effects, holds operation contracts for software that the same checker composes, with bindings to platform primitives.", "",
    "What is in the map, as counts derived from its data, is in [`STATUS.md`](STATUS.md), regenerated by the build. The fill layer's design is [`mapfill/README.md`](mapfill/README.md).", "",
    "## Two worked examples",
    "",
    "**Find an operation.** Which group-theory operations take a quotient?",
    "",
    "```",
    "$ node scripts/mathmap.mjs --text quotient --domain D4 --limit 2",
    "9 match(es), showing 2",
    "D4-010 Abelianization [Transformer; projection]",
    "  Maps group G to G/[G,G]. Kills commutator subgroup.",
    "D4-280 Outer automorphism group operation [Transformer; projection]",
    "  Out(G) = Aut(G)/Inn(G). Quotient of automorphisms by inner automorphisms.",
    "```",
    "",
    "Each hit gives the operation's id, its role and tags, and what it does; `--full` adds the input, output and invariants with their evidence.",
    "",
    "**Compose a chain.** Blow a surface down along a (-1)-curve, then blow it back up: what survives?",
    "",
    "```",
    "$ node scripts/compose.mjs --chain D2-118,D2-117",
    "Chain: D2-118 Blowing Down, then D2-117 Blow-up",
    "  join D2-118 to D2-117: match [sourced: weakest D2-118 output]",
    "  survives: Birational type [sourced: weakest D2-118 preserved]",
    "  restored: Presence of the exceptional divisor (broken at step 1, produced again at step 2 by D2-117) [sourced: weakest D2-118 broken]",
    "  survives: Function field [sourced: weakest D2-118 preserved]",
    "  broken at step 2 (D2-117): Local structure at the center; the map is silent on it before that at D2-118 [sourced: weakest D2-117 broken]",
    "  hypotheses, nothing given: unknown",
    "    unknown at step 1 (D2-118): smooth-projective-surface (not given) [sourced]",
    "    unknown at step 1 (D2-118): minus-one-curve (not given) [sourced]",
    "    no rows yet for D2-117: a step without rows carries nothing forward (silence, never an absence of hypotheses)",
    "  weakest link: sourced (Birational type, survives; step 1, D2-118 preserved)",
    "```",
    "",
    "The birational type and the function field survive the round trip. The exceptional divisor is lost at the first step and made again at the second. Local structure at the center breaks at the blow-up, and the map says nothing about it at the blow-down, so that is reported rather than assumed. The blow-down's hypotheses (a smooth projective surface, a (-1)-curve) were not supplied, so they are unknown, and the whole chain rests on nothing weaker than sourced claims.",
    "",
    "## Origins", "",
    "Every entry states where its content comes from:", "",
    "- **map**: as written in the landed map (`source/math_map.md`, verbatim).",
    "- **fill**: authored from standard mathematics for entries the landed map left as names or broken pointers. Not reviewed against sources.",
    "- **clone:<id>**: the landed entry pointed at another entry; the pointer is resolved.",
    "- **added**: an entry the landed map lacked. Every weight-bearing claim is receipted by a verbatim quote in `excerpts/`.",
    "- **generated**: a design contract from a graded generation round (`mapfill/generated.js`), landed at its own tier with the round recorded.", "",
    "## Trust tiers", "",
    "Each entry carries a tier, strongest evidence first: **flagged** (known wrong, withheld from use), **audited** (graded field by field against cited sources; the worst verdict is shown), **receipted** (an addition whose every claim is quoted), **landed** (as written, not reviewed), **authored** (a fill, not reviewed), **generated** (from a graded generation round, not reviewed field by field; its claims start unchecked). A stronger tier is earned by evidence, never assigned. A flag withholds an entry from use and never rewrites it.", "",
    "Entries may also carry **conditions** (the hypotheses their claims need) and **counterexamples**, each receipted like an addition (`mapfill/conditions.js`).", "",
    "A condition is prose; a **hypothesis row** is the same thing in a form a chain can be checked against (`mapfill/predicates.js`). Over a declared vocabulary of predicates (compact, sigma-finite, a domain), a row says an entry requires a predicate of its input, or establishes, keeps or destroys it in its output, with one receipt: a verbatim window, a Mathlib declaration the entry is linked to, or the entry's own words, pinned by a hash of the field so that a changed field makes its rows stale. Implications among predicates carry holding forward and destruction backward. `scripts/compose.mjs` judges each step's requirements along a chain (met, unknown or violated), given what the caller says holds on entry (`--given`), and prints a counterexample beside the requirement it answers. The verdict is reported and changes nothing unless the caller asks (`--require-hypotheses` makes a violated requirement a failure; unknown stays a warning). Rows cover few entries, and a step without rows carries nothing forward: silence, never an absence of hypotheses.", "",
    "## Platform bindings", "",
    "Entries of the systems domain can be bound to the platform primitives that would realize them: Android APIs (`mapfill/android.js`) and NixOS options, systemd unit settings and kernel features (`mapfill/nixos.js`), each at a pinned source release. A binding grades the platform primitive and the whole contract separately (enforced, monitored, unknown, not observable) and cites hashed source files. Bindings are generated claims from a graded round; none is a device or host test.", "",
    "`scripts/export-guardians.mjs` exports the systems entries as tool specifications for Guardians (github.com/metareflection/guardians, MIT), and a policy (`--source ID=label --forbid label`) as its taint rules, so an existing checker verifies agent workflows against the map's contracts. Relational and hyperproperty invariants and flows through branching stay outside it.", "",
    "## Named invariants and composition", "",
    "Free-text fields say what an entry preserves and breaks; `mapfill/invariants.js` names those invariants, with the relations between them, gives each a carrier (the kind of object that has it), records what kinds of object each linked entry takes and returns, and links entries to invariants. Each link is justified by a phrase in the entry's own field or, where the entry is silent, by a receipted quote with a note. The vocabulary grows by use.", "",
    "`node scripts/compose.mjs --chain D2-118,D2-117` reports, for a chain of entries applied in order, whether each join fits (match, narrowing, partial: an input the previous step does not supply, or mismatch: an unstated conversion), and which invariants survive, break, are restored or created, judged only at the steps that act on their carrier. A step's input kinds are joint operands, and an implication between invariants carries claims only when it relates preservation itself. Silence means the map does not say; the invariant is then reported as unknown.", "",
    "## Evidence per claim", "",
    "Every field of every entry, and every named-invariant claim, carries an evidence level, weakest first: **contradicted** (a check found it wrong and it is not yet corrected), **unsupported** (checked; no source supports it), **unchecked** (never checked), **imprecise** (right idea, a detail wrong), **sourced** (a verbatim quote supports it), **formal** (Mathlib or this repository's Lean project states it). `scripts/evidence.mjs` computes them from the audit grades, receipts, corrections and formal links; a fill-review field read again under the strict rule (`audit/strict/`) takes that reading's verdict. The composition checker reports, for every result and join of a chain, the weakest claim it rests on and where it is, so verification can go where a chain is weakest.", "",
    "## Corrections", "",
    "`mapfill/corrections.js` replaces landed fields that a check found wrong or imprecise with receipted text; the landed text is kept on the entry (`corrected.landed`). A correction needs a prior finding (an audit grade, a flag, or a Mathlib conflict) and a receipt for every field it changes. Correcting every field of a flagged entry resolves the flag. The audit's error rates still describe the map as landed.", "",
    "## Formal links (Lean and Mathlib)", "",
    "`mapfill/formal.js` links entries to declarations in [Mathlib](https://github.com/leanprover-community/mathlib4) at a pinned commit. Each link names the field it bears on and grades the match: **exact** (Mathlib states the claim), **general** (Mathlib states something that implies it), **special** (a special case), **related** (a weaker or neighbouring result; the claim itself is not formalized), **ingredient** (the objects, not the claim), or **conflicts** (Mathlib's statement conflicts with the claim as written; the note says how). The declaration statements are quoted in `excerpts/mathlib-*.txt` with the hash of each file at the pin; `node scripts/formal.mjs --verify` refetches them. A link says Mathlib proves the quoted statement, which its CI type-checked at that commit; the grade of how it bears on the entry is a judgment, like an audit grade. `reports/FORMAL-QUEUE.md` lists unreviewed name matches still to be read, and `lean/WISHLIST.md` what the claims need from Mathlib and do not find there.", "",
    "`lean/` is a Lean 4 project on the same pinned Mathlib. It states and proves claims of entries that Mathlib does not cover, over definitions of its own. `mapfill/lean.js` registers each definition with receipts from its source and each claim with the entry, field and invariant it bears on. Whether a claim is proved or only stated is read from Lean itself: `node scripts/lean.mjs --audit` runs `#print axioms` (a proof that uses `sorry` is only stated) and lists the definitions each statement depends on, all of which must be receipted; the result is `lean/AUDIT.json`, which CI regenerates after `lake build` and compares. A proved exact claim makes its invariant claim, or its whole field, formal. To build: `cd lean && lake exe cache get && lake build`. [Formalization](https://github.com/A-Viable-Fork/Formalization), which owns the Lean toolchain `lean/` builds on, states entries' claims in Lean and sends back what an entry lacks, as notes in `docs/inbound/`.", "",
    "## Audit", "",
    "`audit.json` holds field-by-field grades (confirmed, imprecise, wrong, unsupported) against cited sources: a fixed random sample, kept for unbiased error rates, and targeted grades for entries chosen for use (composites) or for citation (entries with a Mathlib counterpart), kept out of the estimates. Entries found misaligned are flagged with their evidence (`mapfill/flags.js`).", "",
    "`scripts/misalign.mjs` lists every landed entry whose own content shares no significant word with its name, the shape of a row carrying a neighbour's content (`reports/MISALIGN.md`). A lead never flags: reading settles it, recorded in `mapfill/alignment.js` as aligned or held, and a misaligned one is flagged. A lead from a changed entry stays open until a sweep reads it.", "",
    "Beyond the sample, reviews grade whole populations field by field under the strict rule: a quoted window confirms a field only when it states the field's claim itself, every part of it. The authored fills were reviewed first and then read again under that rule (`reports/FILL-REVIEW.md`, `reports/STRICT-READING.md`); the landed entries follow domain by domain, D2 first (`reports/LANDED-REVIEW.md`). Blind rounds drawn from a seed measure agreement between readers. The Mathlib match grades have a blind second reader of their own (`reports/SECOND-READING.md`).", "",
    "## Relations", "",
    "The landed map's ISO / DEP / CS field is carried on each entry as `relation` (landed, unchecked): the isomorphism cluster the entry belongs to and a note on how, the departure (where this entry differs from its home or its partners), and the clone status. `map.json` lists the clusters with their members under `clusters`, with the landed cluster index's type and status where the map has one (Domain 1). Clone resolution reads the same field.", "",
    "## Toward the atlas", "",
    "The theory atlas is a collection of charts over a library of mathematics (dependency, typeclass, technique, functional specification), compatible where they overlap. This map is its functional-specification chart, and the landed relations carry a second chart, the isomorphism clusters, still unwalked. Other repositories read the map at a pinned commit and keep no copy of it.", "",
    "The schema survey (`docs/schema-survey-second/SURVEY.md`) ranks every kind of data the map could keep, judged against its consumers and the theory atlas, each verdict naming its basis: a pilot on real entries, a consumer's need, prior art, or generation alone. It lands them in order. Hypothesis rows came first. Next in its order: binder alignment, a lead report on hypotheses a Mathlib declaration states and an entry omits; a contract hash per entry, so a consumer that pins an entry learns when it changed; commuting squares, which carry intertwinings and commuting pairs, with receipts quoted or computed; inverses with the carrier they invert on; then charts as declared objects, transition maps between them with their conventions, and the cocycle check on overlaps, one region at a time from graphs, matroids and matrices. That last step is the theory atlas proper.", "",
    "Two rules wait for those rows. A rerunnable computation is evidence at its own level, **tested**, above imprecise and below sourced, and a failing run is contradicted. Evidence carried along a chain is capped at its weakest link unless the caller chooses otherwise. Both apply from the first square and the first transition.", "",
    "## Generation", "",
    "New content that is generated, by a model or by a script, lands only through a graded round. `generation/` holds one directory per round: its record, the generators' reports and its grading; `prompts/` holds the prompts that started them. Rounds so far design systems contracts and their platform bindings, turn the typed map's gaps into questions, extend the Mathlib ingest, and run computations under controls registered before the run. A round's entries carry origin generated and their round. When two rounds write the same domain independently, a merge round joins them: each entry keeps the round it came from and, where the two read a field differently, both readings.", "",
    "## Layout", "",
    "Sources, edited by hand and checked:", "",
    "- `source/math_map.md`: the map as landed, verbatim. `source/Category_Theory_Transformation_Enumeration.pdf`: the report the D7 names come from.",
    "- `mapfill/`: the fill layer (clone resolution, authored fills, missing homes, flags), the additions (`mapfill/additions.js`), conditions, the invariant vocabulary, and the Mathlib links (`mapfill/formal.js`). See `mapfill/README.md`.",
    "- `audit/`: the fixed sample, its grades, the targeted receipts, and the reviews with their strict and blind readings.",
    "- `excerpts/`: the verbatim windows that receipt the additions, each with its source URL and the hash of the page or PDF as fetched. Quoted for reference; the sources keep their own licences. `catalogue/papers.json` lists every paper the map cites and how deeply each was read (`reports/CATALOGUE.md`).",
    "- `lean/`: the Lean project; `lean/WISHLIST.md`, what the claims need from Mathlib.",
    "- `generation/` and `prompts/`: the generation rounds and the prompts that started them.",
    "- `docs/inbound/`: dated notes from other repositories, each a proposal verified before it lands. `docs/schema-survey/` and `docs/schema-survey-second/`: the schema surveys, with their readings, candidates, prior art and pilots.",
    "- `kit/`: the tool, guide and worked example for a map of one's own in another project, with or without this map beside it. `node scripts/make-kit.mjs --out FOLDER` writes the kit and, apart from it, this map's entries as a library; the gate compares its answers with this map's own checker.",
    "- `scripts/`: the parser and query tool (`mathmap.mjs`), the composition checker (`compose.mjs`), the hypothesis rows (`predicates.mjs`), the evidence levels (`evidence.mjs`), the Mathlib links (`formal.mjs`), the Lean gate (`lean.mjs`), the excerpt maker (`excerpt.mjs`), the MCP server (`mcp.mjs`), the Guardians export (`export-guardians.mjs`), the topology of the typed map (`topology.mjs`), the free typing pass (`type-lexicon.mjs`), the gap finder (`gaps.mjs`), the misalignment lead finder (`misalign.mjs`), the reviews (`audit.mjs`, `landed-review.mjs`, `strict.mjs`, `blind.mjs`), the paper catalogue (`catalogue.mjs`, `catalogue-import.mjs`), the deformation generator (`deform.mjs`: exact Lie algebra cohomology, integration and contraction, with its algebras and rounds in `deform-algebras.mjs`) and its rounds under pre-registered controls (`deform-history.mjs`, `deform-select.mjs`, `deform-select2.mjs`), this build (`build.mjs`), and the gate (`check-all.mjs`). Node 18 or later, no dependencies.",
    "- `.infra/`: the vendored copy of a private shared kit, pinned by `infra.lock.json` and configured by `infra.json`. `node .infra/run.mjs` runs its checks, and `check-all.mjs` runs it. `repo-map-manifest.json` describes every directory and every file that has no Role header.", "",
    "Generated by `node scripts/build.mjs`, never edited by hand:", "",
    `- \`map.json\`: every entry, machine-readable. \`domains/D1.md\` to \`domains/${Object.keys(P.domains).at(-1)}.md\`: the same, readable. \`audit.json\`: the grades with their quotes and sources.`,
    "- `README.md`, this design, and `STATUS.md`, what the map holds as counts from its data, dated by the commit it was built from.",
    "- `reports/`, each written by the script that names it in its header: data quality and error rates (`MATHMAP.md`, `AUDIT.md`), the reviews (`FILL-REVIEW.md`, `STRICT-READING.md`, `LANDED-REVIEW.md`, `SECOND-READING.md`), misalignment leads and how each was settled (`MISALIGN.md`), the typed map's shape (`TYPING.md`, `TOPOLOGY.md`, `GAPS.md`), the formal queue and the paper catalogue.",
    "- `MANIFEST.json` and `SHA256SUMS`: the source commit and file hashes, so an answer that cites this map can cite the exact version.", "",
    "Generated by `node .infra/tools/repo-map.mjs`: `REPO-MAP.md`, every directory and file with a one-line description, and the edges between files (imports, and paths a file names). The kit's `repomap` check fails when a file is undescribed or the map is stale.", "",
    "## Querying", "",
    "`node scripts/mathmap.mjs --text quotient --domain D4 --full` prints matching entries. Flags: `--id`, `--domain`, `--tag`, `--kind`, `--text`, `--origin`, `--stubs`, `--limit`, `--full`, `--landed`.", "",
    "## For language models (MCP)", "",
    "`scripts/mcp.mjs` serves the map over the Model Context Protocol on stdio, with no dependencies. Tools: `map_info`, `search_entries` (by text, domain, tag, kind, tier or named invariant), `get_entry`, `list_invariants` and `compose_chain`. Every answer carries the commit the map was built from, so a model's citation names an exact version. To add it to Claude Code: `claude mcp add math-map -- node /path/to/Math_Map/scripts/mcp.mjs`. Other clients take the same command in their server configuration:", "",
    "```json", "{ \"mcpServers\": { \"math-map\": { \"command\": \"node\", \"args\": [\"/path/to/Math_Map/scripts/mcp.mjs\"] } } }", "```", "",
    "## Licence", "",
    "The map's data (the landed map, the fill layer, additions, conditions, invariants, audit grades and generated files) is licensed under CC BY 4.0; the scripts are under the MIT licence. See `LICENSE`. The excerpts in `excerpts/` are short quotations from their sources, which keep their own licences (Wikipedia text is CC BY-SA; arXiv papers and the nLab under their authors' terms).", "",
    "## Contributing", "",
    "A change to a field needs evidence: an addition or a correction carries receipts (verbatim quotes in `excerpts/`), and a grade carries a quote from its cited source. `node scripts/check-all.mjs` must pass.", "",
  ].join("\n");
  // STATUS.md: what the map holds, derived from the data at the commit the build ran on. Dated by that commit.
  const A = require("../mapfill/android.js"), N = require("../mapfill/nixos.js"), FL = require("../mapfill/flags.js").FLAGS, ML = misalignLeads();
  const commitDate = (() => { try { return execFileSync("git", ["log", "-1", "--format=%cs", "HEAD"], { cwd: ROOT }).toString().trim(); } catch { return "unknown"; } })();
  const kv = (o) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(", ");
  const added = P.addedDomains.map((d) => `${d.id} (${d.name.toLowerCase()})`).join(", ");
  files["STATUS.md"] = [
    "# Status", "",
    `What the map holds against the design in \`README.md\`, as of ${commitDate} (built from commit ${commit}). Generated by \`node scripts/build.mjs\` from the data; never edited by hand.`, "",
    "## Entries", "",
    `${map.counts.entries} entries in ${Object.keys(P.domains).length} domains: the ${Object.keys(P.declared).length} the landed map declares, and ${added}, added in \`mapfill/domains.js\`. ${map.counts.anchorable} have full types and invariants.`, "",
    "| Axis | Counts |", "|---|---|",
    `| Origin | ${kv(map.counts.byOrigin)} |`,
    `| Tier | ${kv(map.counts.byTier)} |`,
    `| Field evidence | ${LEVELS.map((l) => `${l} ${map.counts.fieldEvidence[l]}`).join(", ")} |`,
    `| D10 claim fields (statement, hypotheses, status) | ${LEVELS.map((l) => `${l} ${map.counts.routeFieldEvidence[l]}`).join(", ")} |`,
    `| Invariant-claim evidence | ${LEVELS.map((l) => `${l} ${map.counts.claimEvidence[l]}`).join(", ")} |`, "",
    `Conditions: ${map.counts.withConditions} entries. Corrections: ${map.counts.corrected} entries. Flags: ${FL.length} recorded, ${entries.filter((e) => e.flagResolved).length} resolved by corrections, ${entries.filter((e) => e.flag).length} still withheld.`, "",
    `Named invariants: ${P.vocabulary.INVARIANTS.length} in the vocabulary, linked to ${new Set(P.vocabulary.LINKS.map((l) => l.entry)).size} entries.`, "",
    `Hypotheses: ${map.counts.hypotheses.rows} rows on ${map.counts.hypotheses.entries} entries over ${map.counts.hypotheses.predicates} predicates (${kv(map.counts.hypotheses.byRole)}; evidence ${kv(map.counts.hypotheses.byEvidence)}), ${map.counts.hypotheses.implications} implications, ${map.counts.hypotheses.counterexamples} counterexamples tied to the hypothesis they defeat (\`mapfill/predicates.js\`).`, "",
    `Relations (landed, unchecked): ${entries.filter((e) => e.relation).length} entries carry one; ${entries.filter((e) => e.relation?.cluster).length} name one of ${Object.keys(map.clusters).length} isomorphism clusters, ${entries.filter((e) => e.relation?.departure).length} a departure.`, "",
    "## Audit", "",
    `${GRADES.length} entries in the fixed random sample (seed ${audit.sample.seed}), ${TARGETED.length} targeted grades. Error rates are in \`reports/AUDIT.md\`.`, "",
    "## Formal links", "",
    `Mathlib pinned at \`${P.formal.mathlib.commit}\`: ${map.counts.formal.links} links on ${map.counts.formal.entries} entries (${kv(map.counts.formal.byMatch)}).`, "",
    `Lean (${map.counts.lean.toolchain}): ${map.counts.lean.claims} claims on ${map.counts.lean.entries} entries, ${map.counts.lean.proved} proved and ${map.counts.lean.stated} stated, over ${map.counts.lean.definitions} receipted definitions.`, "",
    "## Platform bindings", "",
    `Android: ${A.BINDINGS.length} bindings at AOSP \`${A.PIN.tag}\` (build ${A.PIN.buildId}), over ${A.SOURCES.length} hashed source files, from round ${A.PIN.round}.`, "",
    `NixOS: ${N.BINDINGS.length} bindings at nixpkgs \`${N.PIN.nixpkgs.slice(0, 7)}\` (${N.PIN.branch}, kernel ${N.PIN.kernel}, systemd ${N.PIN.systemd}), over ${N.SOURCES.length} hashed source files, from round ${N.PIN.round}.`, "",
    "## Owed", "",
    `- ${map.counts.byTier.authored ?? 0} authored fills and ${map.counts.byTier.generated ?? 0} generated entries not yet reviewed against sources; ${map.counts.fieldEvidence.unchecked} fields unchecked.`,
    `- ${map.counts.fieldEvidence.unsupported} fields unsupported and ${map.counts.fieldEvidence.imprecise} imprecise, awaiting a source or a correction.`,
    `- Misalignment leads: ${ML.filter((l) => l.state === "open").length} open, ${ML.filter((l) => l.state === "held").length} held (\`reports/MISALIGN.md\`).`,
    (() => { const R = require("../audit/fill-review-0_1.js").REVIEW, S = strictReadings(R), FF = ["name", "description", "input", "output", "preserved", "broken"];
      const n = R.filter((g) => g.batch <= 18).reduce((k, g) => k + FF.filter((f) => g.fields[f].verdict === "confirmed" && !S.has(`${g.id}.${f}`)).length, 0);
      return `- ${n} fill-review fields confirmed under the earlier rule and not yet read under the strict rule; the blind sample's rate puts roughly a third of them below confirmed (\`reports/STRICT-READING.md\`).`; })(),
    `- Hypothesis rows cover ${map.counts.hypotheses.entries} of ${map.counts.entries} entries; a chain through any other entry carries nothing forward. ${map.counts.hypotheses.held} rows of the first pilot are held, each with what would land it (\`mapfill/predicates.js\`, HELD).`,
    "- Unreviewed Mathlib name matches: `reports/FORMAL-QUEUE.md`. Notions Mathlib lacks: `lean/WISHLIST.md`.",
    "- No binding is a device or host test.", "",
  ].join("\n");
  const manifest = { builtFrom: commit, files: Object.fromEntries(Object.keys(files).sort().map((f) => [f, sha(files[f])])) };
  files["MANIFEST.json"] = JSON.stringify(manifest, null, 1) + "\n";
  files["SHA256SUMS"] = Object.entries(manifest.files).map(([f, h]) => `${h}  ${f}`).join("\n") + "\n";
  return files;
}


// The commit stamp names the commit the build ran on (the parent of the commit that carries the output),
// or "unknown" outside a git checkout; STATUS.md is dated by that commit. A freshness check ignores both.
const unstamp = (t) => t.replace(/as of \d{4}-\d{2}-\d{2}|as of unknown/g, "as of DATE").replace(/\b[0-9a-f]{64}\b/g, "HASH").replace(/\b[0-9a-f]{40}\b|\bunknown\b/g, "COMMIT");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = build();
  if (process.argv.includes("--check")) {
    const F = Object.entries(files).filter(([f, t]) => !existsSync(join(ROOT, f)) || unstamp(readFileSync(join(ROOT, f), "utf8")) !== unstamp(t)).map(([f]) => f);
    if (F.length) { for (const f of F) console.log(`FAIL ${f} is stale: run node scripts/build.mjs`); process.exit(1); }
    console.log(`build: PASS (${Object.keys(files).length} generated files fresh)`);
  } else {
    for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(ROOT, f)), { recursive: true }); writeFileSync(join(ROOT, f), t); }
    console.log(`build: wrote ${Object.keys(files).length} files`);
  }
}
