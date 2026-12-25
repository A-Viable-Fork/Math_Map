// Role: the kit's loader, standing where scripts/mathmap.mjs stands in the full map. Reads packs (a library, or
//   another map's pack) and a local map folder, and gives the composition checker the one shape it reads.
// Contract: exports loadPack(file) -> pack, assemble(packs) -> P, domainOf(id), and parse(), which refuses: the kit
//   always passes P. A pack is { format: "math-map-pack/1", name, prefix, builtFrom, entries, words }; words is
//   { carriers, invariants, relations, context, predicates, implications, counterexamples, tags, units, measures }; units and measures are absent from packs of kit version 1.
// Invariant: read-only. Two packs that define one id differently are an error, never a silent choice.
import { readFileSync } from "node:fs";

export const FORMAT = "math-map-pack/1";
export const parse = () => { throw new Error("the kit passes its own entries; nothing should ask for the full map"); };
export const domainOf = (id) => String(id).split(/[-.]/)[0];
export const emptyWords = () => ({ carriers: {}, invariants: [], relations: [], context: [], predicates: [], implications: [], counterexamples: [], tags: [], units: {}, measures: [] });

export function loadPack(file) {
  const p = JSON.parse(readFileSync(file, "utf8"));
  if (p.format !== FORMAT) throw new Error(`${file} is not a pack (its format is ${JSON.stringify(p.format)}, expected "${FORMAT}")`);
  p.words = { ...emptyWords(), ...p.words };
  return p;
}

// Later packs may rest on words of earlier ones. The same id with the same content is one thing; with other
// content it is a clash. A pack carries copies of the words it borrows, so the first case is ordinary.
export function assemble(packs) {
  const words = emptyWords(), entries = [], faults = [];
  const merge = (what, list, into, seen, from) => { for (const x of list) { const s = JSON.stringify(x), had = seen.get(x.id);
    if (had === undefined) { seen.set(x.id, s); into.push(x); } else if (had !== s) faults.push(`${what} ${x.id} is defined twice, differently (second in ${from})`); } };
  const uniq = (list, into, seen) => { for (const x of list) { const s = JSON.stringify(x); if (!seen.has(s)) { seen.add(s); into.push(x); } } };
  const S = Object.fromEntries(["entries", "invariants", "predicates", "tags", "measures"].map((k) => [k, new Map()]));
  const U = Object.fromEntries(["relations", "context", "implications", "counterexamples"].map((k) => [k, new Set()]));
  for (const p of packs) {
    merge("entry", p.entries, entries, S.entries, p.name);
    for (const k of ["invariants", "predicates", "tags", "measures"]) merge(k.slice(0, -1), p.words[k], words[k], S[k], p.name);
    for (const k of Object.keys(U)) uniq(p.words[k], words[k], U[k]);
    for (const [k, unit] of Object.entries(p.words.units)) { if (!(k in words.units)) words.units[k] = unit; else if (words.units[k] !== unit) faults.push(`the unit of ${k} is given twice, differently (second in ${p.name})`); }
    for (const [k, parent] of Object.entries(p.words.carriers)) {
      if (!(k in words.carriers)) words.carriers[k] = parent;
      else if (words.carriers[k] !== parent) faults.push(`carrier ${k} is defined twice, differently (second in ${p.name})`);
    }
  }
  return {
    entries, words, faults,
    vocabulary: { CARRIERS: words.carriers, INVARIANTS: words.invariants, RELATIONS: words.relations, CONTEXT: words.context, LINKS: [], ACTS_ON: [] },
    formal: { links: entries.flatMap((e) => (e.formal || []).map((k) => ({ entry: e.id, ...k }))) },
    predicates: { PREDICATES: words.predicates, IMPLIES: words.implications, COUNTEREXAMPLES: words.counterexamples,
      HYPOTHESES: entries.flatMap((e) => (e.hypotheses || []).map((r) => ({ entry: e.id, name: e.name, ...r }))) },
  };
}
