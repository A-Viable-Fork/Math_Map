# MM-DR-009 Release drift at the enforcement unit

## Executive summary

**INFERRED. M-13 is DEAD as a public release sentinel under the pilot's threshold.** Use it as an internal review aid with a person on each release. The method-level pass saved **8 of 40 rows (20.0%)** for AOSP 17 and **7 of 40 (17.5%)** for the LineageOS comparison. The queues contain **32** and **33** rows, respectively. Both savings rates are below one third. [Row decisions and totals](drift.json)

| Comparison from Android 16 | Rows with a changed enforcement file | Same unit | Changed, no bearing | Require review |
|---|---:|---:|---:|---:|
| AOSP `android-17.0.0_r1` | 40 | 7 | 1 | 32 |
| LineageOS `lineage-24.0` sources at the recorded commits | 40 | 6 | 1 | 33 |
| LineageOS subset touching a fork-different enforcement file | 14 | 2 | 1 | 11 |

**GENERATED.** The denominator is the number of binding rows with any changed *named enforcement-point* file. A row contributes once. Among 52 rows, 11 identify no Android gate for the abstract contract, and one names a byte-identical enforcement file. Those 12 sit outside the denominator. Supplemental call-path evidence informs the review decision. The LineageOS comparison uses all 70 independently verified fork versions and upstream AOSP 17 for the other 12 inventory paths. [Source lock](sources.json), [row decisions](drift.json)

## Q1. Locate the enforcement at Android 16

