# MM-DR-006 candidate report: directions for an open map of phones

Generator's report for the round commissioned by `prompts/MM-DR-006-phone-map-directions.md`, read up to its Scaffold Update Notes at Math_Map `9fb922a`, with the four attachments it names at that commit. Written 2026-12-05. Everything in this directory is generation until the intake grades it. Labels: **READ** (seen in a source named here), **SECONDARY** (a source says so, unchecked), **INFERRED**, **RECALLED** (a lead only), **GENERATED**.

Order of work. Q1 to Q3 were written first, with no lookup. At that point `directions.json` had sha256 `07c89cd6017816b36d1c4cc972c0dbb738aa9e47143f7f056830d531287d410d` and `relations.json` `770ab5ced89416221b3512c81d22f0ccaf3d7ba027025232c213260e7ca8bc1b` (2026-12-05 22:05 UTC); a separate commit to fix that order in history was refused by this session's permission check, so the hashes stand in for it. Prior art was read after. In `directions.json`, every field of each direction is as first written except two added after Q4: `verdictAfterPriorArt` and `priorArtNote`. `relations.json` is unchanged.

## Executive summary

Twenty-one directions, one of them dead. They spread over four fault lines. **Build or contribute:** a public, sourced, contribution-open works table already exists (Android ROM Compat: 810 devices, 15 ROMs, bootloader unlock terms, stock update end dates, Play Integrity verdicts; data CC BY-SA 4.0; READ), so every direction that builds a public device table for people changing phones duplicates most of its reader-facing value, and what Math_Map alone has is the derivation from pinned source, the receipts and the re-pin. **Presence or works:** source shows what a build carries; only observations show what works, and the only direction that produces observations (an on-phone recorder) has a running precedent for sensors (phyphox) and none for build self-description. **Whose question:** the person changing a phone, the evaluator measuring agents, the buyer and the regulator each need a different artifact; the agent-authority directions are the most crowded with prior work (two benchmarks and at least five security studies, 2024 to 2026, READ). **The phone as end or as interface:** domain directions (farm equipment and vehicles, medical sensors, off-grid teams, instruments and cellars) answer real lockouts, two of them litigated or legislated (SECONDARY, READ), but each needs a domain partner, and each meets the defensive rule at the write path: any route that commands machine motion or therapy is dead here, and what survives is read access, entitlement and who holds the keys. The null direction is feasible and, after Q4, stronger than it looked: the shallow public grain is served; the deep grain serves one phone. My own portfolio (Q5, kept apart) derives and contributes rather than building a site, adds one-way costs as fields others lack, and proves one small guard.

## Q1. The directions

Coverage of the commission's required kinds: the design as written (DIR-01); narrower carvings (DIR-02, DIR-03, DIR-04, DIR-06, and DIR-05 under it); contradicting it (DIR-08, DIR-09, DIR-10, DIR-11); contributing instead of building (DIR-12, DIR-13, DIR-19); the phone as interface to another domain's technology (DIR-15, DIR-16, DIR-17, DIR-18, on the foundation DIR-14); the null direction (DIR-21). One direction is generated to be killed (DIR-20), because the parity argument in the design note invites it.

