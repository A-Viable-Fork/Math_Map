---
Kind: truth
Author: the intake session, on the operator's commission
Date: 2026-12-05
Status: both candidates checked mechanically and compared; seams, vocabulary and schema graded at the depth stated; nothing ruled
---

# Grading MM-DR-005

Every check here was run by the intake from bytes it fetched itself; scripts and outputs are in the session's scratch space and are reproducible from the commands named.

## Candidate 1: ChatGPT (`candidate-chatgpt/`, branch `chatgpt/mm-dr-005-generator` at `8211251`)

### What reproduces (read)

| Check | Method | Result |
|---|---|---|
| Re-pin hashes (Q6) | each of the 82 paths fetched from android.googlesource.com at both recorded project commits, base64 decoded, sha256 | 164 of 164 match |
| Re-pin project commits | each recorded project commit compared with the project's release tag (`android-16.0.0_r4`, `android-17.0.0_r1`) by Gitiles | 34 of 34 match |
| Re-pin counts | recomputed from the rows | 19 unchanged, 63 changed, none moved or gone, as reported |
| Receipts | every `files` row re-fetched (Gitiles for AOSP, raw GitHub for LineageOS and Math_Map) and hashed | 288 of 288 match; the prompt's row is scoped to the bytes before "Scaffold Update Notes" and matches that prefix, so the generator read only what it was sent |
| Derivation (Q4) | the 11 source trees fetched independently at the commits in each table's input lock; `node derive.mjs table-<device>.json <root>` on Node 22.23.5 | dodge and FP6 outputs byte-identical to the landed tables |

### What the reading finds

**A rule-coverage miss on dodge's VoLTE and Wi-Fi calling (read).** The table leaves BF-50 (VoLTE) and BF-51 (Wi-Fi calling) unknown on dodge and present on FP6. The dodge tree declares both: `sm8750-common` `common.mk:336` inherits `hardware/oplus/overlay/qssi/qssi.mk` (hardware/oplus at `09e74c2`), which adds the Soong `runtime_resource_overlay` `FrameworksResCommon`, whose `res/values/config.xml` sets `config_device_volte_available` (line 18) and `config_device_wfc_ims_available` (line 24) true. The derivation does not follow a `PRODUCT_PACKAGES` name to a Soong overlay module, so it never reads that file. It also matches `carrier_volte_available`, while the CarrierConfig key in both trees is `carrier_volte_available_bool`. The script answered unknown rather than absent, which is the discipline the prompt asked for; the rule set needs the Soong step, and the key fixed, before its unknowns can be read as "the tree does not say".

**Q4 verdict MARGINAL: agreed.** Make is parsed for a literal subset with one supplied variable; Soong is not evaluated. The miss above is that limit showing up in a row the base choice depends on.


## Candidate 2: Claude Code (`candidate-claude-code/`, branch `claude/mm-dr-005-claude-generator` at `20cdd64`)

### What reproduces (read)

| Check | Method | Result |
|---|---|---|
| Receipts | every row re-fetched (Gitiles for AOSP, raw GitHub for LineageOS and TheMuppets) and hashed; the generator records AOSP and fork paths with the project prefix, which the intake strips to fetch | 296 of 296 fetchable rows match; 7 web pages not re-hashed (dynamic pages); the one proprietary row (`radio/pvmfw.img`) carries a git object id and a null sha256, and raw GitHub serves a 132-byte LFS pointer there, which the intake fetched and discarded |
| Re-pin (Q6) | compared row by row with candidate 1, whose 164 hashes and 34 commits the intake reproduced | 82 of 82 paths agree on both hashes and the Android 17 commit |
| The LineageOS fork | each of the 70 forked paths fetched from the fork at the recorded commit and hashed; each compared with the `android-17.0.0_r1` hash | 70 of 70 match; exactly 13 differ from AOSP 17, as reported; `LineageOS/android_frameworks_base` lineage-24.0 head is still `a50a09e` |
| Derivation (Q4) | the 18 closure and base repositories fetched at the recorded commits; `node derive.mjs` run as the table's `reproduce` field says | dodge and FP6 stdout hashes equal the stated `deriveOutputSha256`; each landed table equals that output with `works` filled and four fields added, as stated |
| Verified boot (Q5) | `sm8750-common` `BoardConfigCommon.mk` lines 230 to 252, FP6 `BoardConfig.mk` lines 214 to 241 | as reported: dodge signs with `external/avb/test/data/testkey_rsa4096.pem` and sets `--flags 3` unconditionally; FP6 takes `AVB_CUSTOM_KEY_PATH` and drops `--flags 3` under `WITH_AVB=true` |
| Patch level | `vendor/lineage` `release/flag_values/cp2a/RELEASE_PLATFORM_SECURITY_PATCH.textproto` at `1696e9a`; `platform/build/release` at `c85f4ae` | 2026-11-01 over AOSP's 2026-06-05, as reported |

