// Role: D10, routes to the abc conjecture. The merged region of round ABC-MERGE-001, which joined the two rounds
//   that wrote D10 independently off faef655: ABC-CLAUDE-001 (generation/2026-12-09-abc-claude-001) and
//   ABC-ROUTES-001 (generation/2026-12-08-abc-routes). The entries are generation/2026-12-09-abc-merge/merged.json,
//   written by merge.mjs there; this file defines the vocabularies they are checked against and the three rounds.
// Contract: exports STATUS (each known status with its definition: the one place D10's status vocabulary is
//   defined), RELATIONS, CHECKS, RECEIPT_FIELDS, ROUNDS (rows for mapfill/generated.js), ENTRIES (GENERATED rows)
//   and LINKS (Mathlib links for mapfill/formal.js). Beyond the generated-entry fields each entry carries:
//   statement, hypotheses, status (a key of STATUS), obstacle (required where the status is open, blocked, failed
//   or obstruction), relations [{ kind, to, from }] (kind one of RELATIONS), sources [{ ref, cite, at, check, round }]
//   (check one of CHECKS) or unsourced (why none), receipts [{ field, file, quote, states, round, against? }]
//   (states "field" when the receipts so marked together state the whole field, "part" otherwise; against names
//   the round whose reading, not kept, the receipt was written for), from (each source round's own id), kept and
//   basis (whose text was kept and why), fieldFrom, otherReading and conflicts (fields the two readings state
//   differently; unchecked until settled). Checked by scripts/mathmap.mjs; scripts/evidence.mjs reads states and
//   conflicts.
// Invariant: data only. Every entry is generated: its claims start unchecked and rise only on receipts.
"use strict";
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const STATUS = {
  definition: "Fixes a construction or a quantity; nothing is asserted beyond that it is well defined.",
  theorem: "Proved in the literature, as an unconditional result or as an implication whose premises may be conjectures.",
  conjecture: "Stated in the literature as expected and not proved.",
  open: "A route or problem the literature names as unresolved, with what it would need.",
  blocked: "A route that stops at a named step: the known methods do not reach the target from here.",
  failed: "A claimed proof found incorrect.",
  disputed: "A claimed proof whose correctness is contested in the literature, with both positions recorded.",
  obstruction: "Names what blocks a route, or why a proof does not transfer: a generated or sourced explanation, not a result.",
  heuristic: "An analogy or translation that suggests statements and proves none.",
  // [ruling: the owner, 2026-12-16] the name "kernel-checked, unpublished, fidelity unsettled".
  "kernel-checked": "Kernel-checked, unpublished, fidelity unsettled: a Lean proof that Lean's kernel accepts with the standard axioms only, not yet published or refereed in the literature, and whose formal statement is not settled to say what the named result says.",
};
const BLOCKING = ["open", "blocked", "failed", "obstruction"];
const RELATIONS = ["implies", "implied-by", "equivalent", "uses", "instance-of", "generalizes", "analogue", "refines", "disputes", "blocks", "blocked-by", "related"];
const CHECKS = ["crossref", "excerpt", "arxiv", "mathlib", "recalled"];
const RECEIPT_FIELDS = ["name", "description", "statement", "hypotheses", "status", "input", "output", "preserved", "broken", "obstacle"];

const MERGE_DIR = "generation/2026-12-09-abc-merge";
const ROUNDS = [
  { id: "ABC-CLAUDE-001", dir: "generation/2026-12-09-abc-claude-001", file: "entries.js",
    sha256: "c791d298886f5045821211151b2130c4d360d0720f64f56bb99b2c1410fd5447", grading: "generation/2026-12-09-abc-claude-001/grading.md", mergedInto: "ABC-MERGE-001" },
  { id: "ABC-ROUTES-001", dir: "generation/2026-12-08-abc-routes", file: "entries.json",
    sha256: "5b1457accd4c10a223f0063e98981f57b4d994f4d88b45fe313c2b86b6b9caf0", grading: "generation/2026-12-08-abc-routes/grading.md", mergedInto: "ABC-MERGE-001" },
  { id: "ABC-MERGE-001", dir: MERGE_DIR, file: "merged.json", sha256: "f8c94db2aa3b87e174078bcc18c539d39caaf59b8da3ed9e0141b75f9ce1b594", grading: `${MERGE_DIR}/grading.md`,
    sources: ["ABC-CLAUDE-001", "ABC-ROUTES-001"] },
];

const M = JSON.parse(readFileSync(join(__dirname, "..", MERGE_DIR, "merged.json"), "utf8"));
const ENTRIES = M.entries.map((e) => ({ primitive: false, complexity: "Not applicable (a statement, not a computation)", ...e }));
const LINKS = M.links;

module.exports = { STATUS, BLOCKING, RELATIONS, CHECKS, RECEIPT_FIELDS, ROUNDS, ENTRIES, LINKS };
