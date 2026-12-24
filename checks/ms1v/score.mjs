// Role: score the everyday-search check (queue job ms1v) from checks/ms1v/searches.json, written before this ran.
// Contract: node checks/ms1v/score.mjs > checks/ms1v/results.json; prints every rank, every count with its 95% Wilson
//   interval, the no-answer verdicts, the nearest-entries ranks and each miss's kind.
// Invariant: read-only; uses scripts/wordsearch.mjs and map.json exactly as committed, and changes no weight.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { searchWords, nearest, terms } from "../../scripts/wordsearch.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const S = JSON.parse(readFileSync(join(ROOT, "checks/ms1v/searches.json"), "utf8"));
const MAP = JSON.parse(readFileSync(join(ROOT, "map.json"), "utf8"));
const WITH = MAP.entries;
// Without other names: every entry carries an empty list, so the search never falls back to map.json's names.
const WITHOUT = MAP.entries.map((e) => ({ ...e, otherNames: { names: [] } }));
const byId = Object.fromEntries(WITH.map((e) => [e.id, e]));
const named = new Set(WITH.filter((e) => e.otherNames?.names?.length).map((e) => e.domain));

// The exact text search as on main (scripts/mathmap.mjs --text): the whole search, lower-cased, as a substring of the
// joined fields, in map order.
const exact = (q) => WITH.filter((e) => [e.name, e.description, e.preserved, e.broken, e.input, e.output].filter(Boolean).join(" ").toLowerCase().includes(q.toLowerCase())).map((e) => e.id);
const ranked = (es) => (q) => searchWords(es, q, { limit: 500 }).entries.map((e) => e.id);
const WAYS = { exact, without: ranked(WITHOUT), with: ranked(WITH) };
const rank = (ids, fair) => { const i = ids.findIndex((id) => fair.includes(id)); return i < 0 ? null : i + 1; };

function wilson(k, n) {
  if (!n) return [0, 0];
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), r = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Number(((c - r) / d).toFixed(3)), Number(((c + r) / d).toFixed(3))];
}
const tally = (ranks) => Object.fromEntries([1, 5, 10].map((k) => { const n = ranks.filter((r) => r && r <= k).length; return [k === 1 ? "first" : `top${k}`, { n, of: ranks.length, ci95: wilson(n, ranks.length) }]; }));

const rows = S.targets.map((t) => {
  const r = Object.fromEntries(Object.entries(WAYS).map(([w, f]) => [w, rank(f(t.search), t.fair)]));
  return { n: t.n, id: t.id, pool: t.pool, domain: byId[t.id].domain, hasOther: !!byId[t.id].otherNames?.names?.length, ranks: r };
});
const pools = { "D9 and D5": rows.filter((r) => r.pool === "D9 and D5"), "other domains": rows.filter((r) => r.pool === "other domains") };
const scores = Object.fromEntries(Object.entries(pools).map(([p, rs]) => [p, Object.fromEntries(Object.keys(WAYS).map((w) => [w, tally(rs.map((r) => r.ranks[w]))]))]));

// Kind of each top-5 miss with other names, D9 and D5 and the other 40: "no shared word" when no fair entry shares a
// term with the search in any field or other name; "missing name" when fair entries share terms only through their
// description, input, output, preserved or broken; otherwise "poor ranking".
const FIELDS = ["description", "input", "output", "preserved", "broken"];
const misses = rows.filter((r) => !(r.ranks.with && r.ranks.with <= 5)).map((r) => {
  const t = S.targets[r.n - 1], qs = new Set(terms(t.search));
  const share = t.fair.map((id) => { const e = byId[id]; return {
    head: [...terms(e.name), ...terms((e.otherNames?.names || []).join(" "))].some((x) => qs.has(x)),
    body: FIELDS.some((k) => terms(e[k]).some((x) => qs.has(x))) }; });
  const kind = share.every((s) => !s.head && !s.body) ? "no shared word" : share.every((s) => !s.head) ? "missing name" : "poor ranking";
  return { n: r.n, id: r.id, pool: r.pool, rank: r.ranks.with, kind };
});

const noAnswer = S.noAnswer.map((q) => { const r = searchWords(WITH, q.search, { limit: 5 }); return { n: q.n, kind: q.kind, toldNothingClose: !r.close, top: r.entries.slice(0, 3).map((e) => e.id) }; });

const near = {
  reworded: S.nearest.reworded.map((d) => { const r = nearest(d, { entries: WITH }); return { of: d.of, rank: rank(r.entries.map((e) => e.id), [d.of]), top: r.entries[0]?.score ?? 0 }; }),
  new: S.nearest.new.map((d) => { const r = nearest(d, { entries: WITH }); return { name: d.name, top: r.entries[0]?.score ?? 0, first: r.entries[0]?.id ?? null }; }),
};

console.log(JSON.stringify({ seed: S.seed, domainsWithOtherNames: [...named].sort(), scores, rows, misses, noAnswer, nearest: near }, null, 1));
