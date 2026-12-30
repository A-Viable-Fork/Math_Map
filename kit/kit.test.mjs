// Role: the kit's tests, run on a built kit and library.
// Contract: `node scripts/make-kit.mjs --check`, which builds both into a scratch folder and sets KIT_OUT to it. The
//   comparison test runs the full map's own checker beside the kit's on the same chains.
// Invariant: works on copies; nothing in the repository or the built kit changes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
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

// ---- implementations (fd1)

// check-stock.mjs as kit version 1 shipped it: it always imports stock.mjs, whatever the kit chose.
const OLD_CHECK_HEAD = `// Contract: \`node check-stock.mjs NAME\` exits 0 when the claim holds on 2000 invented records, 1 when it fails, and 2
//   when there is no check of that name, so a misspelt name is never taken for a pass.
// Invariant: the records come from a fixed seed, so a failure repeats.
import { move, use, undoMove } from "./stock.mjs";
`;
const oldCheck = (d) => {
  const f = join(d, "check-stock.mjs"), t = readFileSync(f, "utf8").replace(/\/\/ Contract:[\s\S]*?"stock\.mjs"\)\.href\);\n/, OLD_CHECK_HEAD);
  writeFileSync(f, t);
  assert.equal(createHash("sha256").update(t).digest("hex"), "223b8741955a59d003c5f7e2419c096a531534d49e802ff17ae20c8aa6693ee3", "the old check is rebuilt byte for byte");
};
const brokenCopy = (d) => writeFileSync(join(d, "stock-b.mjs"), readFileSync(join(d, "stock.mjs"), "utf8").replace("+ amount }", "+ amount + 1 }"));
const twoWays = (d) => edit(E(d, "shop.move"), (e) => { delete e.code; e.implementations = [{ id: "a", files: ["stock.mjs"] }, { id: "b", files: ["stock-b.mjs"] }]; });
const claim = (out, inv, impl) => new RegExp(`${inv.replace(".", "\\.")}${impl ? `, implementation ${impl}` : ""} \\[(\\w+)\\]`).exec(out)?.[1];

test("a copy pointed at other code is not tested by a check that never loads that code", () => {
  // Found 2026-12-29 at 4cde65c: shop.move copied as shop.move-b, pointed at a broken copy of stock.mjs, read "tested",
  // because the check imports stock.mjs, the original.
  const d = example(); oldCheck(d); brokenCopy(d);
  edit(E(d, "shop.move"), (e) => { e.id = "shop.move-b"; e.code.files = ["stock-b.mjs"]; writeFileSync(join(d, "my-map/entries/shop.move-b.json"), JSON.stringify(e)); e.id = "shop.move"; e.code.files = ["stock.mjs"]; });
  assert.match(kit(d, "check").out, /No faults\. 4 entries/);
  const r = kit(d, "run", "shop.move-b", "--by", "tester");
  assert.equal(r.code, 1); assert.match(r.out, /NOT SHOWN +shop\.move-b move-total\n +not shown to have used its code \(stock-b\.mjs\): it was seen not to load it/);
  const out = kit(d, "show", "shop.move-b").out;
  assert.equal(claim(out, "shop.total"), "unchecked"); assert.match(out, /move-total: not shown to have used it/);
  assert.match(kit(d, "todo").out, /was not shown to use the implementation[\s\S]*shop\.move-b: preserved shop\.total/);
  assert.equal(kit(d, "run", "shop.move", "--by", "tester").code, 0);
  assert.equal(claim(kit(d, "show", "shop.move").out, "shop.total"), "tested");
});

