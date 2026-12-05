# Title: A Public Map of Android Bases: The Stack's Seams, a Vocabulary of Base Functions, and a Per-Device Table Derived from LineageOS Source at Pinned Commits

**Prompt ID:** MM-DR-005 (follows MM-DR-002, the D9 Android binding at `android-16.0.0_r4`)
**Target:** a public layer of Math_Map (CC BY 4.0 data, MIT scripts) that says, for any Android device and base, which functions the base provides and through which components, derived mechanically from source where the source can say it
**Scaffold:** Math_Map (A-Viable-Fork/math_map). Downstream users: anyone choosing or building an Android base for a device; among them a privileged policy app on rooted phones that composes D9 operations
**Direction:** Top down. Name the layers and the seams between them; name the functions a base provides; give a table shape that holds any device on any base; build the derivation that fills it from a device tree at a commit; fill it for two devices; link the functions to the D9 operations already bound to Android.
**Date:** 2026-12-05

*Attach, from `generation/2026-12-05-mm-dr-005/attachments/`: `base-functions-seed.json` (a seed vocabulary of 35 base functions, GENERATED, to be tested), `d9-operations.json` (the 44 D9 operations, generated entries of this map), `android-binding-pin.json` (the pin and the 82 hashed source rows of the current Android binding, and the 27 operations it binds), `pins.json` (the trees to read and their heads on 2026-12-05). Before sending: strip the Scaffold Update Notes at the end.*

---

## Context and Setup

Math_Map holds typed operations with their invariants. Its domain D9, "Systems and effects", holds operations on state (Send, Store, Read sensor, Isolate, Grant and Revoke capability, Sign, Verify, Suspend a principal, and others; `d9-operations.json` is authoritative). A **binding** says which concrete platform mechanism realizes an operation and how much of its contract the platform guarantees (enforced, monitored, unknown, not observable). An Android binding exists at `android-16.0.0_r4`, matched to LineageOS 23.2.

This round asks for something wider than a binding, and it is meant for public release: a map of what an Android **base** (the system a device runs: stock, LineageOS, a LineageOS derivative, a source build) provides on a given **device**, and through which components. Many of the functions people choose a base for are capabilities that D9 has no operation for: carrier calling, the camera, a hardware switch. Those live in the device's glue (device trees, hardware abstraction layers, vendor blobs), which AOSP source does not show. The map has to hold both: capabilities, read from device trees, and operations, read from the framework.

**Top down.** Work from the highest level and descend only where a lower level decides something the level above cannot. A function that the device tree settles needs no framework reading; a seam that a published compatibility rule settles needs no code reading.

**Generic.** Nothing in this round is about one person. The function vocabulary, the table shape and the derivation hold for any device LineageOS supports. The two devices below are worked instances. Name no person, carrier account, phone number, serial or other device identifier; an example that needs one is invented and says so.

**Pins.** AOSP at `android-17.0.0_r1`, the tag LineageOS 24.0's manifest names for AOSP projects. LineageOS at the `lineage-24.0` heads in `pins.json`. Branches move: record the exact commit you read for every repository, in full, and the sha256 of every file you cite.

**Present is not works.** A device tree that carries the IMS packages shows that the build includes them; it does not show that voice over LTE works on a given carrier. Every cell of the table records what the source shows (**present**, **absent**, **unknown**) separately from any report that it works, and a report is secondary evidence with its source and date, never a reading of the tree.

---

## Research Questions

### Q1. The stack and its seams

List the layers of an Android base on a Treble, GKI-era device (at least: boot and firmware, kernel and its modules, vendor, the system and its partitions, mainline modules updated as APEX packages, privileged services, build and signing, root where present). For each seam between two layers, give:

```json
{
  "seam": "vendor/system",
  "contract": "what crosses it and what fixes it (for example the VINTF compatibility matrices and the framework compatibility level)",
  "source": "AOSP path at android-17.0.0_r1, or official documentation with URL and date",
  "owners": { "below": "who ships the lower side on a typical device", "above": "who ships the upper side" },
  "independentUpdate": "whether each side can be updated without the other, and what bounds it",
  "verdict": "CONFIRMED | MARGINAL | PLAUSIBLE | NEEDS REFINEMENT | DEAD | UNVERIFIED"
}
```

State the compatibility windows exactly as the source states them (for example how many framework compatibility levels a release supports), and say where a seam is declared but not enforced at runtime.

### Q2. The vocabulary of base functions

Test `base-functions-seed.json`. For each function: keep, split, merge, rename, or drop, with the reason. Add any function a base provides that people choose bases for and that the seed lacks. For each function in your final list give the layers it rests on and whether a change above the framework (root, a module, an app) can add it to a base that lacks it (**soft**), only a source build can (**build**), or only the device can (**no**). Mark which functions are capabilities (a property of the device and its glue) and which are operations (D9 has, or should have, an operation for them).

### Q3. The table shape

Give one schema that holds any device on any base without changing shape. At minimum a row carries:

```json
{
  "device": "LineageOS codename",
  "base": { "project": "LineageOS", "branch": "lineage-24.0", "aospTag": "android-17.0.0_r1" },
  "function": "BF-nn",
  "components": [ { "repo": "owner/name", "commit": "full sha", "path": "path in the repo", "sha256": "of the file as read", "kind": "makefile | manifest | HAL | overlay | blob path | kernel config | other", "licence": "SPDX id of the file, or 'proprietary: path and hash only'" } ],
  "present": "present | absent | unknown",
  "presentEvidence": "read | inferred, with the rule that decided it",
  "works": [ { "claim": "what was reported", "source": "URL", "date": "YYYY-MM-DD", "evidence": "secondary" } ],
  "d9": ["D9-Xnn"],
  "note": "",
  "verdict": "CONFIRMED | MARGINAL | PLAUSIBLE | NEEDS REFINEMENT | DEAD | UNVERIFIED"
}
```

Change it where it fails, and say why. Say how the schema holds a base other than LineageOS (stock, where only the firmware package can be read; a derivative; a generic system image).

### Q4. The derivation

Write a script, in Node 22 with no dependencies beyond git, that takes a LineageOS device tree checked out at a commit (with the trees its `lineage.dependencies` names, recursively) and emits the Q3 rows for that device. Its rules map files to functions: which makefile variables, packages, VINTF manifest entries, overlays, `proprietary-files.txt` lines and kernel config options show each function present. Each rule is data, with its reason, so a reader can dispute one rule without reading the code. Requirements:

- Deterministic: the same commits give byte-identical output.
- Hash-only for proprietary material: a blob is recorded by its path in `proprietary-files.txt` and the hash that file gives, if any; never fetch or copy a blob's bytes.
- Every row names the files that decided it, at their commits, with their sha256.
- A function the rules cannot decide is **unknown**, never **absent**.

If you can run code, run it on both devices below and report its output and the commits it ran at. If you cannot, say so, and give the rows you derived by reading, marked as derived by hand.

### Q5. Two worked instances

