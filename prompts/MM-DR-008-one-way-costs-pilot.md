# Title: One-Way Costs of Changing a Phone's OS: A Six-Field Register for Eleven Devices, Read From Source and Compared Cell by Cell With What Exists

**Prompt ID:** MM-DR-008 (the pilot for direction M-14, the one-way costs register)
**Target:** a register of what changing a phone's operating system costs its owner irreversibly, for a fixed set of devices, each cell graded by its evidence, and a cell-by-cell comparison with the largest public table that holds some of the same facts
**Scaffold:** Math_Map (A-Viable-Fork/math_map), after MM-DR-005 to MM-DR-007
**Direction:** Measure whether a source-read, per-device register adds facts an owner needs that the existing table lacks. The result raises M-14 to a project of its own or folds it into contributing to that table.
**Date:** drafted 2026-12-05

*Read from the repository at the commit named in the record: `generation/2026-12-05-mm-dr-005/grading.md` (how the two MM-DR-005 device trees were read, and what reproduced), `generation/2026-12-05-mm-dr-007/grading.md` (why this pilot, and what Android ROM Compat already holds), and `generation/2026-12-05-mm-dr-006/prior-art-checked.json`. Before sending: strip the Scaffold Update Notes at the end.*

---

## Context and Setup

An owner who unlocks a phone, installs another OS, relocks it or goes back to stock can lose things that no later step restores: a tripped hardware fuse, erased DRM keys, a raised rollback floor, a bootloader that will only relock to the vendor's key. MM-DR-007 ranked a register of these costs first [ruling: operator, 2026-12-05]. Android ROM Compat (`https://android-rom-compat.peng.ly/api/devices.json`, sha256 `1cfa50da62751de272c3469c304c29a8c3d9ba3a1d5859b54ad04140e44d57da` as read on 2026-12-05) already records an unlock status per device, brand-level unlock costs for three brands, and per-device relock to a custom key for 109 devices. This pilot fills six fields for eleven devices and asks, cell by cell, what the register adds.

**Generic and defensive.** The register says what a step costs the owner, never how to take the step. No unlock procedure, no way around a carrier or region lock, no unofficial unlock tool or exploit, no person, account or device identifier. A defect you notice in any guard, check or bootloader goes in the held list (see Output) by device and field only, with no description; the operator decides what happens to it.

**Nothing leaves this repository.** Do not submit, post or open an issue anywhere, ROM Compat included. ROM Compat's data is CC BY-SA 4.0: compare against it and cite its field, never copy its text into a cell.

---

## The devices

Ten LineageOS 24.0 build targets from nine vendors, and the Fairphone 6, a 23.2 target with a tree MM-DR-005 read. Build targets as listed in LineageOS/hudson `lineage-build-targets` at `39e888fa8c5f547be0020064fe7279b2c10a1541`.

| Codename | Device | Vendor | Branch |
|---|---|---|---|
| dodge | OnePlus 13 | OnePlus | lineage-24.0 |
| akita | Pixel 8a | Google | lineage-24.0 |
| FP5 | Fairphone 5 | Fairphone | lineage-24.0 |
| FP6 | Fairphone (Gen. 6) | Fairphone | lineage-23.2 |
| fuxi | Xiaomi 13 | Xiaomi | lineage-24.0 |
| dm1q | Galaxy S23 | Samsung | lineage-24.0 |
| pdx225 | Xperia 10 IV | Sony | lineage-24.0 |
| bangkk | moto g84 5G | Motorola | lineage-24.0 |
| Spacewar | Phone (1) | Nothing | lineage-24.0 |
| pista | GT7 Pro | Realme | lineage-24.0 |
| sake | ZenFone 8 | ASUS | lineage-24.0 |

MM-DR-005 recorded fields 3 and 6 for dodge and FP6. Read their trees afresh at the current commit and say where you differ from it.

---

## The six fields

Each cell holds a value from the field's set, its evidence mark, its source, and a one-line note. Where variants differ (carrier, region, storage), say which variant the cell is for, or split it.

