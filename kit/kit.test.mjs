// Role: the kit's tests, run on a built kit and library.
// Contract: `node scripts/make-kit.mjs --check`, which builds both into a scratch folder and sets KIT_OUT to it. The
//   comparison test runs the full map's own checker beside the kit's on the same chains.
// Invariant: works on copies; nothing in the repository or the built kit changes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const OUT = process.env.KIT_OUT, HERE = dirname(fileURLToPath(import.meta.url));
const KIT = join(OUT, "math-map-kit"), LIB = join(OUT, "math-map-library/library.json");
const load = (f) => import(pathToFileURL(f).href);
const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
const kit = (cwd, ...a) => { const r = spawnSync("node", [join(KIT, "mapkit.mjs"), ...a], { cwd, encoding: "utf8", env }); return { code: r.status, out: r.stdout + r.stderr }; };
const example = () => { const d = mkdtempSync(join(tmpdir(), "kit-ex-")); cpSync(join(KIT, "example"), d, { recursive: true }); return d; };
const edit = (f, g) => { const x = JSON.parse(readFileSync(f, "utf8")); g(x); writeFileSync(f, JSON.stringify(x, null, 2)); };
const E = (d, id) => join(d, "my-map/entries", `${id}.json`);

test("the kit gives the full map's answers on the library", async () => {
  const full = { ...(await load(join(HERE, "../scripts/compose.mjs"))), ...(await load(join(HERE, "../scripts/mathmap.mjs"))) };
  const { compose } = await load(join(KIT, "engine/compose.mjs")), { assemble, loadPack } = await load(join(KIT, "engine/mathmap.mjs"));
  const P0 = full.parse(), P = assemble([loadPack(LIB)]);
  assert.deepEqual(P.faults, []);
  assert.equal(P.entries.length, P0.entries.length);
  const rich = P.entries.filter((e) => e.invariants || e.actsOn || e.hypotheses).map((e) => e.id), any = P.entries.map((e) => e.id);
  const invs = P.words.invariants.map((v) => v.id), preds = P.words.predicates.map((v) => v.id);
  let s = 20261225; const n = (k) => { s = (s * 48271) % 2147483647; return s % k; }, one = (l) => l[n(l.length)];
  const seen = {}; let count = 0;
  for (let i = 0; i < 2000; i++) {
    const chain = Array.from({ length: 1 + n(4) }, () => (n(12) === 0 ? `D9-X40(${one(rich.filter((x) => x.startsWith("D9")))})` : n(8) === 0 ? one(any) : one(rich)));
    const opts = { ...(n(2) ? { require: [one(invs), one(invs)] } : {}), given: n(2) ? [one(preds), one(preds)] : [], requireHypotheses: !!n(2) };
    const a = full.compose(chain, P0, opts), b = compose(chain, P, { ...opts, predicates: P.predicates });
    assert.deepEqual(JSON.parse(JSON.stringify(b)), JSON.parse(JSON.stringify(a)), chain.join(", ")); count++;
    for (const x of a.invariants || []) seen[x.status] = (seen[x.status] || 0) + 1;
    for (const x of a.hypotheses?.requirements || []) seen[`needs ${x.verdict}`] = (seen[`needs ${x.verdict}`] || 0) + 1;
    if (a.context?.violations.length) seen["context violation"] = (seen["context violation"] || 0) + 1;
  }
  assert.equal(count, 2000);
  for (const k of ["survives", "broken", "unknown", "restored", "whole-chain check required", "needs unknown", "needs met", "context violation"]) assert.ok(seen[k], `the chains never reached: ${k}`);
});

test("the example is whole, and its checks pass", () => {
  const d = example();
  assert.match(kit(d, "check").out, /No faults\. 3 entries/);
  assert.equal(kit(d, "run", "--by", "tester").code, 0);
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[tested\]/);
  assert.equal(kit(d, "chain", "shop.move,shop.undo-move", "--given", "shop.enough-there", "--require", "shop.total").code, 0);
  const bad = kit(d, "chain", "shop.move,shop.use,shop.undo-move", "--given", "shop.enough-there", "--require-hypotheses");
  assert.equal(bad.code, 1); assert.match(bad.out, /violated at step 3/);
});

