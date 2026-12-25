// Role: makes the downstream kit: the tools and rules for a map of one's own, and, as a separate part, this map's
//   entries as a library that such a map can read beside its own.
// Contract: `node scripts/make-kit.mjs --out FOLDER` writes FOLDER/math-map-kit (tools, guide, worked example, no
//   entry of this map) and FOLDER/math-map-library (library.json, a readable index, the licence). `--check` makes
//   both in a scratch folder and runs kit/kit.test.mjs on them. Exports makeKit(out) and library().
// Invariant: compose.mjs, predicates.mjs and wordsearch.mjs are copied byte for byte, so the kit's answers come from
//   the same code as the map's; kit.test.mjs compares the two on thousands of chains. The library holds what the
//   checker reads and what a reader needs, and names the commit it was made from.
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "./mathmap.mjs";
import { evidence } from "./evidence.mjs";
import { data as predicateData } from "./predicates.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SHARED = ["compose.mjs", "predicates.mjs", "wordsearch.mjs"];

export function library() {
  const P = parse(), E = evidence(P), D = predicateData(), MAP = JSON.parse(readFileSync(join(ROOT, "map.json"), "utf8"));
  const parsed = Object.fromEntries(P.entries.map((e) => [e.id, e]));
  const entries = MAP.entries.map((e) => {
    const o = {};
    for (const k of ["id", "domain", "name", "kind", "tags", "description", "input", "output", "preserved", "broken", "conditions", "tier", "origin", "flag", "actsOn", "invariants", "evidence", "claims", "hypotheses", "receipts", "conditionReceipts", "formal", "otherNames"]) if (e[k] !== undefined && e[k] !== null) o[k] = e[k];
    if (e.hypotheses) o.hypotheses = e.hypotheses.map(({ evidence: _, ...h }) => h);
    if (e.formal) o.formal = e.formal.map(({ field, decl, file, match, note, url }) => ({ field, decl, file, match, note, url }));
    if (parsed[e.id].combinator) o.combinator = parsed[e.id].combinator;
    return o;
  });
  const V = P.vocabulary;
  const words = { carriers: V.CARRIERS, invariants: V.INVARIANTS, relations: V.RELATIONS.map((r) => ({ ...r, evidence: E.relation(r) })), context: V.CONTEXT || [],
    predicates: D.PREDICATES, implications: D.IMPLIES, counterexamples: D.COUNTEREXAMPLES,
    tags: [...P.vocab.map((id) => ({ id, definition: "One of the map's general tags." })), ...P.addedTags.map((t) => ({ id: t.tag, definition: t.definition }))] };
  return { format: "math-map-pack/1", name: "Math Map", prefix: "", source: "https://github.com/A-Viable-Fork/Math_Map", builtFrom: MAP.builtFrom.commit,
    licence: "CC BY 4.0; quotations in receipts keep their own sources' terms", domains: MAP.domains, entries, words };
}

export function makeKit(out) {
  const kit = join(out, "math-map-kit"), lib = join(out, "math-map-library");
  for (const d of [kit, lib]) { if (existsSync(d)) throw new Error(`${d} exists already`); mkdirSync(d, { recursive: true }); }
  cpSync(join(ROOT, "kit"), kit, { recursive: true, filter: (s) => !/kit\.test\.mjs$|[\\/]library-readme\.md$/.test(s) });
  for (const f of SHARED) cpSync(join(ROOT, "scripts", f), join(kit, "engine", f));
  cpSync(join(ROOT, "LICENSE"), join(lib, "LICENSE"));
  const L = library();
  writeFileSync(join(lib, "library.json"), JSON.stringify(L));
  const names = Object.entries(L.domains).map(([d, v]) => { const n = L.entries.filter((e) => e.domain === d); return `| ${d} | ${v.name.toLowerCase()} | ${n.length} | ${n.filter((e) => e.actsOn && (e.invariants || e.hypotheses)).length} |`; });
  writeFileSync(join(lib, "READ-ME.md"), readFileSync(join(ROOT, "kit/library-readme.md"), "utf8").replace("{{COMMIT}}", L.builtFrom).replace("{{ENTRIES}}", String(L.entries.length)).replace("{{DOMAINS}}", names.join("\n")));
  return { kit, lib };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--out");
  if (process.argv.includes("--check")) {
    const tmp = mkdtempSync(join(tmpdir(), "make-kit-"));
    // NODE_TEST_CONTEXT, even empty, makes node skip the tests and report success, so it is taken out and the passes are counted.
    const env = { ...process.env, KIT_OUT: tmp }; delete env.NODE_TEST_CONTEXT;
    try {
      makeKit(tmp);
      const said = execFileSync("node", ["--test", "--test-reporter=tap", join(ROOT, "kit/kit.test.mjs")], { env, stdio: "pipe" }).toString(), n = Number(/^# pass (\d+)$/m.exec(said)?.[1] || 0);
      if (n < 22) throw new Error(`only ${n} tests ran`);
      console.log(`make-kit: PASS (the kit and library build, and ${n} tests pass on them)`);
    }
    catch (e) { console.log(`make-kit: FAIL\n${e.stdout?.toString().slice(-3000) || e.message}`); process.exitCode = 1; }
    finally { rmSync(tmp, { recursive: true, force: true }); }
  } else if (i > 0 && process.argv[i + 1]) { const r = makeKit(resolve(process.argv[i + 1])); console.log(`wrote ${r.kit}\nwrote ${r.lib}`); }
  else { console.log("make-kit: needs --out FOLDER or --check"); process.exitCode = 1; }
}
