# Two operations from the quantum-billiard Ramanujan ingest, 2026-12-29

Proposal for intake, from a session working for the operator on Physics. Read against Math_Map `342f8eb`. No entry is installed and no id is allocated by this note.

Physics enters the Ramanujan bound for quantum-billiard wavefunctions near a spacelike singularity as a claim conditional on the gln Lean release (github.com/constantterm/gln at `9924a353`, Apache 2.0). Its kernel check was still running on 2026-12-29. Sources: Hartnoll and Yang, arXiv:2502.02661, and De Clerck, Hartnoll and Yang, arXiv:2507.08788, both landed in Private_Library (`works/hartnoll2025`, `works/declerck2025`, `works/constantterm2026`). Physics claims `qb.gln-ramanujan-gl2`, `qb.eisenstein-twist` and `qb.ramanujan-discharge`, with the write-up in `docs/research/BILLIARD-RAMANUJAN-0_1.md`, on Physics branch `claude/project-thread-g900jq`.

A search of `map.json` for Hecke operator, quadratic character, Gauss sum, spectral gap and Maass found no entry for either operation. D2-111 (Langlands duality) is the nearest neighbour for the first.

## Proposed operations

1. **Ramanujan bound for GL(2) Hecke eigenforms over a number field (D2, a claimed theorem).** Input: a cuspidal Hecke eigenform of weight k and level n over a number field F, with character chi. Output: both Satake roots at every prime v not dividing n lie on the unit circle, so |b(v)| <= 2 N(v)^(1/2) in the unnormalized convention. Preserved: the Hecke eigenvalue system. Broken: none. Standing: a known conjecture, open in the literature as recalled; claimed by gln (`Congruence.Hecke.representation`, read). It would land at most as a conditional entry, with the release's kernel check and definition fidelity as its hypotheses.
2. **Twist by a character of a prime level (D2, standard).** Input: an automorphic form f for PSL(2,O), O an imaginary quadratic ring of integers, whose coefficients carry a sign character s of the units, and a character chi mod a prime q that agrees with s on the units. Output: h = sum over a mod q of chi(a) f(z + a/q), a form of level q^2 with trivial character, Hecke eigenvalue chi(p) c_p at each prime p other than q, and the same Laplace eigenvalue. Preserved: |c_p| for p other than q, the Laplace eigenvalue, cuspidality. Broken: level 1. Standing: standard technique as recalled; for O = Z[w] with q = sqrt(-3) and q = 3 + w, its invariance is checked exactly in Physics (`docs/research/billiard-ramanujan/twist_exact.py`, read).

## What Physics would carry

Item 1 would let `qb.gln-ramanujan-gl2` name a map entry instead of standing alone. Item 2 would let `qb.eisenstein-twist` cite its method. Neither grounds anything in Physics until a claim there types it.