test("implementations: the broken one fails, the original passes, and each claim names its implementation", () => {
  const d = example(); brokenCopy(d); twoWays(d);
  assert.match(kit(d, "check").out, /No faults/);
  assert.equal(kit(d, "run", "shop.move", "--by", "tester").code, 1);
  const out = kit(d, "show", "shop.move").out;
  assert.equal(claim(out, "shop.total", "a"), "tested"); assert.equal(claim(out, "shop.total", "b"), "contradicted");
  assert.equal(claim(out, "shop.not-below-zero", "b"), "tested");
  assert.doesNotMatch(out, /shop\.total \[/);
  // A chain reads the weakest implementation, and says which.
  assert.match(kit(d, "chain", "shop.move", "--json").out, /contradicted/);
  assert.match(kit(d, "todo").out, /Found wrong[^\n]*\n  shop\.move: preserved shop\.total, implementation b/);
});

test("the chosen implementation reaches the check, and a check that ignores it is not shown to have used it", () => {
  const d = example(); brokenCopy(d); twoWays(d);
  writeFileSync(join(d, "seen.mjs"), `import { writeFileSync } from "node:fs";\nwriteFileSync("seen-" + process.env.MAPKIT_IMPLEMENTATION, process.env.MAPKIT_FILES);\nawait import("./" + process.env.MAPKIT_FILES);\n`);
  edit(E(d, "shop.move"), (e) => { e.checks = [{ id: "move-total", run: ["node", "seen.mjs"], files: ["seen.mjs"], shows: ["preserved:shop.total"] }]; });
  assert.equal(kit(d, "run", "shop.move", "--by", "tester").code, 0);
  assert.equal(readFileSync(join(d, "seen-a"), "utf8"), "stock.mjs"); assert.equal(readFileSync(join(d, "seen-b"), "utf8"), "stock-b.mjs");
  oldCheck(d); edit(E(d, "shop.move"), (e) => { e.checks = [{ id: "move-total", run: ["node", "check-stock.mjs", "move-total"], files: ["check-stock.mjs"], shows: ["preserved:shop.total"] }]; });
  const r = kit(d, "run", "shop.move", "--by", "tester");
  assert.equal(r.code, 1); assert.match(r.out, /NOT SHOWN +shop\.move \(b\) move-total/);
  const out = kit(d, "show", "shop.move").out;
  assert.equal(claim(out, "shop.total", "a"), "tested"); assert.equal(claim(out, "shop.total", "b"), "unchecked");
  // A program the kit cannot watch never makes a named implementation tested; for an unnamed one it counts as before.
  edit(E(d, "shop.move"), (e) => { e.checks[0].run = ["sh", "-c", "exit 0"]; });
  assert.equal(kit(d, "run", "shop.move", "--by", "tester").code, 1);
  assert.match(kit(d, "run", "shop.move", "--by", "tester").out, /no Node program in it could be watched/);
  assert.equal(claim(kit(d, "show", "shop.move").out, "shop.total", "a"), "unchecked");
  edit(E(d, "shop.move"), (e) => { delete e.implementations; e.code = { files: ["stock.mjs"] }; });
  assert.equal(kit(d, "run", "shop.move", "--by", "tester").code, 0);
  assert.equal(claim(kit(d, "show", "shop.move").out, "shop.total"), "tested");
});

test("removing one implementation leaves the other's results alone", () => {
  const d = example(); brokenCopy(d); twoWays(d);
  kit(d, "run", "shop.move", "--by", "tester");
  edit(E(d, "shop.move"), (e) => { e.implementations = e.implementations.filter((x) => x.id === "a"); });
  let out = kit(d, "show", "shop.move").out;
  assert.equal(claim(out, "shop.total", "a"), "tested"); assert.equal(claim(out, "shop.total", "b"), undefined);
  edit(E(d, "shop.move"), (e) => { e.implementations.push({ id: "c", files: ["stock-b.mjs"] }); });
  out = kit(d, "show", "shop.move").out;
  assert.equal(claim(out, "shop.total", "a"), "tested"); assert.equal(claim(out, "shop.total", "c"), "unchecked");
  writeFileSync(join(d, "stock-b.mjs"), readFileSync(join(d, "stock.mjs")));
  assert.equal(claim(kit(d, "show", "shop.move").out, "shop.total", "a"), "tested");
});

test("a map and run record made by kit version 1 read the same", () => {
  // Made with the kit at 4cde65c: run --by "example writer", then run shop.move --by tester, on the example.
  const d = example(); oldCheck(d);
  const at = "2026-12-30T04:20:00.000Z", fp = { "move-total": "fa5a6788ce3fd1ad680339ec", "move-not-below-zero": "a199315e712f3783c9a4669f", "move-once": "4ca1616ac69ac5c6486b8576", "move-id-not-reused": "9d4af94d7154e54f800671a4", "undo-total": "7be0472f58843040ae83e8e0", "undo-restores": "aa96d9bdcd4d06f7bcea5518", "use-not-below-zero": "186d58da96c1b243e51364a3" };
  const rec = (entry, check, by) => ({ entry, check, result: "passed", by, at, fingerprint: fp[check], exit: 0 });
  const moves = ["move-total", "move-not-below-zero", "move-once", "move-id-not-reused"];
  writeFileSync(join(d, "my-map/runs.json"), JSON.stringify([...moves.map((c) => rec("shop.move", c, "example writer")), rec("shop.undo-move", "undo-total", "example writer"), rec("shop.undo-move", "undo-restores", "example writer"), rec("shop.use", "use-not-below-zero", "example writer"), ...moves.map((c) => rec("shop.move", c, "tester"))]));
  assert.match(kit(d, "check").out, /No faults\. 3 entries, 0 things; claims: 5 tested, 4 unchecked\./);
  const move = kit(d, "show", "shop.move").out;
  for (const l of ["  output: The new record, with everything moved now in the second place; or a refusal, with the record unchanged. The same request sent again changes nothing, and its id used for another move is refused. [tested]",
    "  preserved shop.total [tested] check move-total: passed by example writer, tester",
    "  preserved shop.not-below-zero [tested] check move-not-below-zero: passed by example writer, tester",
    "  broken shop.each-count [unchecked]"]) assert.ok(move.includes(l + "\n"), l);
  assert.ok(kit(d, "show", "shop.undo-move").out.includes("  output shop.each-count [tested] check undo-restores: passed by example writer (nobody but the writer yet)\n"));
  assert.equal(kit(d, "todo").out, `Has neither a check nor a source (4)
  shop.move: broken shop.each-count
  shop.undo-move: preserved shop.not-below-zero
  shop.use: broken shop.total
  shop.use: broken shop.each-count
Passed, and only its writer has run it (3)
  shop.undo-move undo-total (run by example writer)
  shop.undo-move undo-restores (run by example writer)
  shop.use use-not-below-zero (run by example writer)
`);
});

const IMPL_MISTAKES = [
  ["an implementation without files", (e) => { e.implementations = [{ id: "a", files: [] }]; }, /implementation a: files must name/],
  ["two implementations with one id", (e) => { e.implementations = [{ id: "a", files: ["stock.mjs"] }, { id: "a", files: ["check-stock.mjs"] }]; }, /implementation a: defined twice/],
  ["two implementations with the same files", (e) => { e.implementations = [{ id: "a", files: ["stock.mjs"] }, { id: "b", files: ["stock.mjs"] }]; }, /same files as a/],
  ["an implementation id in capitals", (e) => { e.implementations = [{ id: "A", files: ["stock.mjs"] }]; }, /lowercase words/],
  ["a missing implementation file", (e) => { e.implementations = [{ id: "a", files: ["gone.mjs"] }]; }, /no file gone\.mjs/],
  ["code files beside implementations", (e) => { e.implementations = [{ id: "a", files: ["stock.mjs"] }]; e.code = { files: ["stock.mjs"] }; }, /put the files inside each implementation/],
  ["implementations that are not a list", (e) => { e.implementations = { id: "a" }; }, /implementations is a list/],
];
for (const [what, spoil, says] of IMPL_MISTAKES) test(`check finds ${what}`, () => {
  const d = example(); edit(E(d, "shop.move"), (e) => { delete e.code; spoil(e); });
  const r = kit(d, "check"); assert.equal(r.code, 1); assert.match(r.out, says);
});

test("a pack names implementations by id and carries none of their files", () => {
  const d = example(); brokenCopy(d); twoWays(d); kit(d, "run", "shop.move", "--by", "tester");
  assert.equal(kit(d, "pack", "out.json", "--only", "shop.move").code, 0);
  const t = readFileSync(join(d, "out.json"), "utf8"), p = JSON.parse(t);
  for (const x of ["stock-b.mjs", "stock.mjs", "implementations"]) assert.ok(!t.includes(x), `the pack holds ${x}`);
  assert.deepEqual(p.entries[0].claims.filter((c) => c.invariant === "shop.total").map((c) => [c.implementation, c.level]), [["b", "contradicted"], ["a", "tested"]]);
});