| Id | Name | Audience | Form | Breadth / depth | Build / contribute | Decomposes | Horizon | Connects to |
|---|---|---|---|---|---|---|---|---|
| DIR-01 | Capability map as the note writes it | changers, defenders | dataset and site | both | build | base, authority, trust chain | slice a month; value at scale | none |
| DIR-02 | Derived presence for every LineageOS device | changers, maintainers | tool and dataset | breadth | build | base | a year | none |
| DIR-03 | Enforcement drift sentinel | agent and privileged-app developers, defenders, maintainers | tool and report | depth on one platform | build | authority checks | a month | none |
| DIR-04 | One-way costs register | changers, choosers | curated dataset | breadth, few fields | build or contribute | irreversible transitions | a month | none |
| DIR-05 | Proofs about small critical components | defenders | proofs | one component | build (Formalization) | trust chain | a year each | none |
| DIR-06 | One device's trust chain to the edge | defenders, high-risk choosers | ledger | one device | build | trust chain | a year | none |
| DIR-07 | Observation recorder on the phone | changers, maintainers | app on the phone | breadth by contributors | build | base, observed | a month; value at scale | none |
| DIR-08 | Agent authority map and evaluation tasks | AI evaluators, agent developers | dataset and tasks | depth | build or contribute | authority and steering | a month to a year | the phone as actuator |
| DIR-09 | A gate for actions in the person's name | agent developers, changers | app or ROM patch | one mechanism | build | authority | a year | institutions via apps |
| DIR-10 | Phone chooser for owner control | choosers | site | breadth, shallow | build | owner control | a month | none |
| DIR-11 | Owner-control disclosure schema | policy and standards bodies | standard | breadth, maker-filled | contribute | hardware and authority | at scale | every locked-out domain |
| DIR-12 | Contribute to the tables that exist | existing readers | contributions | host's breadth | contribute | base | a month | none |
| DIR-13 | Device-tree lint for maintainers | maintainers | tool, contributed | breadth | contribute | declared versus intended | a month | none |
| DIR-14 | Interface atlas | trades and fields, developers | tool and dataset | breadth | build | interfaces | a year | every domain |
| DIR-15 | Owner's key to farm equipment and vehicles | farmers, repairers, owners | dataset | few classes, deep | build or contribute | interfaces, authority over the other side | a year | controllers over BLE, Wi-Fi, USB to CAN |
| DIR-16 | Health devices: the read path | people with BLE medical devices | dataset | few apps, many bases | build or contribute | interfaces, third-party checks | a month | CGMs and meters over BLE and NFC |
| DIR-17 | Off-grid field operations | responders, field teams | dataset | few functions, many devices | build or contribute | interfaces | a year | mesh radios, satellites, peer phones |
| DIR-18 | Bench and cellar | small producers, teachers, scientists | dataset | few classes | contribute | sensors and interfaces | a month | instruments over USB serial, BLE, Wi-Fi |
| DIR-19 | Hardware from mainline device trees | mainline porters | tool, contributed | breadth | contribute | the hardware | a year | none |
| DIR-20 | Automated reach finder | offensive | tool | breadth | build | how to take authority | a year | none |
| DIR-21 | Build nothing public | the commissioning person | private dataset | one device | neither | as needed | a month | the person's own equipment |