**READ.** The inventory uses the one-based order of `BINDINGS` at `06f22f3b7fe7b3b1dfbd7b1c85100e0870360a0f`. It covers 38 named files and eight additional files for call-path context. It records 206 distinct pinned units, including 182 method declarations and bodies and 24 individual policy rules, mappings, constants or table elements. Each location carries the repository, project commit, path, inclusive lines, and SHA-256 of the original bytes. An annotation directly above a declaration is included when the extractor recognizes its single-line form. Shared units are referenced by each binding that uses them. The inventory identifies the source note, API call path, or source search used to find each unit. [Pinned binding inventory](https://github.com/A-Viable-Fork/math_map/blob/06f22f3b7fe7b3b1dfbd7b1c85100e0870360a0f/mapfill/android.js), [unit receipts](units.json)

**READ.** Where the named file is a forwarding layer, its role is recorded with the concrete check where located. For example, the native audio permission and app-op path reaches `media/utils/ServiceUtilities.cpp`, and the caller-package decision on PendingIntent cancellation is in `PendingIntentController.java`. The unit records distinguish those from the named client or Binder dispatch units. For SELinux the unit is the applicable rule, macro invocation or domain mapping. For a cited Binder macro its definition is also included in the call-path evidence. [Unit receipts](units.json)

**READ.** The 19 `unlocated` records include the 11 no-gate rows and specific coverage gaps. They give the search or call path attempted. These include the device-kernel owner match in row 31 and the backing storage checks for shared memory in rows 27 and 32. Links and hashes identify the closest located policy and boundary code where it exists. [Unit receipts](units.json)

### Binding evidence that needs correction

- **READ, row 46.** For the data-delivery API, the pinned Binder service is the nested `PermissionCheckerService` in `PermissionManagerService.java`. The row's `PermissionService.kt` checks package permission state, and `AppOpsService.java` performs the AppOps part of the decision. The additional service units are recorded as call-path context. [Unit receipts](units.json)
- **READ, rows 1 and 2.** The named SELinux file contains policy for particular app-used sockets. The generic Internet decision is a UID and kernel policy boundary. The named netd methods sampled here are legacy administrative endpoints. Coverage in the named files is partial. [Unit receipts](units.json)
- **READ, row 48.** The cited `Signature.verify` unit supplies the signature verification predicate. The adapter's owner approval and atomic merge are proposed composition. [Unit receipts](units.json)

## Q2. Compare the releases

**READ.** Both earlier re-pin ledgers agree on the AOSP file hashes and project commits. This pilot independently reproduced **82 of 82** files at each AOSP pin and **70 of 70** at the fork pins. The full set contains **63 changed** AOSP files and **19 byte-identical** ones. The **13** confirmed fork differences include six named enforcement-point files. Seven others were fetched and verified as source inventory, with no named enforcement unit in this round. Source URLs and the exact project commits are in `sources.json`. [Source lock and rehash totals](sources.json)

**GENERATED.** `file_same` means every named enforcement file matched by SHA-256. `unit_same` means the applicable extracted text matched on changed files. The extractor ignores formatting and comments for its token comparison, while preserving the raw hashes. Every manually cleared `unit_same` row in this run matched by raw unit bytes. A relocated or replaced unit carries the successor receipt where found. Rows 15 and 51 also have substantive changes and count as `unit_changed_bears` at the row level. Held observations are identified by binding ordinal. [Unit receipts](units.json), [row decisions](drift.json), [held rows](held.json)

**READ.** Against AOSP 17 directly, ten of the 14 rows touching a fork-different enforcement file have byte-identical enforcing units in those files. Three enter review and one has a changed unit that leaves the recorded profile policy decision unchanged for the profile creation path described in Q3. This yields **11 of 14 saved (78.6%)** for this narrower fork-only comparison. [Fork-only row decisions](drift.json)

## Q3. Measure review load

**GENERATED.** A file-hash queue has 40 rows for each of the two comparisons from Android 16. The unit queue has 32 for AOSP and 33 for the fork. The AOSP rows cleared by byte-identical units are 5, 6, 9, 14, 17, 21 and 34. The LineageOS list is 5, 6, 14, 17, 21 and 34. Row 25 is cleared by human review in both comparisons. The full fork comparison and the 14-row fork subset from Android 16 both stay below one third saved. [Row decisions and totals](drift.json)

| `unit_changed_no_bearing` | Comparison | One-line reason |
|---|---|---|
| 25 | AOSP 17 and LineageOS against Android 16 | **INFERRED.** The clipboard read uses the same UID and user in the ownership check and the same app-op, focus, lock and returned-clip decisions. Changes cache the package manager and add post-authorization notification statistics. |
| 15 | LineageOS against AOSP 17 only | **INFERRED.** The cited profile API passes null for the fork-added restriction argument, preserving the caller check and ordinary creation path in this comparison. |

**INFERRED.** The savings are measured on the located source evidence. Compiled policy, external kernel checks and device behavior are outside this measurement. A changed helper or a successor introduced outside the original method can still matter to the claim. [Unit receipts](units.json), [row decisions](drift.json)

## Q4. Run the extractor

**GENERATED.** `node drift.mjs` reads the adjacent `units.json` and `sources.json`. It fetches pinned files, verifies file hashes, resolves the baseline selectors, and emits both target comparisons. The optional third argument is a SHA-256-addressed file directory, following the two JSON paths. Its contents are hash-checked on read. The source parser uses balanced method bodies and explicit policy selectors. Its mechanical `unit_moved_or_gone` means a previously valid selector misses at the target. A changed or ambiguous unit otherwise enters `review` for a bearing judgment. [Extractor](drift.mjs)

**READ.** Node 22.23.5 produced the committed output. A direct pinned fetch and a replay from independently downloaded and hash-verified bytes produced identical JSON. The two automatic passes classified 30 and 31 rows as `review`, respectively. Of those, 29 and 30 require review after the bearing call, with row 25 cleared in both. [Extractor output](drift-run.json), [row decisions](drift.json)

| Rows | Mechanical class at both targets | Manual decision at both targets |
|---|---|---|
| 15, 51 | `unit_moved_or_gone` | `unit_changed_bears`. There is additional bearing evidence beyond the missed selectors. |
| 25 | `review` | `unit_changed_no_bearing`. The read decision matches. |
| 31 | `unit_same` | `unit_changed_bears`. The located Android-side units match and the separately described kernel enforcement remains outside the pins. |

**INFERRED.** Row 31 is the mechanical false clearance in each pass. Tracking selector identity and explicitly queuing unlocated dependencies would reduce that risk. The pilot's main bottleneck is substantive review of changed enforcement, as reflected in the 32- and 33-row queues. [Unit receipts](units.json), [row decisions](drift.json)
