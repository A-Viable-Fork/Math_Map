# Alpöge December proofs: declaration graph, dead-code map, seating draft

Status 2026-12-15. The report, the parser (`scripts/leandag.mjs`) and per-project statistics (`stats/`) land here; map data is unchanged [ruling: the owner, 2026-12-15]. Every number here is a **text parse, unconfirmed until compiled or checked against Sutherland's exports**. Any naming or classification below is in-family (written by Claude): a proposal until an outside reader checks it.

## Source and hashes

- Source: the Deicyde/alpoge-dec14 mirror at `e4d4ff2f` (2026-12-14). math.mit.edu and alpo.ge are refused by this environment's network policy, so Sutherland's page could not be read directly.
- The 14 release tarballs were downloaded from the mirror's release and all 14 match the mirror's `tarballs.sha256`; the unpacked tarballs are byte-identical to the mirror tree. The deobfuscation repository (1337isnot1337/alpoge-lean-deobfuscated, `1297292`) carries an identical hash list. Two copies agree; neither is Sutherland's page itself, so the hash match is **secondary**, not read at the origin.
- 15 Lake projects, 100,481 `.lean` files, 39,600 distinct file contents, Lean v4.34.1, Mathlib `d13f23b7`.

## Method

`scripts/leandag.mjs` parses each project without elaborating it: declarations with their namespaces, structure fields and constructors as aliases, `open`s, local notation, and import closures. A name resolves only to a declaration in the referring file's own import closure. Locally bound names (binders, `have`, `obtain`, `intro`, match arms) shadow globals. Roots are every declaration in `src/Statements/`.

Field notation (`h.w123456` with `h` a local) cannot be resolved without types, so reachability is reported as a band:

- **exact**: only names resolved by qualified lookup.
- **narrow**: plus field-notation guesses narrowed to a namespace the declaration already names.
- **strict**: plus field-notation guesses left wide (linked to every candidate), plus instances whose class is reachable.
- **upper**: plus every `simp`, `ext`, instance and similar implicitly used declaration in an imported file.

The truth for explicit references lies between exact and strict; upper adds the implicit uses a text parse cannot see.

## Pilot re-run (project-13, abc over number fields)

