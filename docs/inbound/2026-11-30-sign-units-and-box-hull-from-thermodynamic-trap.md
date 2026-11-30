# Sign, units, the box hull, and the links the paper's derivations need, 2026-11-29

Proposal for verification and intake, from A-Viable-Fork/A_Thermodynamic_Trap, sent on the author's ruling `[ruling: author, 2026-11-30, AP-6]` (the paper's copy: `bib/research_returns/2026-11-29_math_map_inbound_units_sign_accumulation.md`, Trap commit 1e4e751). Read against Math_Map `faef655` (main on 2026-11-29). Generation: a session proposed these while composing the paper's first five derivations (`bib/research_returns/2026-11-28_math_in_appendices_report.md`). No candidate id is allocated and no map entry is installed by this note. It builds on the note of the same day on signed graphs (P1 to P7), which already lists D1-097 (product of posets) and D7-196 (up-set generation) as reused.

## What composition reported

Every one of the five chains came back unknown, for three reasons the map can fix and one it should not: the entries used carry no invariant links (D5-090, D6-028, D7-175, D1-097, D7-196 are silent); no hypothesis rows exist for them; two invariants the paper needs (sign, physical units) are not in the vocabulary; and the paper's own hypotheses (a constant scaling factor, a finite menu of conventions, upward closure) are the paper's to establish, never the map's.

## Proposed invariants

**I-a. Sign** (carrier: quantity; class: state). A real quantity's membership in the positive reals, the negative reals or zero. Preserved by multiplication by a positive constant and by a supremum over a set all of whose members share it; broken by addition of terms of mixed sign. Receipt: definitional. Needed by the sign reading of the identity (claims I10, I16) and by every sign claim of the paper.

**I-b. Physical dimension** (carrier: quantity; class: state). The exponents of a quantity over the base dimensions (energy, time, mass, length, currency as a declared base). Preserved by addition of like-dimensioned terms and by multiplication by a dimensionless constant; changed (not broken) by multiplication by a dimensioned factor, which the step's output records. Receipt: Buckingham's theorem is the standard home (to be receipted on intake; recalled here). Needed by G2's accounting identity and by the energy-basis rule (`VERIFYING.md`), which is a dimension check plus a basis check.

## Proposed links on existing entries

| Entry | Field | Invariant | Phrase or receipt |
|---|---|---|---|
| D6-028 Derivative operator | preserved | linearity | "Linearity" (own field) |
| D5-090 Linear rescaling | preserved | sign | needs a receipt: preserved only when a > 0 and b = 0, so a hypothesis row (below) |
| D7-175 Supremum Evaluation | preserved | order | "Order" (own field) |
| D6-X02 Duhamel propagation | preserved | linearity, causality | already linked |

## Proposed hypothesis rows

- D7-175 requires `finite-family` (already a predicate) and a total order on the values, for "sup S, if it exists" to exist and be attained. The paper's R-C maximum is this case once its menu of conventions is finite, which the paper owes.
- D5-090 keeps sign given `positive-factor` and `zero-shift` (new predicates on the rescaling's parameters).
- D6-X02 requires a linear evolution; with the propagator `G(t, s) = exp(-delta (t - s))` it is accumulation with depreciation, `dW/dt = Y - delta W`. The case `delta = 0` is the integral of Y. So accumulation with a depreciation term needs no new entry, only this instance stated, with its receipt in the entry's own description ("superposing homogeneous evolutions started at all earlier times").

## Proposed entries

**E-1. Box hull of an up-set.** Input: an up-set V of a finite product of totally ordered capacities (D1-097, D7-196) with a top element. Output: the box `B = {K : K_j >= q_j for every j}`, where `q_j` is the least value of coordinate j over the points of V whose other coordinates are at the top. Preserves: V is inside B. Proof (own, for the operator to check): if K is in V, raising every other coordinate to the top keeps it in V by upward closure, so K_j >= q_j. Breaks: the converse (B is not inside V where losses compound), and the inclusion itself where V is not an up-set (an adverse coupling). Needed by claim C1's edge to I8 and by T1-I's box test.

**E-2. Signed linear combination of like-dimensioned flows.** Input: flows `x_i` of one dimension on one boundary, stage and period, and signs `s_i` in {+1, -1}. Output: `sum s_i x_i`. Preserves: dimension (I-b), linearity. Breaks: sign (I-a) in general; preserves it when every term with nonzero weight has the same signed sign. Needed by claim G2's edge to G1 (R1's accounting identity) and by I10.

## What stays on the paper's side

A constant scaling factor in Garrett's `a = lambda W` (the paper reads it from Garrett's fits), the finiteness of R-C's menu, upward closure of V, and whether a function sits in an adverse coupling are hypotheses about the world or about the paper's conventions. The map should state what each step requires; the paper supplies the verdicts and their receipts.
