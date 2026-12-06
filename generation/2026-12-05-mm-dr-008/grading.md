---
Kind: truth (what the intake re-read) and expression (the comparison)
Author: an agent session, at intake
Round: MM-DR-008
Date: 2026-12-06
Status: evidence for the operator; nothing here is a ruling
---

# Intake of MM-DR-008

ChatGPT (`candidate-chatgpt/`, branch `chatgpt/mm-dr-008-generator` at `e905336`) and Claude Code (`candidate-claude-code/`, branch `claude/gallant-allen-zwq5ps` at `4865f5d`). Each branch adds only its own candidate directory. Both read `7397021`.

## The verdict, and how firm it is

Both candidates count below the threshold of 33 set in the prompt: ChatGPT 28 of 66, Claude Code 27. By the rule fixed before the run, **M-14 folds into contributing rows to Android ROM Compat (M-06)**, and nothing is sent without the operator's sign-off.

Claude Code calls the fold marginal; the intake grades it **confirmed** on one re-read. ROM Compat's `roms.json` (sha256 `fe4920617af65fc951e51a200bc396977295a2e14cfb8ec9f79b25dae3df2495`, the bytes MM-DR-006 recorded, re-fetched 2026-12-06) gives LineageOS `security.verified_boot: false` and `relockable_bootloader: false`. Both candidates count all 11 verified-boot cells as additions, and all 11 read `verification_disabled`, which that ROM-level record already states for every LineageOS device. Without them the counts are 17 and 16 of 66. ChatGPT's upward case (34 if the relock tree half gets its own credit) is already inside Claude Code's 27, which counts that half; it does not reach 33 once the verified-boot cells go.

The unknowns cut the other way only in principle: Claude Code puts the ceiling at 44 if every unknown cell became an added fact, and those unknowns are the vendor statements on losses, rollback and restore that neither candidate could reach.

## Agreement

The registers agree exactly on 47 of 66 cells: all 11 verified-boot cells, 9 of 11 unlock, 8 of 11 relock, 8 of 11 return to stock, 6 of 11 rollback, 5 of 11 losses. They disagree most where the sources are vendor documentation, and least where they are device trees.

## What the intake re-read

- **The tree half of field 3 and all of field 6 (read).** At the commits both candidates name: FP5, FP6, Motorola `sm6375-common` (bangkk), Sony `sm6375-common` (pdx225) and Google `zuma` (akita) take `AVB_CUSTOM_KEY_PATH` and add the disable flags unless `WITH_AVB=true`; `sm8750-common` (dodge, and pista, whose `BoardConfig.mk` includes it), Samsung `sm8550-common` (dm1q), Xiaomi `sm8550-common` (fuxi), Spacewar and sake write the test key and add `--flags 3` unconditionally. `zuma/BoardConfig-common.mk` hashes as Claude Code records (`3048ca9e...`), with the flag block at lines 138 to 140. Both candidates stand on these cells. Whether release signing changes the flags is outside what either read, and both say so.
- **dm1q unlock: `no` (official), as Claude Code has it.** The LineageOS wiki's device data (`lineage_wiki` at `827851cf9d938907b2b6218a2856313a830bc9b8`, `_data/devices/dm1q.yml`) sets `is_unlockable: false`, which renders the alert that "an official method of unlocking the bootloader is not available". ChatGPT read the rendered install page, whose shared Samsung template describes an unlock step, and scored conditional. The device flag is the specific statement; the conflict inside the wiki stays in the note. sake carries the same flag, and both candidates scored it `no`.
- **dodge and pista rollback: the guard both trees inherit** (read in MM-DR-006 and here): a mandatory postinstall step refuses an update whose `xbl_config` anti-rollback version is below the running slot's. Claude Code's `enforced` is inferred from the guard's existence, ChatGPT's `unknown` from the lack of a vendor statement; the intake keeps `unknown` with the guard in the note, since no OnePlus or Realme statement was read. Both held lists name these two cells and nothing else, pointing at the finding already held since MM-DR-006; nothing new is held.
- **MM-DR-005's known answers reproduce in both** (dodge: test key, `--flags 3` unconditional; FP6: custom key path, flags dropped under `WITH_AVB`). Claude Code notes that the hudson target list builds FP6 from `lineage-23.2` while MM-DR-005 read `lineage-24.0`; the verified-boot blocks are the same on both branches.

## Disagreements left open

dodge's unlock (conditional, read from OnePlus's carrier program, against yes, inferred from a wiki page naming no condition), and six losses cells, three rollback, three relock device halves and three return-to-stock cells, rest on vendor or community pages one candidate reached and the other did not (Motorola's unlock agreement and the g84 manual, read by ChatGPT and refused to Claude Code; avbroot comments on GitHub, refused to Claude Code; a secondary Galaxy S23 restore report and Phone (1) community notes, read by ChatGPT). The intake did not re-read them; none changes the verdict, since each would move the count by at most one cell. ChatGPT marks its unknown cells GENERATED, which the protocol leaves unmarked; it changes no count.

## What survives the fold

- **The source-read fields are where the register adds anything, and they cost almost nothing to keep.** Six of eleven trees cannot take an owner's key without editing, and each tree pins its firmware to a named stock release that moves monthly. Both are device-specific, absent from ROM Compat, and a grep per branch to re-read (both candidates, Q4). They are derivation from pinned source, the part MM-DR-005 showed and M-02 carries; contributed to ROM Compat, they are the rows M-06 would send.
- **The fields an owner most needs before acting are the ones vendors do not publish.** Losses, rollback and return to stock are unknown in about half their cells for both candidates, after each tried the vendor pages directly. That is a finding about the sources, and it is what a disclosure schema (M-12) was proposed to change.
- **Fields neither table holds** (named by the candidates, not added): the firmware pin, official updates lost on unlocking (Sony), the data wipe on unlock and some relock paths.
- **A lead for a one-way cost of updating stock, recalled and unchecked:** dm1q requires Android 15 stock firmware before install while its wiki entry says no official unlock exists. If a later stock release removed the unlock option, updating stock is itself irreversible for an owner who has not yet unlocked. Recalled only, so no cell rests on it; a vendor statement would settle it.

## For the operator

The fold sends rows to ROM Compat under CC BY-SA 4.0, which cannot return into Math_Map under its own terms (MM-DR-007 grading). Whether to contribute, and which rows, is the operator's to rule. M-13's pilot follows as MM-DR-009 [ruling: operator, 2026-12-05].
