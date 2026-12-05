---
Kind: expression
Author: an agent session, on the operator's commission
Commission: the operator's ask of 2026-12-05 to evaluate the directions MM-DR-006 surveyed before choosing one; sent as `prompts/MM-DR-007-phone-map-direction-evaluation.md` with MM-DR-006's merged directions
Date: 2026-12-05
---

# Generation: evaluating directions for an open map of phones (MM-DR-007)

## Reaching for

Each of MM-DR-006's 23 live directions scored on eight criteria without weights, with the evidence and its label; at least five weightings and the ranking each produces; portfolios that compose; the pilots under a week that would separate the leaders; and what only the operator or a pilot can settle.

## Seeds

`generation/2026-12-05-mm-dr-006/directions-merged.json`, both MM-DR-006 candidates' directions and relations, `prior-art-checked.json`, and the MM-DR-005 grading.

## Candidates

Landed verbatim, each from its own branch, which adds only its candidate directory.

- ChatGPT: `candidate-chatgpt/`, branch `chatgpt/mm-dr-007-generator` at `6e78ad513b5cf0001cf95a66897799311f01d12c`.
- Claude Code: `candidate-claude-code/`, branch `claude/sweet-hamilton-szp9sp` at `567046ab31bbc904ab3f9c75d58c24f9cb933477`.

| File | sha256 |
|---|---|
| candidate-chatgpt/pilots.json | c5dd9a7a613d074072a06fd0288b8200b69cc04e6a867e1bd8ce8e57a3c8bdd1 |
| candidate-chatgpt/portfolios.json | 71c66682692f79d91d61d9ace98313ee044dc488b93cf08305b9cb35ceda40d6 |
| candidate-chatgpt/report.md | fd708f7156f8ba0b272c81ce2059a59157c03db17c2453276ffd0d4aebe37672 |
| candidate-chatgpt/scores.json | 504553d222c9b6c496934180f3ce6418e4a4c1154fb3dc010cc70ef855bfd50f |
| candidate-chatgpt/weightings.json | 88a044b8a4d482129f87f285af47ea31c4d2315cbef168b6be68084e2c1c50ff |
| candidate-claude-code/pilots.json | c825d124c2aeab284050affa1c5c8319df831d11dd79327dcedea7ca254d91a1 |
| candidate-claude-code/portfolios.json | 6bd15134c7c9050a4ebd7ccb48cec31e632d50806d808dcc918bee0e8b852a4e |
| candidate-claude-code/report.md | 1d458c4a60bfcc7643afc8be5a79cccc974c572a312539f059ab0a958af98875 |
| candidate-claude-code/scores.json | 5a59a4e29ebaf9ce39bccc6aafed6619767758eac5ea555118bd5bfa14740f9f |
| candidate-claude-code/weightings.json | f255e666a9ca8e6cf03f1552cfe4246e3c400fcad7ca9cc5814ce77d5315227a |

## Against the obvious

The obvious ranking puts the most ambitious direction, the full capability map (M-01), first. Neither candidate does: both put a mechanism already reproduced (M-13) and a narrow register of irreversible costs (M-14) ahead of it, and both rank the null direction (M-23) as the baseline to beat. Intake findings, the settled disagreements and a correction to MM-DR-006 are in `grading.md`.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| Scores, weightings, portfolios, pilots | the operator | evidence for a ruling | a score whose cited evidence does not check |
| The operator's weights, chosen direction and pilot | this record | ruling | none: the operator rules |

## Ruling

M-14, the one-way costs register, first; M-13, the release drift sentinel, second [ruling: operator, 2026-12-05]. The operator gave an order, not weights. M-14's pilot is sent as `prompts/MM-DR-008-one-way-costs-pilot.md`; M-13's follows as MM-DR-009.
