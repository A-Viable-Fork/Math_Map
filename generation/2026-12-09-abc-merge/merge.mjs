// Role: the D10 merge (round ABC-MERGE-001). Reads the two rounds that wrote D10 independently off faef655,
//   ABC-CLAUDE-001 (generation/2026-12-09-abc-claude-001/entries.js) and ABC-ROUTES-001
//   (generation/2026-12-08-abc-routes/entries.json and receipts.json), and the merge's authored decisions
//   (decisions.js here), and writes the merged region: merged.json (entries, Mathlib links, the id map), idmap.json
//   and matches.md.
// Contract: `node generation/2026-12-09-abc-merge/merge.mjs` writes the three files; `--check` fails if any is stale
//   or a decision is malformed (every entry of both rounds placed exactly once). For a pair, the text kept is the
//   side with the stronger receipts. Classes, strongest first: a whole-field exact Mathlib link, a primary source
//   stating the whole field, a primary source stating part, an encyclopedia window stating the whole field, an
//   encyclopedia window stating part, none. First the field that states the entry's claim is compared (Claude's
//   statement, ChatGPT's description); on a tie, the count of fields in each class, strongest class first; on a
//   tie there too, Claude's side is kept. The other side's receipts are kept, marked part and against its own reading; its relations, sources
//   and Mathlib links are added where they hold; its differing text is kept as the other reading.
// Invariant: adds no mathematics. Every text in merged.json is one round's, with only its entry ids renumbered.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const require = createRequire(import.meta.url);
const CL = require(join(ROOT, "generation/2026-12-09-abc-claude-001/entries.js"));
const GE = JSON.parse(readFileSync(join(ROOT, "generation/2026-12-08-abc-routes/entries.json"), "utf8"));
const GR = JSON.parse(readFileSync(join(ROOT, "generation/2026-12-08-abc-routes/receipts.json"), "utf8"));
const D = require(join(HERE, "decisions.js"));
const CAT = JSON.parse(readFileSync(join(ROOT, "catalogue/papers.json"), "utf8")).entries;
const RC = "ABC-CLAUDE-001", RG = "ABC-ROUTES-001";
const SIDE = { c: RC, g: RG };
const F = [];

const byC = Object.fromEntries(CL.ENTRIES.map((e) => [e.id.slice(4), e]));
const byG = Object.fromEntries(GE.map((e) => [e.id.slice(4), e]));
const slots = D.ORDER.map((k) => Object.fromEntries(k.split("+").map((p) => [p[0], p.slice(2)])));
for (const [side, by] of [["c", byC], ["g", byG]]) {
  const used = slots.flatMap((s) => (s[side] ? [s[side]] : []));
  for (const id of Object.keys(by)) if (used.filter((x) => x === id).length !== 1) F.push(`${SIDE[side]} D10-${id} placed ${used.filter((x) => x === id).length} times`);
  for (const id of used) if (!by[id]) F.push(`${SIDE[side]} has no D10-${id}`);
}
const newId = (i) => `D10-X${String(i + 1).padStart(2, "0")}`;
const IDMAP = { [RC]: {}, [RG]: {} };
slots.forEach((s, i) => { if (s.c) IDMAP[RC][`D10-${s.c}`] = newId(i); if (s.g) IDMAP[RG][`D10-${s.g}`] = newId(i); });
const renum = (t, side) => typeof t === "string" ? t.replace(/\bD10-X\d{2}\b/g, (m) => IDMAP[SIDE[side]][m] || (F.push(`${SIDE[side]}: text names unknown ${m}`), m)) : t;

// Receipts, normalized to { field, file, quote, states, round, source?, locator? }.
const PART = new Map(D.PART.map(([id, i, fs]) => [`${id}:${i}`, fs]));
const recC = (e) => (e.receipts || []).map((r) => ({ field: r.field, file: r.file, quote: r.quote, states: r.states, round: RC }));
const recG = (id) => (GR[`D10-${id}`] || []).flatMap((r, i) => r.fields.map((f) => ({
  field: f === "mathStatus" ? "status" : f, file: r.file, quote: r.quote,
  states: (PART.get(`${id}:${i}`) || []).includes(f) ? "part" : "field", round: RG, source: r.source, locator: r.locator })));
const links = (side, id) => D.MATHLIB.filter((k) => k.side === side && k.id === id);

