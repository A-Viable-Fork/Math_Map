// Role: find math map entries in everyday words (queue job ms1). A ranked word search over an entry's name, other
//   names (mapfill/othernames.js), description, input, output, preserved and broken, beside the exact text search;
//   and a nearest-entries report for somebody about to add an entry.
// Contract: searchWords(entries, words, { limit }) -> { close, say?, entries: [{ id, score, matched: [{ word, from,
//   fields }] }] }, from "entry" or "other name", entries ranked best first; close false (and no entries) when no entry
//   matches enough of the words. nearest(draft, { entries, limit = 10 }) -> { blocks: false, entries: [{ id, name,
//   domain, score, shared: [word] }] } for draft { name, description, input, output }. CLI: node
//   scripts/wordsearch.mjs <words> [--limit N]; node scripts/wordsearch.mjs --nearest --name ... [--description ...]
//   [--input ...] [--output ...]; --practice prints the builder's practice searches and where their entries rank.
// Invariant: Node only, no dependencies, no network, no model; read-only. Every weight and cut-off below was set from
//   the practice searches in scripts/wordsearch-practice.json and then frozen (ms1).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// Field weights, and BM25's two constants. Set from the practice searches, then frozen.
export const WEIGHTS = { name: 3, other: 3.5, description: 1.5, input: 0.8, output: 0.8, preserved: 0.5, broken: 0.5 };
// K1 and B are BM25's; COVER raises the share of the query's words an entry matches to this power and multiplies its
// score by it, so an entry that matches most of the words outranks one that matches a single common word strongly.
// NAMED multiplies the score of an entry whose name is exactly the query's words (any order), so the entry named for
// what was typed comes before its variants.
export const TUNE = { K1: 1.2, B: 0.3, COVER: 2, NAMED: 3 };
// "Close": an entry is an answer when its score before COVER and NAMED reaches MIN_SCORE, and there is an answer at all
// only when the best of them matches at least MIN_SHARE of the query's words.
export const MIN_SHARE = 0.5, MIN_SCORE = 2.5;

const STOP = new Set(("a an and are as at be by for from has have how i in into is it its of on or that the this to was what " +
  "when where which who why will with without my me we you your our can do does get make makes made want use used using " +
  "something thing things some any all one two way ways about out up down off over than then them they there these those " +
  "so if not no but just more most less very also each per").split(" "));

// A light stemmer: plural and common verb endings, so "signals" meets "signal" and "smoothing" meets "smooth".
export function stem(w) {
  if (w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("sses")) return w.slice(0, -2);
  if (w.endsWith("ing") && w.length > 5) { const s = w.slice(0, -3); return /(.)\1$/.test(s) && !/[lsz]$/.test(s) ? s.slice(0, -1) : s; }
  if (w.endsWith("ed") && w.length > 4) { const s = w.slice(0, -2); return /(.)\1$/.test(s) && !/[lsz]$/.test(s) ? s.slice(0, -1) : s; }
  if (w.endsWith("es") && /(sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("ssion")) return w.slice(0, -3);
  if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
  return w;
}
export const words = (text) => String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w) && !/^\d$/.test(w));
export const terms = (text) => words(text).map(stem);

let OTHER;
function otherNames() {
  if (!OTHER) {
    // Lazily, so a caller that passes entries already carrying otherNames (map.json) never reads the file.
    try { OTHER = new Map(JSON.parse(readFileSync(join(ROOT, "map.json"), "utf8")).entries.filter((e) => e.otherNames).map((e) => [e.id, e.otherNames.names])); }
    catch { OTHER = new Map(); }
  }
  return OTHER;
}

const FIELDS = ["name", "description", "input", "output", "preserved", "broken"];
const indexes = new WeakMap();
function index(entries) {
  if (indexes.has(entries)) return indexes.get(entries);
  const docs = entries.map((e) => {
    const f = Object.fromEntries(FIELDS.map((k) => [k, terms(e[k])]));
    f.other = terms((e.otherNames?.names ?? otherNames().get(e.id) ?? []).join(" ; "));
    return { e, f, len: Object.fromEntries(Object.keys(WEIGHTS).map((k) => [k, f[k].length])) };
  });
  const df = new Map(), avg = Object.fromEntries(Object.keys(WEIGHTS).map((k) => [k, 0]));
  for (const d of docs) {
    for (const t of new Set(Object.values(d.f).flat())) df.set(t, (df.get(t) || 0) + 1);
    for (const k of Object.keys(WEIGHTS)) avg[k] += d.len[k] / docs.length;
  }
  const ix = { docs, df, avg, n: docs.length };
  indexes.set(entries, ix);
  return ix;
}
const idf = (ix, t) => Math.log(1 + (ix.n - (ix.df.get(t) || 0) + 0.5) / ((ix.df.get(t) || 0) + 0.5));

