# Grading: ABC-MERGE-001

Date 2026-12-09. Evidence marks: **read**, **secondary**, **inferred**, **recalled**, **unknown**. Verdicts: confirmed, marginal, plausible, needs refinement, dead.

This grading is the merging session's own and a proposal; no independent grader has read it. It grades the merge, not the mathematics: each round's own grading stands for its entries (`generation/2026-12-09-abc-claude-001/grading.md`, `generation/2026-12-08-abc-routes/grading.md`). Every entry stays at the generated tier.

## What was checked

- **Quotes.** All 261 receipt quotes occur verbatim (whitespace normalized) in their files, checked by `scripts/mathmap.mjs --check`; every candidate file matches its recorded hash. **read**
- **Matches.** Each of the 40 pairs was read from both texts, and the reason is one line in `matches.md`. Grade: confirmed for 33, plausible for the 7 with a conflict, where the two may describe neighbouring claims rather than one.
- **Uniques.** All 48 are kept, the failed, blocked and disputed routes among them.

## Receipts of ABC-ROUTES-001 read as part

Under the rule both rounds now share, these windows state only part of their field. **read**

| Old id | Receipt | Field | Why part |
|---|---|---|---|
| X01 | 0 | output | the window states deg(f) = 0 by the product formula; reading it as the sum of local logarithms needs the definition of deg |
| X02 | 0 | output | the window states the case n = 2, not every n |
| X15 | 0 | input | the window lacks the finite set S of places |
| X17 | 1 | output | the log c and log rad(abc) form needs the dictionary, outside the window |
| X35 | 0 | output | the clause on the optimal curve is not in the window |
| X37 | 1 | output | the bound h_F <= (1/2) log deg + 9 is in the other window |
| X37 | 2 | output | the extracted text of (3.3) drops the factor 1/2 |
| X53 | 0 | description | "at the comparison of log-volume quantities" is not in the window |
| X62 | 0 | broken | the window breaks off before the need for uniform constants |

## Mathlib links judged against text not kept

Seven links were made by one round against its own text, where the pair kept the other's. Each was read again against the kept text; all seven hold (`decisions.js`, LINKS). Two change: Claude's `Nat.radical_eq_prod_primeFactors` on D10-X11 becomes special (the kept text defines rad on nonzero integers), and Claude's `Polynomial.abc` on D10-X84's statement becomes exact and whole, since the kept statement is the text the description link already holds on. Two of ChatGPT's links duplicated Claude's and were dropped.

## Conflicts left unsettled

| Entry | Field | The two readings |
|---|---|---|
| D10-X18 | statement | discriminant inside the (1 + epsilon) factor, or outside it with epsilon h |
| D10-X24 | status | heuristic, or theorem |
| D10-X32 | hypotheses | abc over the number field of alpha, or rational abc through binary forms |
| D10-X50 | statement, status | exponent 6/5 + epsilon (Oesterle, recalled; the pinned Wikipedia window gives 1.2 for the modified Szpiro conjecture), or 3/2 + epsilon/4; theorem, or blocked |
| D10-X56 | statement, status | equivalent to Szpiro, or yields sharp abc; conjecture, or open |
| D10-X75 | status | obstruction, or blocked |
| D10-X83 | status | obstruction, or blocked |

The status conflicts at X75 and X83 are vocabulary more than fact: both rounds agree on what stops the route. They wait on the operator's reading of the two words. The others wait on a receipt dated before 2026-12-07.

## Field evidence, before and after

Before, as each round graded itself: ABC-CLAUDE-001 had 19 fields of 17 entries sourced and 2 formal; ABC-ROUTES-001 reported 114 of 496 field claims sourced under its rule that a receipt naming the claim counts. The counts differ in rule and unit and do not add.

After, on one rule (a field is sourced only where receipts marked as stating it whole cover it, and a conflict holds it unchecked), over nine fields of 88 entries: 147 sourced, 3 formal, 642 unchecked. By field, sourced: statement 46, description 36, status 25, output 24, hypotheses 5, input 5, preserved 4, broken 2; formal: statement 2, description 1.