// Strength of a side's evidence: per field its best class, 5 formal (whole exact link), 4 primary whole,
// 3 primary part, 2 encyclopedia whole, 1 encyclopedia part; then counts of fields per class, strongest first.
const cls = (r) => (/wikipedia-/.test(r.file) ? 1 : 3) + (r.states === "field" ? 1 : 0);
function strength(recs, ls, claim) {
  const best = {};
  for (const r of recs) best[r.field] = Math.max(best[r.field] || 0, cls(r));
  for (const k of ls) if (k.whole && k.match === "exact") best[k.field] = 5;
  return [best[claim] || 0, ...[5, 4, 3, 2, 1].map((c) => Object.values(best).filter((v) => v === c).length)];
}
const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };

// The merged fields, and the field each round states them in.
const CORR = { name: ["name", "name"], kind: ["kind", "kind"], description: ["description", "description"], statement: ["statement", "description"],
  hypotheses: ["hypotheses", "input"], input: ["input", "input"], output: ["output", "output"], preserved: ["preserved", "preserved"],
  broken: ["broken", "broken"], status: ["status", "mathStatus"] };
const BLOCKING = ["open", "blocked", "failed", "obstruction"];
const srcField = (side, f) => CORR[f][side === "c" ? 0 : 1];
const raw = (side, e, f) => renum(e[srcField(side, f)], side);
const cite = (ref) => { const p = CAT.find((x) => x.id.toLowerCase() === ref.toLowerCase()); return p ? `${p.authors}, ${p.title.replace(/\s+/g, " ").replace(/<\/?i>/g, "")} (${p.year})` : (F.push(`no catalogue row for ${ref}`), ref); };

