# Title: Directions for an Open Map of Phones: What It Could Be For, Whom It Serves, and What Each Direction Would Take

**Prompt ID:** MM-DR-006 (divergent; follows MM-DR-005, feeds MM-DR-007, which evaluates what this round returns)
**Target:** a set of distinct, fully stated directions for an open project built on Math_Map's Android work, each with its audience, its question, what it needs, what it costs to keep, how it fails, and a cheap test that would tell it apart from the others
**Scaffold:** Math_Map (A-Viable-Fork/math_map), its D9 operations and Android binding, and the MM-DR-005 round
**Direction:** Generate widely before judging. The design note attached is one candidate; this round asks what else this could be, including directions that contradict it and the direction of not building it.
**Date:** 2026-12-05

*Attach, or read from the repository at the commit named in the record: `docs/inbound/2026-12-05-phone-capability-map-design.md` (one candidate direction, generated, not ruled); `generation/2026-12-05-mm-dr-005/grading.md` (what the derivation round established and where it stopped); `generation/2026-12-05-mm-dr-005/candidate-claude-code/report.md` and `candidate-chatgpt/report.md` (the two derivation reports). Before sending: strip the Scaffold Update Notes at the end.*

---

## Context and Setup

MM-DR-005 established, at pinned commits and reproduced by an independent intake: a per-device table of what an Android build carries (the glue for calling, camera, NFC, sensors, charge control, key stores, verified boot settings, declared patch levels) can be derived mechanically from LineageOS device trees; whether any of it works cannot be read from source and needs dated reports; the D9 operation bindings re-pin from Android 16 to 17 with 63 of 82 sources changed, and LineageOS's own forks differ from AOSP at 13 of 70 of them. A public table of what works per device and ROM already exists, kept by hand (Android ROM Compat, data CC BY-SA 4.0). Math_Map's data is CC BY 4.0 and its scripts MIT.

The person who commissioned this wants the work, eventually, to help people understand and change their phones as fully as possible, to decompose everything a phone can do so that any function wanted can be reached, and to carry adversarial resistance as AI's offensive capacity grows. That is a direction, not a specification. The attached design note is one way to meet it. This round asks for the others.

**Generic.** Nothing here concerns one person's phone. Name no person, account, number or device identifier.

**Defensive.** Every direction stays on the side of defense and understanding. A direction may map attack surfaces, routes and mitigations; none may involve exploit steps or any way to make a device cause physical harm. If a direction's value depends on such content, say so and mark it DEAD for that reason.

---

## Research Questions

### Q1. Generate the directions

Propose at least ten distinct directions. Distinct means a reader would build different things. Spread them across these seven axes, and say where each sits on every axis:

- **Audience:** people changing their own phones; people in a trade or field using the phone to work their equipment; ROM and device maintainers; security researchers and defenders; developers of privileged apps and on-device agents; people choosing a phone; policy and standards bodies; AI evaluators studying what agents can do through phones.
- **Form:** a dataset; a derivation tool; a generated site; an app on the phone; proofs about small critical components; a standard or schema others adopt; contributions into existing projects.
- **Breadth against depth:** every device shallowly, or one device to the edge of what is known.
- **Build against contribute:** a new project, or work fed into the LineageOS wiki, Android ROM Compat, postmarketOS or upstream AOSP.
- **What it decomposes:** what a base provides; everything the hardware can do; the phone's interfaces to other technology; who holds authority (including agents) and what can steer them; what is proved or assumed in the trust chain.
- **Horizon:** useful within a month, within a year, or only at scale.
- **What the phone connects to:** the phone as the interface to other technology in a domain: farm equipment and its controllers, food and drink production (fermentation, cellars, sensors), field teams (emergency services, military), vehicles, medical devices, home and industrial controllers, scientific instruments. Through which of the phone's interfaces (USB host, Bluetooth LE, NFC, UWB, Wi-Fi, cellular, satellite, GNSS, audio, the camera as a sensor, serial and bus adapters), what the other side speaks, and who controls that side (its maker, its owner, a standard). The examples are invented and illustrative; propose the domains where the phone's role is largest.

Include, among the ten: the attached design as written; at least two narrower directions carved out of it; at least two that contradict it (a different audience or form that would make it the wrong design); at least one that contributes to existing projects instead of building; at least two in which the phone is the interface to another domain's technology, each naming the domain, the interfaces and who controls the other side (including where its owner is locked out of their own equipment); and the null direction (build nothing public, keep the work private to the commissioning person's own phone), stated at its strongest.

