# MM-DR-005 · Android base map

## Executive summary

**MARGINAL.** A pinned source scan can derive a per-device table of declared build integration, with traceable files and scoped claims. The same Node 22 program found 18 source-presence rows for dodge and 20 for FP6. It found shared IMS plumbing for both, selected VoLTE and Wi-Fi calling resources for FP6, and device-specific charge actuator paths. Carrier provisioning, finished build configuration, hardware behavior and device lock state need other evidence. All 82 AOSP paths resolved at both tags. Of those, 63 changed and 19 were byte-identical. Android 17 needs binding-level review of changed enforcement paths.

## Q1. Stack and seams

**CONFIRMED** for documented interfaces, with **MARGINAL** verdicts for product-level independence at several seams. The stack runs from boot firmware and verified images through GKI and device modules, vendor and ODM HALs, system and extension partitions, Mainline, and privileged services. Build and signing provision the artifacts and trust anchors. Root, where supplied, is subject to the boot chain, kernel and SELinux. The seam file gives owners, update bounds in both directions, and verification at each crossing. [Seam records](seams.json)

- **READ.** GKI KMI stability is limited to the same LTS and Android version of a kernel, with the branch toolchain and monitored symbols. Android mainline has no KMI stability commitment. Module loading applies symbol and signing/class restrictions. Stable KMI scope leaves device function performance open. [Maintain a stable KMI](https://source.android.com/docs/core/architecture/kernel/stable-kmi), [Kernel modules](https://source.android.com/docs/core/architecture/kernel/modules)
- **READ.** Framework and device manifests describe what each side supplies, and the opposite matrices state requirements. Kernel FCM, branch, version and config enter matching. The FCM lifecycle documents a typical six-level window, comprising one current level, four previous levels and one additional QPR level, with possible extensions. The pinned build rule's default Android 17 selection has five numbered FCMs, **7, 8, 202404, 202504 and 202604**. The development selection adds **202704** when **RELEASE_AIDL_USE_UNFROZEN** is true. Device and product matrices are additional files outside the numbered count. [FCM lifecycle](https://source.android.com/docs/core/architecture/vintf/fcm#staggered-deprecation), [Pinned build rule in seams.json](seams.json)
- **READ.** The matching rules document VINTF checks at build, OTA generation, boot and VTS. These checks address specified compatibility conditions. A manifest declaration gives no ongoing feature or service-quality check. A package stanza leaves actual privileged authority to the platform signing, partition allowlist, permission and SELinux rules. [VINTF matching](https://source.android.com/docs/core/architecture/vintf/match-rules), [Privileged permissions](https://source.android.com/docs/core/permissions/perms-allowlist)
- **READ.** APEX payload and container signatures use separate keys. A preinstalled APEX normally accepts the same package name and an equal or greater version code and activates at reboot. The rebootless path requires opt-in and an unused APEX. Some Mainline modules use APKs. OTA, recovery and AVB signatures establish distinct trust decisions. Owner-set AVB roots are optional. [APEX](https://source.android.com/docs/core/ota/apex), [Mainline](https://source.android.com/docs/core/ota/modular-system), [Release signing](https://source.android.com/docs/core/ota/sign_builds), [Verified Boot states](https://source.android.com/docs/security/features/verifiedboot/device-state)

## Q2. Base functions

**NEEDS REFINEMENT.** All 35 **GENERATED** seed decisions identify their reasons and resulting IDs. Split telephony and common IMS from each voice transport, NFC from payment, hardware switches from fingerprint and IR, and charge actuators from USB partner detection. Replace battery endurance with power-management facilities and leave endurance to observations. Scope outbound service claims to particular endpoints and controls. Distinguish reproducibility from pins and production debug state from build configuration. [Function vocabulary](functions.json)

**GENERATED.** Add Wi-Fi, GNSS, eSIM, encryption, recovery, AVB signing, OTA slots, virtualization packaging, audio and Mainline. Each function has a layer list, capability or operation kind, scope and addability. Soft changes rely on their lower-layer prerequisites. A charge-limit UI needs a compatible actuator, and hardware signing needs an appropriate secure execution path. [Function vocabulary](functions.json)

## Q3. Row shape

**PLAUSIBLE.** A row carries a codename, a base identity and a function ID. Evidence can reference a Git file at a full commit or an independently versioned artifact and member path. The presence scope distinguishes such assertions as advertised XML features, configured actuators and package selection. Matches carry signals and conditions. Additional components can establish inheritance. Unknown rows can preserve partial matches. Absence requires affirmative evidence at an explicit scope. Dated secondary works claims carry their own release. [JSON Schema](schema.json)

**GENERATED.** Stock can use public package metadata and manifests with the artifact variant. A derivative sets its own base identity and retains upstream commit references on inherited evidence. A GSI row can reference the system artifact and the device vendor release separately. System image evidence alone leaves many device capabilities unknown. The inventory file's computed SHA-256 is separate from an externally declared blob digest, which can be SHA-1, SHA-256 or unknown. [JSON Schema](schema.json)

## Q4. Derivation

**MARGINAL.** The script reads Git objects at full commits, traverses lineage.dependencies recursively and follows the supported subset of product and board makefile includes. It emits rule witnesses for literal packages and copy declarations, referenced device VINTF HAL names, selected overlays and kernel fragments, key layouts and extraction inventories. Rules contain data predicates, scope and reasons. A missing or incomplete rule yields unknown. Vendor repositories supplied as metadata entries are excluded from byte reads. [Derivation](derive.mjs), [Rules](rules.json)

The Make scan handles literal includes, assignments, continued lines, selected variables and simple conditional equality with supplied inputs. Arbitrary Make or Soong expansion, later overrides, complete SKU and release-flag evaluation, merged resources and compiled Kconfig require further verification. The procedure scanned default overlay resources and used **TARGET_IS_TABLET=false** to select a phone profile. The resulting assertions are conditional on that profile. A selected kernel fragment records a configuration input. Many higher-layer functions remain unknown because the device-tree rules lack sufficient evidence.

Run with Node 22 and Git, using the table as its own input lock. Place the exact source repositories under their recorded target paths in the source root. For nonstandard layouts, add a directory field to source entries of a copy of the input. Paths may be absolute or relative to the source root. The standalone input object is also accepted. Two runs per device on Node 22.23.5 produced byte-identical JSON.

    node derive.mjs table-dodge.json /path/to/source-root
    node derive.mjs table-FP6.json /path/to/source-root

## Q5. Worked instances

**CONFIRMED** for scoped declarations and **UNVERIFIED** for operation. Dodge's device and common commits are **4cc85ae6b62012d2264f671964dc07c16dc25a2b** and **38ae367ccd0ea5694961b09ab7dd2c6081fcf8ef**. FP6 uses **85d886e133906af7e70b038247b6e7e16d592d02**. The LineageOS manifest at **4843590fdd7a4eff6b0e97f68643cffce352b3dd** specifies the AOSP tag. Dependencies named without commit pins were resolved from the lineage-24.0 refs and labeled separately. The vendor commits were verified using Git tree metadata. Proprietary paths came from the public extraction manifests. [Dodge run](table-dodge.json), [FP6 run](table-FP6.json), [Receipts](receipts.json)

| Source-level scope | dodge on lineage-24.0 | FP6 on lineage-24.0 |
|---|---|---|
| Core calls, SMS and data recipe | present | present |
| Shared IMS integration | present, feature, listed APK and packages | present, feature, listed APK and implementation declarations |
| VoLTE integration resource | unknown, shared IMS matched | present, selected default VoLTE resource true |
| Wi-Fi calling integration resource | unknown, shared IMS matched | present, selected default Wi-Fi calling resource true |
| Camera provider and capture feature | present, listed provider and advertised features | present, listed provider and advertised features |
| NFC feature and HAL recipe | present, NXP service | present, Samsung SLSI service |
| Fingerprint integration | present, feature and listed vendor service | present, feature and Lineage service |
| Hardware switch integration | present, key handler, calibration and routing overlay | present, key handler, routing overlay and key layout |
| Consumer IR | present, feature and service | unknown |
| Charge actuator | present, Lineage Health and OPlus charging-enable path | present, Lineage Health and Qualcomm battery charge-disable path |

**SECONDARY.** The dodge wiki labels 24.0 current and lists peripherals. The FP6 wiki labels 23.2 current, so its publication does not validate this 24.0 tree. The installation guidance describes stock IMS provisioning prerequisites. The dated dodge compatibility listing predicts VoLTE from IMS inventory and supplies no observed call result. The reviewed sources established no dated, branch-matched observation of the requested capabilities. The works arrays are empty. [Dodge wiki](https://wiki.lineageos.org/devices/dodge/), [FP6 wiki](https://wiki.lineageos.org/devices/FP6/), [Dodge installation](https://wiki.lineageos.org/devices/dodge/install/), [VoLTE listing](https://android-rom-compat.peng.ly/devices/oneplus/13/)

## Q6. D9 and the Android 17 re-pin

**CONFIRMED** for file comparison. **NEEDS REFINEMENT** for reusing enforcement claims. Gitiles resolved each project's commit from its release manifest. Every listed path returned bytes at **android-16.0.0_r4** and **android-17.0.0_r1**. Gitiles base64 was decoded before hashing. All 82 older hashes match the attachment. Across the two releases, 19 files were unchanged and 63 changed. No listed path was moved or gone. The per-file records include both commits and hashes and pinned diffs for every changed path. [Re-pin records](repin.json)

**READ and INFERRED.** AppFunctions V2 caller authorization, Private Compute Core UID and AppOps handling, URI-grant write restrictions, broadcast receiver UID, PendingIntent background-start logic, BPF permission propagation, location bypass, frozen-client sensor delivery, shared-memory SELinux rules and Keystore key counts show deltas that bear on the bindings. The re-pin identifies the source for each reviewed delta. Product flags and runtime process domains need evidence for a named build. [Changed files and diff links](repin.json)

**INFERRED.** Carry byte-identical primitive evidence for signature verification (D9-X20), SQLite transactions as audit building blocks (D9-X21), random bytes (D9-X23), and the listed SQLite execution path for conditional writes (D9-X26). Authenticated audit chains, nonce registration, resource authorization and other contract properties remain open. The AtomicReference comparison still delegates to the value VarHandle, with changed initialization. SQLite and signature byte evidence carries for D9-X25, and authorized merge stays unverified. Re-read binding variants with changed paths. A per-UID iptables rule also depends on the selected device kernel. [Binding dispositions](repin.json)

**GENERATED.** Direct operation correspondences include AppFunctions dispatch to D9-X27, signing and verification to D9-X19/X20, audit append to D9-X21, policy checks to D9-X24, and suspension, resumption and termination candidates to D9-X42/X43/X44. The last three were outside the original binding set. Empty operation links mark gaps, including USB role transitions and charge limiting. Some capability rows identify related D9 primitives without asserting their complete contracts. [Function vocabulary](functions.json), [Re-pin records](repin.json)

## Q7. Prior art

**CONFIRMED** overlap with existing public tables. **PLAUSIBLE** distinct contribution in scoped, reproducible source-level attribution.

| Prior art | What it records and how | Pins and overlap |
|---|---|---|
| postmarketOS device table, now served by Nura Wiki | Porters enter device and progress data in individual wiki pages. Template data appears automatically in a consolidated feature/status table. | Wiki page revisions can be pinned. An infobox status is contributed data rather than a hash-derived claim about a kernel or device-tree commit. The proposed map duplicates the readable per-device feature view. [Device table](https://wiki.nura.eco/wiki/Devices), [Infobox revision](https://wiki.nura.eco/index.php?title=Template:Infobox_device&oldid=112497) |
| LineageOS Wiki | YAML-curated devices, release status, hardware specs, known quirks and installation constraints, rendered as device pages. | The YAML can be pinned in Git. It does not bind each feature claim to the device makefiles or HALs. The hardware and support inventory already exists. [Dodge wiki](https://wiki.lineageos.org/devices/dodge/), [FP6 wiki](https://wiki.lineageos.org/devices/FP6/) |
| Android ROM Compat | Device × ROM support, feature reports and evidence presented from a static JSON dataset. It distinguishes unfilled features and publishes dated build/report metadata. | Some claims link to pinned source rows, including the dodge IMS inventory. This directly overlaps the public cross-ROM table and some evidence links. Its cited VoLTE prediction illustrates why the map needs separately scoped declarations and observations. [Method](https://android-rom-compat.peng.ly/about/), [Dodge result](https://android-rom-compat.peng.ly/devices/oneplus/13/) |
| AOSP CDD, VINTF and GSI/VTS | Release requirements, declarative compatibility matching and test interfaces for vendor compliance. CTS-on-GSI tests a substituted system image. | Tagged AOSP sources and release documents supply concrete version bounds. Their compatibility and test criteria overlap the seam map. They do not give a per-device, per-ROM function inventory or D9 link. [CDD](https://source.android.com/docs/compatibility/cdd), [VINTF](https://source.android.com/docs/core/architecture/vintf), [GSI](https://source.android.com/docs/core/tests/vts/gsi) |

The duplicated deliverable is the catalog of which bases and features a device reports. The proposed addition is a rule-to-file trail for what a selected source recipe declares, coupled to exact release deltas for operation bindings.

## Bottom-line assessment

**MARGINAL.** The defensible deliverable is a reproducible table of scoped capability declarations in selected source recipes and a separate framework source comparison. Device completeness needs additional parsers and locked build inputs. Runtime claims need dated observations of a named build with the relevant device configuration and external prerequisites.

## Bibliography

- Math_Map commission and four attachments, plus the D9 and Android map context, at **8952094d78d67aca231a4faf0036c2ea4f1ae7e7**. The commission receipt covers only the read prefix. [Repository revision](https://github.com/A-Viable-Fork/math_map/tree/8952094d78d67aca231a4faf0036c2ea4f1ae7e7), [Input receipts](receipts.json)
- AOSP manifest **android-16.0.0_r4** at **15128c9e27cfa599c48d294babd39286ee8f1426**, and **android-17.0.0_r1** at **5bc9a7ce1cd78dd53613bbfd0ebf506e1e4adb0f**. All project-specific commits and source paths are indexed alongside their file digests. [Android 16 manifest](https://android.googlesource.com/platform/manifest/+/15128c9e27cfa599c48d294babd39286ee8f1426/default.xml), [Android 17 manifest](https://android.googlesource.com/platform/manifest/+/5bc9a7ce1cd78dd53613bbfd0ebf506e1e4adb0f/default.xml), [Project index](repin.json)
- LineageOS manifest **4843590fdd7a4eff6b0e97f68643cffce352b3dd**, locked public device and dependency trees, and metadata-only vendor commits. [LineageOS manifest](https://github.com/LineageOS/android/blob/4843590fdd7a4eff6b0e97f68643cffce352b3dd/default.xml), [Dodge input lock](table-dodge.json), [FP6 input lock](table-FP6.json)
- Official Android documentation and the dated captures used for secondary and prior-art readings. The index gives URLs, retrieval date, document dates when available, SHA-256 and file or document licence status. [Source and documentation receipts](receipts.json), [Failed lookups](failed-lookups.json)

Original data and prose in this candidate use CC BY 4.0. The derivation script uses MIT.
