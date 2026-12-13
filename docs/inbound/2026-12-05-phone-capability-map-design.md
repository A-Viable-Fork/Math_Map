# A public map of what a phone can do, how to do it, and who else can, 2026-12-05

Proposal for the operator's ruling, from the MM-DR-005 intake (`generation/2026-12-05-mm-dr-005/`), read against Math_Map `061982d`. Everything below is generation unless marked; no entry, vocabulary or schema is installed by this note, and nothing here is ruled. It is one candidate direction among several: at the operator's ask (2026-12-05), MM-DR-006 surveys the directions this work could take and MM-DR-007 evaluates them, and this note enters that survey as one input.

## Why

The operator's direction, 2026-12-05, in conversation: the Android map is the first large open use of this map and is meant for release; it should help people understand and modify their phones as fully as possible; it should decompose everything a phone can do, so that for any function or capacity wanted it says how to get it; and it should carry adversarial resistance, given AI's growing offensive capacity. This note states one design that meets that direction. The direction is recorded; it is not a ruling on this design, and the operator has asked that the alternatives be laid out before any is chosen.

Two reasons for release, both generated and both open to the operator. Parity: tools driven by AI will assemble each device's capabilities and reach automatically, so a public, receipted map gives the people defending phones the same picture. Actuation: the phone is where software meets individual people and the institutions they authenticate to, so the authority an agent holds on a phone, and the gate a person keeps over actions taken in their name, are among the defenses that matter most as agents gain authority by design.

## The model

A **capability** is a column through the stack: hardware, firmware, kernel driver, HAL, framework service, API and its permission, app. A sensor, a radio, the camera, the secure element, the charge controller, and the actions taken as the person (send a message, place a call, approve a payment, read a one-time code, drive another app's interface) are all columns.

Each column is read three ways, and the three are one table:

| Reading | The question | What it holds |
|---|---|---|
| Inventory | What can this phone do? | Every column the device and base carry, at pinned commits |
| Routes | How do I make it do X? | For a goal, every entry point up the ladder (an app with a permission, device owner, shell, root, a source build), with what each needs, costs and whether it can be undone |
| Exposure | Who else can reach it, and what stands in the way? | Reach per layer, the mitigations the build carries, patch lag, and a ledger of what is proved, tested or assumed |

The access ladder and the attack ladder are the same ladder: whoever reaches a capability at a layer, the person or an adversary, needs the same authority there (inferred; the reason the routes and exposure readings share one table). Each rung a route climbs for the person is a rung an attacker no longer has to climb, and every route records it.

## Inventory, complete against a stated vocabulary

Android enumerates its own capability vocabulary in source at a tag: the HALs the framework may use (its compatibility matrices), the `android.hardware.*` and `android.software.*` feature constants, the sensor types, and the permission list (inferred from MM-DR-005; neither candidate enumerated them). The device side lists what it carries: its VINTF manifests, the feature files it copies, its kernel device tree. Vendor HALs outside AOSP's vocabulary are listed as vendor-extended. What shows only at runtime, such as the full sensor list, is an observation under this repository's device-observation ruling [ruling: operator, 2026-10-23]. "Everything the phone can do" means complete against the vocabulary named, at its commit, with the remainder named.

## Routes, and recipes that know when they go stale

A route for a goal names its rung, its prerequisites, its one-way costs before its steps, and the D9 bindings it rests on, each cited by source hash. When a re-pin shows a cited source changed (MM-DR-005 Q6 is that mechanism, working), every route resting on it is flagged for re-reading on the new release. Routes are curated, so they start few and deep.

## Exposure as a trusted-base ledger

Security rows take the shape of Formalization's trusted base: each claim "property P of component C" carries its fidelity and its remaining base. Proposed fidelity, low to high: declared (a patch level, a flag); configured (read in the build at a commit); tested (fuzzing or compatibility suites, cited with the run); audited (a published review); observed on a device (two independent observers); proved (a mirror proved against a specification and differential-tested against the real component, under stated assumptions, with a non-degeneracy check on the statement). Statuses reuse Formalization's (proved, redundant, receipted, assumed, open) so the two repositories read alike. Zooming is lazy: a node descends only where a decision depends on it, until it reaches a proof or the edge of what is known.

The floor sits below silicon: the physical object and where it came from. What software can attest (that the system-on-chip is genuine and which keys it holds, through hardware key attestation) is separated from what it cannot (the battery pack, the power path, components beside the chip), which stays assumed with that reason. Firmware and baseband blobs are listed by path and hash; published analyses enter as secondary.

## Release rules

- Plain names first: every capability has a name in everyday words and one line on why it matters; grades read as "built in", "reported working on (date, branch)", "reported broken" or "unknown", with the file, commit and hash one step down.
- Works is dated and secondary, with its branch. Existing public tables are linked, not copied: Android ROM Compat publishes its data under CC BY-SA 4.0 (read 2026-12-05), and this map is CC BY 4.0.
- Defensive only: the map records surfaces, routes, mitigations and proofs. It holds no exploit steps and no mechanism by which a device can be made to cause harm; a route that disables a protection names the protection before its steps.
- Nothing personal: which phone, carrier or departures one person chooses stays in that person's own repository.

## Foundation from MM-DR-005

The grading's four handoff steps: one vocabulary with one numbering (the candidates' lists disagree on 27 ids); a merged schema (candidate 2's shape with candidate 1's per-match conditions and input lock); a derivation whose closure comes from the LineageOS manifest; and a binding round at `android-17.0.0_r1` read against the LineageOS forks (13 of the 70 forked binding sources differ from AOSP 17).

## A first slice

- Inventory and exposure for dodge on stock and on LineageOS 24.0, the stock side read from its firmware package, which no candidate built.
- Routes for two goals across every rung on both bases: block one app's network, and cap charging.
- dodge's one-way costs: the anti-rollback fuse, the wipe on unlock, relock behavior.
- A first proof target, proposed to Formalization as a dated note in its `docs/inbound/`: `xbl_config_arb_check` (`hardware/qcom-caf/common` `4c13a7e`), the postinstall step that refuses an update whose anti-rollback index is lower (candidate 2's reading; not yet re-read by the intake). Small, decision-critical, and exactly the one-way cost a OnePlus 13 owner faces.

## For the operator to rule

1. Whether this design is the direction, in whole or in part.
2. The vocabulary and its numbering.
3. Whether exposure adopts Formalization's statuses and the fidelity ladder above.
4. Where a site generated from the map lives (proposed: a small public repository pinning Math_Map).
5. Whether to commission MM-DR-006 (the first slice's inventory, exposure and routes) and the Formalization note.

## What would kill it

An inventory that cannot be made complete against any stated vocabulary; routes that go stale faster than the re-pin can flag them; or an exposure ledger that, zoomed in, stays at "assumed" for every row a person's decision rests on.
