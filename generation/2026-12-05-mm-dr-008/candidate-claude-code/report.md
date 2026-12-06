---
Kind: truth (what was read, with marks) and generation (the verdicts)
Author: the Claude Code candidate session, on the operator's commission
Round: MM-DR-008
Read at: A-Viable-Fork/math_map `7397021433cac1087bcef26f4993d46d040a88a8`; every other source at the commit or hash in `sources.json`
Date: 2026-12-06
Status: a candidate's package; nothing here is a ruling
---

# MM-DR-008: one-way costs for eleven devices, compared with Android ROM Compat

## Executive summary

**The count: 27 of 66 cells add a sourced, device-specific fact that ROM Compat lacks (41 percent).** That is below the prompt's threshold of half, so by the count **M-14 folds into contributing rows to ROM Compat (M-06)**, with the operator's sign-off before anything is sent.

The 27 sit almost entirely in the two fields read from device trees: relock to a custom key (11, all from the tree half) and verified boot as built (11), plus return to stock for three devices (Pixel 8a, both Fairphones), the rollback floor for one (Pixel 8a) and unlock for one (Galaxy S23). The four fields that rest on vendor documentation add one device fact between them; where a vendor page exists and was readable, ROM Compat already holds its brand rule, and where it does not, the cell is unknown.

The count is soft in two directions, and both are stated rather than folded in. Down: the 11 verified-boot cells all read `verification_disabled`, which ROM Compat's ROM-level LineageOS record (`roms.json`, `security.verified_boot: false`) already says for every LineageOS device; without them the count is 16 of 66. Up: 17 cells are unknown and 8 more have an unknown device half; if every one of those became an added fact the ceiling is 44 of 66, so the field set can clear the threshold only with vendor statements this session could not reach.

## Q1. The register

