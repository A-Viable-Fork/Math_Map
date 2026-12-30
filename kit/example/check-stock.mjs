// Role: the worked example's checks, one per claim of an entry.
// Contract: `node check-stock.mjs NAME` exits 0 when the claim holds on 2000 invented records, 1 when it fails, and 2
//   when there is no check of that name, so a misspelt name is never taken for a pass. It tests the first file in
//   MAPKIT_FILES, the implementation the kit chose, and stock.mjs when run by hand.
// Invariant: the records come from a fixed seed, so a failure repeats.
import { pathToFileURL } from "node:url";
const { move, use, undoMove } = await import(pathToFileURL(process.env.MAPKIT_FILES?.split("\n")[0] || "stock.mjs").href);

let seed = 7;
const pick = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
const record = () => ({ places: { shelf: pick(20), van: pick(20), shed: pick(20) }, moves: [] });
const names = ["shelf", "van", "shed"];
const total = (r) => Object.values(r.places).reduce((a, b) => a + b, 0);
const attempt = (f, r) => { try { return f(r); } catch { return r; } };
const step = (id) => { const from = names[pick(3)], to = names[pick(3)], amount = 1 + pick(12); return (r) => move(r, { id, from, to, amount }); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const CHECKS = {
  "move-total": (r) => total(attempt(step("a"), r)) === total(r),
  "move-not-below-zero": (r) => Object.values(attempt(step("a"), r).places).every((n) => n >= 0),
  "move-once": (r) => { const f = step("a"), once = attempt(f, r); return same(attempt(f, once), once) || once === r; },
  "move-id-not-reused": (r) => { const m = attempt((x) => move(x, { id: "a", from: "shelf", to: "van", amount: 1 }), r); return m === r || attempt((x) => move(x, { id: "a", from: "shelf", to: "van", amount: 2 }), m) === m && (() => { try { move(m, { id: "a", from: "shelf", to: "van", amount: 2 }); return false; } catch { return true; } })(); },
  "use-not-below-zero": (r) => Object.values(attempt((x) => use(x, { from: names[pick(3)], amount: 1 + pick(12) }), r).places).every((n) => n >= 0),
  "undo-total": (r) => { const m = attempt(step("a"), r); return total(attempt((x) => undoMove(x, "a"), m)) === total(m); },
  "undo-restores": (r) => { const m = attempt(step("a"), r); return m === r || same(undoMove(m, "a").places, r.places); },
};
const name = process.argv[2];
if (!Object.hasOwn(CHECKS, name)) { console.error(`no check called ${name}; there are ${Object.keys(CHECKS).join(", ")}`); process.exit(2); }
for (let i = 0; i < 2000; i++) { const r = record(); if (!CHECKS[name](r)) { console.error(`${name} fails on ${JSON.stringify(r.places)}`); process.exit(1); } }
console.log(`${name} holds on 2000 records`);
