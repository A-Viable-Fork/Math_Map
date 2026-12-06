# MM-DR-009 candidate report: release drift read at the method

Generator's report for the round commissioned by `prompts/MM-DR-009-release-drift-pilot.md` (read at math_map `06f22f3b7fe7b3b1dfbd7b1c85100e0870360a0f`, with the attachments that line names), written 2026-12-06. Everything in this directory is generation until the intake grades it. Evidence labels: **READ** (seen in the source at the stated commit), **SECONDARY**, **INFERRED**, **RECALLED**, **GENERATED**. Every sha256 here was computed from bytes fetched in this session; every commit is full in `sources.json`. No other candidate's output for this round was read.

## Executive summary

On the 40 binding rows whose enforcement files changed between `android-16.0.0_r4` and `android-17.0.0_r1`, a method-level sentinel leaves **21 (52.5%)** off the reviewer's list: 9 whose every enforcing unit is byte-identical and 12 whose units changed without bearing on what the row records. **19 rows must be read**: 15 whose units changed in a way that bears or might, and 4 whose unit moved or is gone. The LineageOS 24.0 fork gives the same counts, 21 of 40 saved and 19 to read: it changes six enforcement files, but inside the located units it differs from Android 17 only in rows already on the reviewer's list (15 and 18).

Two of the 9 unit_same rows are wrong to clear. Rows 27 and 32 (SharedMemory create and setProtect) rest on `app.te`, and `android-17.0.0_r1` adds rules there that move the shared-memory primitive for apps targeting SDK 37; no located rule changed. Counting those as rows to read, the method sentinel saves **19 of 40 (47.5%)** on both AOSP and the fork, and 21 rows must be read.

**Verdict on M-13: MARGINAL.** The share sits between one third and two thirds on both refs, read from sources. The signal beyond file hashes exists (a reviewer reads 588 changed lines across 34 units instead of 20,190 changed lines across the 34 files that hold them), but the sentinel is unsafe alone in two ways this pilot measured: it is blind to rules and methods added beside the located units (2 rows), and its answer depends on choosing the unit that decides rather than a wrapper (3 more rows cleared wrongly on the first pass, caught by a same-file callee check now in `drift.mjs`). Six rows are in `held.json`.

## Reproduction (protocol 5)

All 82 paths were fetched at both AOSP project commits in `repin.json` (Gitiles `?format=TEXT`, base64-decoded) and the 13 fork-differing paths at the LineageOS commits it records (raw GitHub): **177 of 177** sha256 match `repin.json` (READ). Each of the 26 recorded project commits equals the commit Gitiles gives for its tag (`refs/tags/android-16.0.0_r4`, `refs/tags/android-17.0.0_r1`): 26 of 26 (READ). `git ls-remote` on 2026-12-06 returns the recorded lineage-24.0 heads for `android_frameworks_base` (`a50a09e`), `android_packages_modules_Connectivity` (`7c04d86`), `android_packages_providers_MediaProvider` (`61d7a05`) and `android_system_sepolicy` (`d61fd80`) (READ). Records in `sources.json`.

## Q1. Locate the enforcement

`units.json` records, for each of the 52 rows, its units: file, signature, what the unit decides, how it was found, and its lines, sha256 and normalized sha256 (comments and white space removed) at all three refs, with repository and commit. 41 rows name an enforcement point; 11 record "No Android gate implements this abstract contract" and have nothing to locate. The 41 rows use 124 distinct units (190 row-unit pairs): Java, Kotlin, C++ and Rust methods, two C macro and array-element statements, eight SELinux statements and one `seapp_contexts` line. How each was found is in the row's `howFound`: mostly the call path from the row's API, with search for the row's permission or app op (INTERNET, OP_WRITE_CLIPBOARD, RECORD_AUDIO, HIGH_SAMPLING_RATE_SENSORS, EXECUTE_APP_FUNCTIONS) and, for row 11, the grading note's `set-uid-state`. Every unit is READ at `android-16.0.0_r4`.

