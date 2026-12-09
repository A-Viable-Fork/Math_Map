# Round report: routes to the abc conjecture (ABC-CLAUDE-001, runner claude)

## The hard rule, and that it was kept

**Rule:** author from the literature as it stood before 2026-12-07. Do not search for, open or use anything about the 2026-12-07 announcement of proofs of abc, Vojta, effective Mordell or related results, or about its authors' recent work; if a search result touches it, do not open it, and record that it appeared.

**Kept.** This round opened nothing dated on or after 2026-12-07, and nothing about the announcement. The practice:

- arXiv was never searched; only arXiv ids known in advance were fetched (math/9806171, math/0106212, math/0408168, all before 2005).
- Crossref was queried by DOI, or by bibliographic search filtered to publication dates before the cutoff; the log is `crossref.json`.
- Every Wikipedia page was fetched at a pinned revision dated 2025-06-01 or earlier (revision ids in each excerpt header and in each entry's sources), never at the live page.
- The other PDFs are dated 1988 (Oesterle) and July 2018 (Scholze-Stix; Mochizuki's comments).
- Because the announcement's authors are unknown to this round, it also avoided, on purpose, every claimed abc proof or refinement of inter-universal Teichmuller theory after 2020. IUT enters only through the 2021 publication record and the 2018 exchange.
- **No search result touching the announcement appeared.** No general web search was run.

## Runner and branch

Runner: claude. Branch: `claude/abc-routes`, off `main` at `faef655`. The other runner's branch was not read.

## What landed

- **66 entries**, D10-X01 to D10-X66, in a new added domain D10, "Arithmetic: routes to the abc conjecture" (`mapfill/domains.js`; entries in `mapfill/d10-abc.js`, pushed into `mapfill/generated.js`), every one at the generated tier.
- **Known status:** 44 theorem, 8 conjecture, 3 disputed, 2 open, 4 obstruction, 1 failed, 3 definition, 1 heuristic.
- **Each entry** carries its statement, hypotheses, known status, relations (144 typed edges among the 66), sources and receipts, plus the map's own fields (description, input, output, preserved, broken, tags, carriers). Open and blocked routes carry an `obstacle`.
- **8 new tags** (D10 only) and **9 new carriers** (`mapfill/invariants.js`).

## Receipts landed

- **100 receipts**, each a verbatim window in one of **22 new excerpt files**: 16 Wikipedia pages at pinned revisions, 3 arXiv abstract pages, and 3 PDFs (Scholze-Stix 2018, Mochizuki 2018, Oesterle 1988). Each file header records its source URL and the SHA-256 of what was fetched.
- **38 receipts state a field whole.** They raise 19 fields of 17 entries from unchecked to sourced. The other 62 support part of a field, and that field stays unchecked.
- **9 Mathlib links** at the pin `380f2aa`, with 8 new Mathlib excerpt files. `Polynomial.abc` (D10-X62 description) and `Polynomial.flt` (D10-X65 statement) are exact and whole, which makes those two fields formal.
- **Sources:**
  - 43 DOIs verified to exist at Crossref.
  - 3 arXiv ids and 3 PDFs fetched.
  - 5 sources cited from memory, each marked `recalled` (Bombieri 1994, Granville-Tucker 2002, Szpiro 1990, Vojta 1988, Mochizuki 2010).
  - Every locator outside a landed window (section or theorem number) says "recalled".
- **Catalogue:** 54 new rows in `catalogue/papers.json`: 6 receipted, 47 queued (existence checked, not read), and 1 unretrievable (Granville-Tucker; ams.org refused the fetch).
- **Recall errors caught:** two DOIs recalled from memory resolved to the wrong papers (Stewart-Yu 1991, Baker 1966). Crossref caught both, and they were corrected before use. Crossref's issue years differ from the recalled print years for Bombieri-Gubler (2001 against 2006) and Vojta's CIME notes (2010 against 2011); the catalogue carries Crossref's years.

## Coverage

- [x] Heights on projective varieties and number fields, Weil and Neron-Tate heights, the height machine: X01 to X08 (Weil height, Northcott, height machine, Neron-Tate, Faltings height, Arakelov and Gillet-Soule intersection, the radical as truncated counting function).
- [x] Vojta's dictionary, his main conjecture, and how abc follows from it: X14 to X22 (Nevanlinna main theorems, the dictionary, the main conjecture, its truncated form, abc as its case on P^1 for 0 + 1 + infinity, the converse for curves, Roth, Schmidt).
- [x] Belyi maps and Elkies's derivation of Mordell from abc; abc implies Roth and the effective forms: X21, X23 to X29 (Belyi, Elkies, Faltings, effective Mordell as open, effective Siegel, no Siegel zeros, Fermat for large n).
- [x] Frey curves, Szpiro's conjecture and its equivalence with abc, the modular degree and Faltings height routes: X30 to X39.
- [x] Arakelov intersection theory and the arithmetic Bogomolov-Miyaoka-Yau route: X06, X07, X40 to X45.
- [x] Linear forms in logarithms and the Stewart-Tijdeman and Stewart-Yu bounds: X46 to X53.
- [x] Inter-universal Teichmuller theory as a disputed route, with the Scholze-Stix objection, stated neutrally: X54 to X57. X57 records both positions in the documents' own words and adopts neither.
- [x] Routes recorded as failed or open, each with what blocks it:
  - X26, effective Mordell
  - X43, arithmetic BMY
  - X53, linear forms stall at exponential
  - X58, Szpiro 2007
  - X59, the truncation gap
  - X60, modular degree
  - X61, no derivation on Z
- [x] The function-field analogue and why its proof does not transfer: X62 to X66, with X61.

## Weakest points (from `grading.md`)

The route graph's 144 relations are this round's claims, none receipted as a relation. Three obstructions are inference, not citation: X53, X59 and X61. Twelve entries carry no receipt at all, and their statements rest on recall and the queued papers: X02, X13, X26, X36, X37, X38, X42, X44, X48, X52, X53 and X60. The grading is the authoring session's own; no independent grader has read the round.

## Changes outside D10's data

- **Domain ids with two digits:** `id.slice(0, 2)` read "D10" as "D1". It is now `id.split("-")[0]` in `scripts/mathmap.mjs`, `audit.mjs` and `misalign.mjs`.
- **Validation and evidence:** `scripts/mathmap.mjs` validates the statement-bearing fields (status, relations, sources, receipts). `scripts/evidence.mjs` raises a generated field to sourced only on receipts marked as stating it whole.
- **Rendering:** `scripts/build.mjs` renders them under `route` in `map.json` and in `domains/D10.md`.
- **Mathlib links:** `scripts/formal.mjs` accepts links on `statement`.

## Cost

- **This context:** the session's transcript on this machine begins at 02:40 UTC on 2026-12-09, after a worker restart, and shows 122 tool calls up to 03:08 UTC.
- **Earlier work:** sources, excerpts, the Crossref log and the first drafts ran in an earlier context whose log is not on this machine, so its tool calls and time are not counted here.
- **Tokens:** not reported. The transcript's usage fields repeat across message blocks and cannot be summed reliably from here.