test("evidence follows the code: broken code contradicts, any change makes a run out of date", () => {
  const d = example(), code = join(d, "stock.mjs"), good = readFileSync(code, "utf8");
  kit(d, "run", "--by", "tester");
  writeFileSync(code, good + "\n// a comment\n");
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[unchecked\].*out of date/);
  writeFileSync(code, good.replace("+ amount }", "+ amount + 1 }"));
  assert.equal(kit(d, "run", "shop.move", "--by", "tester").code, 1);
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[contradicted\]/);
  writeFileSync(code, good);
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[tested\]/);
  edit(join(d, "my-map/words.json"), (w) => { w.invariants[0].definition += " Counted daily."; });
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[unchecked\]/);
});

test("one person's failure is not hidden by another's pass, and the writer's own pass is marked", () => {
  const d = example();
  kit(d, "run", "--by", "example writer");
  assert.match(kit(d, "todo").out, /only its writer has run it \(7\)/);
  kit(d, "run", "--by", "tester");
  assert.doesNotMatch(kit(d, "todo").out, /only its writer/);
  edit(join(d, "my-map/runs.json"), (r) => { r.push({ ...r.find((x) => x.check === "move-total" && x.by === "tester"), result: "failed" }); r.push({ ...r.find((x) => x.check === "move-total" && x.by === "example writer") }); });
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[contradicted\]/);
});

test("a check that could not be made counts for nothing", () => {
  const d = example();
  edit(E(d, "shop.move"), (e) => { e.checks[0].run[2] = "misspelt"; e.checks[1].run = ["no-such-program"]; });
  const r = kit(d, "run", "shop.move", "--by", "tester");
  assert.equal(r.code, 1); assert.equal((r.out.match(/COULD NOT RUN/g) || []).length, 2);
  assert.match(kit(d, "show", "shop.move").out, /shop\.total \[unchecked\]/);
});

const MISTAKES = [
  ["a phrase the text does not say", (d) => edit(E(d, "shop.move"), (e) => { e.preserved = "Nothing."; }), /phrase for shop\.total/],
  ["kept and broken at once", (d) => edit(E(d, "shop.move"), (e) => { e.invariants.broken.push({ invariant: "shop.total", phrase: "the count" }); }), /both broken and preserved/],
  ["an unknown invariant", (d) => edit(E(d, "shop.use"), (e) => { e.invariants.broken[0].invariant = "shop.totl"; }), /unknown invariant shop\.totl/],
  ["an unknown predicate", (d) => edit(E(d, "shop.use"), (e) => { e.hypotheses[0].predicate = "shop.enough"; }), /unknown predicate/],
  ["a misspelt part", (d) => edit(E(d, "shop.use"), (e) => { e.preservd = "x"; }), /unknown part "preservd"/],
  ["a check of something unclaimed", (d) => edit(E(d, "shop.use"), (e) => { e.checks[0].shows = ["preserved:shop.total"]; }), /which the entry does not claim/],
  ["a missing code file", (d) => edit(E(d, "shop.use"), (e) => { e.code.files = ["gone.mjs"]; }), /no file gone\.mjs/],
  ["a file outside the project", (d) => edit(E(d, "shop.use"), (e) => { e.code.files = ["../../etc/hosts"]; }), /outside the project/],
  ["a quote no source says", (d) => { writeFileSync(join(d, "my-map/sources/m.txt"), "one thing"); edit(E(d, "shop.use"), (e) => { e.receipts = [{ field: "broken", file: "m.txt", quote: "another" }]; }); }, /is not in sources\/m\.txt/],
  ["someone else's prefix", (d) => edit(E(d, "shop.use"), (e) => { e.id = "D9-X01"; }), /an id here is shop\./],
  ["kinds that go round in a circle", (d) => edit(join(d, "my-map/words.json"), (w) => { w.carriers = { "shop.record": "shop.b", "shop.b": "shop.record" }; }), /circle/],
  ["an unfinished entry", (d) => assert.equal(kit(d, "new", "shop.count", "Count").code, 0), /still says TODO/],
  ["one id twice", (d) => writeFileSync(join(d, "my-map/entries/copy.json"), readFileSync(E(d, "shop.use"))), /defined twice/],
];
for (const [what, spoil, says] of MISTAKES) test(`check finds ${what}`, () => {
  const d = example(); spoil(d); const r = kit(d, "check");
  assert.equal(r.code, 1); assert.match(r.out, says);
  assert.equal(kit(d, "chain", "shop.use").code, 1);
});