Unlocated parts (protocol 3), each with what was tried:

- Rows 1 and 2: `system/sepolicy/private/app.te` holds no rule granting an app's own socket creation or send; searched for socket classes, `net_domain` and `inet`. The grant lives in the domain files, outside the enforcement point. The BpfNetMaps and netd units carry these rows.
- Row 19: the owner check on cancel is `PendingIntentController.cancelIntentSender`, a file the row does not name and the re-pin did not hash; `ActivityManagerService.cancelIntentSender` only delegates.
- Row 27: `app.te` holds no rule granting an app to create a shared-memory region; the one ashmem rule there (execute) is the unit.
- Row 31: the kernel's xt_owner match is outside the AOSP tree and the re-pin.

Correction made during the work, reported as a result: on the first pass rows 10, 20, 24 and 33 used `UriGrantsManagerService.checkHoldingPermissionsUnlocked`, which at the pin is an eleven-line wrapper around `checkHoldingPermissionsInternalUnlocked`, where the decision is. The wrapper is byte-identical at Android 17; the method it calls gained a Private Compute Core branch. `checkHoldingPermissionsInternalUnlocked` is now a unit of those rows (its `what` field says it was added after the first pass). Two rows (20, 24) would otherwise have been cleared as unit_same. I also read the whole-file diffs of `app.te` and `seapp_contexts` before fixing their units; the policy units were then keyed on their object side (the types and class a rule grants) so that a change to the subject set reads as a change, not a disappearance.

## Q2. Diff at the next release

Per-row classes, with a reason each, are in `drift.json`. At `android-17.0.0_r1`:

| Class | Rows | Count |
|---|---|---|
| file_same | 48 | 1 |
| unit_same | 5, 6, 9, 14, 19, 27, 31, 32, 34 | 9 |
| unit_changed_no_bearing | 3, 7, 8, 21, 22, 23, 25, 28, 38, 39, 40, 43 | 12 |
| unit_changed_bears | 1, 2, 4, 10, 11, 12, 13, 16, 17, 18, 20, 24, 33, 44, 52 | 15 |
| unit_moved_or_gone | 15, 46, 47, 51 | 4 |
| no enforcement point | 26, 29, 30, 35, 36, 37, 41, 42, 45, 49, 50 | 11 |

No unit changed by white space or comments alone: of the 124 units, 87 are byte-identical, 34 changed text and 3 are no longer found by their signature (READ, `drift-run.json`). The three: `AppOpsService.verifyAndGetBypass`, whose six-argument form now takes a seventh parameter (line 5116); `CallerValidatorImpl.verifyCallerCanExecuteAppFunction`, whose return type changed (line 98); and the `seapp_contexts` line for `minTargetSdkVersion=34` apps.