### Q2. State each direction fully

For each direction give:

```json
{
  "id": "DIR-nn",
  "name": "short plain name",
  "question": "the one question a user brings to it, in their words",
  "audience": "who, and how many of them plausibly exist (with source or GENERATED)",
  "form": "what is built or contributed",
  "axes": { "audience": "", "form": "", "breadthDepth": "", "buildContribute": "", "decomposes": "", "horizon": "", "connectsTo": "" },
  "needs": "data, curation, proofs, observations, infrastructure; what MM-DR-005 already supplies and what it does not",
  "upkeep": "what it costs to keep correct as Android, LineageOS and devices move, and who would do it",
  "evidenceOfFeasibility": "what MM-DR-005 or another read source shows, labelled READ, SECONDARY, INFERRED or GENERATED",
  "failureModes": "how it fails, including going stale, being wrong in a way users act on, and being misused",
  "dualUse": "what an attacker gains from it, and what keeps it defensive",
  "discriminatingTest": "the cheapest pilot, under a week, whose result would raise or kill this direction relative to the others",
  "verdict": "CONFIRMED | MARGINAL | PLAUSIBLE | NEEDS REFINEMENT | DEAD | UNVERIFIED"
}
```

The verdict grades the direction's feasibility as stated, not its desirability; desirability is the commissioning person's to weigh in MM-DR-007.

### Q3. Relations between directions

Which directions compose (one is the foundation of another), which compete for the same audience or effort, and which exclude each other? Give the dependency graph as a list of edges with their kind (foundation of, competes with, excludes) and the reason.

### Q4. Prior art, after the directions are written

Only once Q1 to Q3 are written: for each direction, what already exists that does it in whole or part, read rather than recalled where you can. Say plainly where a direction duplicates something that exists, and whether contributing to that thing beats building.

### Q5. Your own view, kept apart

Separately from Q1 to Q4, and labelled as the generator's view: which two or three directions you would pursue first, as a portfolio, and why. This section will be weighed against the commissioning person's own weights; it decides nothing.

---

## Anti-Hallucination Protocols

1. **Label every claim** READ (seen in a source you name), SECONDARY (a source says so, unchecked), INFERRED, RECALLED (from memory: a lead only) or GENERATED. Audience sizes, adoption figures and prior-art descriptions are claims.
2. **Cite what you read** by URL and date, or by repository, commit and path. Record failed lookups.
3. **No invented projects.** A prior-art project you cannot find is not cited; say you could not find one.
4. **Distinct means distinct.** If two directions would lead a reader to build the same thing, merge them and say so.
5. **No motivational optimism.** A direction that needs sustained volunteer upkeep says who would do it and what happens when they stop.
6. **Defensive only,** as stated above.

## Verdict Categories

| Verdict | Meaning |
|---|---|
| CONFIRMED | A read source or MM-DR-005's reproduced results directly show it can be done as stated. |
| MARGINAL | Feasible only for a restricted scope, device set or audience. |
| PLAUSIBLE | No direct evidence; consistent with what is known; no obstruction found. |
| NEEDS REFINEMENT | Has merit, but is imprecise or has a stated gap. |
| DEAD | A source, a structural fact or the defensive rule kills it. |
| UNVERIFIED | Insufficient sources to assess. |

## Output Format

1. **Executive summary:** one paragraph on the space of directions and its main fault lines.
2. **Q1 to Q5,** in order, Q5 clearly separated.
3. **A package:** `directions.json` (Q2, one array), `relations.json` (Q3 edges), `prior-art.json` (Q4: direction, project, URL, date read, what it covers, duplicate or not), `failed-lookups.json`.
4. **Bibliography** with full identifiers.

Do not try to be encouraging. Try to be correct. A direction that should not be built should say so.

---

## Scaffold Update Notes

*(Strip before sending.)*

- Sent to at least two generators with the same text; diversity matters more here than in MM-DR-005, so a third generator from a different family is worth adding.
- Intake merges duplicate directions across candidates (recording which candidate proposed each), checks every READ claim and prior-art citation, and lands the merged set as MM-DR-007's attachment. No direction is graded by agreement between candidates.
- MM-DR-007 evaluates the merged set criterion by criterion with no weights of its own, and shows which directions win under which weightings; the operator sets the weights and rules.
