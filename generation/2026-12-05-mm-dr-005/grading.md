---
Kind: truth
Author: the intake session, on the operator's commission
Date: 2026-12-05
Status: in progress; candidate 1 checked mechanically, candidate 2 not yet delivered, no comparison yet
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

### Still to grade

Seams (Q1) against the cited AOSP documents; the function vocabulary (Q2) against the seed; the schema (Q3) on a third tree; prior-art claims (Q7), including the Android ROM Compat site's dodge VoLTE listing; the comparison with candidate 2.