What bears, in a line each (INFERRED; held rows omitted): rows 1 and 2, `BpfNetMaps.getNetPermForUid` can read a UID's INTERNET bit from a different map; row 4, both broadcast skip checks pass the association type and the intent's extras to the association check, and one takes the receiver uid from a different field; rows 10, 20, 24 and 33, URI grant checks gain Private Compute Core branches (write grants to PCC uids denied for untrusted providers, PCC reads through the host app's permissions), and MediaProvider's redaction decision on open takes the open options; rows 11 and 12, sensor delivery also requires that the client pid is not frozen; row 18, `setPermissionGrantState` takes the policy-engine path under one flag instead of two; row 44, MediaProvider delete gains a photo-picker path handled elsewhere; rows 46 and 47, app-op notes return IGNORED for suspension-restricted ops, an untrusted proxy no longer validates the attribution tag, and `checkUidPermission` denies PCC uids permissions outside an allowlist.

**The fork.** At `lineage-24.0` every row has the class it has at Android 17 (READ for the mechanical part). Of the 13 fork-differing paths, six hold units (`ContextImpl`, `ActivityManagerService`, `ClipboardService`, `UserManagerService`, `DevicePolicyManagerService`, `MediaProvider`), and the fork's text differs from Android 17's inside only three units: `UserManagerService.createUserInternal` and `createUserInternalUncheckedNoTracing` apply device-policy user restrictions to a new user (row 15, already read as moved and held), and `DevicePolicyManagerService.setPermissionGrantState` adds an argument check that the grant state is one of the three defined values (row 18, stricter, already bears).

## Q3. Measure

| | AOSP 17 | LineageOS 24.0 |
|---|---|---|
| rows with an enforcement point | 41 | 41 |
| of which files changed | 40 | 40 |
| unit_same + unit_changed_no_bearing (saved) | 21 (52.5%) | 21 (52.5%) |
| rows a reviewer must read (bears + moved) | 19 | 19 |
| saved, counting the two missed rows as to read | 19 (47.5%) | 19 (47.5%) |

Both shares fall between one third and two thirds: **MARGINAL** on both refs. A whole-file sentinel flags all 40; counted over all 52 rows it flags 43, since three rows with no gate cite a source that changed (`Thread.java` for rows 35 and 36, `AtomicReference.java` for row 49), and a method sentinel has nothing to watch there.

The saving is uneven in kind. Of the 21 saved rows, 12 still needed a person to read a unit diff (median under ten lines) to make the no-bearing call; the script alone clears only 8 rows (6 correctly, the 2 misses wrongly). What the method level buys most clearly is reading load: 588 changed lines in 34 units against 20,190 in the 34 files that hold them.

**Hard check: each unit_changed_no_bearing, with the reason a reader can contest.** Full text in `drift.json`.

- Row 3: `IPCThreadState::executeCommand` still sets the calling pid, uid and sid from the kernel's sender fields; the edits are a dead-target error path and how a frozen-state notice is read. `getCallingUid` became an optional with the same `getuid()` fallback. `Parcel::enforceInterface` changed only a log string. `transact`'s callee `waitForResponse` changed a frozen-reply error code. Contestable on the dead-target path.
- Rows 7, 8, 22, 23, 28, 43: the `app.te` sandbox rules add `-pcc_component` to their subject set; ordinary app domains keep the same grant. A reader who counts Private Compute Core components inside these rows' scope calls it bearing.
- Row 21: the revoke units are byte-identical; their callee `isRootOrSystemUid` now goes through `isRootOrSystemAppId` with the same two app ids.
- Row 25: `getPrimaryClip` keeps its access check and OP_READ_CLIPBOARD; a notification result now feeds a statistics call.
- Rows 38, 39: `create_operation` loads the key entry with both blob bits to log attestation and algorithm; the permission check and `authorize_create` are unchanged. Contestable if a new load failure counts.
- Row 40: as rows 38 and 39, plus `engineSign` no longer mixes app-supplied entropy into the keystore RNG and the key is passed to `addAlgorithmSpecificParametersToBegin`. Contestable if RNG input counts as part of signing.

Three unit_same calls also carry a contestable reason: row 19 (a callee that decides background-start privileges on send changed; it takes no part in cancellation), row 34 (`app.te` adds fd use with two more peers; the delegation semantics the row records are unchanged) and row 5 (only clipboard statistics changed outside the units).

**Where a method sentinel fails (INFERRED from READ diffs).** I read each unit_same row's whole-file diff for added or removed lines naming the row's permission, app op, method or object types, outside the units. Rows 27 and 32 fail: `app.te` at Android 17 adds a block closing `ashmem_libcutils_device` open to `platform_app`, `priv_app` and `untrusted_app` (the file's comment ties this to apps targeting SDK 37 and later) and memfd ioctl rules for older apps. That bears on SharedMemory#create and #setProtect, and it is an addition, which no fixed unit can see. A policy file is a set of rules; its unit should be a query (every rule naming the row's types), not a rule.

## Q4. Can a script do it

`drift.mjs` (Node 22, no dependencies) reads `units.json` and the re-pin, fetches every unit file at each ref from Gitiles or raw GitHub, refuses a file whose sha256 differs from the re-pin, extracts each unit (balanced body after a declaration matched with flexible white space; a statement for policy files; a line for `seapp_contexts`), and classifies each row file_same, unit_same, unit_moved_or_gone or review. Two texts are the same when equal after comments and white space are removed. A unit whose text is unchanged in a changed file also has its same-file callees compared (one level, by name), and a changed callee sends the row to review; `--no-callees` turns that off. Run on both refs: `drift-run.json` (the command is in the file's header; the cache directory is optional).

Where the script and I differ, at both refs:

| Script variant | Rows where it differs from the person | Of which it cleared a row that bears |
|---|---|---|
| landed (`units.json`, callees on) | 19 (script: review; person: unit_same), 27 and 32 (both unit_same; person: missed by the units) | 27, 32 |
| `--no-callees` | 17 (script: unit_same; person: bears), 21 (script: unit_same; person: no bearing), 27, 32 | 17, 27, 32 |
| first-pass units, no callees | 17, 20, 24 (unit_same; person: bears), 21, 27, 32 | 17, 20, 24, 27, 32 |

The script never wrote a class a person disagreed with in the other direction except row 19, where its callee check is conservative. The callee check is what catches rows 17, 20 and 24; its cost was noise from methods declared inside lambdas, fixed in the declaration matcher. Its remaining blind spot is the one above: additions outside the units.

## Bindings that look wrong (protocol 4; no binding changed)

- Row 48 (D9-X25, `SQLiteDatabase#beginTransaction()`) names `libcore/.../java/security/Signature.java` as its enforcement point. The file holds no gate, only the verification primitive the row's adapter would call; the API and the enforcement point belong to different operations (READ: the row; INFERRED: the mismatch).
- Rows 1 and 2 name `system/netd/server/NetdNativeService.cpp`, whose `trafficSetNetPermForUids` is already a `DEPRECATED` stub at `android-16.0.0_r4`; on T and later the INTERNET bit is written by `BpfNetMaps` and checked in BPF. They also name `app.te`, which holds no rule for an app's own sockets (READ).
- Row 19 names `ActivityManagerService` and `PendingIntentRecord`; the cancel owner check is in `PendingIntentController`, which no row names (READ).
- Row 31's enforcement-point field mixes a path with prose (`... BpfNetMaps.java holds the platform's own per-UID chains ...`), so a parser that splits on semicolons reads a path that does not exist (READ).
- Rows 20 and 33 reach `UriGrantsManagerService` through `ActivityManagerService.grantUriPermission` and `revokeUriPermission`, which the rows do not name; the caller checks there were not read (INFERRED from the call path).

## Held

`held.json` lists six rows by number and entry, without description, under the prompt's rule: a change that on its face lets some caller pass a check it failed at the pin, or skips a check under a condition. The operator decides what happens to them. Their classes in `drift.json` (bears or moved) count toward the rows a reviewer must read.

## What this hands on (proposals; the operator rules)

1. The method sentinel is worth keeping as the reviewer's reading aid: it cuts reading from whole-file diffs to unit diffs by a factor of about 34 here. Its saving in rows is marginal, and it misses additions.
2. Policy files need query units (all rules naming the row's types and classes), compared as sets, so an added rule reads as a change.
3. Units must be the deciding methods, with their same-file callees watched. Cross-file callees are outside this sentinel and outside the re-pin: `PendingIntentController` for row 19, and `PermissionCheckerManager`, to which `PermissionChecker.checkPermissionForDataDeliveryCommon` hands the whole decision for rows 13 and 14 (READ).
4. The fork leg costs little once the units exist: three of 124 units differ from AOSP 17 in LineageOS 24.0, all in rows already flagged.
