---
Kind: expression
Author: an agent session, on the operator's commission
Commission: the operator's request of 2026-12-05 to map the current LineageOS top down, for public release as the first large open use of the map, sent out as `prompts/MM-DR-005-android-base-map.md` to two generators with intake by this repository's session
Date: 2026-12-05
---

# Generation: a public map of Android bases (MM-DR-005)

## Reaching for

For any Android device and base, which functions the base provides and through which components, derived from source at pinned commits where the source can say it: the stack's seams, a vocabulary of base functions, a table shape for any device on any base, a derivation script, two worked instances (dodge and FP6 on `lineage-24.0`), the link to D9, and which Android bindings carry from `android-16.0.0_r4` to `android-17.0.0_r1`.

## Seeds

`attachments/`, made 2026-12-05:

- `base-functions-seed.json`: 35 base functions, the generic part of a decomposition drafted in the Phone repository the same day, with everything particular to one person removed (who asked for each function, and why). GENERATED.
- `d9-operations.json`: the 44 D9 entries of `mapfill/generated.js`, id, name, kind, tags, description, input and output.
- `android-binding-pin.json`: `PIN`, the 82 `SOURCES` rows and the 27 bound entries of `mapfill/android.js`.
- `pins.json`: the trees and their `lineage-24.0` heads, read by `git ls-remote` on 2026-12-05, and the AOSP tag `android-17.0.0_r1`, read from LineageOS/android `default.xml` at `4843590`.

The prompt carries MM-DR-002's discipline into a new shape: present (what the tree shows) is kept apart from works (a report, secondary), and a function the rules cannot decide is unknown.

## Candidates

1. **ChatGPT.** Sent by the operator. Pending.
2. **Claude Code.** A separate session started from this one, writing its package to its own branch. Pending.

The Claude Code generator and this session's intake are the same model family, so the grading leans on re-fetching every commit, path and hash and on the comparison with the ChatGPT candidate, never on the Claude candidate's agreement with the intake.

## Against the obvious

To be written at intake.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| 1, 2 | grading (`grading.md`) | conjecture | a commit, path or hash that does not re-fetch; a rule a tree contradicts |
| The functions vocabulary and table shape | a new Math_Map layer | proposal; the operator rules the schema | a device whose tree the shape cannot hold |
| The re-pin (Q6) | a binding round at `android-17.0.0_r1` | lead | a changed enforcement point the comparison missed |
