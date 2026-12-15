# Do ERH and abc share one bottleneck lemma? A text-level check, 2026-12-15

Checker job m2 from the coordination ledger (Repo-Infrastructure, branch `coordination`), Account B. Origin: the owner's message to Duet B, 2026-12-15T19:45Z. Read against openai/math `d8a83e95f2784780115951f4e26343f0de305676` (2026-12-14), two days after the pin of `2026-12-12-openai-december-claims.md` (`0a7d702`). Nothing here changes the map. Every reading below is a text parse of `lean/OAI/**/*.lean`: no build, no environment export, no Comparator run.

**Corpus and status.** This note reads OpenAI's openai/math library, not the Alpöge December proofs (Deicyde/alpoge-dec14, projects project-zeros and project-11) that the reading guide's bottleneck claim and queue job al4 concern; the Alpöge side is in Math_Map PR #41. The two results are about different libraries and both can stand. At the owner's word (2026-12-15T20:14Z) this note stays a proposal until the export graph (al1) lands and a declaration-level check confirms it.

## Verdict

**Confirmed at the text level, needs refinement in scope.** One public theorem sits on both routes: `OAI.NumberTheory.ExtendedRiemannHypothesis.Price.Height.heightObstruction`. It is not the only thing the two routes share, so "one bottleneck lemma" holds in the single-point-of-failure sense and fails in the only-shared-dependence sense.

## What was established (read)

1. **The lemma.** `lean/OAI/NumberTheory/ExtendedRiemannHypothesis/Price/TensorHeight.lean:47`, `public theorem heightObstruction : TensorHeight.HeightObstruction`, the only public theorem in its module. The statement `TensorHeight.HeightObstruction` is defined in `Transcendence/Schanuel/TensorHeight/Obstruction.lean:13`: for every number field K inside C containing i, a tight conic profile with the thermal height bound.
2. **Both routes consume it the same way.** Each calls `exists_of_heightObstruction heightObstruction` (`ExtendedRiemannHypothesis/Price/HeightProfile.lean:182`):
   - ERH: `Price/Height/Close.lean:20` (`Height.exists_price`), then `Envelope.localProductFormula_of_height` in `Price/Global.lean:14`, then `ColdPrice.exists_pf`.
   - abc: `ABC/HeightPrice/Close.lean:71` (`HeightPrice.exists_price`), then `Envelope.thermalize` (`Price/Envelope/Close.lean:44`, the same lemma ERH's `localProductFormula_of_height` calls), then `ABC/Cost/Main.lean:25`. The abc file's own docstring reads "Use the ERH construction producing both PF comparison and archimedean obstruction".
3. **Import paths from the Comparator roots** (`ComparatorChallenges/ClassicalABC.json`, `ExtendedRiemannHypothesis.json`):
   - `ABC.Main -> ABC.FiniteObstruction -> ABC.Cost.Main -> ABC.HeightPrice.Close -> ERH.Price.TensorHeight`
   - `ERH.FormalConjectures -> ERH.Main -> ERH.Activation.Theorem -> ERH.Price.Global -> ERH.Price.Height.Close -> ERH.Price.TensorHeight`
4. **Numbers.** OAI-internal import closures: ERH 1,081 modules, abc 507 (both reproduce the December 12 note's figures at the newer commit); 243 shared. Removing the TensorHeight module from the graph drops 119 modules from the ERH closure and 143 from abc, the largest cut of any shared module (next: `Price.Envelope.Close`, 14 and 24). Of 457 Comparator challenges, 11 reach the module: Beal, ClassicalABC, EffectiveABC, EffectiveVojta, ExtendedRiemannHypothesis, FermatLastTheorem, HeckeArtin, MinimalFourTermException, SharpHigherABC, TruncatedVojta, UnboundedVojta.

## Where the claim needs refinement (read)

- **Not the only shared dependence.** With the TensorHeight module cut, 100 modules stay in both closures: ERH's `Price` framework (`Defs`, `Basic`, `Sum`, `Joint.Convex`, `Envelope.*`, `View.*`) and Transcendence `Arith`, `Tensor` and `Shared` modules. abc's `Cost` modules import these directly (for example `Cost.StackBoundProof` imports `Price.Joint.Convex` and `Price.Sum`). Whether any of them carries a second load-bearing lemma is a declaration-level question.
- **The statement has a second proof off both routes.** `Transcendence/Schanuel/Proof.lean:466`, `TensorHeight.HeightObstruction.holds`, used by p-adic Schanuel (`PadicSchanuel/Theorem.lean:73`); `Schanuel.Proof` is in neither the ERH nor the abc closure. Both proofs end in the same `TensorHeight.HeightObstruction.of_estimates` from a tensor-price laws package and a cube-amplification package. So the deeper choke point is the `HeightObstruction` statement and `of_estimates` with its two inputs, shared across families 382, 383 and 384.

## What is conjectured or unchecked

- Declaration-level use. A text parse sees imports and name tokens, not the elaborated dependency of each theorem. The environment export graph (ledger job m3) would settle whether `heightObstruction` is the only shared declaration that either final theorem depends on, and what else of `Price` abc actually uses.
- Soundness of the lemma itself. No build was run; standing of both claims stays S1 as in the December 12 note. If `heightObstruction` or `of_estimates` fails, ERH and abc fall together, with Beal, FLT and the Vojta files that reach the same module.

## How to redo it

Clone openai/math at the commit above into its own directory, then parse every `import` line under `lean/OAI` (block comments stripped), build the OAI-to-OAI graph, and take closures from `OAI.NumberTheory.ABC.Main` and `OAI.NumberTheory.ExtendedRiemannHypothesis.FormalConjectures`. Expect 211,584 modules, 1,081 and 507 in the closures, 243 shared. Then remove `OAI.NumberTheory.ExtendedRiemannHypothesis.Price.TensorHeight` and recompute, and open each file and line cited above.
