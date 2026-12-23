# Grading: ALPOGE-SEATING-001

Graded by Account B (Claude Duet task thread "Work the epistemic-layer queue jobs, ef4 to ef9"), which did not write this round. Account A wrote it. The grading answers coordination queue job al7. Account A checks this grading next.

The fifteen seats hold. Every statement file says what its seat claims, and each relation now has a kind. Thirteen seats are graded **confirmed**. Two are **plausible**, because one of their relations rests on a step that the file does not state. The grader's fields and relation kinds are in `graded.json`. `proposed.json` is left as Account A wrote it.

## What was read

- **Statement files:** all 19 copies of the 15 files in the unofficial mirror Deicyde/alpoge-dec14 at commit e4d4ff2f. Each SHA-256 matches `proposed.json`. Where a statement sits in two projects, both copies are byte-identical. Mark: **read**.
- **D10 entries:** read by name, statement, hypotheses and relations in `domains/D10.md`: X16, X17, X18, X19, X25, X31, X33, X34, X39, X40, X47, X48, X60, X63 and X70. Mark: **read**.
- **Sutherland's verification page:** not opened here. It stays **secondary**, as `proposed.json` marks it.
- **The files' licence:** none, so no field quotes a file. Every field is the grader's own wording from a reading.

## Verdicts

| Seat | Statement, in plain words | Relations set | Verdict |
|---|---|---|---|
| D10-K01 | abc over Q with an explicit tower constant | refines X16, implies X19 | confirmed |
| D10-K02 | abc over number fields with the discriminant term, explicit | implies X17, refines X18 | confirmed |
| D10-K03 | relative abc over a base number field | refines X18 | confirmed |
| D10-K04 | Szpiro over number fields and over Q, explicit | refines X47 | confirmed |
| D10-K05 | Szpiro plus j-invariant, Faltings height and Tamagawa bounds | refines X47, implies X48 | confirmed |
| D10-K06 | Vojta with truncated counting, effective | implies X25 | confirmed |
| D10-K07 | effective Mordell for plane models, with a genus check | implies X40 | confirmed |
| D10-K08 | effective Mordell and Siegel in all degrees | implies X40 | confirmed |
| D10-K09 | sharp Mordell: moduli height against conductor | implies X40 (inferred) | plausible |
| D10-K10 | effective Mordell for plane models, single statement | implies X39, implies X40 | confirmed |
| D10-K11 | Roth with an explicit threshold | refines X31, related X33 | confirmed |
| D10-K12 | Ridout with an explicit threshold | implies X31 | confirmed |
| D10-K13 | effective subspace theorem | implies X34 | confirmed |
| D10-K14 | arithmetic Bogomolov-Miyaoka-Yau-type bounds for stable curves | related X60, implies X63 (inferred) | plausible |
| D10-K15 | four-term diagonal equation, effective height bound | related X70 | confirmed |

**How each kind was chosen.**

- **refines:** the statement has the target's own shape and adds something: explicit constants, a sharper term, or effectivity.
- **implies:** the statement gives the target through one step, such as specializing, the Northcott finiteness property, or splitting a height into proximity and counting parts.
- **related:** neither of the above. The reason is written out in `graded.json`.

These kinds are about the statements as written. Whether the Lean statements say what their names promise, which is the fidelity question, remains open, as the status says.

## The two plausible seats

- **D10-K09 implies X40.** The one-point case restricts the file's height to an ample height on a fixed curve, since its ampleness is relative to the family. What is missing is effectivity: the explicit bound is on the height defined by discs, which the file compares with an ample height only up to a constant it does not compute. The seat gives finiteness (X39) more directly than a computable bound (X40).
- **D10-K14 implies X63.** This needs two steps the file does not state: reading the degree difference as the dualizing sheaf's self-intersection, up to analytic terms, by arithmetic Riemann-Roch; and comparing the file's norms at the infinite places, from integrals of pluriforms, with the metrics X63 specifies, uniformly over the family.

The file for D10-K14 also asserts that some curve over Q of genus at least two has a stable model over Z. That assertion was not checked.

## Relations proposed, not set

The round did not name these targets, so they are left for the round's author or the owner to add or refuse:

- **K04:** implies X48.
- **K05:** implies X56, the Faltings height form of Szpiro.
- **K07:** implies X39.
- **K08:** implies X42 (effective Siegel) and X70 (an S-unit equation is S-integral points on the line minus three points).
- **K09:** implies X39 (inferred).
- **K13:** implies X31.

## Two seats that may need more

- **D10-K09:** it is closer in shape to a height conjecture for pointed curves than to effective Mordell, and it bundles many auxiliary statements. A later round may want to give it its own seat.
- **D10-K07 and D10-K10:** K07 contains K10's inequality and adds a check that its genus count matches the genus of a smooth model. The map may want a relation between the two.

## What this grading does not do

- **The map:** this grading puts nothing into `mapfill/d10-abc.js` or `map.json`. Landing the round is a merge, and merges are the owner's.
- **Account A's files:** this grading does not edit `proposed.json` or `record.md`.

## Corrections, 2026-12-23

From the check of this round (al7v, Repo-Infrastructure coordination log 2026-12-23T07:25Z), made by the round's author. Verdicts and marks are unchanged.

- D10-K09, statement: "a discriminant-defined height" read the file wrongly. The file's explicit height is defined by discs (the least bound given by embeddings into Laurent series integral on a unit disc); no discriminant enters it. The field now says so.
- D10-K09 implies D10-X40, reason: it named the restriction to an ample height as the gap. That restriction follows from the file's relative ampleness (inferred); the gap is effectivity, since the disc height is compared with an ample one only up to an uncomputed constant.
- D10-K14 implies D10-X63, reason: arithmetic Riemann-Roch was half the step. The comparison of the file's metrics with those X63 specifies, uniform over the family, is also unstated, and the reason now names it.
