# OpenAI's December 12 proof claims against D10 and its neighbours, 2026-12-12

Proposal for verification and intake, from a session working for the operator. Read against Math_Map `8d8522f8d9ad98db384361ae58f9d2d25bb8df9b`; `map.json` records build source `55022089574f0b44fe1dadd22d684aae7f39a80b`. Read against openai/math `0a7d702ba75db81ba09de7600adeefcd637588c1` (2026-12-12). No entry is installed, no status is changed and no id is allocated by this note. Every change below waits on a ruling.

## What was claimed

On 2026-12-12 openai/math added twelve manuscripts from an unnamed internal model (`history.md`, read). Family 382: Schanuel over C and over C_p, four exponentials, algebraic independence of e and pi, of pi and the odd zeta values, Zagier's MZV dimension formula, Leopoldt and Gross-Kuz'min, Mumford-Tate for abelian varieties, and decidability of the real exponential field. Family 383: abc over Q with an explicit and a computable optimal constant, abc over every number field, effective truncated Vojta in bounded degree, strong Bombieri-Lang, Lang's geometric conjecture, effective Zilber-Pink. Family 384: ERH for every Dedekind zeta, with RH and GRH for primitive Dirichlet characters as cases. The README says "Some of the unformalized results could have issues" (read). `lean/formalization.yaml` records `review: status: unchecked` (read).

A popular summary (Sweeney, quoting the release) reads Schanuel as "a large field within the computable reals is decidable". The decidability result is a consequence, not the conjecture: Schanuel plus Macintyre-Wilkie (1996) gives decidability of Th(R, +, x, exp), and Schanuel plus Richardson's zero test gives decidable equality for exp-log constants (recalled). Equality of computable reals in general stays undecidable.

## Standing ladder used below

The ladder is a reading for this note, not the map's tier.

- **S0, informal.** A manuscript only, or Lean statements with proofs withheld.
- **S1, self-reported formal.** A Comparator challenge exists; this session read the statement and scanned the solution's import closure in source; nobody outside the authors has reported a build.
- **S2, reproduced.** An outside party reports the build and the Comparator pass.
- **S3, certified.** Statement vetted by experts and the proof checked by independent kernels, as for RH on 2026-11-21.

Each claim also carries a statement-fidelity mark. **Mathlib-native**: the challenge states the conjecture from Mathlib definitions in under 120 lines, readable against the standard statement. **Bespoke**: the challenge defines its own infrastructure first (hundreds of lines), so fidelity needs an expert read before S1 means much.

What this session did (read): the challenges for abc, effective abc, Schanuel, p-adic Schanuel and ERH state the standard conjectures; RH is Mathlib's `RiemannHypothesis`. Each Comparator config permits only `propext`, `Quot.sound`, `Classical.choice`; nanoda is off where the config sets it. A source scan of the import closures (5,984 OAI modules for Schanuel, 1,081 for ERH, 507 for abc) found no `sorry`, `axiom`, `native_decide`, `implemented_by`, `extern` or `unsafe` outside comments, and no import outside Mathlib and Lean core. What it did not do: build the library or run Comparator. A text scan is a tripwire, not a kernel check.

| Claim | Lean statement | Lines | Fidelity | Standing |
|---|---|---|---|---|
| abc over Q, three forms | `ClassicalABC.lean` | 69 | Mathlib-native | S1 |
| Explicit and computable optimal abc constant | `EffectiveABC.lean` | 108 | Mathlib-native | S1 |
| abc over number fields, higher abc | `SharpHigherABC.lean` | 68 | Short, own height defs | S1 |
| Truncated Vojta, bounded degree | `TruncatedVojta.lean` | 425 | Bespoke | S1, fidelity unread |
| Computable Vojta exceptional set and constant | `EffectiveVojta.lean` | 1056 | Bespoke | S1, fidelity unread |
| Strong Bombieri-Lang, Lang geometric | `TruncatedVojta.lean` | 425 | Bespoke | S1, fidelity unread |
| Effective Zilber-Pink | `EffectiveZilberPink.lean` | 1022 | Bespoke | S1, fidelity unread |
| Uniform Mordell (genus and field only) | none; Lean docs say the finiteness gives no such bound | | | S0 |
| Schanuel over C | `Schanuel.lean` | 44 | Mathlib-native | S1 |
| p-adic Schanuel | `PadicSchanuel.lean` | 39 | Mathlib-native | S1 |
| Leopoldt, Gross-Kuz'min | `PadicLogarithms.lean` | 107 | Short, own defs | S1 |
| pi, zeta(3), zeta(5), ... independent; Zagier | `HoffmanBasis.lean`, `ZagierMZV.lean` | 68 | Short | S1 |
| Mumford-Tate for abelian varieties | none | | | S0 |
| Decidability of the real exponential field | none (Lean docs: not stated) | | | follows from Schanuel by a refereed theorem; see P2 |
| ERH, every number field; GRH Dirichlet | `ExtendedRiemannHypothesis.lean` | 116 | Mathlib-native | S1 |
| RH | Mathlib `RiemannHypothesis` | | Mathlib-native | S3 (Alpöge, certified 2026-11-21); S1 for OpenAI's own proof |