test("the library beside a map: search, mixed chains, and a changed library is noticed", () => {
  const d = example(), lib = join(d, "library.json"); cpSync(LIB, lib);
  assert.equal(kit(d, "use", "library.json").code, 0);
  assert.match(kit(d, "find", "compare", "and", "swap").out, /D9-X26/);
  assert.equal(kit(d, "chain", "shop.move,D9-X01").code, 0);
  assert.match(kit(d, "chain", "shop.move,D9-X01").out, /mismatch/);
  edit(E(d, "shop.move"), (e) => { e.invariants.preserved.push({ invariant: "e9-fresh", phrase: "The total" }); e.actsOn.input.push("system-state"); e.actsOn.output.push("system-state"); });
  assert.match(kit(d, "check").out, /e9-fresh belongs to|No faults/);
  writeFileSync(lib, readFileSync(lib, "utf8") + " ");
  assert.match(kit(d, "check").out, /its fingerprint changed/);
});

test("a pack carries promises and words, nothing private, and another map can build on it", () => {
  const d = example(); kit(d, "run", "--by", "Somebody Private");
  edit(E(d, "shop.move"), (e) => { e.note = "a private note"; });
  assert.equal(kit(d, "pack", "out.json", "--only", "shop.move,shop.undo-move").code, 0);
  const t = readFileSync(join(d, "out.json"), "utf8");
  for (const x of ["Somebody", "example writer", "stock.mjs", "private note", "shop.use"]) assert.ok(!t.includes(x), `the pack holds ${x}`);
  assert.equal(kit(d, "init", "other", "--prefix", "van").code, 0);
  assert.equal(kit(d, "use", "out.json", "--map", "other").code, 0);
  assert.equal(kit(d, "chain", "shop.move,shop.undo-move", "--map", "other", "--given", "shop.enough-there").code, 0);
  assert.equal(kit(d, "run", "--by", "x", "--map", "other").out.trim(), "No checks to run.");
  assert.equal(kit(d, "use", "out.json").code, 0);
  assert.match(kit(d, "check").out, /this map's own prefix/);
});

test("a list of things is kept byte for byte, and todo names what has no entry", () => {
  const d = example(), list = { format: "a-list/1", entries: [{ id: "box", name: "Box", state: "s", operations: ["open", "shut"], assumes: [{ id: "box.A1", text: "It is dry", covered_by: "uncovered" }, { id: "box.A2", text: "One hand", covered_by: "box.G1" }], guarantees: [{ id: "box.G1", text: "Locks" }] }] };
  writeFileSync(join(d, "list.json"), JSON.stringify(list));
  assert.equal(kit(d, "import", "list.json").code, 0);
  assert.equal(readFileSync(join(d, "my-map/things/list.json"), "utf8"), readFileSync(join(d, "list.json"), "utf8"));
  edit(E(d, "shop.use"), (e) => { e.about = { thing: "box", operation: "open", assumes: ["box.A1"] }; });
  assert.match(kit(d, "check").out, /No faults/);
  const t = kit(d, "todo").out; assert.match(t, /box: shut/); assert.doesNotMatch(t, /box: open/); assert.match(t, /box\.A1/); assert.doesNotMatch(t, /box\.A2/);
  assert.equal(kit(d, "import", "list.json").code, 1);
  edit(E(d, "shop.use"), (e) => { e.about.operation = "burn"; });
  assert.match(kit(d, "check").out, /lists no operation "burn"/);
});

test("the kit part holds no entry of the map and asks for nothing outside itself", () => {
  const files = readdirSync(KIT, { recursive: true }).map(String).filter((f) => /\.(m?js|json)$/.test(f));
  assert.ok(files.length > 8);
  for (const f of files) assert.doesNotMatch(readFileSync(join(KIT, f), "utf8"), /^(import|export) .*from "(?!node:|\.\.?\/)|\bfetch\(/m, f);
  for (const f of ["library.json", "map.json"]) assert.ok(!existsSync(join(KIT, f)));
});