// One document's score for a list of terms, and which terms matched in which fields.
function score(ix, d, qs) {
  let s = 0; const hit = new Map();
  for (const t of qs) {
    let w = 0; const fields = [];
    for (const [k, wt] of Object.entries(WEIGHTS)) {
      const tf = d.f[k].filter((x) => x === t).length;
      if (!tf) continue;
      fields.push(k);
      w += wt * (tf * (TUNE.K1 + 1)) / (tf + TUNE.K1 * (1 - TUNE.B + TUNE.B * d.len[k] / (ix.avg[k] || 1)));
    }
    if (w) { s += idf(ix, t) * w; hit.set(t, fields); }
  }
  const named = d.f.name.length && new Set(d.f.name).size === qs.length && d.f.name.every((t) => qs.includes(t));
  return { raw: s, s: s * Math.pow(hit.size / (qs.length || 1), TUNE.COVER) * (named ? TUNE.NAMED : 1), hit };
}

export function searchWords(entries, text, { limit = 20 } = {}) {
  const raw = words(text), qs = [...new Set(raw.map(stem))];
  const nothing = { close: false, say: "Nothing in the map is close to these words. Try other words, or the exact text search.", entries: [] };
  if (!qs.length) return nothing;
  const ix = index(entries);
  const scored = ix.docs.map((d) => ({ d, ...score(ix, d, qs) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || (a.d.e.id < b.d.e.id ? -1 : 1));
  const close = scored.filter((x) => x.raw >= MIN_SCORE);
  if (!close.length || Math.max(...close.map((x) => x.hit.size)) / qs.length < MIN_SHARE) return nothing;
  const spelled = (t) => raw.find((w) => stem(w) === t) ?? t;
  return {
    close: true,
    entries: close.slice(0, limit).map((x) => ({
      id: x.d.e.id, score: Number(x.s.toFixed(2)),
      matched: [...x.hit].map(([t, fields]) => ({ word: spelled(t), from: fields.some((f) => f !== "other") ? "entry" : "other name", fields: fields.map((f) => (f === "other" ? "other names" : f)) })),
    })),
  };
}

// For somebody about to add an entry: the closest existing entries to a draft, by the words they share. It reports;
// it blocks nothing. A draft's name counts double, as an entry's does in the search.
export function nearest(draft, { entries, limit = 10 } = {}) {
  entries ??= JSON.parse(readFileSync(join(ROOT, "map.json"), "utf8")).entries;
  const ix = index(entries);
  const qs = [...new Set([...terms(draft.name), ...terms(draft.name), ...terms(draft.description), ...terms(draft.input), ...terms(draft.output)])];
  const ranked = ix.docs.map((d) => ({ d, ...score(ix, d, qs) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || (a.d.e.id < b.d.e.id ? -1 : 1));
  return {
    blocks: false,
    entries: ranked.slice(0, limit).map((x) => ({ id: x.d.e.id, name: x.d.e.name, domain: x.d.e.domain, score: Number(x.s.toFixed(2)), shared: [...x.hit.keys()] })),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), one = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const MAP = JSON.parse(readFileSync(join(ROOT, "map.json"), "utf8")), byId = Object.fromEntries(MAP.entries.map((e) => [e.id, e]));
  if (a.includes("--nearest")) {
    const r = nearest({ name: one("--name"), description: one("--description"), input: one("--input"), output: one("--output") }, { entries: MAP.entries });
    console.log("The ten closest entries (this reports and blocks nothing):");
    for (const e of r.entries) console.log(`${e.id.padEnd(8)} ${e.name}  [shares: ${e.shared.join(", ")}]`);
  } else if (a.includes("--practice")) {
    const P = JSON.parse(readFileSync(join(ROOT, "scripts/wordsearch-practice.json"), "utf8"));
    let top3 = 0;
    for (const p of P.searches) {
      const r = searchWords(MAP.entries, p.words, { limit: 50 });
      const rank = p.want.length ? Math.min(...p.want.map((id) => { const i = r.entries.findIndex((e) => e.id === id); return i < 0 ? Infinity : i + 1; })) : (r.close ? "close" : "none");
      if (typeof rank === "number" && rank <= 3) top3++;
      console.log(`${String(rank).padStart(8)}  ${p.words}`);
    }
    console.log(`${top3} of ${P.searches.filter((p) => p.want.length).length} practice searches have an expected entry in the top three`);
  } else {
    const text = a.filter((x, i) => !x.startsWith("--") && a[i - 1] !== "--limit").join(" ");
    const r = searchWords(MAP.entries, text, { limit: Number(one("--limit") || 10) });
    if (!r.close) console.log(r.say);
    for (const e of r.entries) console.log(`${e.id.padEnd(8)} ${byId[e.id].name}  [${e.matched.map((m) => `${m.word} (${m.from})`).join(", ")}]`);
  }
}
