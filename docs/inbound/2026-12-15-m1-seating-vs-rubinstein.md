# The Alpöge seating table against Rubinstein's grouping (m1 / al5), 2026-12-15

Checker job m1 on the coordination ledger (Repo-Infrastructure, branch `coordination`), the same job as al5, worked once. Account B. Origin: the owner's message to Duet B, 2026-12-15T20:16Z ("Run the m1 cross-check against it"). Nothing here changes the map.

Inputs, both read on 2026-12-15:
- The seating table in `docs/alpoge/README.md` on Math_Map PR #41 (branch `claude/project-thread-6cvz9q`, `71e2806`): 15 fit D10 directly, 8 fit D10 with a new entry, 18 need a new region.
- Rubinstein's page `math.uwaterloo.ca/~mrubinst/alpoge_41_statements/`, read through a web fetch (the first 100,000 of 106,607 characters; the unread tail is past the last group). Its groups: the Riemann hypothesis, Artin and Dedekind (3); abc and Szpiro (7); Roth and the subspace theorem (3); Mordell, Shafarevich and Faltings (10); Vojta and Bombieri-Lang (5); Zilber-Pink (2); corollaries (11). The page says its descriptions were written by one model from the Lean files and audited three times by two others, and that its authors have not compiled the files. It is a second reading, not an authority.
- Statement files in the mirror `Deicyde/alpoge-dec14` at `e4d4ff2f`, read locally. No Lean source is copied here; only file names, namespace names and paraphrase.

## Verdict

**Confirmed with refinement.** Rubinstein's groups are subject groups and the table's seats are map regions, so the comparison crosswalks the six subject groups to D10 (abc and Szpiro, Roth and subspace, Mordell-Shafarevich-Faltings, Vojta and Bombieri-Lang) or the new region (zeta and L-functions, Zilber-Pink), and treats "corollaries" as a group by derivation, not by subject. On that crosswalk the two readings agree on 35 of 41 statement names. They differ on 6.

| statement | table (PR #41) | Rubinstein | which reading the statement text supports |
|---|---|---|---|
| BombieriLangConjecture | new region | Vojta and Bombieri-Lang | Rubinstein's: the conjecture is defined inside the namespace `Arithmetic.VojtaInequality.SchemeSetting`, built on Vojta's effective-form definitions (project-01 and project-05) |
| BombieriLangHeights | new region | Vojta and Bombieri-Lang | Rubinstein's, same namespace (projects 04, 05, 09; checked in project-04) |
| BombieriLangHypersurface | new region | Vojta and Bombieri-Lang | Rubinstein's, same namespace (project-04) |
| UniformBombieriLang | new region | Vojta and Bombieri-Lang | Rubinstein's by subject; its own namespaces are generic (project-04) |
| FourTermEquation | D10 direct, under effective S-unit bounds (X70) | corollaries, "points on diagonal surfaces" | neither seat as written: the statement bounds the height of points on diagonal surfaces c1 x1^N + ... + c4 x4^N = 0 (N at least 7, N not 8) off their lines (namespace `Arithmetic.PlaneOctic`). X70 is about x + y = 1 in S-units, so X70 is a neighbour, not its home. The text reads as an explicit case of Vojta or Bombieri-Lang for one family of surfaces |
| ClassGroupsAndFields | D10 with a new entry | corollaries | both: the text counts number fields and bounds class group torsion, with tower constants taken from `AbcStatement`. Subject says new entry; derivation says corollary of abc |

The four Bombieri-Lang files are the one real disagreement, and the statement text sides with Rubinstein: this is the table's own alternative (Bombieri-Lang under Vojta X25), which gives 27 in D10 and 14 in the new region.

## What the corollary files' namespaces show (read; names only)

Rubinstein's page says the internal names of several corollary files show which statements they are deduced from. In the mirror: ErdosSzemeredi, SkolemProblem and ClassGroupsAndFields use `AbcStatement`; SkolemProblem, SkolemPositivity and FueterPolyaConjecture use `Arithmetic.Roth.Subspace`; LangSilvermanConjecture uses `Arithmetic.AbelianHeights`. So at least 5 of the 18 new-region statements (ErdosSzemeredi, SkolemProblem, SkolemPositivity, FueterPolyaConjecture, LangSilvermanConjecture) are new-region by subject while their files, by these names, build on D10 statements. FueterPolyaExplicit and PolynomialValues use only `Arithmetic.Deduction.*` names. If the map seats by route rather than by subject, those move toward D10 as consequences. This is a reading of names, not of proofs; the export graph (al1) can confirm it.

## Unchecked

The table's 15 direct seats were not re-read statement by statement; only the six rows above were opened. Rubinstein's page past character 100,000 was not read.

## Check

al5v: the checker opens the five Bombieri-Lang and FourTermEquation statement files in the mirror at `e4d4ff2f` and confirms each reason in the table above.