46,236 declarations (the brief's 46k reproduces), 279,975 edges, 29 roots, about 30 s. Reachable: exact 61%, narrow 81%, strict 90%, upper 90%.

The brief's 72% does **not** reproduce as a stable figure. Each resolver fix raised it: 94% at first (over-linking), 69% to 79% after import-closure filtering and local shadowing, 81% to 90% after resolving dotted names by their longest declaration prefix (that fix moved project-09 from 6.5% to 80%). The November GRH release came out near 100% on its exports. Verdict on the 72% pilot figure: **dead** as a headline number. The text parse is biased low, and only the export graph settles it.

## DAG summary, all 15 projects

| project | decls | exact | narrow | strict | upper | whole files dead |
|---|---|---|---|---|---|---|
| project-01 | 141,452 | 58.2 | 68.1 | 71.1 | 71.9 | 2,556 / 13,129 |
| project-02 | 116,311 | 62.4 | 75.4 | 78.5 | 79.2 | 2,055 / 11,459 |
| project-03 | 87,331 | 57.9 | 72.0 | 77.9 | 78.6 | 1,430 / 8,043 |
| project-04 | 89,551 | 60.3 | 74.8 | 78.6 | 79.2 | 1,111 / 7,806 |
| project-05 | 79,725 | 44.0 | 58.7 | 63.1 | 63.8 | 2,770 / 7,093 |
| project-06 | 67,135 | 54.5 | 68.8 | 76.6 | 76.8 | 1,239 / 6,154 |
| project-07 | 55,267 | 56.4 | 76.2 | 85.1 | 85.3 | 505 / 4,787 |
| project-08 | 56,311 | 59.8 | 78.7 | 87.3 | 87.5 | 352 / 4,667 |
| project-09 | 54,880 | 52.8 | 74.2 | 80.3 | 80.9 | 707 / 4,236 |
| project-10 | 50,132 | 36.0 | 55.6 | 65.4 | 65.7 | 1,409 / 4,077 |
| project-11 | 44,813 | 49.6 | 74.6 | 82.6 | 82.7 | 379 / 3,435 |
| project-12 | 52,057 | 58.4 | 80.0 | 86.4 | 86.6 | 297 / 3,283 |
| project-13 | 46,236 | 61.3 | 81.3 | 90.2 | 90.4 | 185 / 3,176 |
| project-zeros | 53,499 | 66.1 | 84.6 | 89.2 | 89.4 | 391 / 6,525 |
| project-zilber-pink | 149,025 | 64.2 | 75.1 | 78.3 | 78.6 | 2,072 / 12,611 |
| **all** | **1,143,725** | 57.3 | 72.7 | 78.1 | 78.6 | 17,458 / 100,481 |

"Percent reachable from the statements." Scrambled tokens left unresolved: 3% to 4% per project (6% in project-zeros); most are local names the binder scan missed.

## Dead-code map

- Every file is in some project's import closure from `Main.lean`: no file is dead at the import level. Dead code is declarations inside imported files.
- **By distinct content** (counting each of the 39,600 file contents once): 6,685 contents hold no strict-reachable declaration in any project that carries them; they hold 51,331 of 403,530 distinct-content declarations (12.7%). That is the skippable floor for someone reading the union once.
- **Shared library:** 3,004 file contents occur in 10 or more projects (2,012 in exactly 13). 2,058 of them are reachable in every project that holds them.
- The low projects (project-05 at 63%, project-10 at 65%) carry the most dead weight per project. They are the first to check against the exports.
- Plausible reading of the band: skippable is somewhere between about 10% and 40% of declarations per project, and the export graph will likely push it toward the low end.

## Shared ERH/abc bottleneck (the reading guide's claim)

`w357961.v810778.w423685 : w026558` is reachable by **exact** resolution from the final statements in both project-zeros (ERH) and project-11 (rational abc). The file holding it, `P/M91195.lean`, differs byte-wise between the two projects (different SHA-256), so "shared" means the same declaration name and the same statement, as two copies. 54 file contents are reachable in both projects. Whether every path passes through this theorem (a dominator check) is left to the export graph. Verdict: **plausible**.

**Dominator check on the text-parse graph (queue job al4, 2026-12-22, corrected after its check al4v; `scripts/alpoge-bottleneck.py`).** The headline theorem is `w072955.w765667` in project-11 (`AbcInequalityRationals.Statement`, `Statements/AbcInequalityRationalsProved.lean`) and `w493061.w765667` in project-zeros (`ExtendedRiemannHypothesis.Statement`, `Statements/ExtendedRiemannHypothesisProvedB.lean`); the short name `w765667` alone ends eight theorems across the two projects. It reaches `w357961.v810778.w423685` in 8 steps in project-11 and 6 in project-zeros. With `w423685` removed, the headline theorem still reaches 26,113 of 29,077 declarations in project-11 and 26,917 of 30,012 in project-zeros, and none of `w423685`'s four direct dependencies, so `w423685` dominates 2,964 and 3,095 declarations (itself included), about a tenth of each proof. It is the only way in to its four direct dependencies and to 82% and 84% of the 3,610 and 3,677 declarations below it; 647 and 583 of those are also reached other ways. Larger gates sit above it on the same paths (in project-11 each of the eight declarations above it is a gate, and every one dominates more than it does: the headline theorem and the two below it nearly the whole proof, 29,077, 29,071 and 29,066 declarations; four between 6,171 and 7,393; and one 2,965, a single declaration more than its 2,964; figures from the check al4fv), so it is one gate among several, not the gate of a cluster. The check al4v ran the dominated count over eight edge sets, from qualified names only to every scrambled component, variable lines and every visible instance and simp-like lemma: it stays between 2,544 and 3,173 in project-11 and between 2,570 and 3,162 in project-zeros, 8% to 12% of each proof, except on the graph of qualified names only, 19% and 14%. Which copy: 13 projects share one `P/M91195.lean` (git blob `ea4158b`) and project-zeros and project-zilber-pink another (`aa887f6`); the two differ only in writing the same one-line proof as a term or as tactics. In `P/M32970.lean`, which defines the statement `w026558`, the two projects' files agree through line 36 and differ in later proofs. Those two comparisons were made by hand from blob ids and file text; the script computes the rest, including that the 342-file import closure of `P/M91195.lean` has the same paths in both projects, 23 of them byte-identical. Four other statement files in project-11 and three in project-zeros (Artin holomorphy, Dedekind C and E) also reach it. All of this is a text parse at `e4d4ff2f`; the export graph (al1) can still confirm or move it. Verdict: **plausible** as before, now with the dominator half answered on the text graph.

## Novelty census, first pass

Two readings, both text-level.

**Statements in terms of project definitions.** 86% of reachable theorems across all projects (604,711 of 702,070) state something in terms of at least one project-defined declaration; per project, 81% to 92%. Pilot: 90% (the brief said about 92%). Project definitions that appear in reachable statements number 5,800 to 20,500 per project; 7,757 in the pilot (the brief said about 7k).

**The projects' own definitions against Mathlib** (`scripts/alpoge-novelty.py`, Mathlib at `d13f23b7`, the proofs' pin; result in `novelty.json`). Every strict-reachable `def` and `abbrev` outside `src/Statements/` is normalized (locals made positional, global names cut to their last component, whitespace collapsed) and sorted into one class. Counted once per distinct normalized definition across the 15 projects:

