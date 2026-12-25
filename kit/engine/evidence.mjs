// Role: evidence levels for the kit, standing where scripts/evidence.mjs stands in the full map. The full map works
//   its levels out from its audits; a pack carries the result, and this reads it back.
// Contract: exports LEVELS, rank(level), weaker(a, b) and evidence(P) -> { field(e, f), claim(e, f, invariant),
//   relation(r) }, each level as the pack states it, "unchecked" where the pack says nothing. "tested" (a rerunnable
//   check passed) sits above imprecise and below sourced, the place the map's rules give it [ruling: operator,
//   2026-11-15].
// Invariant: read-only. Nothing here raises a level.
export const LEVELS = ["contradicted", "unsupported", "unchecked", "imprecise", "tested", "sourced", "formal"];
const RANK = { contradicted: 0, unsupported: 1, unchecked: 1, imprecise: 2, tested: 2.5, sourced: 3, formal: 4 };
export const rank = (l) => RANK[l];
export const weaker = (a, b) => (rank(a) <= rank(b) ? a : b);

export function evidence() {
  const field = (e, f) => ({ level: e.evidence?.[f] || "unchecked", basis: [] });
  const claim = (e, f, inv) => { const c = (e.claims || []).find((x) => x.field === f && x.invariant === inv); return { level: c?.level || "unchecked", basis: c?.basis || [] }; };
  const relation = (r) => r.evidence || "unchecked";
  return { field, claim, relation };
}
