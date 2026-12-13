---
Kind: truth (what the intake re-read) and expression (the comparison)
Author: an agent session, at intake
Round: MM-DR-007
Date: 2026-12-05
Status: evidence for the operator's weights; nothing here is a ruling
---

# Intake of MM-DR-007

ChatGPT (`candidate-chatgpt/`, branch `chatgpt/mm-dr-007-generator` at `6e78ad5`) and Claude Code (`candidate-claude-code/`, branch `claude/sweet-hamilton-szp9sp` at `567046a`). Each branch adds only its own candidate directory, five files each. Both read `7c7ed42`.

## Agreement

Of 184 cells (23 directions by 8 criteria), 111 carry the same score, 48 differ by one step, 3 differ by two, and 22 have one candidate at unknown. The disagreements fall mostly on safety leverage (10), value (9), time to first use, upkeep and fit (7 each); the two agree most on distinctness (2) and defensive balance (4). Verdicts agree on 18 of 23.

Both rankings reproduce from each candidate's own scores (read: recomputed at intake, low 1, medium 2, high 3, weighted sum, unknown as low and as high).

## The leaders

**M-13, the release drift sentinel and review queue, and M-14, the one-way costs register, are the two robust leaders in both candidates** (read: in both rankings). M-13 is top three under five of ChatGPT's six weightings and first or second under all eight of Claude Code's; M-14 is top three under four of six and top five under seven of eight. Applying one candidate's weights to the other's scores, three tries, keeps both in the top three once (ChatGPT's value weights on Claude Code's scores); ChatGPT's safety weights on Claude Code's scores put M-10 and M-03 above M-14, and Claude Code's value weights on ChatGPT's scores put M-03 and M-01 above M-13.

**M-03, goal-first route cards, is the split.** ChatGPT has it leading under value and safety; Claude Code has it leading only when its unknown distinctness is scored high. The difference is feasibility: ChatGPT scores medium (ingredients exist), Claude Code low and READ (no route or card has been built). Both statements are true; they read the criterion differently. Under the prompt's definition ("how much of it the attachments show working"), low is the closer reading. Graded: M-03 as a leader, **needs refinement**, decided by a route actually walked.

**M-23, build nothing public, leads only under least upkeep in both.** Both treat it as the baseline every public direction has to beat.

## The criterion that decides

Both candidates find that a single criterion flips the lead between M-13 and M-14, and they name different ones. ChatGPT: distinctness (weight 2 ties, 3 hands it to M-14, with value and feasibility at 2). Claude Code: value or defensive balance (weight 2 ties, 3 hands it to M-14, from equal weights). Both read: recomputed. The two findings are compatible. In ChatGPT's scores M-14 beats M-13 on value and distinctness and loses on feasibility, fit and time to first use; in Claude Code's it beats M-13 on value and defensive balance, ties on distinctness, and loses on feasibility, safety leverage and fit. **The choice between the leaders is a choice between shown and needed**: M-13 is the one demonstrated, M-14 the one with the larger consequence for a person. That weight is the operator's.

## Disagreements the intake settled

- **M-13's verdict: MARGINAL** (ChatGPT), against CONFIRMED (Claude Code). The merged direction is a sentinel and a review queue. The sentinel reproduces (MM-DR-005 grading); the queue's catch rate and reviewer load are unshown, which Claude Code's own verdict text concedes ("its value per release ... is what remains to measure").
- **M-04's upkeep: high for the first target** (Claude Code), against low (ChatGPT). Read at intake: `xbl_config_arb_check` in LineageOS/android_hardware_qcom-caf_common has one commit on any branch, `28e41faa850af0cc137e3b0384ed0ea440262979` (authored 2026-01-25, committed 2026-01-26), and its `main.cpp` blob `4d4c0df` is the same on lineage-23.0, lineage-23.2 and lineage-24.0 (head `4c13a7e651086fc4332a609cff64d2af3d4e60fd`). ChatGPT's reasoning holds for each further target, which is a scope question.
- **M-11's time to first use: neither score stands.** Claude Code's high is GENERATED from a candidate's own test design; ChatGPT's low is INFERRED. Left at unknown.
- **M-21's upkeep: neither score stands.** Hardware fixed once shipped (Claude Code) and board revisions needing specialist sourcing (ChatGPT) are both unevidenced here. Left at unknown.
- **M-19 and M-22: UNVERIFIED** (Claude Code) stands; no row is shown for either, and M-22's prior-art source served a bot check twice.
- **M-09: MARGINAL** (Claude Code) stands; the mechanism is shown in prior work and the distinct part is narrow.

