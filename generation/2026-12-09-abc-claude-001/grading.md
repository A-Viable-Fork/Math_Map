# Grading: ABC-CLAUDE-001

Date 2026-12-09. Evidence marks: **read**, **secondary**, **inferred**, **recalled**, **unknown**. Verdicts: confirmed, marginal, plausible, needs refinement, dead.

This grading is the authoring session's own, made against the sources it landed; it is a proposal. No independent grader has read the round, and the operator rules on what lands by merging the branch. Every entry stays at the generated tier, and every field starts unchecked; a field is raised to sourced only where receipts marked `states: "field"` together state all of it (`scripts/evidence.mjs`).

## What was checked, and how

- **Receipts.** All 100 receipt quotes occur verbatim (whitespace normalized) in their excerpt files, checked by `scripts/mathmap.mjs --check`. 22 excerpt files were landed: 16 Wikipedia pages at pinned pre-cutoff revisions, 3 arXiv abstract pages and 3 PDFs (Scholze-Stix 2018, Mochizuki 2018, Oesterle 1988); 8 Mathlib excerpt files were written at the pin; the Crossref log is `crossref.json`. Each excerpt header records the source URL and the SHA-256 of what was fetched.
- **Which receipts state a field.** 38 receipts are marked as stating their field whole; they raise 19 fields of 17 entries to sourced. After a second pass, seven receipts first marked whole were lowered to part, because the window states only part of the claim: X16 (the hypotheses on F, S and U are absent), X35 (the window omits the fibration hypotheses), X41 (a paper title, not a statement), X54 status (the abc article's status of abc, not of IUT), X64, both windows (they state that the assumption fails and the degrees, not the polynomial).
- **Existence of sources.** 43 DOIs resolved at Crossref (`crossref.json`), 3 arXiv ids and 3 PDFs fetched. 5 sources are cited from memory, marked `recalled` (Bombieri 1994, Granville-Tucker 2002, Szpiro 1990, Vojta 1988, Mochizuki 2010); they receipt nothing.
- **Recall was wrong twice.** The DOI first recalled for Stewart-Yu 1991 resolved to another paper, and the one first recalled for Baker 1966 to Baker's part III. Both were corrected by bibliographic search at Crossref before use. Every locator (section, theorem number) not inside a landed window is marked recalled in the entry.
- **Mathlib.** 9 links at the pin `380f2aa`, each declaration read in the pinned file and excerpted by `scripts/formal.mjs --excerpt`. Two are exact and whole: `Polynomial.abc` on X62's description and `Polynomial.flt` on X65's statement, which makes those fields formal. `Nat.radical_eq_prod_primeFactors` is exact on X08 but states only its first sentence, so it is not whole.

## Verdicts by group

| Group | Entries | Verdict | Where it is weakest |
|---|---|---|---|
| Heights | X01 to X08 | plausible | X02 and X03 have no receipt for the statement; X05's isogeny claim is recalled |
| abc statements | X09 to X13 | confirmed for X09 and X11 statements; plausible for X10, X12; marginal for X13 | X12's explicit factor and X13's statement are recalled |
| Vojta | X14 to X22 | plausible | X14's main theorems and X15's table are recalled; X19's hypotheses (uniformity) are recalled |
| Belyi and Elkies | X23 to X29 | plausible; X27, X28, X29 confirmed on statement | X24's proof sketch and X26's obstacle are recalled |
| Frey, Szpiro, modular | X30 to X39 | plausible; X31 confirmed on statement | X30's semistability normalization, X33's exponent 6/5 (the Oesterle scan garbles it; Wikipedia gives 1.2), X36 to X38 recalled |
| Arakelov, BMY | X40 to X45 | plausible; X40 confirmed | X42, X43 and X44 have no receipt; X43's form is recalled |
| Linear forms | X46 to X53 | X49, X50, X51 confirmed on statement; X46, X47 plausible; X48, X52 marginal; X53 plausible as inference | X47's constants, X48 and X52 recalled |
| IUT | X54 to X57 | X57 confirmed as a record of two positions; X54 to X56 plausible | the route's shape beyond the Scholze-Stix account is recalled |
| Failed and open | X58 to X61 | X58 confirmed; X59, X60, X61 plausible as inference | X60's claim about known degree bounds is recalled |
| Function field | X62 to X66 | X62 confirmed (formal), X65 confirmed (formal), X63 confirmed in part, X64 plausible (its example is not in the window); X66 marginal | X66's statement is recalled |

Nothing is graded dead. No field is graded contradicted.

## Prior art (after generation)

The route graph is a typing of what the survey literature already lays out (Lang 1990, Bombieri-Gubler chapter 12, Vojta's CIME notes, Oesterle 1988, Granville-Tucker 2002, recalled). Its additions are the explicit obstruction entries; whether a survey before the cutoff states X59 or X61 in this form is unknown to this round, and is the first thing a reader of those surveys should check.

## What would land more

Reading the queued papers at the cited locators (catalogue status queued, 47 rows) and windowing the statement of each entry now without a field-stating receipt, starting with Elkies 1991 (X24), Frey 1989 (X30, X36), Parshin 1990 (X42, X43), Stewart-Yu 2001 (X51's hypotheses) and Mason 1984 (X66).
