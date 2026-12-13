# MM-DR-005 candidate report: a public map of Android bases

Generator's report for the round commissioned by `prompts/MM-DR-005-android-base-map.md`, written 2026-12-05. Everything in this directory is generation until the intake grades it. Evidence labels: **READ** (seen in the source at the stated commit), **SECONDARY** (a source says so, unchecked), **INFERRED**, **GENERATED** (proposed without a source). Every commit below is full and resolved through `git ls-remote` or gitiles on 2026-12-05; every sha256 was computed here from bytes fetched here.

## Executive summary

A per-device base table can be derived from source, mechanically and reproducibly, for one half of what people choose a base for: whether the build includes a capability's glue (radio stack, IMS, camera HAL, NFC, secure element, IR, switch, fingerprint, charge control, key stores, USB HAL, A/B, virtualization) and the levels it declares (platform, vendor and boot patch levels, kernel version, vendor interface level). `derive.mjs` ran on dodge and FP6 at the commits in `pins.json` (all heads still matched the pins) and produced byte-identical output on repeated runs; it decided 36 of 48 functions on dodge and 29 on FP6, and left the rest **unknown**, never absent. Three findings carry the weight. First, the dependency closure that `lineage.dependencies` names is not the build closure: both devices inherit `hardware/qcom-caf/common`, `vendor/lineage` and AOSP product makefiles that no dependency file names, so every "unknown" is partly a statement about that gap. Second, "works" cannot be read from any tree, and no public report on lineage-24.0 exists for either device: every dodge tracker report found is on lineage-23, FP6 has none, and the LineageOS wiki lists no 24.0 build for FP6 although its tree has the branch. Third, for the D9 link, the 82 hashed sources of the Android 16 binding all exist at `android-17.0.0_r1`, 63 changed and 19 did not; 19 of the 27 bound entries must be read again, 4 carry as they are and 4 have nothing to carry. LineageOS 24.0 runs its own fork of 70 of the 82 paths, and 13 of those differ from AOSP 17, six of them enforcement points, so a binding read at an AOSP tag does not describe a LineageOS build without a second reading of the fork.

## Q1. The stack and its seams

`seams.json` names nine layers (hardware; boot and firmware; kernel and modules; vendor; system; mainline APEX; privileged services; build and signing; root) and eight seams. The ones the sources settle:

**vendor/system**, CONFIRMED. At `android-17.0.0_r1` the framework's default build installs compatibility matrices for levels 7, 8, 202404, 202504 and 202604; 202704 only with `RELEASE_AIDL_USE_UNFROZEN` (READ: `platform/hardware/interfaces` 0162af698935100a590b7359581ac8b1b80693e5, `compatibility_matrices/Android.bp`, sha256 f70b9dfa...2f4). The AOSP FCM page (last updated 2026-12-01) states the window: Treble images were compatible with "the previous three versions of vendor implementations (four total)", and "this span has increased to support the current and six previous FCM versions (seven total) for 202404 and beyond" (READ). dodge's device manifest targets 202404, FP6's targets 8 (READ), so both fit the Android 17 framework. Both run an Android 17 framework over vendor blobs extracted from stock Android 16: FP6's `proprietary-files.txt` names its stock release in its first line, dodge's product makefile overrides the build fingerprint to a stock Android 16 build (READ). The seam is checked at build time and at OTA against the declared interfaces; behavioural compatibility of a 16 vendor under a 17 framework is checked by nothing (INFERRED).

**kernel/vendor modules**, CONFIRMED. The GKI page says the stable KMI lets "modules and kernel ... be updated independently" (READ); per matrix level the framework names its kernel branches (8: 5.15 and 6.1; 202404: 6.6; 202504: 6.12; 202604: 6.18). On both worked devices the base builds the kernel and the vendor modules from source in one build (`TARGET_KERNEL_SOURCE`, `TARGET_KERNEL_EXT_MODULES`, READ), so the independence the GKI document describes does not apply to them (INFERRED). Kernel branch end of life from `kernel/configs` 553fd8d034110b4a63834e676533f5cc4c5e0089 `kernel-lifetimes.xml`: android14-6.1 on 2029-07-01, android15-6.6 on 2028-07-01 (READ).

