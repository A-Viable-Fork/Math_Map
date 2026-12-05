---
Kind: truth
Author: the intake session, on the operator's commission
Date: 2026-12-05
Status: intake done; the merged set goes to MM-DR-007; nothing ruled
---

# Intake of MM-DR-006

## Candidates

ChatGPT (`candidate-chatgpt/`, branch `chatgpt/mm-dr-006-generator` at `bcb17fd`): 17 directions, one DEAD. Claude Code (`candidate-claude-code/`, branch `claude/kind-cray-4lfj5m` at `cf95f57`): 21 directions, one DEAD, with verdicts revised after prior art kept beside the originals and the pre-lookup hashes of its Q1 to Q3 files recorded to show the order of work.

## Merge

`directions-merged.json`: 23 live directions and 2 dead, covering all 38 candidate directions. Twelve merged directions were proposed by both candidates, eleven by one. Merging records who proposed what; it grades nothing by agreement.

## What the intake checked (read; `prior-art-checked.json`)

- **Taku OS exists and is the largest piece of prior art in the round.** Found by candidate 1 only. An on-phone agent OS on LineageOS 23.2 for the Pixel 9, publishing a raw Android interface inventory pinned to 245 upstream projects and a capability status per entry (research, emulator verified, physical-device verified). It covers much of an inventory of what the platform exposes and the agent line's evidence labels. It is one device, Android 16, not verified on hardware, and excludes vendor implementations, physical HAL availability, routes, one-way costs and any trust ledger.
- **Android ROM Compat counts reproduce** (candidate 2): 810 devices, 15 ROMs, unlock terms 558 conditional, 135 unknown, 73 no, 44 yes. It tracks 14 features.
- **The anti-rollback guard reads as candidate 2 reports**, including its fail-open exit and an unchecked parser; the parser finding is held for the operator under the repositories' outbound rule and sent nowhere.
- **All eight arXiv papers cited for the agent directions resolve** under the titles given.

## What changes in the picture

The two candidates agree on the shape of the space: the works column and buyer views are served by Android ROM Compat; agent evaluation is crowded; domain directions each need a partner; the null direction is confirmed. Candidate 1's Taku OS finding moves one more piece, the platform interface inventory for one device, from open to partly served. What no source read in either candidate does: derive per-device presence from pinned source across devices, record one-way costs, re-pin claims when sources move, and carry a trust ledger zoomed to proof. Those are the directions with nothing to contribute into except Math_Map itself.

## Portfolios proposed (Q5, the generators' views, recorded, not weighed)

Candidate 1: build receipts (M-02), route cards (M-03), agent authority lab (M-09). Candidate 2: derived presence contributed to Android ROM Compat (M-02 through M-06), one-way cost fields (M-14), and a proof of the anti-rollback guard (M-04).

## Addendum from the MM-DR-007 intake (2026-12-05)

The sentence above that no source read records one-way costs is wrong in part. Android ROM Compat's `devices.json`, at the hash this round recorded, carries brand-level `unlock_costs` for three brands (359 devices) and per-device `relock` with a `custom_key` value and source for 109. Read at the MM-DR-007 intake; details in `generation/2026-12-05-mm-dr-007/grading.md`. The text above is kept as written.
