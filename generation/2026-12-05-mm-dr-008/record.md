---
Kind: expression
Author: an agent session, on the operator's commission
Commission: the operator's ruling of 2026-12-05 to take M-14 first and M-13 second; sent as `prompts/MM-DR-008-one-way-costs-pilot.md`
Date: 2026-12-05
---

# Generation: the one-way costs pilot (MM-DR-008)

## Reaching for

Six fields of irreversible cost for eleven fixed devices, each cell graded by its evidence, and a cell-by-cell comparison with Android ROM Compat that decides whether M-14 stands as its own register or folds into contributing to that table.

## Seeds

The MM-DR-005 and MM-DR-007 gradings, MM-DR-006's checked prior art, LineageOS/hudson at `39e888fa8c5f547be0020064fe7279b2c10a1541` for the device list, and ROM Compat's `devices.json` at sha256 `1cfa50da62751de272c3469c304c29a8c3d9ba3a1d5859b54ad04140e44d57da`.

## Candidates

Landed verbatim, each from its own branch, which adds only its candidate directory.

- ChatGPT: `candidate-chatgpt/`, branch `chatgpt/mm-dr-008-generator` at `e90533662f8883e44eb3d0dbf0ea890162539d62`.
- Claude Code: `candidate-claude-code/`, branch `claude/gallant-allen-zwq5ps` at `4865f5d3b59582f4cbe12c92f2e1477391a24ad3`.

| File | sha256 |
|---|---|
| candidate-chatgpt/cells.json | d1b53c0200db41269b3dea27fe9819c8c3ac090575bc366285282a890871fa19 |
| candidate-chatgpt/compare.json | 5485b0fbf53a4fd5b5070e0dc49e5ccb052715142dba45586ebde30809df8cdd |
| candidate-chatgpt/held.json | 5ae5cbd35fc99f4b266e4eed470cde65df186343925f83c4e7eca304596a4d00 |
| candidate-chatgpt/report.md | a311548ce96fdbb57d5fc2f8cec203c7418d924dd8d49d7444df47d5945cbdf4 |
| candidate-chatgpt/sources.json | 52ab7ff14ec5a055350b3ce6b6b63ea7da8d77ed8fe94565ad94871868344c6d |
| candidate-claude-code/cells.json | 2a2cebc5085b33c06c510aaf2b47da959a963f0a1bdf2a4304c566afac9ba0b2 |
| candidate-claude-code/compare.json | cc0e47242b044a4df8f6987d1826e7de1a2a9e7eb1f5207aa91c605544fee3a7 |
| candidate-claude-code/held.json | 7e6fa8ed5f4c3b4e5ee197f52ddef908b64ccd94d8b34503457d27736c6bc696 |
| candidate-claude-code/report.md | 8b71eec7e5b6722e3858a310e52219541c60a6a58e0474562206239da69a4de7 |
| candidate-claude-code/sources.json | a697b70f3a4be536f04f358546ecedd53bff95f9f8c62a7b21222f832628189f |

## Against the obvious

The obvious expectation was that a register read from source would beat a crowd-sourced table on irreversible costs. It does so only on the fields read from device trees; on the costs owners weigh before acting, vendors publish too little for either table to say much. Details in `grading.md`.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| The register and its comparison | the operator | evidence for M-14's form | a READ cell whose source does not say what the cell says |
| Anything in a held list | the operator | held finding | none: the operator decides |