**firmware/kernel**, CONFIRMED. The user-settable root of trust is optional: "Devices can optionally allow the user to configure the root of trust" (READ, AOSP device-state page, last updated 2026-09-30). On both devices LineageOS re-ships the stock firmware: the TheMuppets `BoardConfigVendor.mk` adds abl, xbl, tz, hyp, modem and the rest to `AB_OTA_PARTITIONS`, and `Android.mk` adds each radio image with a sha1 check (READ), so firmware changes only when the base changes its vendor repository. Rollback indexes are enforced only when the bootloader is locked (SECONDARY, same page).

**base/build and signing**, CONFIRMED. The LineageOS `lineage-24.0` manifest (4843590fdd7a4eff6b0e97f68643cffce352b3dd) takes 936 of its 1067 `default.xml` projects from AOSP at `refs/tags/android-17.0.0_r1` and 131 from LineageOS forks; `snippets/lineage.xml` adds 177 more (READ). LineageOS declares its own platform patch level, 2026-11-01, in `vendor/lineage` `release/flag_values/cp2a/RELEASE_PLATFORM_SECURITY_PATCH.textproto`, over AOSP's cp2a value of 2026-06-05 (READ). A patch level is a declaration; nothing in the tree ties it to merged fixes.

**device glue/framework** (LineageOS's own HAL interfaces: health, touch, livedisplay, powershare), CONFIRMED. **system/privileged services**, PLAUSIBLE: the allowlist mechanism is visible in both trees, microG's position was not read. **system/mainline** and **base/root**, UNVERIFIED: not read in this round.

Declared but not enforced at runtime: the patch levels (all three), the VINTF window (build and OTA only), and on dodge verified boot itself, which the tree turns off (Q5, BF-13a).

## Q2. The vocabulary of base functions

`functions.json` gives a decision with its reason for each of the 35 seed functions and the final list of 48. Splits: BF-01 into cellular, VoLTE, Wi-Fi calling and eSIM (added); BF-04's integrity verdicts moved to BF-44, decided by a third party; BF-05 into NFC and the embedded secure element; BF-07 into IR, switch, fingerprint and face unlock (added); BF-13 into the build's verified-boot provision (13a, readable) and the bootloader's acceptance of a user key (13b, a firmware property no tree states); BF-15 into auto-reboot, USB restriction and lockdown; BF-27 into charge limit, data-port detection and reverse charging (added); BF-28 into TEE KeyMint and StrongBox; BF-34 into the virtualization framework and protected VMs. Renamed to values: BF-10, BF-11, BF-12 (patch levels and kernel version are levels, not presences) and BF-40 (a maintained tree, given as its head). Dropped: BF-06 (battery life is a measurement, it belongs in observations), BF-30 (every source change is a departure; `repin.json` records the fork's departures path by path), BF-41 (a property of the project, carried by the schema's `base`). Added: BF-50, the vendor interface level and whether the base framework installs a matrix for it. Each function carries its layers, whether a change above the framework can add it (soft, build, no), and its kind: 24 capabilities, 18 operations, 5 values and 1 operation host; BF-44 is a capability that a third party decides. Verdict on the vocabulary: PLAUSIBLE; it held on two trees from two vendors, which is a test of the rules more than of the vocabulary.

## Q3. The table shape

`schema.json` is a JSON Schema (draft 2020-12) for one document per device and base. Changes from the commissioned row, each because it failed: `present` admits `value`, because a patch level is neither present nor absent; rows carry `scope` (device, base, project, third party), because a framework function is decided by the base's fork and a row must say so; a component carries `commit` and an `evidence` list naming the rule and the matched text with any make conditions it sits under, because the same file decides several functions; a proprietary file carries `gitBlobId` and a null `sha256`, because its bytes are never fetched; a `works` item carries `branch`, because every report found was on a branch other than the one tabled. At document level: `closure`, `baseCheckouts`, `unresolvedIncludes`, `variablesAssumedUnset`, `receipts` and `failedLookups`, because an "unknown" means nothing without the list of what was not read. Both tables validate against the schema's required fields, enums and patterns (checked here with a small validator; no schema library was used).

Other bases: stock sets `base.firmware` to the firmware package read (by name and sha256) and its components are files inside the package by path and hash; a derivative sets `base.upstream` and lists only the repositories it changes; a generic system image takes its `scope: device` rows from the device's own table and its `scope: base` rows from the image. GENERATED: no stock, derivative or GSI table was built in this round.

## Q4. The derivation

`derive.mjs` (Node 22, no dependencies beyond git) and `rules.json`. Usage:

```
node derive.mjs --rules rules.json --checkouts DIR --device android_device_<oem>_<codename> --codename NAME \
  --base-repos android_frameworks_base=DIR,android_vendor_lineage=DIR,android_lineage-sdk=DIR,android_packages_apps_Updater=DIR
```

It reads every repository through git at its HEAD (`ls-tree`, `cat-file`), never through the working tree, so partial clones work: the TheMuppets repositories were cloned with `--filter=blob:none --no-checkout`, and the script refuses (throws) to read any vendor file outside `rules.json` `vendorReadable` (the generated `Android.bp`, `Android.mk`, `BoardConfigVendor.mk`, `*-vendor.mk`). Proprietary files are recorded by their path in `proprietary-files*.txt`, the sha1 that file pins where it pins one, and the git object id the vendor tree lists. It follows `lineage.dependencies` recursively, resolves `vendor/<oem>/<device>/*-vendor.mk` to `TheMuppets/proprietary_vendor_<oem>_<device>`, reads makefiles from `lineage_<codename>.mk` and `BoardConfig.mk` along `inherit-product` and `include`, evaluates `ifeq/ifneq/ifdef` with variables it has seen and treats the rest as unset (and lists them), counts an overlay only if the build includes its package or directory, reads the kernel config fragments `TARGET_KERNEL_CONFIG` names in the tree `TARGET_KERNEL_SOURCE` names, and checks base files in the LineageOS forks given. Rules are data: 45 rules, each with its function, effect, condition and reason. A function is present if a present rule fires, absent if only an absent rule fires, unknown if both or neither fire.

Runs (READ, this session): dodge output sha256 946241417b2b69c1df461c9a0ccc07ea1464ff6cbb6a9cf7fdd6c3e495b2d4b1, FP6 output sha256 010176ad6740f32a701282e79b4fa45d675084cbca38633e8bd5a65c1ee2be78, each identical across two runs. Commits:

| Repository | Commit |
|---|---|
| LineageOS/android_device_oneplus_dodge | 4cc85ae6b62012d2264f671964dc07c16dc25a2b |
| LineageOS/android_device_oneplus_sm8750-common | 38ae367ccd0ea5694961b09ab7dd2c6081fcf8ef |
| LineageOS/android_hardware_oplus | 09e74c2aae835eb6c6f66d2b3b234fec06900daa |
| LineageOS/android_kernel_oneplus_sm8750 | 01ee97578159bc9cb2a60f559d20510ce33add6a |
| LineageOS/android_kernel_oneplus_sm8750-devicetrees | d77b6851f0db0d2dcf8cae500489316353ee51d6 |
| LineageOS/android_kernel_oneplus_sm8750-modules | 95464088e045bdbe2c81d2f8e27dcfc8698a0df1 |
| TheMuppets/proprietary_vendor_oneplus_dodge | 7f276bc7e949235879a38d5756701b2181422d9d |
| TheMuppets/proprietary_vendor_oneplus_sm8750-common | 7f907ffcc2832d029e0b8430431b7c421732ddcc |
| LineageOS/android_device_fairphone_FP6 | 85d886e133906af7e70b038247b6e7e16d592d02 |
| LineageOS/android_hardware_samsung_slsi_nfc | 88490b4408246e6c10ef1a6942844796f66dee5e |
| LineageOS/android_kernel_fairphone_sm7635 | f99234670c5e0762a0ace25d8f6927a64d5a978e |
| LineageOS/android_kernel_fairphone_sm7635-devicetrees | 74222dbe129509eae6f85639f482e5b4ce321f9a |
| LineageOS/android_kernel_fairphone_sm7635-modules | 9d8594b7a4d0c1b8f04cd858e7e6467192552b90 |
| TheMuppets/proprietary_vendor_fairphone_FP6 | e78a9529617af8094749acdf9e55bca2550fcdd5 |
| LineageOS/android_frameworks_base (base) | a50a09ec6066424694cad43a9c7d091fc5a140b8 |
| LineageOS/android_vendor_lineage (base) | 1696e9a3c9680d5f11f98a825a6f6ac2ade2adbb |
| LineageOS/android_lineage-sdk (base) | 501bc2129ccd4091a0c65545212ec857ef38d722 |
| LineageOS/android_packages_apps_Updater (base) | 1623c335bdc527d13f44b1a3cfff3a366e45f904 |

The two kernel `-devicetrees` and `-modules` repositories and `android_hardware_samsung_slsi_nfc` are in the closure and listed, but no rule reads them; `pins.json` named the `also_depends` repositories without commits, and the commits above are their `lineage-24.0` heads on 2026-12-05.

What the trees showed about the rules. 34 rules were checked by reading the matched text in a tree and judging the mapping right; their status in `rules.json` says on which tree. The other 11 stay GENERATED: the rules that read the base forks (a file or a constant present in the fork shows the API exists, not that it is enabled), BF-23 (maximum users is not running users) and BF-31 (inferred). FP6 broke one rule: R-33-ab looked for `AB_OTA_UPDATER`, which FP6 never sets although it lists A/B partitions and inherits a virtual A/B product makefile; R-33-abparts was added and checked on both trees. This is the round's evidence that a rule is GENERATED until a tree shows it right.

Limits, each recorded in the outputs. (1) The closure is narrower than the build: `unresolvedIncludes` lists `hardware/qcom-caf/common/common.mk`, `vendor/lineage/config/common_full_phone.mk`, `device/qcom/sepolicy_vndr/SEPolicy.mk`, `packages/modules/Virtualization/apex/product_packages.mk`, `frameworks/native/build/phone-xhdpi-6144-dalvik-heap.mk` and the `$(SRC_TARGET_DIR)` product makefiles, none named by any `lineage.dependencies`. A full derivation needs the LineageOS manifest's projects at their commits, not the dependency file. (2) `Android.bp` and soong config namespaces are not evaluated; a HAL built only through soong is seen only if a makefile names its package. (3) Make conditions on undefined variables are evaluated as unset (dodge: `TARGET_IS_TABLET`; FP6: `AVB_CUSTOM_KEY_PATH`, `WITH_AVB`) and the rows say which conditions they sit under. (4) One file outside the script was read by hand in a vendor repository: dodge's `.gitattributes` (to see that radio images are stored through LFS); no proprietary blob was fetched.

Verdict on Q4: CONFIRMED for presence of build-time glue and declared levels on these two trees; NEEDS REFINEMENT for the closure (it must come from the manifest, not `lineage.dependencies`).

## Q5. Two worked instances

`table-dodge.json` and `table-FP6.json` are the derivation's output with `works` filled by hand. Summary (verdict per row in brackets):

| Function | dodge | FP6 |
|---|---|---|
| BF-01 cellular, 01a VoLTE stack, 01b Wi-Fi calling, 01c eSIM | present (CONFIRMED) | present (CONFIRMED) |
| BF-02 camera HAL, BF-03 Bluetooth, BF-05 NFC | present (CONFIRMED) | present (CONFIRMED) |
| BF-05a embedded secure element | present (CONFIRMED) | unknown |
| BF-07a IR | present (CONFIRMED) | unknown |
| BF-07b hardware switch, BF-07c fingerprint | present (CONFIRMED) | present (CONFIRMED) |
| BF-07d face unlock | present (CONFIRMED) | unknown |
| BF-10 platform patch (declared, base) | 2026-11-01 | 2026-11-01 |
| BF-11 kernel | 6.6.144 | 6.1.182 |
| BF-12 vendor and boot patch (declared) | 2026-09-01 | 2026-10-05 |
| BF-13a build provides verified boot with a builder's key | absent (CONFIRMED) | present (CONFIRMED) |
| BF-13b bootloader accepts a user key | unknown | unknown |
| BF-21 per-app network rules in the kernel | present (CONFIRMED) | present (CONFIRMED) |
| BF-23 several users | present (PLAUSIBLE) | unknown |
| BF-27a charge limit | present (CONFIRMED) | present (CONFIRMED) |
| BF-27c reverse charging | present (CONFIRMED) | unknown |
| BF-28a TEE KeyMint | present (CONFIRMED) | present (CONFIRMED) |
| BF-28b StrongBox | present (CONFIRMED) | unknown |
| BF-29 USB HAL, BF-33 A/B, BF-34a AVF, BF-34b protected VMs | present (CONFIRMED) | present (CONFIRMED) |
| BF-43 a one-way cost checked first | present (CONFIRMED) | unknown |
| BF-50 vendor interface level, in the base's window | 202404, yes | 8, yes |
| base functions BF-15c, 22, 24, 25, 26, 35 | present (PLAUSIBLE) | present (PLAUSIBLE) |
| BF-04, 13b, 14, 15a, 15b, 16, 17, 20, 27b, 32, 42, 44 | unknown | unknown |

The differences are the test the commission asked for. The two vendors expose glue differently: dodge's fingerprint and IR are OnePlus HALs (`odm/bin/hw/vendor.oplus.hardware.biometrics.fingerprint@2.1-service_uff` extracted; `android.hardware.ir-service.oplus` built from `hardware/oplus`), FP6's fingerprint HAL is LineageOS's own (`android.hardware.biometrics.fingerprint-service.lineage`) over one extracted library. Verified boot is the sharpest split (READ): dodge's `BoardConfigCommon.mk` makes vbmeta with `--flags 3` unconditionally and signs every partition with `external/avb/test/data/testkey_rsa4096.pem`; FP6's `BoardConfig.mk` takes `AVB_CUSTOM_KEY_PATH` from the builder and drops `--flags 3` when `WITH_AVB=true`, though its default build also disables verification. Whether either bootloader then accepts the builder's key is BF-13b, unknown from any tree. dodge has an anti-rollback guard that FP6 lacks in its tree: an odm postinstall step, `xbl_config_arb_check` (`hardware/qcom-caf/common` 4c13a7e651086fc4332a609cff64d2af3d4e60fd), reads the anti-rollback version of `xbl_config` in both slots and fails the update when the target's is lower (READ); FP6's row is unknown, since the absence of such a step does not show a cost is absent.

Present is not works. Secondary reports, all from the LineageOS issue tracker (gitlab.com/LineageOS/issues/android) and the LineageOS wiki data, read 2026-12-05:

| Device | Function | Report | Date | Branch |
|---|---|---|---|---|
| dodge | BF-01b | issue 10111, "VoWiFi not working", open | 2026-03-30 | lineage-23 |
| dodge | BF-02 | issue 9984, camera app crash with RAW on the telephoto, open | 2026-03-03 | lineage-23 |
| dodge | BF-05 | issue 9622, "NFC not working on 20251126", closed 2025-11-30, reason not read | 2025-11-28 | 23.0 nightly |
| dodge | BF-07c | issue 9623, fingerprint cannot be set up, open; issue 10303, fingerprint HAL never registers, closed within a minute, reason not read | 2025-11-28, 2026-06-14 | lineage-23, 23.2 nightly |
| dodge | BF-27a | issue 9828, charging control limit with wireless charging, open | 2026-02-02 | lineage-23 |
| dodge | BF-40 | wiki data lists versions 23.0, 23.2, 24.0 | 2026-12-05 | wiki 827851cf |
| FP6 | BF-40 | wiki data lists version 23.2 only, current branch 23.2 | 2026-12-05 | wiki 827851cf |

None is on lineage-24.0, so none says whether a function works on the branch tabled; they say where to look. The FP6 row is a finding in its own right: the tree has a `lineage-24.0` branch at 85d886e133906af7e70b038247b6e7e16d592d02, and the wiki announces no 24.0 build for the device (SECONDARY). Forum threads could not be read (HTTP 403); FP6 has no device issue in the tracker. Verdict on Q5: CONFIRMED for the presence columns as read; UNVERIFIED for works on lineage-24.0, for both devices and every function.

## Q6. The link to D9 and the re-pin

Function to D9 (from `functions.json`): BF-21 realizes D9-X01, D9-X12 and D9-X24; BF-22 realizes D9-X06, D9-X24, D9-X42, D9-X43, D9-X44; BF-24 D9-X03 and D9-X24; BF-25 D9-X27; BF-23 and BF-34a/b D9-X04; BF-28a/b and BF-05a D9-X17, D9-X18, D9-X19; BF-13a/b and BF-35 D9-X20 (with D9-X31 for the update channel); BF-17 D9-X21 and D9-X28; BF-15b D9-X24; BF-15c D9-X42 (nearest, not exact). BF-26 has no D9 operation: reading another principal's presented state is not D9-X07 (the screen is not a named resource of the reader); a new operation, "Observe a principal's presented state", is proposed (GENERATED). BF-33 is a structural analog of D9-X36/D9-X37 (switch and roll back a system generation), bound here to NixOS only. One link closes a gap in the existing binding: D9-X12's root route names "the kernel's xt_owner match, pinned with the device kernel and outside the AOSP tree"; the device tables now pin it, `CONFIG_NETFILTER_XT_MATCH_OWNER=y` in both kernels' `gki_defconfig` at the commits above (READ).

Re-pin (`repin.json`). All 82 paths were fetched at both tags; every `android-16.0.0_r4` hash reproduced the pinned value. At `android-17.0.0_r1`: 19 unchanged, 63 changed, none moved or gone. Commit logs between the tags were not obtainable (gitiles `+log` returned 401 through this network, recorded for each of the 63 paths); each changed row carries its diff size and the sha256 of its unified diff instead, and lists the bindings that cite it, whether at the enforcement point, and which of the binding's API, permission or app-op names occur in the changed lines (a signal, INFERRED, not a reading of the change).

Changed files at an enforcement point, with lines added/removed and the names found in changed lines: `ContextImpl.java` 120/49 (X01, X02, X04, X07, X27); `AppFunctionService.java` 89/80 (X27: executeAppFunction, BIND_APP_FUNCTION_SERVICE); `AppFunctionManagerServiceImpl.java` 1020/353 (X27: executeAppFunction, EXECUTE_APP_FUNCTIONS); `CallerValidatorImpl.java` 78/52 (X27: EXECUTE_APP_FUNCTIONS); `ContentProvider.java` 26/13 (X01, X02, X06, X07, X13, X22); `SystemSensorManager.java` 25/2, `SensorService.cpp` 208/2, `SensorEventConnection.cpp` 88/30, `AudioPolicyInterfaceImpl.cpp` 110/57 (X03); `LocationManagerService.java` 106/68 (X03: OP_COARSE_LOCATION, OP_FINE_LOCATION); `BinderProxy.java` 82/5, `IPCThreadState.cpp` 126/80 (X01: transact; X27), `Parcel.cpp` 39/28 (X01, X13); `BroadcastController.java` 75/9, `BroadcastSkipPolicy.java` 29/32 (X01); `ClipboardService.java` 72/36 (X01: setPrimaryClip; X07); `ActivityManagerService.java` 2079/758 (X05: getBroadcast; X06); `PendingIntentRecord.java` 7/5 (X05, X06); `ActiveServices.java` 1019/481 (X04, X27: bindService); `UserManagerService.java` 616/563 (X04: MANAGE_USERS); `UserTypeFactory.java` 62/27 and `seapp_contexts` 9/3 (X04); `DevicePolicyManagerService.java` 3294/3976 (X05: setPermissionGrantState); `PermissionService.kt` 303/36 (X05, X06, X24); `PermissionManagerService.java` 20/11 (X06); `UriGrantsManagerService.java` 106/8 (X02, X06, X07, X13); `AppOpsService.java` 283/94 (X24); `AndroidKeyStoreSignatureSpiBase.java` 8/23 (X19: sign); `security_level.rs` 250/55 (X17, X18, X19); `MediaProvider.java` 789/206 (X02: insert; X22: delete); `BpfNetMaps.java` 1247/43 (X01: INTERNET; X12); `NetdNativeService.cpp` 12/29 (X01); `app.te` 123/64 (X01, X02, X07, X09, X12, X13, X22).

Which bindings carry: D9-X20, D9-X21, D9-X23 and D9-X25 carry as they are (every cited source unchanged); D9-X08, D9-X10, D9-X11 and D9-X16 have no source-backed binding to carry; the other 19 entries (X01 to X07, X09, X12 to X15, X17 to X19, X22, X24, X26, X27) must be read again, 16 of them because an enforcement point changed and 3 (X14, X15, X26) because a cited source changed elsewhere.

The LineageOS fork. LineageOS 24.0 builds 70 of the 82 paths from its own forks and 11 from AOSP at the tag (the twelfth is the AOSP manifest). 13 forked files differ from `android-17.0.0_r1`, six at an enforcement point: `ContextImpl.java` (X01, X02, X04, X07, X27), `ActivityManagerService.java` (X05, X06), `ClipboardService.java` (X01, X07), `UserManagerService.java` (X04), `DevicePolicyManagerService.java` (X05), `MediaProvider.java` (X02, X22). The binding the map holds was matched to LineageOS 23.2 by its build id; for 24.0 the reading must be done on the fork's commit, which `repin.json` records per path. Verdict on Q6: CONFIRMED for the hashes and statuses; PLAUSIBLE for the bearing signals; the carry list is CONFIRMED as a statement about which sources changed and says nothing about whether a changed binding still holds.

## Q7. Prior art, after the design

Read after Q1 to Q6 were written.

The **LineageOS wiki** device data (`LineageOS/lineage_wiki`, `_data/devices/*.yml` at 827851cf9d938907b2b6218a2856313a830bc9b8, READ) records per device a hand-written spec sheet (peripherals, network, cameras), the supported versions, the kernel repository and the install method. It is maintained by hand, pins no source commit, and says nothing about whether a function works. This map duplicates its device facts only where a tree confirms them (the wiki lists an IR blaster for dodge and none for FP6, which agrees with the tables) and adds what the wiki cannot hold: per-function presence derived from pinned sources, the files that decided it, and the declared levels.

The **postmarketOS wiki** (served at the time of reading under the name "Nura Wiki", wiki.nura.eco; device page for dodge at oldid 107469, last edited 2026-09-27, READ) records per device and per feature a hand-entered status (works, partial, untested, broken) for its own Linux distribution, not for an Android base. It is the closest in shape to this map's `works` column and records observations, not derivations; it pins no sources. For dodge nearly every feature reads "Untested". This map does not duplicate it: different operating system, different question.

The **Android Compatibility Definition Document** (source.android.com/docs/compatibility/cdd, fetched; contents not read in detail) states what a compatible device must provide, per release, not what a given device and base provide. The map uses its feature names indirectly, through the `android.hardware.*` feature files the trees copy.

The **Treble GSI compatibility list** (phhusson/treble_experimentations wiki) could not be read (HTTP 403); from memory it is a hand-kept list of GSI reports per device (RECALLED, a lead only).

Plainly: nothing read here derives per-device base functions from pinned sources. The map duplicates the wiki's spec facts and would duplicate a works table if it grew one; its own contribution is the derivation, the receipts and the re-pin.

## Package

| File | Question | Content |
|---|---|---|
| `seams.json` | Q1 | layers and seams, with sources, owners, independent update, what is declared but not enforced, verdicts |
| `functions.json` | Q2 | the decision on each seed function and the final 48 functions |
| `schema.json` | Q3 | JSON Schema for a table document |
| `derive.mjs`, `rules.json` | Q4 | the derivation and its 45 rules |
| `table-dodge.json`, `table-FP6.json` | Q5 | derived tables with hand-added secondary reports, the closure commits and the output hash to reproduce |
| `repin.json` | Q6 | 82 paths: sha256 at both tags, status, diff size, bindings, the LineageOS fork's hash, and per D9 entry whether it carries |
| `receipts.json` | all | 304 files cited, with repository, commit, path, sha256 and licence |
| `failed-lookups.json` | all | 98 lookups that failed or found nothing, including every include outside the closure |

Licences: device and hardware tree files carry SPDX `Apache-2.0` headers (some `hardware/oplus` overlays carry `BSD-3-Clause`); `proprietary-files*.txt`, manifests, release flag files and kernel defconfigs carry no licence header and are recorded as NOASSERTION with that reason; AOSP Java and C++ sources carry the Apache 2.0 notice without an SPDX tag; proprietary files are recorded by path and hash only.

## Bottom-line assessment

Verdict on the derivation as asked: **NEEDS REFINEMENT**. It works, deterministically, for presence of build-time glue and for declared levels, on two trees from two vendors; it cannot say whether anything works, it leaves framework-level functions to file-presence rules that show an API exists and not that it is enabled, and its closure misses the makefiles the LineageOS manifest supplies outside `lineage.dependencies`. The strongest defensible reformulation: **derivable for presence of a capability's glue in the build and for the levels the build declares, at pinned commits, with unknown wherever the closure or the rules stop; working status needs observations on the branch tabled, of which none exist yet for lineage-24.0 on either device.** Two changes would move it toward CONFIRMED: take the closure from the LineageOS manifest at its commit (so `hardware/qcom-caf/common` and `vendor/lineage` are read), and replace the framework file-presence rules with readings of the aconfig flags and config values that switch those features on.

## Bibliography

Sources read, with full identifiers; every file's sha256 is in `receipts.json`.

- LineageOS/android, branch lineage-24.0, commit 4843590fdd7a4eff6b0e97f68643cffce352b3dd: `default.xml`, `snippets/lineage.xml`.
- The 14 device-closure repositories and 4 base repositories at the commits in the Q4 table.
- LineageOS/android_hardware_qcom-caf_common, commit 4c13a7e651086fc4332a609cff64d2af3d4e60fd: `xbl_config_arb_check/main.cpp`.
- LineageOS/android_build, commit 90d006387398ae6899145e6531a304500cfa0f70 (searched; see failed lookups).
- LineageOS forks read for the re-pin at their lineage-24.0 heads on 2026-12-05, commit per path in `repin.json`.
- android.googlesource.com, tag android-17.0.0_r1: platform/manifest 7a9e46ba6ed424f922a3457f4964e67e0b966201 (tag object; resolved commit per project in `repin.json`), platform/hardware/interfaces 0162af698935100a590b7359581ac8b1b80693e5, kernel/configs 553fd8d034110b4a63834e676533f5cc4c5e0089, platform/build/release c85f4aebe46714235599a9bd6430a0fe30c6e8d5; tag android-16.0.0_r4 for the re-pin's first side (tag object 6a0aa432c646cef4c76b276c9a0f38ecaa6e0c59 in platform/manifest).
- source.android.com pages: `/docs/core/architecture/vintf/fcm` (updated 2026-12-01), `/docs/core/architecture/kernel/generic-kernel-image` (updated 2026-12-01), `/docs/security/features/verifiedboot/device-state` (updated 2026-09-30), `/docs/core/ota/apex` (updated 2026-12-01), `/docs/compatibility/cdd`; read 2026-12-05.
- LineageOS/lineage_wiki, commit 827851cf9d938907b2b6218a2856313a830bc9b8: `_data/devices/dodge.yml`, `_data/devices/FP6.yml`.
- LineageOS issue tracker, gitlab.com/LineageOS/issues/android, issues 9622, 9623, 9828, 9984, 10111, 10303; searched 2026-12-05 for "dodge", "FP6", "OnePlus 13", "Fairphone 6".
- postmarketOS wiki (served as Nura Wiki), `Devices` oldid 107066 and `OnePlus_13_(oneplus-dodge)` oldid 107469.
