# abc routes generation round

**Literature cutoff kept.** I used literature as it stood strictly before 2026-12-07. I did not search for, open, or use material about the 2026-12-07 announcement of proofs of abc, Vojta, effective Mordell or related results, or about its authors' recent work. Searches used dated bibliographic filters and fixed historical documents. No returned result was identified as touching the excluded announcement. Bibliographic searches surfaced older proof-claim titles outside the planned reading. I left those results unopened.

The runner was **chatgpt**. Round ABC-ROUTES-001 adds **62 entries** to D10, Diophantine Geometry and the ABC Conjecture. The branch is `chatgpt/abc-routes`, based on default branch `main` at `faef655cfcc24725ac15d436c7e33efcd34a481d`. There was no access to the companion branch and no pull request.

## Evidence

- 61 field receipt records across 50 entries use 58 distinct quoted windows from 18 papers. Every receipt names the quoted paper by DOI or arXiv identifier and gives a page or section. The excerpts record the SHA-256 of the downloaded PDFs. A few legacy PDF text layers drop glyphs, particularly ligatures in the Elkies copy. The receipts preserve the extracted text with layout whitespace and PDF control characters normalized. [Receipt ledger](../../generation/2026-12-08-abc-routes/receipts.json)
- All 62 entries are at the generated tier. Of 496 recorded field claims, 114 are sourced and 382 remain unchecked. Unchecked claims draw on unreceipted readings, inference or recalled standard mathematics. Six Mathlib links were verified at pin `380f2aafb622cb2c1c93dac545b6389083c68c51` and carry exact, special or ingredient grades. [Grading](../../generation/2026-12-08-abc-routes/grading.md)
- For Elkies, the DOI identifies the journal article and the author's historical PDF supplies the quotation. The Roth implication was also checked against a survey and the publication record for van Frankenhuijsen's 1999 paper. The precise effective Roth argument remains unchecked. I read IUT III, IUT IV and the 2018 Scholze-Stix manuscript at the comparison in question. The latter has no DOI or arXiv ID on the copy used, so the objection and response are receipted through Aberdein's preprint. [Scholze-Stix, §2.2](https://www.math.uni-bonn.de/people/scholze/WhyABCisStillaConjecture.pdf)

## Coverage

- [x] Number-field product formula, projective and Weil heights, the height machine, Northcott finiteness and Néron-Tate heights. D10-X01 to D10-X06.
- [x] Vojta's Nevanlinna dictionary, bounded-degree main conjecture, truncation and specialization to abc. D10-X10 to D10-X18 and D10-X58.
- [x] Belyi maps, Elkies's Mordell implication, Roth and the effective forms. D10-X19 to D10-X28 and D10-X59.
- [x] Frey curves, conductor versus discriminant, classical Szpiro and the equivalence of its sharp modified form with abc, modular degree and Faltings height routes. D10-X29 to D10-X41.
- [x] Arakelov arithmetic intersections and adjunction, geometric BMY, the arithmetic BMY route and its cohomology norm obstruction. D10-X42 to D10-X45 and D10-X61.
- [x] Baker's logarithmic forms, S-unit estimates and the Stewart-Tijdeman and Stewart-Yu bounds. D10-X46 to D10-X51.
- [x] The IUT route and Scholze-Stix objection, with Mochizuki's response. D10-X52 to D10-X53.
- [x] Specific blocks on open or failed routes, including the classical Szpiro exponent loss, missing conductor bounds, missing uniformity and varying prime support. D10-X23, D10-X34, D10-X36, D10-X38 to D10-X39, D10-X45, D10-X51 to D10-X53, D10-X57 and D10-X61 to D10-X62.
- [x] Mason-Stothers, Wronskians, Frobenius and the obstruction to transferring the proof to number fields. D10-X54 to D10-X57 and D10-X60.

Browse the [generated D10 entries](../../domains/D10.md) or query them with `node scripts/mathmap.mjs --domain D10 --full --limit 80`.

## Cost and verification

About 17 minutes of elapsed time through the pre-commit checks. Token totals and billed model cost were unavailable in the session. No separately billed service or paid download was used. The full `node scripts/check-all.mjs` gate and the online infrastructure check passed before the commit.
