# Title: Release Drift at the Method: Does a Map Claim Go Stale When Its File Changes, or Only When Its Enforcement Does?

**Prompt ID:** MM-DR-009 (the pilot for direction M-13, the release drift sentinel and review queue)
**Target:** for every Android binding the map holds, the enforcement code it rests on, located at the pinned release and diffed at the next, with a measure of how much a method-level sentinel narrows what a reviewer must read
**Scaffold:** Math_Map (A-Viable-Fork/math_map), after MM-DR-005 to MM-DR-008
**Direction:** Measure whether drift read at the method separates the claims that need review from those that do not, better than whole-file hashes do. The result raises M-13 to a public report or keeps it as an internal tool.
**Date:** drafted 2026-12-06

*Read from the repository at the commit named in the record: `mapfill/android.js` (`PIN`, `SOURCES` with each file's sha256 at `android-16.0.0_r4`, and `BINDINGS`, 52 rows over 27 D9 entries, each naming its API, permissions, app ops and enforcement points); `generation/2026-12-05-mm-dr-005/candidate-chatgpt/repin.json` and `candidate-claude-code/repin.json` (each of the 82 source paths hashed at `android-16.0.0_r4` and `android-17.0.0_r1`, with project commits); and `generation/2026-12-05-mm-dr-005/grading.md` (what reproduced: 63 of 82 files changed, 19 unchanged; 70 paths forked by LineageOS, 13 of them differing from AOSP 17). Before sending: strip the Scaffold Update Notes at the end.*

---

## Context and Setup

Math_Map binds 27 D9 effect operations to Android source: which API performs the effect, which permission or app op gates it, where the check is enforced. Each binding was read at `android-16.0.0_r4`. The MM-DR-005 re-pin hashed every cited file at `android-17.0.0_r1` and found 63 of 82 changed. A sentinel that flags every binding whose file changed would ask a reviewer to re-read most of the map each release. MM-DR-007 ranked this sentinel second and named that flood as the failure that most threatens it [ruling: operator, 2026-12-05]. This pilot reads the enforcement itself.

**Generic and defensive.** The output says where a claim's evidence moved, never how to use a change. A change that looks like a weakened check goes in the held list by binding row only, with no description; the operator decides what happens to it. No exploit, no proof of concept, no device or person identifier.

---

## Research Questions

### Q1. Locate the enforcement

For each of the 52 binding rows, find in each enforcement point file the method or methods that perform the check the row records (the permission, app op, caller identity or policy decision that gates the API), at the project commit `repin.json` gives for `android-16.0.0_r4`. Record file, method signature, line range, and the sha256 of the method's text. Where a row's enforcement point names a policy file (SELinux `.te`, a permission XML), the unit is the rule or element that grants or denies, not the file. Say how each was found (named in the row's note, call path from the API, search) and mark it.

### Q2. Diff at the next release

Read the same units at the `android-17.0.0_r1` project commit. For the 13 paths where LineageOS 24.0 differs from AOSP 17, also read them at the LineageOS 24.0 commit MM-DR-005 recorded (the fork rows of `candidate-claude-code/repin.json`). Classify each row at each ref:

- `file_same`: the file's hash is unchanged.
- `unit_same`: the file changed and every enforcing unit's text is unchanged (a whitespace or comment change counts as unchanged; say which).
- `unit_changed_no_bearing`: a unit changed, and the change leaves the row's recorded permission, app op, caller check and outcome as they were.
- `unit_changed_bears`: a unit changed in a way that alters what the row records, or might, so a person must re-read the claim.
- `unit_moved_or_gone`: the unit is renamed, moved or removed, and where it went if found.

### Q3. Measure

Among rows whose files changed: the share that are `unit_same` or `unit_changed_no_bearing` is the review load a method-level sentinel saves over whole-file hashes. Count `unit_changed_bears` as the rows a reviewer must read.

At least two thirds of file-changed rows saved raises M-13: the sentinel has a signal beyond file hashes and stands as a public report. Under one third saved keeps it an internal tool that needs a person each release. Between, MARGINAL. Report the share for AOSP and for the LineageOS fork separately.

Then the hard check: for each `unit_changed_no_bearing`, the reason in one line; a reader must be able to disagree with it. Where the call is uncertain, it is `unit_changed_bears`.

### Q4. Can a script do it

Write `drift.mjs` (Node 22, no dependencies) that, given the binding rows, the two refs and the units located in Q1, fetches the files, extracts each unit and classifies `file_same`, `unit_same` and `unit_moved_or_gone` mechanically. The bearing call is a person's; the script marks the rest for review. Run it on both refs and report where its classification and yours differ.

---

## Anti-Hallucination Protocols

1. **Label every claim** READ (seen at a commit you record), SECONDARY, INFERRED, RECALLED or GENERATED. A bearing call is INFERRED with its reason.
2. **Source per unit.** Repository, commit, path, line range, and the unit's hash at each ref.
3. **A unit you could not locate is a result**, recorded as `unlocated` with what you tried; never a guess at a method.
4. **No new rows, no new bindings.** A binding you think is wrong goes in a separate section with its evidence; do not change it.
5. **Reproduce before you measure.** Re-hash at least ten of `repin.json`'s files at both refs and report the match.

## Verdict Categories

Per binding row: the Q2 class. On M-13, from Q3: CONFIRMED (two thirds or more saved, shown by read sources, on both AOSP and the fork), MARGINAL, PLAUSIBLE, NEEDS REFINEMENT, DEAD (under one third), UNVERIFIED.

## Output Format

1. **Executive summary:** the share saved on AOSP and on the fork, the count of rows a reviewer must read, and the verdict on M-13.
2. **Q1 to Q4.**
3. **A package:** `units.json` (row, entry, file, unit, how found, lines and hash at each ref), `drift.json` (row, ref, class, reason, mark), `drift.mjs` and its output as `drift-run.json`, `sources.json` (every commit read), and `held.json` (binding rows only; empty if none).

Do not try to be encouraging. Try to be correct.

---

## Scaffold Update Notes

*(Strip before sending.)*

- Sent after MM-DR-008's intake, in the order the operator ruled on 2026-12-05 (M-14, then M-13).
- The intake re-hashes a sample of units at both refs, compares the two candidates row by row, re-reads every row where their classes differ, and runs both scripts.