All 66 cells are in `cells.json`, each with value, mark, scope (device or brand), sources and a one-line note. Marks: 40 READ, 1 SECONDARY, 8 INFERRED, and 17 cells with no source, whose value is `unknown` and whose mark is null (the protocol's labels name no mark for an empty cell; null is used so that no unknown carries a mark it did not earn). No cell is RECALLED or GENERATED.

| Device | unlock | unlock_losses | relock_custom_key (device / tree) | rollback_floor | return_to_stock | verified_boot_as_built |
|---|---|---|---|---|---|---|
| dodge | yes, INFERRED | unknown | unknown / test_key, READ | enforced, INFERRED | unknown | verification_disabled, READ |
| akita | conditional (carrier variant), SECONDARY | unknown | yes / custom_key, READ | enforced_and_raised, READ | full, READ | verification_disabled, READ |
| FP5 | yes, READ | none_found, READ | yes / custom_key, INFERRED / READ | enforced, READ | full, READ | verification_disabled, READ |
| FP6 | yes, READ | none_found, READ | yes / custom_key, INFERRED / READ | enforced, READ | full, READ | verification_disabled, READ |
| fuxi | conditional (region, account, approval), READ | warranty (permanence not stated), READ | unknown / test_key, READ | enforced, INFERRED | unknown | verification_disabled, READ |
| dm1q | no, READ | hardware_fuse and attestation_bound_features, permanent, READ | unknown / test_key, READ | unknown | partial, READ | verification_disabled, READ |
| pdx225 | conditional (approval), READ | drm_keys_erased (permanent), warranty (not stated), READ | unknown / custom_key, READ | unknown | partial, INFERRED | verification_disabled, READ |
| bangkk | conditional (approval, waiting period), READ | unknown | unknown / custom_key, READ | unknown | unknown | verification_disabled, READ |
| Spacewar | yes, INFERRED | unknown | unknown / test_key, READ | unknown | unknown | verification_disabled, READ |
| pista | conditional (region, approval, account), READ | unknown | unknown / test_key, READ | enforced, INFERRED | unknown | verification_disabled, READ |
| sake | no, READ | unknown | unknown / test_key, READ | unknown | unknown | verification_disabled, READ |

What the tree reads show (read, at the commits in `sources.json`):

- **Every official build disables verification.** All eleven trees add `--flags 3` (Sony: `--set_hashtree_disabled_flag` and `--set_verification_disabled_flag`) either unconditionally (dodge, pista, fuxi, dm1q, Spacewar, sake) or unless `WITH_AVB=true` (akita, FP5, FP6, pdx225, bangkk). `vendor/lineage` at `1696e9a` sets neither `WITH_AVB` nor `AVB_CUSTOM_KEY_PATH`, so an official build takes the disabled branch everywhere.
- **Five trees let a builder supply the key; six hardcode the test key.** akita (through `zuma`), FP5, FP6, pdx225 (through Sony's `sm6375-common`) and bangkk (through Motorola's `sm6375-common`) take `AVB_CUSTOM_KEY_PATH`; the others write `external/avb/test/data/testkey_rsa4096.pem` or `testkey_rsa2048.pem` into the tree for chained partitions and leave vbmeta to `build/make` `core/Makefile:4806-4812`, which defaults to the 4096-bit test key. On the six, a person who wants to relock to their own key has to edit the tree first; that is the device-specific fact the register adds in field 3.
- **Nine trees ship firmware, two do not.** dodge, pista, akita, FP5, FP6, fuxi, bangkk, Spacewar and sake list firmware images in `proprietary-firmware.txt` (akita under `akita/`), each pinned to a named stock release (for example dodge `CPH2653_16.0.10.600(EX01)`, akita "extracted from Google factory images for each new ASB"); dm1q and pdx225 ship none and require a stock firmware version first.
- **Rollback indexes differ by tree, and the AVB spec resets them on a lock change.** FP5 and FP6 pin their AVB rollback indexes to the stock vendor patch date, fuxi sets 1, bangkk a constant 36, the rest the platform patch date. The AVB README at `android-17.0.0_r1` (lines 815-830, 993-997) requires stored rollback indexes to be cleared on every lock-state change and not checked or updated while unlocked, so on a conforming bootloader these indexes cost nothing irreversible. Fairphone's own article says the opposite in effect (relocking on an older patch level can brick); the gap between spec and device is why field 4 needs vendor statements, not spec reading (inferred).
- **The sm8750 guard.** dodge and pista inherit a mandatory postinstall step from `sm8750-common` `common.mk:24-33` that fails any update whose `xbl_config` anti-rollback version is below the running slot's (`xbl_config_arb_check/main.cpp:108-166` at `4c13a7e`). That the boot chain enforces the floor is inferred from the guard; no OnePlus or Realme statement was readable.

Pixel 8a is the one device where field 4 is READ end to end: Google's factory images page says the May 2025 Pixel 8a update increments the bootloader's anti-rollback version so older Android 15 builds can no longer be flashed and booted, the tree ships bootloader images from current factory images, and the wiki requires Android 17 firmware before install.

### Against MM-DR-005 (dodge and FP6, fields 3 and 6)

dodge: read at the same commits MM-DR-005 recorded (`4cc85ae`, `sm8750-common` `38ae367`); test key, `--flags 3` unconditional. No difference.

FP6: MM-DR-005 read the `lineage-24.0` branch (`85d886e`, still its head); the prompt fixes FP6 at `lineage-23.2`, read here at `bbd5af1`. The two verified-boot blocks are identical except that 23.2 adds `BOARD_MOVE_GSI_AVB_KEYS_TO_VENDOR_BOOT := true` (line 228) and carries a September rather than October boot patch date. Custom key under `AVB_CUSTOM_KEY_PATH`, `--flags 3` dropped under `WITH_AVB=true`: no difference in either field. The branch difference itself is worth recording, since the hudson target list builds FP6 from 23.2.

## Q2. Against ROM Compat

`devices.json` hashed as the prompt names (`1cfa50da...`); the comparison is against those bytes. Per cell in `compare.json`: 46 absent, 13 same, 4 rc_more, 3 differs. Field 3 is compared in two halves (`parts`): the device half against `relock.custom_key`, the tree half against nothing, since ROM Compat holds no tree field.

| Field | same | differs | absent | rc_more | adds a sourced device fact |
|---|---|---|---|---|---|
| unlock | 9 | 2 | 0 | 0 | 1 |
| unlock_losses | 2 | 1 | 8 | 0 | 0 |
| relock_custom_key | 0 | 0 | 8 | 3 | 11 (tree half) |
| rollback_floor | 1 | 0 | 10 | 0 | 1 |
| return_to_stock | 1 | 0 | 9 | 1 | 3 |
| verified_boot_as_built | 0 | 0 | 11 | 0 | 11 |
| **all** | **13** | **3** | **46** | **4** | **27** |

Absent outnumbers adds because most absent cells are unknown on both sides, or brand-level on the register's side (Fairphone's article covers every Fairphone; Knox, Sony and Xiaomi pages cover their brands), and the prompt's count takes device-specific facts only.