| class | distinct definitions |
|---|---|
| built on other project declarations | 41,581 |
| leaf (uses Mathlib only), no Mathlib match | 9,106 |
| thin alias of one Mathlib name | 65 |
| leaf whose body matches a Mathlib definition's body | 14 |
| leaf identical to a Mathlib definition, type and body | 1 |

82% of the projects' reachable definitions are built on other project definitions, so the novelty question narrows to the 9,186 leaves. Of these, 80 match Mathlib by text: aliases, plus restatements of `Real.logb`, `Matrix.transpose`, `Subadditive`, `Subtype.val`, `Bundle.Trivial`, a weighted total degree and Mathlib's modular-form `E₄CubeSubE₆SqForm`. Verdict: **plausible** as a lead list; text matching catches only near-verbatim copies. A leaf without a match is still unread, and a definition built on project definitions may still restate a Mathlib concept under project names. The next step is a type-level comparison, which needs elaboration (the export graph's constant types would serve).

## Seating draft for the 41 statements

D10's `theorem` status means proved in the literature. These statements need the proposed status **kernel-checked, unpublished, fidelity unsettled** (the name and its definition are the owner's call). OpenAI's 12 December manuscripts claim routes to some of the same conjectures; where one does, it would seat as a second claimed route beside these.

**Direct fit in D10 (15).** The D10 entry each would sit under is in brackets:

| statement | project(s) | D10 home |
|---|---|---|
| AbcInequalityRationals | 11 | Masser-Oesterlé abc, effective abc [X16, X19] |
| AbcInequalityFields | 13 | number-field abc with discriminant term [X17, X18] |
| AbcInequalityRelative | 02, 13 | abc over number fields with discriminant [X18] |
| SzpiroConjecture | 05, 10 | Szpiro's conjecture [X47] |
| SzpiroConjectureSharp | 01, 10 | Szpiro, modified height form [X47, X48] |
| VojtaConjecture | 06 | Vojta's main conjecture [X25] |
| EffectiveMordell | 03 | effective Mordell [X40] |
| EffectiveMordellSharp | 03, 06 | effective Mordell [X40] |
| SharpMordellConjecture | 02 | effective Mordell [X40] |
| MordellPlaneCurves | 11 | Mordell-Faltings, effective [X39, X40] |
| EffectiveRoth | 11 | Roth, conditional effective Roth [X31, X33] |
| EffectiveRidout | 03 | Roth (p-adic form) [X31] |
| EffectiveSubspace | 11 | Schmidt subspace as Vojta for hyperplanes [X34] |
| BogomolovMiyaokaYau | 02 | BMY and the arithmetic BMY route [X60, X63] |
| FourTermEquation | 12 | effective S-unit equation bounds [X70] |

**Adjacent: fit D10 with a new entry (8).** HeightConjecture (03, abelian-variety heights), EffectiveFaltings (02), EffectiveFaltingsCosets (05), EffectiveShafarevich (02), ShafarevichVarieties (01), UniformMordellCount (08), UniformMordellCountSharp (03, 08), ClassGroupsAndFields (11, counting fields under explicit tower bounds).