## A correction to MM-DR-006 (read)

Claude Code reports that Android ROM Compat's `devices.json` carries one-way cost fields that the MM-DR-006 round recorded as absent. Re-read at intake, same bytes as MM-DR-006 (`sha256 1cfa50da62751de272c3469c304c29a8c3d9ba3a1d5859b54ad04140e44d57da`): `unlock_costs` is present on 359 of 810 devices and `relock` on 109.

The fields are narrower than Claude Code's summary suggests. Every `unlock_costs` entry has origin `brand` and there are three distinct notes, one each for Xiaomi (170 devices), Samsung (139) and Sony (50): a brand rule repeated per device. `relock` is per device, with `custom_key` yes on 81, no on 19, unknown on 9, each with a source. Of the two MM-DR-005 devices, the Fairphone 6 is listed with `custom_key` yes, which agrees with its tree's `AVB_CUSTOM_KEY_PATH` (MM-DR-005); the OnePlus 13 has no `relock` entry.

What this changes. MM-DR-006's grading said no source read records one-way costs; that sentence is wrong for relock to a custom key and for three brands' unlock penalties. M-14's distinct part narrows to costs ROM Compat lacks (anti-rollback fuses, per-device unlock penalties outside those three brands, the cost of each step read from source) and to grading each cell. M-11 loses most of its remaining case. Both candidates' M-14 distinctness (medium) still stands at that narrower scope. The addendum in MM-DR-006's `grading.md` points here.

## Pilots

The candidates converge: both pair a pilot on M-13 with one on M-14 and reuse MM-DR-005's reproduced data.

| | ChatGPT T1 | Claude Code P-A and P-B |
|---|---|---|
| M-13 | Five-claim queue against eight historical or invented events, with maintainers; thresholds on catches, false alerts and review time | Diff only the enforcement method each D9 binding cites, across the re-pin already made; under a third changed at the method means a signal beyond file hashes (two days) |
| M-14 | Six warning rows against a compatibility summary, read by owners in eight matched pairs | Six fields for ten lineage-24.0 devices from four vendors, compared cell by cell with ROM Compat (four days) |
| Needs | Participants (maintainers and owners) | No participants; an agent session can run both |

The intake recommends Claude Code's P-A first and P-B second, since neither needs participants the operator does not have, and ChatGPT's reader tests after, if either passes. P-B's step of submitting a row to ROM Compat is an outward action and waits on the operator's sign-off. P-B now starts from the field counts above. P-B and any M-14 row about `xbl_config_arb_check` also wait on the held fail-open finding (MM-DR-006 grading).

## What only the operator can settle

Both candidates list the same questions: whose decisions come first (owners, maintainers, defenders, the person alone), how much upkeep per release the operator will carry and whether agent sessions count as the carrier, whether anything is published, whether the held finding goes upstream before any public proof or row about it, and whether contributing CC BY-SA 4.0 rows that cannot return into Math_Map is acceptable. Claude Code adds whether the person-owned policy app is part of fit; no attachment describes it.

## Named but not scored

Claude Code notes that M-01, M-02, M-11, M-12, M-14 and M-16 all assume one merged vocabulary with one numbering (MM-DR-005 grading, item 1), which no direction carries. Any pilot that emits rows fixes a temporary numbering.
