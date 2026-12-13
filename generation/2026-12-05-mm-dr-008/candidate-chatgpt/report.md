# MM-DR-008 | One-way costs of changing a phone’s OS

## Executive summary

**GENERATED. 28 of 66 cells add a sourced, device-specific fact under the prompt’s comparison rule. The threshold is 33. This pilot folds M-14 into M-06, with operator sign-off before any contribution to Android ROM Compat.** Verified boot as built contributes 11 cells. Custom-key relock, rollback floors, and return to stock contribute five each. Unlock losses contribute two. The comparison uses the exact ROM Compat snapshot named in the prompt. [Cell comparisons](compare.json) · [Source receipts](sources.json)

## Q1. The register

**READ.** The 11 build targets match the specified Hudson revision. The register uses LineageOS 24.0 for ten devices and 23.2 for FP6. Each build-side claim refers to the pinned device and common trees, with inherited build defaults and vendor makefiles traced where they affect the result. Page hashes cover the downloaded HTTP bodies. The key and flag readings describe source configuration for the default build inputs. Produced images, device behavior, and release-time signing overrides are unverified. [Hudson build targets](https://github.com/LineageOS/hudson/blob/39e888fa8c5f547be0020064fe7279b2c10a1541/lineage-build-targets) · [Register with cell marks and variant scopes](cells.json) · [Source receipts](sources.json)

**GENERATED.** The table abbreviates the values in the register. The relock column gives device acceptance and tree signing in that order. Each loss entry carries its own persistence. The `unknown` loss marker records an unresolved permanent loss assessment. `full` records a documented stock firmware and vendor-key relock outcome at compatible firmware, with separately named evidence gaps. `partial` records that outcome with a documented persistent loss. The JSON notes carry variant, trigger, and source qualifications for each value. [Register](cells.json)

| Device | Unlock | Unlock losses | Relock device / tree | Rollback floor | Stock return | Build verification |
|---|---|---|---|---|---|---|
| dodge | conditional | unknown | unknown / test | unknown | unknown | disabled |
| akita | conditional | unknown | yes / custom | enforced and raised¹ | full | disabled² |
| FP5 | yes | unknown | yes / custom | enforced | full | disabled² |
| FP6 | yes | unknown | yes / custom | enforced | full | disabled² |
| fuxi | conditional | unknown | no / test | unknown | unknown | disabled |
| dm1q | conditional | fuse and bound features³ | unknown / test | enforced | partial³ | disabled |
| pdx225 | conditional | DRM keys⁴ | unknown / custom | unknown | unknown | disabled² |
| bangkk | conditional | warranty⁵ | yes / custom | enforced | unknown | disabled² |
| Spacewar | yes | reduced DRM level, restored by relock⁶ | yes / test | unknown | full⁶ | disabled |
| pista | conditional | unknown | unknown / test | unknown | unknown | disabled |
| sake | no, official path | unknown | unknown / test | unknown | unknown | disabled |

1. **READ.** Google names Pixel 8a in the May 2025 stock bootloader floor increase. The Android 17 stock prerequisite crosses that boundary for an owner coming from older, pre-May 2025 firmware. Owners already above that boundary have already crossed it. The pinned Pixel OTA configuration declares boot firmware. [Google factory images](https://developers.google.com/android/images#special_instructions_for_updating_pixel_devices_to_the_may_2025_monthly_release) · [LineageOS Pixel 8a install scope](https://wiki.lineageos.org/devices/akita/install/) · [Register](cells.json)
2. **READ.** Five trees accept a builder-supplied AVB key and omit the tree’s disable flags in their AVB-enabled profile. Their default profile uses test signing and sets the disable flags. The source result covers vbmeta flags and configured signing. Hardware acceptance is a separate claim in field 3. [Pinned AVB flag definitions](https://github.com/LineageOS/android_external_avb/blob/01ecfc9c3df4fbe3e785185742f3313252e70a18/avbtool.py#L50) · [Register](cells.json)
3. **READ.** The Samsung Knox mechanism applies when non-approved boot software is loaded. The unlock toggle’s effect by itself remains unresolved. **SECONDARY.** Stock restoration and relock for SM-S911B are described by a model-specific secondary source. The fuse and the associated loss of Knox-dependent functionality survive that restoration. [Samsung Knox hardware-backed security](https://docs.samsungknox.com/admin/fundamentals/whitepaper/samsung-knox-mobile-security/system-security/hw-backed-security/) · [SM-S911B restore report](https://is-it-rootable.roufsweb.com/model/sm-s911b/)
4. **INFERRED.** Sony names the Xperia 10 IV in its unlock roster and describes removal of DRM keys. The inference is that erased keys remain lost on the documented stock recovery path. The same Sony documentation leaves the original locked state unresolved for this model. [Sony unlock risks](https://opendevices.sony.net/aosp-on-xperia-open-devices/get-started/unlock-bootloader) · [Sony stock flash tool](https://developer.sony.com/open-source/aosp-on-xperia-open-devices/get-started/flash-tool)
5. **READ.** Motorola’s unlock agreement says the warranty consequence attaches on authorization and persists through stock restoration or relock. The register scopes that consequence to the program terms and applicable local law. [Motorola unlock agreement](https://motorola-global-portal.custhelp.com/euf/assets/docs/Bootloader-Legal_Agreement_and_Warning.pdf) · [LineageOS moto g84 5G install scope](https://wiki.lineageos.org/devices/bangkk/install/)
6. **SECONDARY.** Phone (1) community sources describe stock relock and recovery of the Widevine level. Warranty effects remain unresolved. The device custom-key result is also secondary. [Phone (1) stock relock report](https://github.com/Bert-Proesmans/nothing-phone) · [Nothing Archive](https://nothingarchive.tech/docs/guides) · [Custom-key observation](https://api.github.com/repos/chenxiaolong/avbroot/issues/comments/2139614184)

**READ.** Nine pinned vendor configurations declare OEM boot firmware partitions in the OTA. The register records these declarations even when the supplied text metadata leaves the enforced rollback counter or its change unknown. For example, FP6 sets several AVB indices from its stock patch timestamp and the vendor config declares boot firmware in the OTA. The stored floor change remains unknown for the default installation. [FP6 AVB configuration](https://github.com/LineageOS/android_device_fairphone_FP6/blob/bbd5af1ac5dde805500073055e965f400d598732/BoardConfig.mk#L213) · [FP6 vendor OTA metadata](https://github.com/TheMuppets/proprietary_vendor_fairphone_FP6/blob/1c3c05c11c74e03889fca2c75ca0fcf4498ceb91/BoardConfigVendor.mk#L5) · [Register](cells.json)

**MM-DR-005 re-read.** READ. The pinned dodge common tree reproduces the test signing and unconditional `--flags 3` finding. This pilot gives dodge’s hardware acceptance `unknown`. FP6 reproduces the supplied-key branch and the conditional disable flags. Its default result is `verification_disabled`, and its supplied-key AVB profile can build with the flags clear. The FP6 device `yes` rests on /e/OS documentation about the model’s locked boot with a third-party OS signing trust root. This supplies independent evidence for device acceptance, which MM-DR-007’s intake discussed alongside the tree’s signing input. [MM-DR-005 grading](../../2026-12-05-mm-dr-005/grading.md) · [MM-DR-007 grading](../../2026-12-05-mm-dr-007/grading.md) · [dodge AVB configuration](https://github.com/LineageOS/android_device_oneplus_sm8750-common/blob/38ae367ccd0ea5694961b09ab7dd2c6081fcf8ef/BoardConfigCommon.mk#L230) · [FP6 AVB configuration](https://github.com/LineageOS/android_device_fairphone_FP6/blob/bbd5af1ac5dde805500073055e965f400d598732/BoardConfig.mk#L213) · [/e/OS FP6 documentation](https://doc.e.foundation/devices/FP6/install/)

**GENERATED.** Nineteen cells are entirely unknown, including seven unlock-loss cells, six rollback cells, and six stock-return cells. Five further custom-key cells have unknown hardware acceptance and a sourced tree value. The complete register carries 41 READ, five SECONDARY, one INFERRED, and 19 GENERATED marks. [Register](cells.json)

### Outside the six fields

**READ.** The sources document the local-data wipe on unlocking and in some relock paths. This consequence matters to owners and has no entry in the prescribed loss vocabulary. **GENERATED.** Each row stays within the fixed device and field set. [Google factory images](https://developers.google.com/android/images) · [Fairphone bootloader documentation](https://support.fairphone.com/hc/en-us/articles/10492476238865-How-to-unlock-or-lock-your-Fairphone-s-bootloader)

## Q2. Android ROM Compat comparison

**READ.** Android ROM Compat’s `devices.json` matched the expected SHA-256 `1cfa50da62751de272c3469c304c29a8c3d9ba3a1d5859b54ad04140e44d57da`. All eleven codenames match records in the 810-device snapshot. Seven of the pilot’s unlock records inherit a brand status. Six devices have a `relock.custom_key` value. Samsung, Sony, and Xiaomi have brand-origin `unlock_costs` entries. The stock object, where present, covers release or support information. The comparison uses status enums, field paths, and the scope of claims from the CC BY-SA 4.0 dataset. [Android ROM Compat snapshot](https://android-rom-compat.peng.ly/api/devices.json) · [Prior-art receipt](../../2026-12-05-mm-dr-006/prior-art-checked.json) · [Cell comparisons](compare.json)

**GENERATED.** `same` covers agreement on the comparable claim, including relock rows where device acceptance agrees and the additional tree value has no slot in the baseline. `absent` means the device record has no corresponding field. A scored addition requires an `absent` or `differs` row and a determinate, device-specific READ or SECONDARY value under the field’s definition. A documented firmware shipment alone leaves an unresolved rollback cell outside that count. `rc_more` applies to the Xiaomi brand hazard entry where the register found no specific permanent loss for Xiaomi 13. The brand comparison counts model scope documented in the register against a brand-origin entry, including the scope of Sony’s warning with inferred permanence. [Cell comparisons](compare.json) · [Register](cells.json)

| Field | Same | Differs | Absent | RC more | Scored additions | Brand rule vs. device scope | Verdict |
|---|---:|---:|---:|---:|---:|---:|---|
| unlock | 11 | 0 | 0 | 0 | 0 | 7 | MARGINAL |
| unlock_losses | 2 | 0 | 8 | 1 | 2 | 2 | MARGINAL |
| relock_custom_key | 6 | 0 | 5 | 0 | 5 | MARGINAL |
| rollback_floor | 0 | 0 | 11 | 0 | 5 | 0 | NEEDS REFINEMENT |
| return_to_stock | 0 | 0 | 11 | 0 | 5 | 0 | MARGINAL |
| verified_boot_as_built | 0 | 0 | 11 | 0 | 11 | 0 | CONFIRMED |
| **Total** | **19** | **0** | **46** | **1** | **28** | **9** | |

**GENERATED.** Unlock has complete categorical overlap and some device-level eligibility detail. The losses field yields a documented persistent warranty cost for bangkk and a secondary report of restored DRM level on Spacewar. Both custom-key and stock-return fields add five cells, with the former constrained by the baseline’s existing device acceptance entries and the latter by evidence for the complete stock-and-relock outcome. Rollback distinguishes shipping configuration from enforced floors, with enough evidence for enforcement in five devices and a specifically documented prerequisite boundary in one. Verified boot flags and configured keys add a source-read result for every build. [Register](cells.json) · [Cell comparisons](compare.json)

## Q3. M-14 verdict

**GENERATED. FOLD INTO M-06.** The prescribed rule gives 28/66, or 42.4%, five short of the 33-cell threshold. The highest-yield contribution is the pinned LineageOS verified-boot configuration. Any contribution awaits operator sign-off. [Cell comparisons](compare.json) · [Commission](../../2026-12-05-mm-dr-008/record.md)

**GENERATED.** The verdict is sensitive to field granularity. All 11 devices add a sourced tree signing value, but the field-level rule scores five because the other six agree with ROM Compat on hardware acceptance. Giving those six otherwise matching cells credit for the tree component would yield 34/66. The verdict above uses the prompt’s field-level categories. [Cell comparisons](compare.json) · [Register](cells.json)

## Q4. Upkeep

**INFERRED.** The cadences below follow the sources that determined the cells. The effort is expressed as the pages and files to revisit. It comes from the source paths used in this pilot. [Source receipts](sources.json) · [Register](cells.json)

| Field | Re-read trigger | Re-read work |
|---|---|---|
| unlock | Vendor policy, region or carrier change, or firmware major version | Hash the device install page and vendor eligibility page. Check model coverage and any dated account, approval, or waiting condition. |
| unlock_losses | Per device life for a physical mechanism. Recheck vendor terms and feature policies when they change. | Read a mechanism or warranty page plus the device scope. Check which action triggers the cost and whether the vendor specifies persistence through stock restoration. |
| relock_custom_key | Per device or firmware trust policy change for acceptance. Per build branch or release for signing. | Re-read a model-specific locked-boot receipt and diff the device and common BoardConfig files. Check the input path and key selection separately from the runtime result. |
| rollback_floor | Per vendor firmware or security-patch update and per change to LineageOS firmware prerequisites or OTA metadata | Reconcile the model’s stock notice and install requirement with the partition list and AVB index declarations. Check both the starting firmware and the documented floor of the target. This took the widest source search in the pilot. |
| return_to_stock | Per stock package refresh, patch-level constraint, relock policy, or warranty change | Re-read the OEM recovery and relock scope and the residual loss source. Check the exact model and whether the current floor allows a compatible stock image. |
| verified_boot_as_built | Per release or device, common tree, or build default change | Follow the pinned includes, then review AVB defaults, signers, and flags together. Shared trees can be re-read once for multiple targets, as with dodge and pista. |
