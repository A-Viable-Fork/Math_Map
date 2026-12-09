---
Kind: expression
Author: an agent session (runner: claude), on the operator's commission
Commission: the operator's prompt of 2026-12-09, merge the two abc rounds into one D10, answered on branch `claude/abc-region` off `faef655`
Date: 2026-12-09
---

# Merge: one D10 from two abc rounds (ABC-MERGE-001)

## Reaching for

One D10 region built from the two rounds that wrote it independently off `faef655`: ABC-CLAUDE-001 (`claude/abc-routes` at `6c6386a`, 66 entries) and ABC-ROUTES-001 (`chatgpt/abc-routes` at `8e86b9d`, 62 entries). The merge adds no mathematics. It matches entries by concept, keeps each pair's better-receipted text with the other's beside it, keeps every unique entry, renumbers once, and puts one status vocabulary and one schema under both.

## The hard rule

Nothing published on or after 2026-12-07 about abc, Vojta, effective Mordell or related results, or about the authors of the 2026-12-07 announcement, was searched for, opened or used. The only fetches were made to try to settle the D10-X50 exponent conflict: four arXiv PDFs dated before the cutoff (1310.7980, 1705.09251, 2012.12475, 2406.05083), read in a scratch directory. None settled the conflict and nothing from them landed.

## Inputs, landed verbatim

- ABC-CLAUDE-001: `mapfill/d10-abc.js` from its branch, kept as `generation/2026-12-09-abc-claude-001/entries.js` and hashed in its round row; its report, record, grading and `crossref.json`; its 22 non-Mathlib excerpts; its prompt as `prompts/ABC-CLAUDE-001-abc-routes.md`.
- ABC-ROUTES-001: `generation/2026-12-08-abc-routes/` (entries, receipts, record, grading), its report under `docs/rounds/`, its 18 `excerpts/abc-routes-*.txt` PDF windows and its prompt `prompts/ABC-ROUTES-001.md`.
- Both: the nine Mathlib excerpt files each round wrote at the pin, rebuilt as the union of their windows with duplicates dropped.

## Method

`decisions.js` holds every judgment: the order and the match of each entry, one line on why, the conflicts, the receipt readings and the Mathlib link judgments. `merge.mjs` applies them and writes `merged.json`, `idmap.json` and `matches.md`; `--check` shows the outputs are fresh.

1. **Matching.** By concept, read from both texts. 40 pairs, 26 entries only in ABC-CLAUDE-001, 22 only in ABC-ROUTES-001. Where one round's entry folds in a clause the other states as its own entry (the effective clause of Elkies, the effective clause of abc implies Roth), the clause stays with the entry that states it alone and the pair is the remaining concept.
2. **Which text a pair keeps.** Compare the receipt class of the claim field first (Claude's statement, ChatGPT's description): formal (an exact, whole Mathlib link) above a primary paper stating the whole field, above a primary paper stating part, above an encyclopedia window whole, above one stating part, above none. Then the count of fields at each class. On a full tie, Claude's text, since its entries already carry statement, hypotheses and status as fields. The kept side is recorded per entry (`kept`, `basis`), and every field records its source (`fieldFrom`).
3. **The other side.** Its receipts stay on the entry, marked `states: "part"` and `against` its round, since they were judged against the text not kept. Its differing fields are kept in `otherReading` under their own names. Relations are unioned; ChatGPT's prose relations become `related` edges at the new ids, and its relation text is kept.
4. **Receipt readings.** Claude's rule (a receipt raises a field only where it states all of it) was applied to ChatGPT's receipts too. Nine of them state only part of their field (grading.md).
5. **Conflicts.** Where the two state a field differently in substance, both readings stay and the field is held unchecked until a receipt settles it. Seven entries carry such a conflict (matches.md, Conflicts).
6. **Renumbering.** Once, D10-X01 to D10-X88, in topic order; `idmap.json` maps each round's old id to its new one, and every relation points at a new id.
7. **Status.** One vocabulary, the union of both rounds' (definition, theorem, conjecture, open, blocked, failed, disputed, obstruction, heuristic), defined once in `mapfill/d10-abc.js` and checked by `scripts/mathmap.mjs`.
8. **Tags.** ChatGPT's `effectivity` is Claude's `effective`; the D10 vocabulary is Claude's eight tags plus ChatGPT's ramification, elliptic, arakelov and function-field.
9. **Domain prefix.** Both rounds read an entry's domain from its id prefix up to the hyphen; that fix landed once (`domainOf` in `scripts/mathmap.mjs`, with `--selftest` covering D10).
10. **Catalogue.** Both rounds' rows were added at the new ids; five sources both cited are one row each.

## Handoff

88 entries at the generated tier, 13 Mathlib links (two duplicates dropped), 261 receipts over 40 non-Mathlib excerpt files plus the Mathlib windows. The conflicts are listed for the operator; each needs a receipt, which the hard rule allows only from a source dated before 2026-12-07.
