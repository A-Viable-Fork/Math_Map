// Role: regression checks for map entry identifiers.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { check, domainOf, parse } from "./mathmap.mjs";

test("entry domains use the complete prefix before the hyphen", () => {
  assert.equal(domainOf("D10-X01"), "D10");
  assert.equal(domainOf("D1-001"), "D1");
});

test("merged D10 entries resolve under their full domain and round-scoped IDs", () => {
  const map = parse();
  const d10 = map.entries.filter((entry) => entry.domain === "D10");
  const idMap = JSON.parse(readFileSync(new URL("../generation/2026-12-09-abc-merge/id-map.json", import.meta.url), "utf8"));
  assert.equal(d10.length, 90);
  assert.deepEqual(d10.map((entry) => entry.id), Array.from({ length: 90 }, (_, i) => `D10-X${String(i + 1).padStart(2, "0")}`));
  for (const [round, oldIds] of Object.entries(idMap)) {
    const applied = Object.fromEntries(d10.filter((e) => e.sourceIds[round]).map((e) => [e.sourceIds[round], e.id]));
    assert.deepEqual(applied, oldIds);
  }
  assert.equal(d10.filter((e) => Object.keys(e.sourceIds).length === 2).length, 38);
  assert.equal(d10.flatMap((e) => e.receipts).length, 161);
});

test("the parser rejects a mathematical status outside its vocabulary", () => {
  const map = parse();
  map.generated = map.generated.map((e) => e.id === "D10-X01" ? { ...e, mathStatus: "settled" } : e);
  assert.ok(check(map).includes("generated D10-X01: unknown mathematical status settled"));
});
