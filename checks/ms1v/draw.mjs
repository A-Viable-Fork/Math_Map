#!/usr/bin/env node
// Role: the seeded draw of target entries for the everyday-search check (queue job ms1v), so no target is picked for
//   being easy. Reads the map as it stands on main (342f8eb), through scripts/mathmap.mjs's parse().
// Contract: node checks/ms1v/draw.mjs prints the 80 targets as JSON: 40 from D9 and D5 together, 40 from the other
//   domains, each with its id, domain, name, description, input and output. Seed 20261224, a 32-bit linear
//   congruential generator, Fisher-Yates over the ids in sorted order. Stubs (a name and nothing else) are left out
//   of the pools, since a search written from what an entry does needs the entry to say what it does.
// Invariant: reads nothing the builder of the search wrote (no other names, no practice searches).
import { parse, isStub, domainOf } from "../../scripts/mathmap.mjs";

export const SEED = 20261224;
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
export function draw() {
  const P = parse();
  const entries = (P.entries ?? P).filter((e) => !isStub(e));
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const named = entries.filter((e) => ["D9", "D5"].includes(domainOf(e.id))).sort(byId);
  const rest = entries.filter((e) => !["D9", "D5"].includes(domainOf(e.id))).sort(byId);
  const r = rng(SEED);
  const take = (pool, n) => { const a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  const pick = (e) => ({ id: e.id, domain: domainOf(e.id), name: e.name, description: e.description, input: e.input, output: e.output, origin: e.origin });
  return { seed: SEED, pools: { named: named.length, rest: rest.length }, named: take(named, 40).map(pick), rest: take(rest, 40).map(pick) };
}
if (process.argv[1]?.endsWith("draw.mjs")) console.log(JSON.stringify(draw(), null, 1));
// The nearest-entries test drew its 15 rewordings the same way, with seed 20261225, from the non-stub entries that are
// not targets: D5-120, D7-X11, D10-X22, D3-020, D4-187, D4-134, D6-136, D7-348, D4-203, D7-227, D8-012, D2-186,
// D4-222, D4-261, D4-317.