**Brand rule in ROM Compat, device fact in the register: 2 cells.** dodge unlock (ROM Compat conditional by brand default; the register yes, INFERRED, so it does not count) and dm1q unlock (ROM Compat conditional by brand; the wiki's device flag `is_unlockable: false`, READ, counted). The dm1q cell carries a conflict: the wiki's shared Samsung Qualcomm template, which dm1q uses, describes a device unlock step. The device flag is the more specific statement; the conflict stays in the note.

**ROM Compat holds more: 4 cells.** fuxi, bangkk and Spacewar relock (device half), where ROM Compat cites avbroot comments that this session's proxy refused, and fuxi return to stock, where ROM Compat's relock note implies the vendor key relocks.

**ROM Compat also holds a ROM rule.** `roms.json` (`fe492061...`) gives LineageOS `security.verified_boot: false` and `relockable_bootloader: false`. The first agrees with all 11 field-6 cells; the second is a ROM-wide statement that the five custom-key trees qualify for a builder, not for the official build.

## Q3. The verdict on M-14

By the count, 27 of 66: **fold M-14 into contributing to ROM Compat (M-06)**, operator's sign-off before anything is sent, and ROM Compat's CC BY-SA 4.0 terms apply to whatever is contributed.

The fields that carry the difference are the tree fields: relock's tree half and verified boot as built (22 of the 27). Of those, the verified-boot cells repeat one value across all eleven devices and add nothing an owner can act on beyond ROM Compat's ROM rule; the relock tree half is the real addition (six of eleven trees cannot take an owner's key without editing). The two fields an owner most needs before acting, what unlocking costs for good and whether a rollback floor bites, are the two this pilot filled least: field 2 added no device fact and field 4 one.

What would reverse it, stated as a gap: per-device vendor statements on losses, rollback and restore for OnePlus, Realme, Nothing, Motorola and ASUS, which this session could not reach (Motorola refused, OnePlus and Realme served script shells, ASUS's page says nothing on the subject, no Nothing page was found), and a reading of each shipped firmware's anti-rollback version, which needs blob bytes the prompt excludes. Without those, the contribution path is the better fit: the relock tree half and the firmware pins are rows ROM Compat does not have and could take.

Graded: the fold, **marginal** (the count decides it, but by a margin smaller than the unknowns).

### Per field, after Q2

| Field | Verdict | Why |
|---|---|---|
| unlock | DEAD | ROM Compat holds the same value for 9 of 11; one device fact added |
| unlock_losses | DEAD (as read) | where a vendor page exists ROM Compat holds its brand rule; six devices unknown on both sides |
| relock_custom_key | CONFIRMED for the tree half; DEAD for the device half | tree half READ and absent for 11 of 11; on the device half ROM Compat holds as much or more |
| rollback_floor | PLAUSIBLE | absent from ROM Compat for all 11; READ for one device, inferred or brand-level for four, unknown for five |
| return_to_stock | MARGINAL | three device facts ROM Compat lacks; six unknown |
| verified_boot_as_built | MARGINAL | READ and absent at device level for 11 of 11, but one value everywhere, which ROM Compat's ROM rule already states |

## Q4. What each field costs to keep current

| Field | Changes | Re-read |
|---|---|---|
| unlock | with vendor policy, rarely; the wiki's Xiaomi and Realme templates date their own text (Q1-2025, Q4-2024) | one page per vendor, by hand; vendor pages are the hard part (of six vendor pages tried, Motorola refused, OnePlus and Realme served script shells, ASUS said nothing on the subject) |
| unlock_losses | with vendor policy, per device life | as above |
| relock_custom_key | tree half per LineageOS branch; device half per device life | tree half: a grep of each board config, minutes per branch and mechanical; device half: a vendor or bootloader statement, by hand |
| rollback_floor | per firmware update: the shipped firmware pin moves monthly where the tree tracks stock (FP6's tree moved firmware 2026-08-04, 09-02 and 09-29; akita's tracks each bulletin) | the pin is one header line per tree, mechanical; whether it raises the floor needs the image's version, not readable under this prompt |
| return_to_stock | per vendor release: Fairphone keeps only the two newest factory packages per Android version | one page per vendor |
| verified_boot_as_built | per LineageOS branch | mechanical, with the same grep as field 3 |

The tree fields cost almost nothing to keep and are where the register is strong; the documentation fields cost a person's attention per vendor and are where it is weak.

## Missing fields (named, not added)

- **Firmware pin**: the stock release a build's firmware comes from, one header line per tree, device-specific, monthly, absent from ROM Compat. It is the readable half of field 4.
- **Official updates lost**: Sony's page says unlocking ends official software upgrades, a loss outside field 2's list.
- **Anti-rollback version of the shipped firmware**: what field 4 needs to say "raised"; it lives in blob bytes, excluded here.

## Limits of this reading

- Five vendor pages were not readable (`sources.json`, `not_read`); the avbroot comments behind four of ROM Compat's relock values were refused by this session's GitHub proxy and are not re-read.
- Field 1 "yes" for dodge and Spacewar rests on the wiki naming no condition: INFERRED, not counted.
- Field 4 for the Fairphones is READ but brand-level, so it does not count; Fairphone's statement conflicts in effect with the AVB spec's reset of stored indexes on a lock change, and the register records the vendor's statement.
- The register says what a step costs; it holds no procedure, and the wiki templates are cited by file and line only.
- `held.json` lists dodge and pista field 4, the defect already held at the MM-DR-006 intake; nothing new was noticed.
