---
Kind: expression
Author: an agent session (runner: claude), on the operator's commission
Commission: the operator's prompt of 2026-12-09, "routes to the abc conjecture" (`prompts/ABC-CLAUDE-001-abc-routes.md`), answered on branch `claude/abc-routes`; a second runner answers the same prompt on its own branch, which this round did not read
Date: 2026-12-09
---

# Generation: routes to the abc conjecture and their ingredients (ABC-CLAUDE-001)

## Reaching for

A typed region of the map in which each known route to abc is a chain of entries: the ingredient constructions (heights, the radical, Frey curves, Belyi maps, Arakelov intersection), the statements they connect (abc, Szpiro, Vojta, Roth, Mordell), and the implications between them, each with its status and, where a route stops, the entry that says what stops it. The aim is that a reader can follow any route by its relations and see at which link it is a theorem, a conjecture, disputed or blocked.

The commission's hard rule: author from the literature as it stood before 2026-12-07, and use nothing about the announcement of that date or its authors' recent work.

## Seeds

The pinned Wikipedia articles (revisions dated 2024-06 to 2025-05) on the abc conjecture, Szpiro's and Vojta's conjectures, Belyi's theorem, Mason-Stothers, heights, Neron-Tate, Baker's theorem, Arakelov theory, inter-universal Teichmuller theory, Roth, Faltings, the Frey curve, Nevanlinna theory, BMY and Siegel zeros; three arXiv abstracts (Vojta 1998, Bogomolov-Katzarkov-Pantev 2001, Surroca 2004); the Scholze-Stix manuscript (July 2018 copy) and Mochizuki's comments on it (July 2018); Oesterle's Bourbaki expose 694 (1988). Beyond those, the structure of each route is recalled, and every entry marks what is recalled.

Math_Map operators used as seeds: none from D1 to D9 directly; D10 is new ground for the map.

## Candidates

66 entries, `mapfill/d10-abc.js`, in nine groups: heights (X01 to X08), the abc statements (X09 to X13), Vojta's dictionary and conjectures (X14 to X22), Belyi and Elkies (X23 to X29), Frey, Szpiro and modular routes (X30 to X39), Arakelov and arithmetic BMY (X40 to X45), linear forms in logarithms (X46 to X53), inter-universal Teichmuller theory (X54 to X57), failed and open routes (X58 to X61), and the function-field analogue (X62 to X66).

The generated parts, as distinct from what any one source states:

1. **The route graph itself**: the relations (implies, equivalent, uses, analogue, blocks, disputes) between entries. Each relation is a claim this round makes from its reading and recall; none is receipted as a relation.
2. **D10-X53**, the linear-forms route stalls at exponential: the product of logarithmic heights in every known lower bound as the reason. Inferred from the shape of the bounds.
3. **D10-X59**, the truncation gap: every proved arithmetic case of Vojta's conjecture is untruncated, and abc is truncated. Inferred from X17, X18 and X22.
4. **D10-X61**, why the function-field proof does not transfer: the Wronskian proof needs a derivation with Leibniz, degree drop and multiplicity drop, which Z lacks. Inferred; no source is receipted for the impossibility.
5. **D10-X43**'s obstacle: what blocks the arithmetic BMY inequality. Partly recalled (Parshin, Vojta), partly inferred.

## Against the obvious

The obvious version is a reading list grouped by topic. This round departs from it by typing each item as a statement with a status and relations, so that a route is a path and a block is an entry. The obstruction entries (X53, X59, X60, X61) are the least obvious: each names a specific missing ingredient rather than recording only that a route is open. The IUT entries (X54 to X57) are kept neutral by design: two positions recorded, neither adopted.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| The 66 entries | grading (`grading.md`), then the operator | generated entries | a field found wrong against its source |
| Relations (route graph) | grading | conjecture per edge | an edge whose source says otherwise |
| X53 | grading | inferred obstruction | a linear-forms bound depending on the sum of logarithmic heights, published before the cutoff |
| X59 | grading | inferred obstruction | a proved truncated arithmetic Second Main Theorem before the cutoff |
| X61 | grading | inferred obstruction | a derivation-like structure on Z used to prove an abc-type bound before the cutoff |