Fill the table for **dodge** (OnePlus 13, Snapdragon 8 Elite, sm8750) and **FP6** (Fairphone 6, sm7635) on `lineage-24.0`, from the trees in `pins.json`. They differ in vendor and in how much the vendor upstreams, which tests whether the schema and rules hold across vendors. For the capability functions (calling with VoLTE and Wi-Fi calling, camera, NFC, fingerprint, hardware switches, IR, charge control), record what the tree shows and, separately, any dated public report that the function works or fails on that device and branch (the LineageOS wiki, the maintainers' threads, issue trackers), as secondary.

### Q6. The link to D9 and the re-pin

For each function that is an operation, name the D9 entries it realizes. Then compare the 82 source rows of `android-binding-pin.json` (read at `android-16.0.0_r4`) against `android-17.0.0_r1`: for each path, is the file unchanged (same sha256), changed, moved, or gone? List the changed files whose change bears on a binding's enforcement point, with the commit or diff that changed it. This decides which bindings carry to Android 17 as they are and which must be read again.

### Q7. Prior art, after the design

Only once Q1 to Q6 are written: what already does this, in whole or part (for example the postmarketOS device feature tables, the LineageOS wiki device pages, Treble and GSI compatibility lists, the Android compatibility documents)? For each: what it records, how (by hand or derived), whether it pins sources, and what this map adds or duplicates. Say plainly if the map duplicates something that already exists.

---

## Anti-Hallucination Protocols

1. **Every commit is full and resolves.** Record the full sha of every commit you read. Never write a commit, tag, path or hash from memory. A hash you did not compute from bytes you fetched is not recorded.
2. **Record failed lookups.** Every path you looked for and did not find goes in a list of failed lookups, with the commit you looked at.
3. **Evidence labels.** Label each claim READ (seen in the source at the stated commit), SECONDARY (a source says so, unchecked), INFERRED, or GENERATED (proposed without a source). A rule in Q4 is GENERATED until a tree shows it right.
4. **Version and branch specificity.** Never state behavior without the release and branch. LineageOS 23.2 and 24.0 differ; stock and LineageOS differ.
5. **Device glue versus AOSP.** Do not attribute a device tree's feature to AOSP, or AOSP behavior to a device.
6. **Licence of each source.** Record the licence of every file you cite (most AOSP and LineageOS files are Apache-2.0; say where one is not). Proprietary files are recorded by path and hash only.
7. **No identifiers of people or devices.** No serials, IMEIs, account names or phone numbers, even as examples; invent and label any example you need.
8. **No motivational optimism.** A function present in the tree is present, not working. Do not upgrade one to the other.

## Verdict Categories

| Verdict | Meaning |
|---|---|
| CONFIRMED | The source at the stated commit directly establishes the claim. |
| MARGINAL | Holds for one device, branch or configuration only. |
| PLAUSIBLE | No direct evidence; consistent with what is known; no obstruction found. |
| NEEDS REFINEMENT | Has merit but is imprecise or has a gap. |
| DEAD | The source or a structural fact kills it. |
| UNVERIFIED | Insufficient sources to assess. |

## Output Format

1. **Executive Summary.** One paragraph: whether a per-device base table can be derived from source, how much of it, and the main finding.
2. **Q1 to Q7,** each with verdicts.
3. **A package** of files:
   - `seams.json` (Q1), `functions.json` (Q2), `schema.json` (Q3, as JSON Schema);
   - `derive.mjs` and `rules.json` (Q4);
   - `table-dodge.json`, `table-FP6.json` (Q5), each with the commits it was derived at;
   - `repin.json` (Q6): path, sha256 at each tag, status, bearing on a binding;
   - `receipts.json`: every file cited, `{ repo, commit, path, sha256, licence }`;
   - `failed-lookups.json`.
4. **Bottom-Line Assessment:** one verdict on the derivation, and the strongest defensible reformulation if it fails as asked (for example, "derivable for capability presence; working status needs observations").
5. **Bibliography** with full identifiers.

Do not try to be encouraging. Try to be correct. Where the source cannot say whether a function is there, say unknown.

---

## Scaffold Update Notes

*(Strip before sending.)*

- Sent to two generators, ChatGPT and a Claude Code session, with the same text; the Claude Code session writes its package to its own branch. Intake and grading by this repository's session, recorded in `generation/2026-12-05-mm-dr-005/`.
- Every commit, path and hash in a package is re-fetched before anything lands. A rule in `rules.json` lands only after it is checked against a tree.
- The new layer (functions vocabulary, device table) is a schema change for Math_Map and waits on the operator's ruling; nothing lands in `mapfill/` from this round without one.
- The re-pin result (Q6) feeds a later binding round at `android-17.0.0_r1`.