const ENTRIES = [], LINKS = [], DROPPED = { links: [], selfRelations: [] };
slots.forEach((s, i) => {
  const id = newId(i), key = D.ORDER[i];
  const c = s.c && byC[s.c], g = s.g && byG[s.g];
  const rc = c ? recC(c) : [], rg = g ? recG(s.g) : [];
  let win = c ? "c" : "g", basis = "unique";
  if (c && g) {
    const sc = strength(rc, links("c", s.c), "statement"), sg = strength(rg, links("g", s.g), "description"), d = cmp(sg, sc);
    win = d > 0 ? "g" : "c";
    const CL5 = ["none", "encyclopedia part", "encyclopedia whole", "primary part", "primary whole", "formal"];
    basis = `${d === 0 ? "tie, Claude's kept" : `stronger receipts on ${win === "c" ? "Claude's" : "ChatGPT's"} side`}: the claim, Claude ${CL5[sc[0]]}, ChatGPT ${CL5[sg[0]]}; fields by class formal/primary whole/primary part/encyclopedia whole/encyclopedia part, Claude ${sc.slice(1).join("/")}, ChatGPT ${sg.slice(1).join("/")}`;
  }
  const W = win === "c" ? c : g, lose = c && g ? (win === "c" ? "g" : "c") : null, Lz = lose && (lose === "c" ? c : g);
  const o = { id, round: "ABC-MERGE-001", from: { ...(c ? { [RC]: c.id } : {}), ...(g ? { [RG]: g.id } : {}) }, kept: SIDE[win], basis };
  const fieldFrom = {};
  for (const f of Object.keys(CORR)) { o[f] = raw(win, W, f); fieldFrom[f] = `${SIDE[win]} ${srcField(win, f)}`; }
  if (o.status && BLOCKING.includes(o.status)) {
    const ob = c?.obstacle ? renum(c.obstacle, "c") : g?.broken ? renum(g.broken, "g") : null;
    if (ob) { o.obstacle = ob; fieldFrom.obstacle = c?.obstacle ? `${RC} obstacle` : `${RG} broken`; }
  } else if (c?.obstacle) { o.obstacle = renum(c.obstacle, "c"); fieldFrom.obstacle = `${RC} obstacle`; }
  o.fieldFrom = fieldFrom;
  o.tags = [...new Set([...(c?.tags || []), ...(g?.tags || [])].map((t) => D.TAG_RENAME[t] || t))];
  if (c?.actsOn) o.actsOn = c.actsOn;
  if (c) { o.primitive = c.primitive; o.complexity = c.complexity; }
  // The other reading, where it differs.
  if (Lz) {
    const other = {}, seenSrc = new Set();
    for (const f of Object.keys(CORR)) {
      const sf = srcField(lose, f), t = raw(lose, Lz, f);
      if (seenSrc.has(sf)) continue; seenSrc.add(sf);
      if (t && t !== o[f]) other[sf === "mathStatus" ? "status" : sf] = t;
    }
    if (lose === "c" && c.obstacle && o.obstacle !== renum(c.obstacle, "c")) other.obstacle = renum(c.obstacle, "c");
    o.otherReading = { round: SIDE[lose], id: Lz.id, fields: other }; // keyed by the other round's own field names
  }
  const conf = D.CONFLICTS[key] || [];
  if (conf.length) o.conflicts = conf;
  if (g?.iso) o.relationText = renum(g.iso, "g");
  // Relations: Claude's typed edges and the ids ChatGPT's relation prose names, renumbered; a self-link is dropped.
  const rel = [];
  for (const l of c?.relations || []) { const to = renum(l.to, "c"); if (to === id) DROPPED.selfRelations.push(`${id}: ${RC} ${l.kind} ${l.to}`); else rel.push({ kind: l.kind, to, from: RC }); }
  for (const m of new Set((g?.iso || "").match(/\bD10-X\d{2}\b/g) || [])) {
    const to = renum(m, "g");
    if (to === id) { DROPPED.selfRelations.push(`${id}: ${RG} names ${m}`); continue; }
    const t = rel.find((r) => r.to === to);
    if (t) t.from = "both"; else rel.push({ kind: "related", to, from: RG });
  }
  o.relations = rel;
  // Sources: Claude's list, and ChatGPT's from its receipts (source and locator), one row per reference.
  const src = (c?.sources || []).map((x) => ({ ...x, round: RC }));
  for (const r of rg) {
    const x = src.find((y) => y.ref.toLowerCase() === r.source.toLowerCase());
    if (x) { if (!x.at.includes(r.locator)) x.at += `; ${r.locator} (${RG})`; if (x.round !== RG) x.round = "both"; }
    else src.push({ ref: r.source, cite: cite(r.source), at: r.locator, check: "excerpt", round: RG });
  }
  o.sources = src;
  if (!src.length) o.unsourced = `${SIDE[win]} cited no source for this entry`;
  // Receipts: the kept side's on each merged field stated in the field it receipted; the other side's marked
  // part and against its reading.
  const rec = [];
  const keptRec = win === "c" ? rc : rg, otherRec = lose ? (lose === "c" ? rc : rg) : [];
  for (const r of keptRec) {
    const fs = Object.keys(CORR).filter((f) => srcField(win, f) === (win === "g" && r.field === "status" ? "mathStatus" : r.field));
    if (r.field === "obstacle") fs.push("obstacle");
    if (win === "g" && r.field === "broken" && fieldFrom.obstacle === `${RG} broken`) fs.push("obstacle");
    if (!fs.length) F.push(`${id}: receipt field ${r.field} maps to no merged field`);
    for (const f of fs) rec.push({ ...r, field: f });
  }
  for (const r of otherRec) {
    const sf = lose === "g" && r.field === "status" ? "mathStatus" : r.field;
    const f = r.field === "obstacle" ? "obstacle" : Object.keys(CORR).find((k) => srcField(lose, k) === sf);
    rec.push({ ...r, field: f || r.field, states: "part", against: SIDE[lose] });
  }
  o.receipts = rec;
  // Mathlib links: each round's, renumbered; one judged against the other side's text holds only where decided.
  for (const side of ["c", "g"]) for (const k of links(side, s[side])) {
    const lk = { entry: id, field: k.field, decl: k.decl, file: k.file, match: k.match, note: k.note, ...(k.whole ? { whole: true } : {}), round: SIDE[side] };
    if (lose === side) {
      const dk = D.LINKS[`${side}:${k.id} ${k.field} ${k.decl}`];
      if (!dk) { DROPPED.links.push(`${id} ${k.field} ${k.decl} (${SIDE[side]}): judged against the reading not kept; no decision`); continue; }
      if (!dk.holds) { DROPPED.links.push(`${id} ${k.field} ${k.decl} (${SIDE[side]}): ${dk.why}`); continue; }
      Object.assign(lk, { match: dk.match || lk.match, note: `${lk.note} Carried by the merge: ${dk.why}`, ...(dk.whole ? { whole: true } : {}) });
      if (lk.whole && lk.match !== "exact") delete lk.whole;
    }
    const dup = LINKS.find((x) => x.entry === id && x.field === lk.field && x.decl === lk.decl);
    if (dup) { DROPPED.links.push(`${id} ${k.field} ${k.decl} (${SIDE[side]}): the same link as ${dup.round}'s`); if (lk.whole && !dup.whole) Object.assign(dup, lk); continue; }
    LINKS.push(lk);
  }
  ENTRIES.push(o);
});
for (const [k, cs] of Object.entries(D.CONFLICTS)) { if (!D.ORDER.includes(k)) F.push(`conflict key ${k} is not a pair`); for (const x of cs) if (!Object.keys(CORR).includes(x.field)) F.push(`conflict ${k}: unknown field ${x.field}`); }

