# Title: Evaluating Directions for an Open Map of Phones: Criterion by Criterion, Without Weights, With the Pilot That Would Decide

**Prompt ID:** MM-DR-007 (convergent; takes the merged directions of MM-DR-006 as input)
**Target:** an evaluation of each candidate direction against stated criteria, unweighted, with the weightings under which each would win and the cheapest pilots that would separate the leaders
**Scaffold:** Math_Map (A-Viable-Fork/math_map), the MM-DR-005 and MM-DR-006 rounds
**Direction:** Judge evidence, not taste. The weights belong to the person who commissioned the work; this round shows what follows from each choice of weights.
**Date:** drafted 2026-12-05; sent 2026-12-05 after MM-DR-006's intake

*Attach, or read from the repository at the commit named in the record: `generation/2026-12-05-mm-dr-006/directions-merged.json` (MM-DR-006's 38 candidate directions merged by the intake into 23 live and 2 dead, each naming the candidate ids that proposed it); the full records behind each merged direction, in `generation/2026-12-05-mm-dr-006/candidate-chatgpt/directions.json` and `candidate-claude-code/directions.json`; the two candidates' `relations.json` in the same directories (each in its own candidate's ids, mapped to merged ids through `directions-merged.json`); `generation/2026-12-05-mm-dr-006/prior-art-checked.json` (prior art the intake re-read); and `generation/2026-12-05-mm-dr-005/grading.md`. Score the merged directions, using the merged ids. Before sending: strip the Scaffold Update Notes at the end.*

---

## Context and Setup

MM-DR-006 generated directions for an open project built on Math_Map's Android work; its intake merged them and checked their sources. This round evaluates them. It chooses nothing: it scores each direction on each criterion with the evidence for the score, then shows which directions come out ahead under different weightings, so the person who weighs can see what each weighting buys.

**Generic and defensive,** as in MM-DR-006: no person, account or device identifier; no exploit steps and nothing about making a device cause harm.

---

## Research Questions

### Q1. Score each direction on each criterion

Criteria, each scored low, medium or high, with the evidence and its label:

1. **Value to people:** how much it helps its audience understand or change their phones, and how many people that is.
2. **Feasibility shown:** how much of it MM-DR-005's reproduced results or another read source already demonstrate.
3. **Upkeep:** how much work it takes to stay correct as Android, LineageOS and devices move (low upkeep scores high).
4. **Distinctness:** how much it adds beyond what already exists (from the checked prior art).
5. **Defensive balance:** how much it helps defenders relative to what it gives an attacker.
6. **Safety leverage:** how much it bears on the authority that software and agents hold over a person's phone and the actions taken in their name.
7. **Fit:** how well it composes with the commissioning organization's other work (the map's D9 operations, a person-owned phone policy app, a Lean trusted base), from the attached materials only.
8. **Time to first use:** how soon a real user could use something from it.

Where a score rests on GENERATED reasoning only, say so; a criterion with no evidence is scored unknown, not medium.

### Q2. Weightings

Give at least five weightings (for example: value first; safety first; least upkeep; fastest first use; equal), and for each the ranking of directions it produces. Then say which directions are robust (near the top under most weightings), which win only under one, and which never lead. Say which single criterion, if weighted differently, changes the leader.

### Q3. Portfolios

Using MM-DR-006's relations, give up to three portfolios of two or three directions that compose (one is the foundation of another, or they share their foundation), and what each portfolio needs first.

### Q4. Pilots that decide

For the top directions under the robust reading, the cheapest pilot (under a week of work) whose result would separate them: what is built, what is measured, what result raises or kills which direction. Prefer pilots that reuse MM-DR-005's reproduced derivations and tables.

### Q5. What this evaluation cannot settle

List the questions that only the commissioning person can answer (whose needs come first, how much upkeep they will carry, what they will not publish) and the questions that only a pilot can answer.

---

## Anti-Hallucination Protocols

1. **Label every claim** READ, SECONDARY, INFERRED, RECALLED or GENERATED. Scores are claims.
2. **Cite the attachment or source** behind each score.
3. **No new directions.** If you think one is missing, name it in a separate section; do not score it.
4. **No hidden weights.** Do not let a ranking in Q1 imply a weighting; rankings appear only in Q2, each under its stated weights.
5. **No motivational optimism.** A direction that scores high on value and unknown on upkeep is reported that way.

## Verdict Categories

Per direction, after Q1: CONFIRMED (feasible as stated, shown by read sources), MARGINAL, PLAUSIBLE, NEEDS REFINEMENT, DEAD, UNVERIFIED, as in MM-DR-006.

## Output Format

1. **Executive summary:** robust leaders, weight-sensitive leaders, and the criterion that decides between them.
2. **Q1 to Q5.**
3. **A package:** `scores.json` (direction, criterion, score, evidence, label), `weightings.json` (weights and rankings), `portfolios.json`, `pilots.json`.

Do not try to be encouraging. Try to be correct.

---

## Scaffold Update Notes

*(Strip before sending.)*

- Sent after MM-DR-006's intake has merged and checked the directions. The operator sets the weights after reading Q2; the ruling and the chosen pilot are recorded in the MM-DR-007 record.