1. **unlock**: whether the owner can unlock the bootloader. `yes`, `conditional` (name the class of condition: carrier variant, region, vendor approval or waiting period, account), `no`, `unknown`.
2. **unlock_losses**: what unlocking loses that relocking to stock does not restore. A list from `hardware_fuse`, `drm_keys_erased`, `drm_level_reduced`, `attestation_bound_features`, `warranty`, `none_found`, `unknown`, each marked `permanent` or `restored_by_relock`.
3. **relock_custom_key**: whether the bootloader can be relocked to the owner's own verified-boot key, and whether the LineageOS tree for the device sets up signing with a key the builder supplies. Two values: device `yes` / `no` / `unknown`; tree `custom_key` / `test_key` / `unknown`.
4. **rollback_floor**: whether the device enforces a rollback floor that can refuse or break a downgrade, and whether installing LineageOS requires or ships firmware that raises it. `enforced_and_raised`, `enforced`, `none_found`, `unknown`.
5. **return_to_stock**: whether the owner can restore stock firmware and relock to the vendor key, and what does not come back. `full`, `partial` (name what is lost, by the field 2 list), `no`, `unknown`.
6. **verified_boot_as_built**: the verified-boot state the LineageOS build leaves, read from the tree: which key signs vbmeta and whether verification is disabled by flags. `verifying_custom_key`, `verifying_test_key`, `verification_disabled`, `unknown`.

Fields 3 (tree), 4 (what the build ships) and 6 can be read from source: cite the file, the line and the commit of the device tree, its common tree or the vendor's TheMuppets metadata (never blob bytes). Fields 1, 2 and 5 rest mostly on vendor and LineageOS documentation: cite the page and the sha256 of the bytes as served.

---

## Research Questions

### Q1. Fill the register

All 66 cells. A cell with no source is `unknown`, never a guess. Record the commit of every tree read and the hash of every page read.

### Q2. Compare with Android ROM Compat

For each cell, against the device's ROM Compat record at the hash above: `same` (ROM Compat states the same fact), `differs` (it states a different one; give both), `absent` (it holds nothing for this field), `rc_more` (it holds more than the cell). If the served bytes no longer hash as above, record the new hash and compare against those.

Then count: cells that add a sourced, device-specific fact ROM Compat lacks (`absent` or `differs` with a READ or SECONDARY source); cells where ROM Compat holds a brand rule and the register a device fact; cells where ROM Compat holds more.

### Q3. The verdict on M-14

At least half the cells adding a sourced, device-specific fact ROM Compat lacks raises M-14 to a register of its own. Fewer folds M-14 into contributing rows to ROM Compat (M-06), with the operator's sign-off before anything is sent. Say which, by the count, and which fields carry the difference.

### Q4. What the fields cost to keep current

For each field, how often its sources change (per release, per firmware update, per device life) and what a re-read takes, from what you saw.

---

## Anti-Hallucination Protocols

1. **Label every cell and claim** READ (seen in the source at a commit or hash you record), SECONDARY, INFERRED, RECALLED or GENERATED. A RECALLED cell is `unknown` with the recollection in its note.
2. **Source per cell.** File, line and commit, or URL and sha256.
3. **No fact from a forum, a review or a video stands above SECONDARY**, and none decides a READ cell.
4. **Unknown is a result.** Count it; do not fill it.
5. **No new fields, no new devices.** If one is missing, name it in a separate section.

## Verdict Categories

Per field, after Q2: CONFIRMED (the register adds what ROM Compat lacks for most devices, shown by read sources), MARGINAL, PLAUSIBLE, NEEDS REFINEMENT, DEAD (ROM Compat holds it), UNVERIFIED. And one verdict on M-14 from Q3.

## Output Format

1. **Executive summary:** the count, the verdict on M-14, and the fields that carry it.
2. **Q1 to Q4.**
3. **A package:** `cells.json` (device, field, variant, value, mark, source, note), `compare.json` (device, field, comparison, ROM Compat's field name), `sources.json` (every commit and hash read), and `held.json` (device and field of any defect noticed; no description; empty if none).

Do not try to be encouraging. Try to be correct.

---

## Scaffold Update Notes

*(Strip before sending.)*

- Sent after the operator ruled M-14 first and M-13 second on 2026-12-05. M-13's pilot (method-level drift across the re-pin) follows as MM-DR-009.
- The intake checks dodge and FP6 against MM-DR-005, compares the two candidates cell by cell, and re-reads every READ cell where they differ.