**New region (18).** Zeta and L-functions: ExtendedRiemannHypothesis, ArtinHolomorphy, DedekindConjecture (zeros). Bombieri-Lang and hyperbolicity: BombieriLangConjecture (01, 05), BombieriLangHeights (04, 05, 09), BombieriLangHypersurface (04), UniformBombieriLang (04). Elliptic curves and torsion: SerreUniformityQuestion (04, 06, 07, 08), TorsionConjecture (01), LangSilvermanConjecture (01). Unlikely intersections: ZilberPinkConjecture, ZilberPinkHeights (zilber-pink). Recurrences: SkolemProblem, SkolemPositivity (03). Others: ErdosSzemeredi (03), FueterPolyaConjecture (05, 07), FueterPolyaExplicit (03), PolynomialValues (07).

The brief's split was 19 and 22; this draft gives 15, 8 and 18. If the 8 adjacent statements join D10, the split is 23 and 18. The Bombieri-Lang four could sit in D10 under Vojta [X25] as consequences, which gives 27 and 14. The draft seats by statement name and a glance at each final `Statement`; it has not read every statement in full. The seating cross-check against Rubinstein's grouping on the coordination queue (job al5) reads this table as its input.

## Cross-checks against the deobfuscation repository

Against 1337isnot1337/alpoge-lean-deobfuscated at `1297292` (its head had moved to `baa4d36` by 2026-12-16, with `data/names.tsv` and `data/name-evidence.tsv` unchanged). Its README credits a model of another family and a human maintainer for the names, so its names are proposals from outside this project's model family, not an outside human reading. Its import counts are mechanical and serve as an independent check:

- Its `data/targets.tsv` gives, for each of the 56 proof entry points, the number of modules the entry imports. This parser's import closure gives the same count for all 56. That is **confirmed** for file-level import parsing.
- Its `Edition/Names/` holds proposed names for all 15 projects (282,394 names); only the 297-row public table is joined here, and a fuller join is possible.
- All 297 rows of its public-name table (`data/names.tsv`) name a declaration this parser found, and all 297 are strict-reachable. One name, `w439130.w408040.v732650` in project-05, is defined in three files that are never imported together; the copy the entry point uses is reachable.
- 1,664 of the 4,052 rows of its name-evidence table match a declaration by module and short name, and 1,602 of those are strict-reachable. The other rows name local variables or proof blocks, which are not declarations.

A second text parse made elsewhere for this project reported projects 07, 09 and 10 at 20% to 29% reachable. This parser read project-09 at 6.5% until it resolved dotted names by their longest declaration prefix (`w...w423685.w549186`, a theorem used by field notation). After that fix project-09 reads 80%. The low readings in that parse likely share the same cause (**inferred**).

## Proposed names joined onto the graph

`scripts/alpoge-names.py` joins the deobfuscation repository's name tables, at `32597ff` (2026-12-16), onto every declaration of the 15 graphs. Its `Edition/Names/` maps each scrambled name component (`w######`, `v######`) to a proposed reading: 282,394 entries, 81 components with more than one row (the first row is used). `Edition/Index/` gives each module a reading name and per-file local overrides, which take priority in their own file. Each component of a declaration's full name is replaced in that order: local override, table, or left scrambled.

- All 1,143,725 declarations get a reading for their last component: 179,827 from a local override, 919,939 from the table, 43,959 already plain. 1,142,166 are named in every component; the other 1,559 keep a scrambled namespace component.
- All 100,481 files get a module reading name.
- `names/spine/<project>.tsv` lists each proof wrapper's direct project dependencies with their readings (681 rows), the readable top of each proof. `names/summary.json` holds the counts. The full per-declaration tables (internal name, kind, file, module reading, proposed reading, reach level, source of each component) are 25 MB compressed and stay outside the repository; the script regenerates them in seconds.

Every reading is a **proposal** from another model family. The repository credits a GPT-family model and a human maintainer for it, and it is unchecked here. A reading says what the namer took the declaration to be. Whether it is right is a separate question, and only reading the declaration settles it.

## What lands, and what waits

Landed here: this note, the parser and `stats/` (one summary per project: counts only, with the parser's source-quoting samples removed, since the proofs carry no licence). The node and edge lists stay outside the repository.

Waiting: the new D10 status (its name is the owner's call), the 15 direct seats, the adjacent entries and the new region. The exact declaration graph from Sutherland's exports (coordination queue job al1) replaces every reachability number above when it lands. Reproduce a summary with `node scripts/leandag.mjs <mirror>/Arithmetic/<project> out.json` on the mirror at `e4d4ff2f`.