Merges made under protocol 4: a "routes only" carving of DIR-01 was merged into DIR-01 itself (routes need the one-way costs and the re-pin, so a reader would build DIR-01's slice); vehicles were merged with farm equipment in DIR-15 (both are owned machinery on CAN buses behind maker diagnostic keys, so a reader builds one dataset); a "medical actuation" direction was not separated from DIR-16 because it is dead under the defensive rule and DIR-16 records the kill.

## Q2. Each direction, stated

The full records, in the commission's shape, are `directions.json`. The points that carry the weight:

**DIR-01, the design as written: NEEDS REFINEMENT.** Three clocks (inventory per branch head, routes per re-pin, exposure per monthly bulletin) and one maintainer. MM-DR-005 supplies the inventory's engine and the re-pin (READ, reproduced by the intake); nothing supplies a route or an exposure row yet. Its discriminating test is the note's own first slice, timed: if two routes on one device take more than four person-days, routes are the bottleneck and the design reduces to DIR-02 plus DIR-04.

**DIR-02, derived presence: MARGINAL.** Confirmed on two trees from two vendors (READ); the closure must come from the manifest and Soong must be evaluated before the decided fraction on other vendors is known. Test: ten devices, four vendors, decided fraction and 20 hand-checked "present" rows.

**DIR-03, drift sentinel: CONFIRMED** as a sentinel that flags (164 of 164 and 70 of 70 hashes reproduced, READ). Its weakness is flag fatigue: 63 of 82 changed in one release. Method-level diffing of enforcement points is the cheap refinement.

**DIR-04, one-way costs: PLAUSIBLE.** The highest-stakes failure in the space: a wrong "safe to downgrade" bricks a phone. Most fields will be SECONDARY; each row must say so.

**DIR-05, proofs: NEEDS REFINEMENT as written, PLAUSIBLE after reading.** The open question was whether the decision-critical comparison sits in open code. Read after Q1 to Q3 (`xbl_config_arb_check/main.cpp`, 167 lines, sha256 `1505148e...495e2c`): it reads the anti-rollback version from the `xbl_config` header in both slots and fails the postinstall when the current slot's version exceeds the target's (READ, lines 143 to 166). The comparison is open; the fuse is not. A proof would carry two assumptions the reading exposes: the header layout is declared in the file itself, not by any published specification, and the program exits zero ("assuming everything is ok") when either partition cannot be opened, so the guard fails open (READ, lines 137 to 141). Held finding, for the operator and not sent anywhere: the header parser follows offsets taken from the image without checking them against the buffer's length (READ, lines 96 to 124); a proof's precondition would have to state well-formed input, and the finding is recorded here as a statement-fidelity note for any proof, not as a report.

**DIR-06, one device's trust chain: NEEDS REFINEMENT.** The design note's kill criterion applies here first: most nodes below the kernel are closed (INFERRED); hardware attestation is the one route above "declared" (READ, GrapheneOS guide); custom-key verified boot is rare outside one vendor (SECONDARY, Privacy Guides).

**DIR-07, observation recorder: PLAUSIBLE.** The only direction that produces the works evidence MM-DR-005 found missing. Its risk is leaking identifiers; its test runs the repository's leak check over real records.

**DIR-08, agent authority map: NEEDS REFINEMENT, MARGINAL after Q4.** High dual use; heavily covered by prior work (Q4).

**DIR-09, a gate: MARGINAL.** An app gates only what is routed through it; an agent holding accessibility bypasses it (INFERRED). The ROM form means keeping a fork patch on the files that changed most (READ: `AppFunctionManagerServiceImpl.java` 1020/353 lines between 16 and 17).

**DIR-10, chooser: PLAUSIBLE, MARGINAL after Q4.** Contradicts the note's grain; mostly duplicated.

**DIR-11, disclosure schema: NEEDS REFINEMENT.** Adoption is outside the project's control; part of it is already law in the EU (Q4).

**DIR-12, contribute: PLAUSIBLE.** The licence flows one way: CC BY material can go into a CC BY-SA dataset, and what is written there cannot come back under CC BY (INFERRED from the two licences' terms). The receipts are the contribution's value, and a host format may strip them.

**DIR-13, lint: PLAUSIBLE.** MM-DR-005's sharpest declaration (dodge signs with the AVB test key and sets `--flags 3`) is likely a deliberate project norm, not a defect (INFERRED); a lint whose positives are intended dies.

**DIR-14, interface atlas: PLAUSIBLE.** Foundation for the domain directions. Its own value over spec sheets is unproven; its first test is exactly that comparison.

**DIR-15, farm equipment and vehicles: NEEDS REFINEMENT.** The other side: controllers on implement and diagnostic buses, reached through Bluetooth LE, Wi-Fi or USB to CAN adapters; open bus standards on one side, maker diagnostic software and keys on the other; the owner is locked out of the maker's full repair tool (SECONDARY, Q4). Defensive limit: read access, standard configuration and who holds the keys; no write path to motion, steering, braking or implement control, and no bypass of an access control. If the useful part is the write path, it is dead here.

**DIR-16, health devices, read path: NEEDS REFINEMENT.** The other side: CGMs and meters over Bluetooth LE and NFC; the maker controls app, cloud and data; an integrity verdict can lock the owner out of their own readings after a base change. Actuation of a therapy device is DEAD under the defensive rule and excluded.

**DIR-17, off-grid field operations: PLAUSIBLE.** The other side: mesh radios, satellites and peer phones, controlled by open projects, operators and standards bodies. Holds device capability only, never a team's keys, frequencies or deployments.

**DIR-18, bench and cellar: PLAUSIBLE.** The constraint is background execution per base, not drivers (INFERRED, then READ in Q4).

**DIR-19, mainline device trees: PLAUSIBLE.** A node is not a capability; a modem node without firmware does nothing.

**DIR-20, automated reach finder: DEAD.** Its value is the composed attack path, which the defensive rule forbids. The parity argument is answered by DIR-01's exposure reading and DIR-03, which name surfaces and changes without composing paths.

**DIR-21, the null direction, at its strongest: CONFIRMED.** Nobody is misled by a stale public row; no upkeep promise is made that one person cannot keep; nothing dual-use is published; the shallow public grain already exists (READ after Q4); the deep grain serves one phone best. Its cost: the method and receipts help nobody else, the commissioning person's stated aim is dropped, and the parity argument goes unanswered.

## Q3. Relations

`relations.json` holds 35 edges: 19 foundation, 11 competes, 5 excludes. The structure:

- **One spine.** DIR-02 (derivation) founds DIR-01, DIR-12, DIR-13, DIR-14 and DIR-11's field list. DIR-14 founds all four domain directions. Anything public that is not the agent line rests on DIR-02 running with the manifest closure.
- **One evidence source.** DIR-07 founds the works column of DIR-01, the firmware-side fields of DIR-04, and DIR-16. Without observations, every direction that answers "does it work" is SECONDARY by construction.
- **A trust-chain column.** DIR-05 founds DIR-06, which founds DIR-01's exposure reading; DIR-04 founds DIR-01's routes and DIR-10.
- **The agent line.** DIR-03 founds DIR-08, which founds DIR-09. It shares nothing with the device line except the D9 bindings.
- **Competition.** A new site (DIR-01, DIR-02's own site, DIR-10) competes with contribution (DIR-12) for the same readers. The four domain directions compete for one pool of effort and each needs a partner. DIR-13 spends the LineageOS goodwill DIR-12 needs. DIR-11 and DIR-02 answer the same need by opposite routes (makers disclose, or the source is read).
- **Exclusion.** DIR-21 excludes every public direction (a private recorder for one phone stays compatible). DIR-20 excludes DIR-01 and DIR-08, since holding it would end their defensive standing.

## Q4. Prior art, read after the directions

Full rows, with URL, date and the sha256 of the bytes as served, are in `prior-art.json` (34 rows); what could not be read is in `failed-lookups.json` (14 rows). Per direction, plainly:

- **DIR-01, DIR-02.** Android ROM Compat (READ, `/about/`, `/api/devices.json`, `/api/features.json`, `/contribute/`) is a device by ROM table for 15 ROMs, rebuilt from each ROM's device list weekly, grading works with sources and refusing guesses. It duplicates DIR-01's works column outright. Nothing read derives presence from pinned source; DIR-02 is not duplicated. Contributing beats building for the works column; the derivation is Math_Map's own.
- **DIR-03.** Patch-lag measurement exists (NDSS 2024 "50 Shades of Support", READ abstract; further studies named in search results, SECONDARY, not cited). None reads enforcement-point diffs per binding. Not duplicated.
- **DIR-04.** ROM Compat already records bootloader unlock for all 810 devices (counted here: conditional 558, unknown 135, no 73, yes 44) with origin and notes. Anti-rollback, wipe on unlock and relock with a custom key are not fields there. Partial duplicate; contributing the missing fields beats a separate register.
- **DIR-05.** No formal verification of libavb or of verified boot logic was found (failed lookup). The libavb README at `android-17.0.0_r1` (READ) states the rollback rule a proof would target next. Not duplicated.
- **DIR-06.** No per-device trusted-base ledger found. GrapheneOS's attestation guide (READ) and Privacy Guides (READ) give criteria, not ledgers.
- **DIR-07.** phyphox's sensor database (READ) is an on-phone, crowdsourced recorder already running, for sensors only, with no accuracy guarantee. Partial duplicate: DIR-07 should leave sensors to it and record build self-description only.
- **DIR-08.** Duplicated in large part: AndroidWorld (arXiv 2405.14573, 116 tasks on an emulator), MobileSafetyBench (arXiv 2410.17520, safety tasks including indirect prompt injection), and security studies of mobile agents (arXiv 2505.12981, 2510.27140, 2607.00333, 2608.08939), all READ at abstract level. What none read here does: pin grants to D9 operations at a platform tag and re-pin them. Contribute tasks; keep only the pinned map.
- **DIR-09.** A source-provenance monitor that withholds side-effecting agent calls has been prototyped (arXiv 2610.15502, READ abstract); an intent-centric agent runtime has been proposed (arXiv 2602.10915, READ abstract); Android's own guidance asks apps to require confirmation for risky agent actions (READ). Partial duplicate; start from the prototype's finding.
- **DIR-10.** Duplicated for the security-weighted buyer by Privacy Guides (READ) and for update support and unlock terms by ROM Compat and endoflife.date (READ). Open only for owner control beyond security.
- **DIR-11.** EU Regulation 2023/1670 (READ) already requires, from 20 June 2025, that OS updates provided be available for at least five years after end of placement, security fixes within four months of the upstream source release, and spare parts and repair information. Unlock, relock and owner authority are absent from it. CycloneDX (ECMA-424, READ use-case page) carries hardware inventory. Partial duplicate; the schema's open part is the owner-authority fields, offered as an extension rather than a new standard.
- **DIR-12.** The route exists (READ: ROM Compat forms and pull requests, every claim sourced; LineageOS Gerrit). Not a duplicate; it is the duplicate-avoider.
- **DIR-13.** Nothing found (failed lookup).
- **DIR-14.** usb-serial-for-android (READ) reaches USB serial hardware without root or special kernel drivers, confirming the direction's inference that kernel drivers do not decide serial reach. No interface atlas found.
- **DIR-15.** FTC v. Deere (SECONDARY, The Register, 2025-01-15; the Commission's own statement was read and confirms the filing date and charges, but is not cited because its file name carries a person's name). EU Data Act Article 3 (READ) gives users access to connected-product data by default from 12 September 2025. AgIsoStack++ (READ) is an open ISOBUS stack whose default drivers listed include none for Android. No phone-side map found; contributing to the open stack beats building.
- **DIR-16.** ROM Compat's Play Integrity field (READ) is the base side; xDrip (READ) is the open reader; AndroidAPS keeps a tested-phones sheet (READ) for an actuation system this direction does not enter. Partial.
- **DIR-17.** Meshtastic-Android and ATAK-CIV (READ) are the peers; no per-phone list found; satellite and Wi-Fi Aware lists not attempted.
- **DIR-18.** phyphox, usb-serial-for-android and iSpindel (READ) cover parts; iSpindel's README forbids commercial use, which matters for small producers.
- **DIR-19.** postmarketOS's table could not be read (an anti-scraper page on both hosts); MM-DR-005's earlier reading stands as the only one.
- **DIR-21.** ROM Compat turns the null direction's strongest claim from GENERATED to READ.

Verdict changes after Q4, recorded beside the originals in `directions.json`: DIR-05 NEEDS REFINEMENT to PLAUSIBLE (the decision-critical comparison is open code); DIR-08 NEEDS REFINEMENT to MARGINAL and DIR-10 PLAUSIBLE to MARGINAL (feasible, but mostly duplicated, so feasible as stated only for the narrow remainder). Every other verdict holds.

## Q5. The generator's view, kept apart

*This section is the generator's view. It decides nothing and is to be weighed against the commissioning person's own weights.*

I would pursue three, as one portfolio:

1. **DIR-02 delivered through DIR-12.** Run the derivation with the manifest closure in Math_Map, publish nothing new, and offer receipted presence rows to Android ROM Compat (and tree findings to LineageOS). The readers and the upkeep already exist there; what Math_Map uniquely has is derivation from pinned source, and that is exactly the field the host lacks. The one-week test settles it: if a row with a commit and file as its source is accepted, this line beats any site.
2. **DIR-04's missing fields, contributed the same way.** Anti-rollback, wipe on unlock and relock with a custom key are the costs people cannot undo, the host does not record them, and the dodge guard read above shows at least one can come from source. Small, high-stakes, and it rides the same contribution route.
3. **DIR-05 on `xbl_config_arb_check`.** The comparison is open, short and decision-critical; a proof with its two exposed assumptions (header layout, fail-open on unreadable partitions) stated is a statement-fidelity exercise Formalization is built for, and it is the deepest point any of this reaches with the least upkeep.

DIR-03 runs regardless, because Math_Map's own bindings need it; it is maintenance more than direction. Not in the portfolio: DIR-01 as a site (three clocks, one maintainer, and its reader-facing half already exists), DIR-08 and DIR-09 (crowded, and the agent line shares little with the device line), the domain directions (each needs a partner first; DIR-14 is a cheap later addition to DIR-02 if one appears), and DIR-07, which I would want but which stands or falls on contributors this project cannot summon. If the commissioning person weighs privacy and upkeep above public reach, DIR-21 is the honest choice and costs nothing already built.

## Package

| File | Question | Content |
|---|---|---|
| `report.md` | all | this report |
| `directions.json` | Q1, Q2 | 21 directions in the commission's shape, plus `verdictAfterPriorArt` and `priorArtNote` added after Q4 |
| `relations.json` | Q3 | 35 edges: from, to, kind, reason |
| `prior-art.json` | Q4 | 34 rows: directions, project, URL, date read, sha256 of the bytes as served, label, what it covers, duplicate or not, whether contributing beats building |
| `failed-lookups.json` | Q4 | 14 lookups that failed, found nothing or were not attempted |

Hashes in `prior-art.json` are of the bytes as served on the date read; dynamic pages may serve different bytes on another day.

## Bibliography

Math_Map at `9fb922a5c39c3b99e9460681ed54ea8b1ca5b61c`: `prompts/MM-DR-006-phone-map-directions.md` (read to its Scaffold Update Notes), `docs/inbound/2026-12-05-phone-capability-map-design.md`, `generation/2026-12-05-mm-dr-005/grading.md`, `generation/2026-12-05-mm-dr-005/candidate-claude-code/report.md`, `generation/2026-12-05-mm-dr-005/candidate-chatgpt/report.md`, `mapfill/android.js`, `mapfill/generated.js`.

Source code: LineageOS/android_hardware_qcom-caf_common at `4c13a7e651086fc4332a609cff64d2af3d4e60fd`, `xbl_config_arb_check/main.cpp`, sha256 `1505148ec12ebb358a996b3fd1f77b6b2fddb789f4aa5e8bf0bf1c76bf495e2c`. platform/external/avb at tag `android-17.0.0_r1`, `README.md` (fetched base64 from Gitiles; hash in `prior-art.json` is of the encoded bytes).

Web, all read 2026-12-05 (URLs and hashes in `prior-art.json`): Android ROM Compat (`/about/`, `/contribute/`, `/api/devices.json`, `/api/features.json`, `/api/roms.json`); endoflife.date OnePlus; LineageOS wiki devices list and patch-submission guide; Privacy Guides mobile phones; GrapheneOS FAQ and attestation compatibility guide; arXiv 2405.14573, 2410.17520, 2505.12981, 2510.27140, 2602.10915, 2607.00333, 2608.08939, 2610.15502 (abstract pages); Android developers, "Mitigate excessive agency"; NDSS 2024 paper 175, "50 Shades of Support"; Commission Regulation (EU) 2023/1670 (ELI `reg/2023/1670/oj`); Regulation (EU) 2023/2854 (ELI `reg/2023/2854/oj`); The Register, 2025-01-15, on FTC v. Deere; CycloneDX hardware components use case; phyphox sensor database; READMEs of AgIsoStack++, xDrip, Meshtastic-Android, ATAK-CIV, usb-serial-for-android and iSpindel on their default branches through raw.githubusercontent.com.

Original prose and data in this directory: CC BY 4.0, as Math_Map's data.
