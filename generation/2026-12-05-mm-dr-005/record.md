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

1. **ChatGPT.** Read the commission from the repository and delivered to branch `chatgpt/mm-dr-005-generator` at `82112510e76bcaa0b9677124e398130f56b03e7a`. Verdict MARGINAL: a pinned source scan derives scoped capability declarations; working status needs observations. Landed verbatim in `candidate-chatgpt/`.
2. **Claude Code.** A separate session started from this one, writing its package to its own branch. Pending.
Candidate 1 files, landed from `8211251`:

| File | sha256 |
|---|---|
| `candidate-chatgpt/derive.mjs` | `1bc708e1aef13b5153709e152b28302048bf4ca0d7a37d730f7399a9b3282c1a` |
| `candidate-chatgpt/failed-lookups.json` | `d8e343447b42098fba3c9eeb7f8b68e61cbcbc11e6acbe1b101e6da60b815a02` |
| `candidate-chatgpt/functions.json` | `19564a4f13102ef6f7ffccc2402ebd0d0781c486637bbf815533e6aa8984f804` |
| `candidate-chatgpt/receipts.json` | `d7bae367c345b1c0ee1f9a1008a0367beeafd137f8ece955208998296a64ff6f` |
| `candidate-chatgpt/repin.json` | `af9a15e7f8624e470764b87a5f72b74e3f247780db4d6caa8d565df6f6cea674` |
| `candidate-chatgpt/report.md` | `bdd983f5d65a55eec72bf1079c9e251dc7a2e02cc5b2d45975d4a973e5cb1d99` |
| `candidate-chatgpt/rules.json` | `98f1bef6d7dcf398723cedeeea089b3cffa9def3373838266dc76d7357de0ad9` |
| `candidate-chatgpt/schema.json` | `6cc54505bcbd9bb610a82e263d7bc4eb750ddf1771a6dd1513d3d2fa99d59e38` |
| `candidate-chatgpt/seams.json` | `4ec284cb1ca8d3a431270db42243c2d4ee58ad4819a077512e783d85ef9d6209` |
| `candidate-chatgpt/table-FP6.json` | `615e72bc7d67a568ba87c64fd471f223058622bfa2dbb34e4fac246f1128708b` |
| `candidate-chatgpt/table-dodge.json` | `14bb661504e75e7bf56824c4c1c03e3021bbff6b1e8126375ce8098be98ef3b7` |

The Claude Code generator and this session's intake are the same model family, so the grading leans on re-fetching every commit, path and hash and on the comparison with the ChatGPT candidate, never on the Claude candidate's agreement with the intake.

## Against the obvious

To be written at intake.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| 1, 2 | grading (`grading.md`) | conjecture | a commit, path or hash that does not re-fetch; a rule a tree contradicts |
| The functions vocabulary and table shape | a new Math_Map layer | proposal; the operator rules the schema | a device whose tree the shape cannot hold |
| The re-pin (Q6) | a binding round at `android-17.0.0_r1` | lead | a changed enforcement point the comparison missed |
