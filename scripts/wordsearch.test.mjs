// Role: tests of the everyday-word search (queue job ms1): a ranked word search beside the exact text search, other
//   names that are shown and searched but never merged into an entry's fields, a plain "nothing close" with no answers,
//   the nearest-entries report for a draft, and the generated tier in search_entries.
// Contract: `node scripts/wordsearch.test.mjs` (check-all runs it). Reads map.json as built; no network, no model.
// Invariant: read-only. The searches here are practice of the builder's own, never the check's.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HANDLERS, TOOLS } from "./mcp.mjs";
import { parse } from "./mathmap.mjs";
import { searchWords, nearest } from "./wordsearch.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAP = JSON.parse(readFileSync(join(ROOT, "map.json"), "utf8"));
const { OTHER_NAMES } = createRequire(import.meta.url)("../mapfill/othernames.js");

test("the exact text search keeps its results", () => {
  const q = "quotient";
  const want = MAP.entries.filter((e) => [e.name, e.description, e.input, e.output, e.preserved, e.broken].filter(Boolean).join(" ").toLowerCase().includes(q)).map((e) => e.id);
  const got = HANDLERS.search_entries({ text: q, limit: 100 });
  assert.equal(got.matches, want.length);
  assert.deepEqual(got.entries.map((e) => e.id), want.slice(0, 100));
});

test("words find an entry through an other name, and say where each word matched", () => {
  const r = HANDLERS.search_entries({ words: "upload a file to a server" });
  assert.equal(r.close, true);
  const hit = r.entries.find((e) => e.id === "D9-X01");
  assert.ok(hit && r.entries.indexOf(hit) < 3, JSON.stringify(r.entries.map((e) => e.id)));
  assert.ok(hit.matched.some((m) => m.word === "upload" && m.from === "other name"), JSON.stringify(hit.matched));
  const own = HANDLERS.search_entries({ words: "laplace transform" }).entries[0];
  assert.equal(own.name.toLowerCase(), "laplace transform");
  assert.ok(own.matched.every((m) => m.from === "entry"), JSON.stringify(own.matched));
});

test("when nothing is close the search says so and returns no entries", () => {
  for (const words of ["chocolate cake recipe", "zzqx blorf"]) {
    const r = HANDLERS.search_entries({ words });
    assert.equal(r.close, false, words);
    assert.deepEqual(r.entries, []);
    assert.match(r.say, /nothing/i);
  }
});

test("words combine with the other filters", () => {
  const r = HANDLERS.search_entries({ words: "make data look more normal", domain: "D5" });
  assert.ok(r.entries.length && r.entries.every((e) => e.domain === "D5"));
});

test("other names are shown as other names, authored, for finding only, and never change an entry's fields", () => {
  const P = parse(), byId = Object.fromEntries(P.entries.map((e) => [e.id, e]));
  const named = MAP.entries.filter((e) => e.otherNames);
  assert.ok(named.length >= 205, `${named.length} entries carry other names`);
  assert.deepEqual([...new Set(named.map((e) => e.domain))].sort(), ["D5", "D9"]);
  for (const e of named) {
    assert.equal(e.otherNames.grade, "authored");
    assert.equal(e.otherNames.use, "finding only");
    for (const f of ["name", "description", "input", "output", "preserved", "broken"]) assert.equal(e[f], byId[e.id][f], `${e.id} ${f}`);
  }
  for (const o of OTHER_NAMES) assert.equal(byId[o.id]?.name, o.name, `${o.id} is named ${o.name} in othernames.js`);
  assert.ok(HANDLERS.get_entry({ id: "D9-X01" }).entry.otherNames.names.length > 0);
});

test("nearest lists the ten closest entries to a draft with what they share, and blocks nothing", () => {
  const r = nearest({ name: "Laplace-type integral transform", description: "Integral transform with an exponential kernel that turns differential equations into algebraic ones",
    input: "function of time", output: "function of a complex frequency" });
  assert.equal(r.entries.length, 10);
  assert.ok(r.entries.slice(0, 5).some((e) => e.id === "D5-083"), JSON.stringify(r.entries.map((e) => e.id)));
  for (const e of r.entries) assert.ok(e.shared.length > 0);
  assert.equal(r.blocks, false);
});

test("search_entries takes the generated tier", () => {
  const tierSchema = TOOLS.find((t) => t.name === "search_entries").inputSchema.properties.tier;
  assert.ok(tierSchema.enum.includes("generated"));
  const r = HANDLERS.search_entries({ tier: "generated", domain: "D9" });
  assert.ok(r.matches > 0);
});

test("a word search answers within a tenth of a second on the whole map", () => {
  const t0 = performance.now(); for (let i = 0; i < 20; i++) searchWords(MAP.entries, "noise in a signal"); const ms = (performance.now() - t0) / 20;
  assert.ok(ms < 100, `${ms.toFixed(1)} ms`);
});
