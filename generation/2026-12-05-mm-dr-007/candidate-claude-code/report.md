---
Kind: truth (scores) and generation (weightings, portfolios, pilots)
Round: MM-DR-007, one independent generator
Commit read: 7c7ed424a4032586fd17baaf0bf98cffe7463e09
Date: 2026-12-05
Status: proposals for the intake; nothing here is a ruling
---

# MM-DR-007: evaluating the 23 merged phone-map directions

Labels: READ, SECONDARY, INFERRED, RECALLED, GENERATED, as the prompt sets them. Source keys (C1, C2, G5, RC-DEV, ARB and the rest) are defined with their hashes or commits in `scores.json` under `sources`. C1 is `candidate-chatgpt/directions.json`, C2 is `candidate-claude-code/directions.json`, R1 and R2 their relations, G5 is MM-DR-005's `grading.md`, PA is `prior-art-checked.json`.

## Executive summary

**Robust leaders.** M-13 (release drift sentinel) is first or second under all eight stated weightings, with unknown scored either way. M-14 (one-way costs register) is in the top six under all eight and first under two. M-02 (derived presence) is in the top five under five. All three rest mostly on READ evidence for feasibility; none has a READ score for value.

**Weight-sensitive leaders.** M-23 (build nothing public) leads only under least upkeep. M-10 (the gate) and M-04 (small proofs) are in the top five under five weightings with unknown as low but never first, and drop out of it under most weightings when unknowns are scored high, since their rivals gain more. M-06 (contribute to existing tables) rises under value, upkeep and fastest use. M-03 (route cards) leads only when its unknown distinctness is scored high.

**The criterion that decides.** Value. On equal weights, raising value to weight 2 ties M-13 and M-14 and weight 3 hands M-14 the lead; defensive balance does the same at the same weights. The value scores that decide it are the weakest in the table: M-13's is GENERATED (C2's audience estimate), M-14's INFERRED. The leader is therefore set by the least evidenced criterion, and the first pilot should measure that.

**Two findings that correct MM-DR-006 (READ, 2026-12-05).** Android ROM Compat's `devices.json` (same hash the intake recorded) carries `unlock_costs` for 359 devices and `relock` with a `custom_key` value and source for 109. C2's prior-art note for M-14 says these fields are absent; they are present in the bytes the intake itself hashed. M-14's and M-11's distinctness drop accordingly. And the anti-rollback guard M-04 targets has had one commit on any branch (28e41fa, 2026-01-26) and is unchanged at the lineage-24.0 head, which makes M-04's upkeep low.

## Method