// matches.md
const name = (e) => e.name.replace(/\|/g, "\\|");
const pairs = ENTRIES.filter((e) => Object.keys(e.from).length === 2), onlyC = ENTRIES.filter((e) => !e.from[RG]), onlyG = ENTRIES.filter((e) => !e.from[RC]);
const why = (e) => D.WHY[D.ORDER[ENTRIES.indexOf(e)]];
const md = ["# D10 merge: matches", "", `Generated by \`generation/2026-12-09-abc-merge/merge.mjs\` from \`decisions.js\`; do not edit by hand. Entries of ${RC} (Claude, 66) and ${RG} (ChatGPT, 62) matched by concept, not by id, and renumbered once in topic order. The id map is \`idmap.json\`.`, "",
  `Merged: ${ENTRIES.length} entries. Pairs: ${pairs.length}. Claude only: ${onlyC.length}. ChatGPT only: ${onlyG.length}.`, "",
  "## Pairs", "", "Text kept names the side whose receipts are stronger (merge.mjs, Contract); the other side's text is kept as the entry's other reading.", "",
  "| New | Claude | ChatGPT | Name (kept) | Text kept | Why a pair |", "|---|---|---|---|---|---|",
  ...pairs.map((e) => `| ${e.id} | ${e.from[RC]} | ${e.from[RG]} | ${name(e)} | ${e.kept === RC ? "Claude" : "ChatGPT"} | ${why(e)} |`), "",
  "## Claude only", "", "| New | Claude | Name | Why unique |", "|---|---|---|---|", ...onlyC.map((e) => `| ${e.id} | ${e.from[RC]} | ${name(e)} | ${why(e)} |`), "",
  "## ChatGPT only", "", "| New | ChatGPT | Name | Why unique |", "|---|---|---|---|", ...onlyG.map((e) => `| ${e.id} | ${e.from[RG]} | ${name(e)} | ${why(e)} |`), "",
  "## Conflicts", "", "Fields the two readings of a pair state differently in substance. Each stays unchecked until a receipt settles it; both readings are in the entry.", "",
  ...ENTRIES.flatMap((e) => (e.conflicts || []).map((x) => `- ${e.id} ${e.name}, ${x.field}: ${x.note}${x.settledBy ? ` Settled by ${x.settledBy}.` : " Unsettled."}`)), "",
  "## Dropped", "", ...(DROPPED.links.length ? DROPPED.links.map((x) => `- Mathlib link ${x}`) : ["- No Mathlib link dropped."]), ...DROPPED.selfRelations.map((x) => `- self-relation ${x}`), ""].join("\n");

const out = {
  "generation/2026-12-09-abc-merge/merged.json": JSON.stringify({ round: "ABC-MERGE-001", sources: [RC, RG], entries: ENTRIES, links: LINKS, dropped: DROPPED }, null, 1) + "\n",
  "generation/2026-12-09-abc-merge/idmap.json": JSON.stringify(IDMAP, null, 1) + "\n",
  "generation/2026-12-09-abc-merge/matches.md": md,
};
if (F.length) { for (const f of F) console.log("FAIL", f); process.exit(1); }
if (process.argv.includes("--check")) {
  const stale = Object.entries(out).filter(([p, t]) => { try { return readFileSync(join(ROOT, p), "utf8") !== t; } catch { return true; } });
  for (const [p] of stale) console.log(`FAIL ${p} is stale: run node generation/2026-12-09-abc-merge/merge.mjs`);
  if (stale.length) process.exit(1);
  console.log(`merge: PASS (${ENTRIES.length} entries: ${pairs.length} pairs, ${onlyC.length} Claude only, ${onlyG.length} ChatGPT only; outputs fresh)`);
} else {
  for (const [p, t] of Object.entries(out)) writeFileSync(join(ROOT, p), t);
  console.log(`merge: wrote ${Object.keys(out).length} files (${ENTRIES.length} entries: ${pairs.length} pairs, ${onlyC.length} Claude only, ${onlyG.length} ChatGPT only; ${LINKS.length} Mathlib links)`);
}
