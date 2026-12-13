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
2. **Claude Code.** A separate session started from this one; delivered to branch `claude/mm-dr-005-claude-generator` at `20cdd6490bd759e4206206570d2c638639b9d468` after the operator allowed the commit with the gate failing only on repo-map descriptions. Verdict NEEDS REFINEMENT, with the same reformulation. Landed verbatim in `candidate-claude-code/`.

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

Candidate 2 files, landed from `20cdd64`:

| File | sha256 |
|---|---|
| `candidate-claude-code/derive.mjs` | `8f08754cda286398348c1c25d8ea57e21b2df9d307efdba3a170e5e76dc569d7` |
| `candidate-claude-code/failed-lookups.json` | `ee62aac33bea3b1c13102a4f8eef9bed977a9e2d8bbbe979a09b4393cb49b981` |
| `candidate-claude-code/functions.json` | `9c018ba943a02df12aacf3ec9b8531400b20009c6b36de55c6c82098778701d9` |
| `candidate-claude-code/receipts.json` | `e57ab3d6a94590b94099c1a8a60c91e4b2cacf7960d7f3a721ec19c54995ba38` |
| `candidate-claude-code/repin.json` | `1f9f9cf15c7fbba181cfa21e9c4728c436d06526e307e78c9267ca2bf1c3d661` |
| `candidate-claude-code/report.md` | `b49addb03903e5378902c660eebaa5a5e7906a118f27affdcf0013a112ba430f` |
| `candidate-claude-code/rules.json` | `e026eeafb3baf1529e58b066a85a9d840b06fd1ce354c343be02d94de4cc1c8f` |
| `candidate-claude-code/schema.json` | `de60b7c6ec242a718692cfc51cb6c1ef93653a1970033394b1594c25b8e88482` |
| `candidate-claude-code/seams.json` | `e93764833be93ba1306ae1360f4960bd145b46491cf702cc59023b4fe297f66e` |
| `candidate-claude-code/table-FP6.json` | `f9faa848a3c19ad99892ff40a20f09ed88e434c3340ba677f8f17d8c6e0baba8` |
| `candidate-claude-code/table-dodge.json` | `a686988f5024516b06cc16b98145ad691dbc3d0dcb322c23463554bc40612d67` |

The Claude Code generator and this session's intake are the same model family, so the grading leans on re-fetching every commit, path and hash and on the comparison with the ChatGPT candidate, never on the Claude candidate's agreement with the intake.

## Against the obvious

The obvious version is a hand-kept table of what works per device and ROM, and one exists (Android ROM Compat, found by candidate 1). Both candidates went the other way: derive what the build carries from the source at pinned commits, keep works apart as dated reports, and tie the framework rows to the D9 bindings and their re-pin. That is the part no source read in this round already does.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| 1, 2 | grading (`grading.md`) | conjecture | a commit, path or hash that does not re-fetch; a rule a tree contradicts |
| The functions vocabulary and table shape | a new Math_Map layer | proposal; the operator rules the schema | a device whose tree the shape cannot hold |
| The re-pin (Q6) | a binding round at `android-17.0.0_r1` | lead | a changed enforcement point the comparison missed |