Every cell is scored low, medium, high or unknown, with its evidence and label, in `scores.json`. For upkeep, high means little upkeep; for time to first use, high means soon. A criterion with no evidence is unknown. Seven cells are unknown: four rest only on a RECALLED lead, two have no evidence at all (M-15 and M-22 distinctness), and one (M-12's value) is contingent on an adoption for which nothing was read. Fit is judged from the attachments and the repository at 7c7ed42 (the D9 operations in `mapfill/generated.js` and `mapfill/android.js`); no attachment describes the person-owned policy app, so any fit to it is INFERRED from form alone. Facts checked on the network this session are cited with their hash or commit; postmarketOS's wiki served a bot check, as it did in MM-DR-006, so M-22's distinctness stays unknown.

Q1 scores carry no ranking. Rankings appear only in Q2, under stated weights, computed by the script logic recorded in `weightings.json` (low 1, medium 2, high 3, weighted mean; unknown ranked twice, as low and as high).

## Q1. Scores

Each cell is score then label: L, M, H, ? (unknown); r READ, s SECONDARY, i INFERRED, c RECALLED, g GENERATED, u unknown. Evidence for every cell is in `scores.json`. Directions in id order.

| Id | Direction | Val | Feas | Upk | Dist | Def | Safe | Fit | Time | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| M-01 | The full capability map | Mi | Lr | Lr | Mr | Mi | Hi | Hr | Mg | NEEDS REFINEMENT |
| M-02 | Derived build presence (receipt compiler) | Mi | Mr | Mr | Hr | Hi | Li | Hr | Mi | MARGINAL |
| M-03 | Goal-first route cards | Mg | Lr | Lg | ?c | Hi | Hi | Mi | Hg | PLAUSIBLE |
| M-04 | Proofs about small critical components | Li | Mr | Hr | Hs | Mr | Mi | Hr | Lg | PLAUSIBLE |
| M-05 | One device's trust chain | Li | Mr | Li | Ms | Mi | Hi | Hr | Mg | NEEDS REFINEMENT |
| M-06 | Contribute to existing tables | Hi | Ms | Hi | Lr | Hi | Li | Lr | Hg | PLAUSIBLE |
| M-07 | Local inspector app | Mg | Li | Mg | ?c | Hi | Mi | Mi | Mg | PLAUSIBLE |
| M-08 | Observation recorder and format | Mi | Lr | Mi | Ms | Mi | Li | Hr | Mg | PLAUSIBLE |
| M-09 | Agent authority map and evaluation | Mg | Mr | Ls | Lr | Mi | Hr | Hr | Mg | MARGINAL |
| M-10 | Gate for actions in the person's name | Mi | Mr | Li | Mr | Hi | Hi | Hr | Li | NEEDS REFINEMENT |
| M-11 | Phone chooser by owner control | Mi | Mr | Mg | Lr | Hi | Mi | Li | Hg | MARGINAL |
| M-12 | Owner-control disclosure schema | ?g | Lg | Hg | Ms | Hi | Mi | Mi | Li | NEEDS REFINEMENT |
| M-13 | Release drift sentinel and review queue | Mg | Hr | Mr | Ms | Mi | Hr | Hr | Hr | CONFIRMED |
| M-14 | One-way costs register | Hi | Mr | Mi | Mr | Hi | Mi | Mr | Hg | PLAUSIBLE |
| M-15 | Device-tree lint | Li | Lr | Mi | ?u | Hi | Li | Li | Mg | PLAUSIBLE |
| M-16 | Interface atlas | Mi | Mr | Mi | ?c | Hi | Li | Mr | Mg | PLAUSIBLE |
| M-17 | Farm equipment and vehicles (read) | Mg | Ls | Mg | Ms | Mi | Li | Lr | Li | NEEDS REFINEMENT |
| M-18 | Health devices (read path) | Mg | Lr | Li | Mr | Hi | Li | Li | Li | NEEDS REFINEMENT |
| M-19 | Off-grid field operations | Mg | Lg | Mi | Ms | Mi | Li | Li | Li | UNVERIFIED |
| M-20 | Instruments, bench and cellar | Lg | Ms | Mi | Ls | Hi | Li | Mr | Mg | PLAUSIBLE |
| M-21 | Hardware and repair atlas | Mg | Lr | Hi | ?c | Hi | Li | Li | Mg | UNVERIFIED |
| M-22 | Hardware from mainline device trees | Lg | Li | Hi | ?u | Hi | Li | Li | Mg | UNVERIFIED |
| M-23 | Build nothing public | Lr | Hr | Hi | Li | Hi | Li | Hi | Hr | CONFIRMED |

What the table shows before any weight:

- No direction has a READ value score except M-23, whose value is low by definition. Every audience size in MM-DR-006 is GENERATED, and both candidates said so.
- Feasibility is READ and high only for M-13 (the re-pin reproduces, G5) and M-23. It is READ and medium for M-02, M-04, M-05, M-09, M-10, M-11 and M-14, each for a different partial demonstration: two trees, a kernel pipeline, a prototype in a paper, or another project's dataset.
- The domain directions (M-17 to M-22) are low on feasibility and safety leverage and low on fit; four of them have no row shown at all.
- Upkeep is low by evidence for the directions on the agent-facing APIs (M-09, M-10) and on the route clock (M-01, M-03): AppFunctions enforcement changed most between 16 and 17 (C2, from the MM-DR-005 re-pin), and 63 of 82 binding sources changed (G5).

### Verdicts after Q1

| Id | Verdict | Why |
|---|---|---|
| M-01 | NEEDS REFINEMENT | Only its inventory third is shown, at MARGINAL; routes and exposure are undemonstrated and its upkeep is the worst in the set. |
| M-02 | MARGINAL | Shown on two trees; the closure and Soong step are the gap, and per-vendor rule drift across 288 devices is unmeasured. |
| M-03 | PLAUSIBLE | Nothing built; distinctness unknown; cheap to test. |
| M-04 | PLAUSIBLE | Target is open, small and stable; the C++ mirror is the gap. Publishing waits on the held fail-open finding. |
| M-05 | NEEDS REFINEMENT | Likely ends at 'assumed' for decision-bearing nodes; a three-day ledger settles it. |
| M-06 | PLAUSIBLE | Host routes exist; acceptance of receipted derived rows untested. |
| M-07 | PLAUSIBLE | Nothing built; prior art unchecked. |
| M-08 | PLAUSIBLE | Nothing built; needs contributors, which no evidence shows. |
| M-09 | MARGINAL | Feasible and heavily covered by prior work; distinct only as a pinned grant-to-D9 map. |
| M-10 | NEEDS REFINEMENT | A prototype elsewhere shows the idea and its cost; an unprivileged interposition point is the open gap. |
| M-11 | MARGINAL | Mostly covered by an existing table as of 2026-12-05. |
| M-12 | NEEDS REFINEMENT | No venue; value contingent on adoption. |
| M-13 | CONFIRMED | The mechanism reproduces; its value per release (flag fatigue at 63 of 82) is what remains to measure. |
| M-14 | PLAUSIBLE | Data collection shown by another project; its distinct part narrowed to per-device, source-read and graded cells. |
| M-15 | PLAUSIBLE | No true positive shown; may be dead on its own pilot. |
| M-16 | PLAUSIBLE | Readable per tree; added value over spec sheets untested. |
| M-17 | NEEDS REFINEMENT | Read side unshown; needs a partner. |
| M-18 | NEEDS REFINEMENT | High stakes, nothing shown, high upkeep. |
| M-19 | UNVERIFIED | No row shown and no field observation. |
| M-20 | PLAUSIBLE | Feasible from existing projects; adds little beyond them. |
| M-21 | UNVERIFIED | No evidence; prior art unchecked. |
| M-22 | UNVERIFIED | Distinctness blocked by an unreadable prior-art source. |
| M-23 | CONFIRMED | Feasible as stated; it is the baseline every public direction has to beat. |

Changed from MM-DR-006: M-11 to MARGINAL for both candidates (C1 had NEEDS REFINEMENT) on the ROM Compat reading; M-14 stays PLAUSIBLE with a narrower distinct part; M-19 to UNVERIFIED (C2 had PLAUSIBLE with no row shown); M-22 to UNVERIFIED (its distinctness source is unreadable).

## Q2. Weightings

Eight weightings, each with its top five (ties share a rank) under unknown-as-low and unknown-as-high, and the bottom four under unknown-as-low. Full rankings are in `weightings.json`.

| Weighting | Weights | Top five, unknown as low | Top five, unknown as high | Bottom four |
|---|---|---|---|---|
| W1-equal | Equal: every criterion weight 1. | 1. M-13, 2. M-14, 3. M-02, 3. M-23, 5. M-04, 5. M-06, 5. M-10 | 1. M-13, 2. M-14, 3. M-02, 3. M-03, 3. M-23 | M-15, M-17, M-18, M-19 |
| W2-value-first | Value first: value 4, every other criterion 1. | 1. M-14, 2. M-06, 2. M-13, 4. M-02, 5. M-10 | 1. M-14, 2. M-06, 2. M-12, 2. M-13, 5. M-02, 5. M-03 | M-19, M-20, M-22, M-15 |
| W3-safety-first | Safety first: safety leverage 4, defensive balance 2, every other criterion 1. | 1. M-13, 2. M-10, 3. M-03, 3. M-14, 5. M-01, 5. M-05, 5. M-09 | 1. M-13, 2. M-03, 3. M-10, 4. M-14, 5. M-01, 5. M-05, 5. M-09 | M-15, M-18, M-17, M-19 |
| W4-least-upkeep | Least upkeep: upkeep 4, every other criterion 1. | 1. M-23, 2. M-04, 2. M-06, 2. M-13, 5. M-14 | 1. M-23, 2. M-04, 2. M-06, 2. M-12, 2. M-13 | M-15, M-17, M-19, M-18 |
| W5-fastest-use | Fastest first use: time to first use 4, every other criterion 1. | 1. M-13, 2. M-14, 3. M-23, 4. M-06, 5. M-03, 5. M-11 | 1. M-13, 2. M-14, 3. M-03, 3. M-23, 5. M-06 | M-15, M-17, M-18, M-19 |
| W6-evidence-first | Evidence first: feasibility shown 4, distinctness 2, every other criterion 1. | 1. M-13, 2. M-23, 3. M-02, 3. M-14, 5. M-04 | 1. M-13, 2. M-23, 3. M-02, 3. M-14, 5. M-04, 5. M-16 | M-18, M-19, M-22, M-15 |
| W7-fit-first | Fit first: fit 4, every other criterion 1. | 1. M-13, 2. M-02, 2. M-23, 4. M-04, 4. M-10 | 1. M-13, 2. M-02, 2. M-23, 4. M-04, 4. M-10 | M-15, M-17, M-18, M-19 |
| W8-public-good | Public good: value 3, distinctness 3, safety leverage 2, every other criterion 1. | 1. M-13, 1. M-14, 3. M-02, 4. M-10, 5. M-01, 5. M-04 | 1. M-03, 1. M-13, 1. M-14, 4. M-02, 4. M-07, 4. M-12 | M-21, M-20, M-22, M-15 |

**Robust (near the top under most weightings).** M-13: first in six, second in the other two, under both unknown rules. M-14: top five in seven with unknown as low, first under value-first and public-good. M-02: top five in five, never first; its strength is distinctness and fit, its weakness value and safety leverage.

**Win under one weighting only.** M-23 leads only under least upkeep, and is second or third under evidence-first, fit-first and fastest-use, because it is cheap and certain; it is the baseline every public direction has to beat, not a project. M-03 leads only under public good with its unknown distinctness scored high; with unknown as low it never leads.

**Top five under several weightings, never first.** M-04 and M-10 (five each with unknown as low: M-04 under equal, least upkeep, evidence, fit and public good; M-10 under equal, value, safety, fit and public good) and M-06 (four: equal, value, least upkeep, fastest use). With unknown as high, M-10 holds the top five under two weightings and M-04 under three.

**Near the top only where one criterion is weighted.** M-01 (safety first and public good, fifth place), M-05 and M-09 (safety first only, fifth place), M-11 (fastest use only, fifth place).

**Never lead, never top five.** M-07, M-08, M-15, M-16 (top five once, with unknown as high), M-17, M-18, M-19, M-20, M-21, M-22. M-15, M-17, M-18 and M-19 are together the bottom four under five of the eight weightings, and M-15 is in the bottom four under all eight.

**The single criterion that changes the leader.** From equal weights, raising one criterion at a time (unknown as low; `weightings.json`, `sensitivity_equal_base`):

| Criterion raised | Leader at weight 2 | Leader at weight 3 | Leader at 4 to 6 |
|---|---|---|---|
| value | M-13 and M-14 tied | M-14 | M-14 |
| defensive balance | M-13 and M-14 tied | M-14 | M-14 |
| upkeep | M-13 | M-13 and M-23 tied | M-23 |
| distinctness | M-13 | M-13 and M-02 tied | M-02 |
| feasibility, safety leverage, fit, time to first use | M-13 | M-13 | M-13 |

Value is the criterion: it flips the leader at the smallest change and is the one a person is most likely to weigh heavily. Defensive balance flips it at the same weight, but its M-13 score (medium) rests on one INFERRED argument, that a list of changed enforcement points is a list of where to look; if the intake grades that argument high instead, M-13 leads under every single-criterion raise except upkeep and distinctness. Upkeep and distinctness flip the leader only at weight 4 or more, to M-23 and M-02.

## Q3. Portfolios

Details and links in `portfolios.json`.

**P-1, authority over the phone: M-13, M-09, M-10.** M-13 is a foundation of M-09 (R2 DIR-03 to DIR-08) and of M-10 (R1 DIR-13 to DIR-16); M-09 is a foundation of M-10 in both candidates' relations (R2 DIR-08 to DIR-09, R1 DIR-07 to DIR-16). The only chain both relation sets support end to end, and the highest on safety leverage. Needs first: the grant-to-action enumeration at android-17.0.0_r1 for five grants, and whether any common path by which an agent sends as the person can be interposed by a non-system app. If none can, M-10 is a ROM patch rebased each release, and that upkeep is the portfolio's cost. M-09's distinctness is low (READ: a safety benchmark and several measured studies exist).

**P-2, drift and small proofs, with the one-way register: M-13, M-04, M-14.** M-13 is a foundation of M-04 (R1 DIR-13 to DIR-04). M-04 and M-14 share a target, `xbl_config_arb_check`, which is M-04's first proof target and M-14's only source-read row; no relations file records that link, so it is INFERRED. Needs first: the held fail-open finding on that guard (PA) goes to the operator before any public specification; then the compare-and-refuse predicate specified with its error states.

**P-3, rows into the tables people read: M-02, M-08, M-06.** M-02 is a foundation of M-06 (R2 DIR-02 to DIR-12) and M-08 of M-06 (R1 DIR-11 to DIR-05). R2 also records M-02 competing with M-06 for the same rows and readers; the portfolio resolves it by contributing rather than running a site. Needs first: the manifest closure and a Soong step (G5 item 2), and one host accepting one receipted row. The licence runs one way (ROM Compat data is CC BY-SA 4.0, G5). Lowest safety leverage of the three.

## Q4. Pilots that decide

For the robust leaders M-13, M-14 and M-02. Each is under a week and reuses MM-DR-005's reproduced data. Details in `pilots.json`; all three designs are GENERATED, with thresholds taken from C2's own discriminating tests where it gave them.

**P-A (two days): method-level drift on the release already re-pinned.** For the 27 bound entries, of which whole-file hashing flagged 19 between android-16.0.0_r4 and android-17.0.0_r1, diff only the enforcement method each D9 binding cites, on AOSP and on the 13 differing fork paths. If under a third change at the method, M-13 has a signal beyond file hashes and stands as a public report. If nearly all do, M-13 is an internal tool that needs a person every release; the robust lead then passes to M-14 under the value weightings and to M-02 under fit. This is the pilot to run first: it needs no new fetch beyond the pinned trees and tests the failure (flag fatigue) that most threatens the leader.

**P-B (four days): one-way costs against the table that exists.** Six fields for ten lineage-24.0 devices from at least four vendors, from read sources only, graded per cell, compared cell by cell with ROM Compat's `devices.json`; submit one device-specific row through ROM Compat's contribution route. If at least half the cells add sourced, device-specific facts ROM Compat lacks, M-14 stands as its own register; if ROM Compat holds most, M-14 collapses into M-06, and M-11 loses its remaining case. Acceptance of the row within the week raises M-06.

**P-C (five days): the derivation on ten devices.** The derivation with a manifest closure and a Soong overlay step on ten lineage-24.0 devices from at least four vendors, with dodge's VoLTE row as a known answer. Above 70 percent decided and no wrong 'present' in 20 hand-checked rows raises M-02 and opens M-16; below 50 percent or any wrong 'present' confines M-02 to one vendor family.

P-A separates M-13 from the other two; P-B separates M-14 from M-06 and M-11; P-C separates M-02 from its dependents. P-A and P-B together settle the value question that decides the leader better than any weight can: P-A says whether M-13's output is worth reading, and P-B says whether M-14's is new.

## Q5. What this evaluation cannot settle

Only the commissioning person can answer:

- Whose needs come first: people changing their own phones (M-14, M-06, M-03), defenders and evaluators (M-13, M-09), or the person alone (M-23). This is the value weight, and it decides the leader.
- How much upkeep they will carry per release, and whether agent sessions count as the carrier. M-01, M-03, M-09 and M-10 are low on upkeep by evidence; one person cannot keep a fork patch (C2, INFERRED).
- Whether anything is published. M-23 excludes every public direction (R1, R2).
- Whether the held fail-open finding on `xbl_config_arb_check` goes upstream before any proof or register row about it is public.
- Whether work contributed under CC BY-SA 4.0 into ROM Compat, which cannot return into Math_Map under its own terms, is acceptable.
- Whether the policy app is part of the fit criterion; no attachment describes it.

Only a pilot can answer:

- Whether method-level drift is a usable signal (P-A).
- Whether a one-way register adds anything to ROM Compat as it stands today (P-B).
- Whether the derivation holds beyond Qualcomm-based OnePlus and Fairphone trees (P-C).
- Whether any non-system app can interpose on an agent's send-as-the-person paths (C2 DIR-09 test), which decides M-10's form and upkeep.
- Whether a decision-bearing node of a phone's trust chain rises above 'assumed' (C2 DIR-06 test), which decides M-05.
- Whether any host accepts a receipted derived row with its receipt kept (C2 DIR-12 test).
- Whether existing route guides already yield the decision a route card would (C1 DIR-03 test), which is M-03's unknown distinctness.

## Outside the scored set (not scored)

One prerequisite is shared by M-01, M-02, M-11, M-12, M-14 and M-16 and is no direction of its own in MM-DR-006: the merged vocabulary with one numbering (G5 item 1: 27 ids name different functions in the two MM-DR-005 lists). Every pilot above that emits rows assumes it, and P-B and P-C will have to fix a temporary numbering to run. It is named here, not scored.