## Disagreements, settled

**The VINTF window (Q1).** Candidate 1 reports six levels per framework release; candidate 2 reports seven. Both quote the AOSP page "Framework compatibility matrix" correctly (fetched 2026-12-05, last updated 2026-12-01, sha256 of the HTML as served `f3ba2e05...`): it says both "this span has increased to support the current and six previous FCM versions (seven total) for 202404 and beyond" and "Typically, a framework release supports six FCMs: one current version, four previous versions, and one additional version to support QPRs". The page contradicts itself. The build file both candidates read (`hardware/interfaces` `compatibility_matrices/Android.bp` at `android-17.0.0_r1`) installs five numbered levels (7, 8, 202404, 202504, 202604), six with `RELEASE_AIDL_USE_UNFROZEN`. What a device must meet is the build file; the documentation is secondary on this point. Both candidates' seam verdicts stand with that correction; neither noticed the contradiction.

**dodge's VoLTE and Wi-Fi calling (Q5).** Candidate 1 leaves them unknown; candidate 2 reports them present. Candidate 2's derivation follows the build into `hardware/oplus/overlay/qssi/FrameworksResCommon` and matches `config_device_wfc_ims_available=true` there, which candidate 1's does not reach. The two also define the row differently: candidate 2's VoLTE row (BF-01a) is the IMS stack present, candidate 1's (its BF-50) requires the device VoLTE flag as well. Read: the dodge tree carries the IMS stack, the IWLAN service and both device flags. Works: unknown on lineage-24.0; the only report is candidate 2's, an open lineage-23 tracker issue titled "VoWiFi not working" (issue 10111, 2026-03-30, secondary, not re-read here).

**Prior art (Q7).** Candidate 2 concludes that nothing read derives per-device base functions from pinned sources, and it did not find Android ROM Compat. Candidate 1 did. The intake read the site (`/about/` and `/devices/oneplus/13/`, 2026-12-05): a device by ROM table of what works, from each ROM's published device list, its docs and reports, with grades that include inferred ones ("Likely works"), static JSON, code MIT and data CC BY-SA 4.0. For dodge it lists 8 ROMs; its VoLTE entry for /e/OS reads "Likely works: Ships the phone's own IMS, so it should work if your carrier supports it". So the works column already exists in public, maintained by hand; candidate 2's novelty statement holds only for the derivation. Its data licence is share-alike, so this map cites it and copies none of it.

## Where the candidates part, and what each adds

| | Candidate 1 (ChatGPT) | Candidate 2 (Claude Code) |
|---|---|---|
| Vocabulary | 76 functions | 48 functions; patch levels and kernel as values; BF-13 split into the build's provision and the bootloader's acceptance |
| Ids | the seed's ids reused with new meanings past the seed | the same, differently: 27 ids name different functions in the two lists (BF-50 is VoLTE in one, the vendor interface level in the other) |
| Derivation reach | literal Make subset, conditions qualified on each match, the table is its own input lock | Make with conditions evaluated, overlays only when the build includes them, Soong overlay packages reached through `PRODUCT_PACKAGES`, kernel config fragments, base forks |
| Closure | lists unresolved references | lists unresolved includes; both say the closure must come from the LineageOS manifest |
| Only here | condition qualifiers per match; Android ROM Compat | the LineageOS fork reading (13 of 70 differ); verified boot per tree; dodge's anti-rollback postinstall check (`xbl_config_arb_check`, not re-read here); `xt_owner` pinned in both kernels' defconfig (not re-read here); dated tracker reports |
| Overall verdict | MARGINAL | NEEDS REFINEMENT; same reformulation |

The two verdicts say the same thing: presence of a capability's glue and the levels a build declares are derivable at pinned commits; working status needs observations; the closure and Soong are the gaps. The intake agrees, at **marginal**: confirmed for what each derivation reads, with candidate 2's reach the larger and candidate 1's per-match condition record the better.

## What this hands on (proposals; the operator rules)

1. **A merged schema and one vocabulary.** Candidate 2's shape (scope, value rows, closure lists, git object ids for proprietary files) with candidate 1's per-match condition qualifiers and input lock. The ids need one numbering before anything lands; neither list can be adopted as is.
2. **A derivation built on the manifest's closure.** Both candidates name it as the next step. Candidate 2's script is the better base.
3. **The next binding round reads the LineageOS forks.** 13 of the 70 forked binding sources differ from AOSP 17, six at an enforcement point; three more (`NetworkPolicyManagerService.java`, `ConnectivityService.java`, `system/sepolicy/private/domain.te`) carry no current binding and bear on per-app network rules. A binding read at an AOSP tag describes no LineageOS build until the fork is read.
4. **The works column links out.** Android ROM Compat and the LineageOS tracker already hold reports; this map records them as secondary with date and branch, and its own contribution is the derived presence, the receipts and the re-pin.
