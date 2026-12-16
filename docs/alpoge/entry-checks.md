# Alpöge statements: the deobfuscation repository's final entry check

`entry-checks.tsv` tags each of the 41 statements in the seating draft (`README.md`, "Seating draft for the 41 statements") as passing or not passing the final entry check of the deobfuscation repository, 1337isnot1337/alpoge-lean-deobfuscated.

**Pinned commit:** `32597ffc52a93cf85719d9b621f626332f01f21e` (2026-12-16T01:05:27Z, the repository's head when read). A second column gives the tags at `8d1dd2f1b227f554b5aa484de41bafbaac7e004a` (2026-12-15T23:34:42Z) for comparison.

**What counts as passing.** The repository's `EntryPoints/README.md` has a "Results" table with one row per published entry: 56 entries over the 41 statements, each entry the renamed final `Statement` of one original `Statements.*Proved` module, with the verdict **Checked** or Draft. A statement passes when every one of its entries is Checked. At the pinned commit the 50 Checked entries are exactly the ones whose original module appears in `data/edition-builds.tsv`, the repository's table of renamed modules it has compiled, and the 6 Draft entries are exactly the ones missing from it, so the two readings agree.

**Result at the pinned commit:** 35 pass, 6 in draft. This matches the repository's own README ("35 of 41 statements checked in full · 50 of 56 entries"). The expected count was 32 and 9; that is the state at `8d1dd2f`, about ninety minutes earlier, after which TorsionConjecture, ZilberPinkConjecture and ZilberPinkHeights moved to Checked. The tags are not forced to the expected count.

| seat | statement | draft part (project) |
|---|---|---|
| direct | AbcInequalityRelative | AllDegrees (02); RelativeForm (13) is Checked |
| adjacent | HeightConjecture | Statement (03) |
| new region | BombieriLangHeights | FromEquations (04); the parts from 05 and 09 are Checked |
| new region | BombieriLangHypersurface | Statement (04) |
| new region | UniformBombieriLang | Statement (04) |
| new region | LangSilvermanConjecture | Statement (01) |

By seat: direct 14 of 15 pass, adjacent 7 of 8, new region 14 of 18.

**What this is not.** The verdicts are the deobfuscation repository's own: they say its renamed statement was checked against the original, not that the proof is right or that the statement means what its D10 entry means. Fidelity stays unsettled. Nothing here changes a D10 status field; the status name and its definition are the operator's call. The counts move while that repository works, so re-run before relying on them.

Reproduce: `python3 -I scripts/alpoge-entry-checks.py <clone of the deobfuscation repository> docs/alpoge/README.md 32597ffc52a93cf85719d9b621f626332f01f21e 8d1dd2f1b227f554b5aa484de41bafbaac7e004a > docs/alpoge/entry-checks.tsv`