Prior claims on the same targets (secondary, from reporting fetched 2026-12-12): Alpöge's RH proof, a 17-million-line library on Mathlib alone, was certified by the Lean FRO and the Mathlib Initiative on 2026-11-21 (their own post, read via fetch). Axiom's ERH for totally real fields (2026-11-29) is conditional on three cited theorems entered as axioms (secondary). Alpöge's 2026-12-07 abc, Vojta and effective Mordell claims are statements only, proofs withheld: S0 (secondary). No outside reaction to the December 12 files was found as of this note.

## Changes proposed for D10

**C0. How a claim is carried (ruling needed).** D10's `STATUS` vocabulary (`mapfill/d10-abc.js`) has no state for an announced proof under check. Recommended: keep `status` as the literature has it and add a field `claims: [{ by, date, artifact, statement, fidelity, standing, upgrade }]`, checked by `scripts/mathmap.mjs`. `status` moves only when standing reaches S2 with fidelity read, by a ruling. The alternative is a ninth status `claimed`; it hides the literature status and is the weaker choice.

**C1. D10-X16 abc, D10-X17 number-field abc.** Add claims: OpenAI 2026-12-12, S1, Mathlib-native for X16. Status stays `conjecture`. Upgrade: an outside `lake build` and `comparator ComparatorChallenges/ClassicalABC.json` pass (S2).

**C2. D10-X19 effective abc.** Add claim: S1, Mathlib-native. The constant is a tower: cutoff 3^H with H = 2^(D^3), D = 2^(W^50), W = 2^ceil(64000/eta). It settles computability, nothing near D10-X74.

**C3. D10-X26 truncated Vojta, D10-X18, and the bounded-degree case of D10-X25.** Add claims: S1, bespoke. Fidelity is the weak point: the 425-line challenge defines its own metrics, model lattices and heights. Upgrade: an arithmetic geometer reads `TruncatedVojta.lean` against D10-X26's statement, then S2.

**C4. D10-X81, the truncation gap (obstruction).** Its statement says no proved arithmetic statement controls truncated counting functions with the sharp constant. C3's claim contradicts it directly. Annotate as claimed overcome, pending C3; if C3 reaches S2 with fidelity read, the obstruction becomes historical and is flagged, not rewritten.

**C5. D10-X83, no arithmetic derivation.** The claimed route goes through arithmetic tensor geometry, not a derivation. Annotate: claimed bypass, mechanism unread. The obstruction stays true of the Mason-Stothers transfer.

**C6. D10-X40 effective Mordell (open).** With D10-X38, C2 or C3 would close it for the fields where effective abc is proved. Add a claim citing the route, S1 inherited from C2 and C3, plus Alpöge 2026-12-07 at S0. Status stays `open`.

**C7. D10-X43 no Siegel zeros.** Two independent claimed routes now reach it: D10-X18 via C3, and GRH for quadratic characters via the ERH file. Record both; standing is the better of the two once either reaches S2.

**C8. Szpiro side.** D10-X48 follows from X16 through D10-X49 (in the map). D10-X47 and D10-X56 follow from abc by the standard implication abc implies Szpiro, which the map lacks as a relation (recalled). Propose that relation as a receipted addition before annotating X47.

**C9. Unchanged.** D10-X76 to X79 (IUT): an independent abc proof does not adjudicate Corollary 3.12. D10-X74 and X21: the explicit constant is far from either. D10-X75 and X82: route-level obstructions, still true of their routes.

## Changes proposed outside D10

**P1. D8-184 Risch.** Its `preserved` field says decidability. The procedure decides relative to an oracle for zero-testing of constants; for exp-log constants that oracle is decidable given Schanuel (Richardson, recalled). Propose a condition in `conditions.js` once a receipt is landed, with the Schanuel claim attached at S1.

**P2. D2-160 CAD.** Candidate addition beside it: the Macintyre-Wilkie decision procedure for the real exponential field, a refereed theorem conditional on Schanuel. Its unconditional standing is Schanuel's (S1), since the implication is in the literature. OpenAI's own decidability write-up is informal and outside its Lean scope.

**P3. A region for the transcendence and zeta claims.** The map has no entries for Schanuel, four exponentials, Leopoldt, Mumford-Tate, Zilber-Pink, RH, GRH or ERH. Whether statements of this kind belong in an operator map is the operator's call. If they do, they land as a generation round like ABC-MERGE-001, with the claims carried as in C0, and RH as the one entry that starts at S3.

## What would settle each

S1 to S2 for the Mathlib-native rows needs one outside party to run, from `lean/`, `lake exe cache get`, a build of the solution modules and `lake env comparator` on `ClassicalABC.json`, `EffectiveABC.json`, `Schanuel.json`, `PadicSchanuel.json` and `ExtendedRiemannHypothesis.json`. RH took a day by that path. The bespoke rows need an expert read of the challenge file first. The S0 rows need referees. Lean links from this map stay at Mathlib `380f2aa`; OpenAI builds on Mathlib `d13f23b`, so the map can link the statements but not import the proofs at its pin.

Sources fetched 2026-12-12 (secondary unless marked): openai/math at the commit above (read); leanprover-community.github.io/blog/posts/riemann-hypothesis (the certifiers' post); cellcog.ai/blog/openai-abc-riemann-proofs; chipdispatch.com/articles/openai-claims-lean-verified-proofs-of-schanuel-abc-and-riemann; fourweekmba.com/ai-extended-riemann-proof-checked-3-axioms-1-3m-lines; officechai.com (Alpöge 2026-12-07).
