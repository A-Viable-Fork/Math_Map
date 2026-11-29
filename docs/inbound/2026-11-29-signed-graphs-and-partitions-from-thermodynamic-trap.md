# Signed influence graphs, sign propagation and partitions by classification, 2026-11-29

Proposal for verification and intake, from A-Viable-Fork/A_Thermodynamic_Trap. Read against Math_Map `5e238074f31c69b7b9a736ceef23503928be90a6`; `map.json` records build source `abf1d80c72b04c91b6a743103cfe70a540c386e5`. The contracts below are generation: two runs proposed them while labelling the mathematics of that paper's 129 claims, and a session merged them. No candidate id is allocated and no map entry is installed by this note.

## Why

The paper's ruled math layer has 35 claims whose form is a mechanism (signed causal links, reasoned from signs without magnitudes) and 25 whose form is a structure (a partition, classification, order or graph with its properties). The map at the pin has operations that consume a partition, refine one and build orders, and operations on unsigned graphs. No entry builds a signed graph, composes signs along it, classes its cycles, or certifies that a classifier partitions a domain. The paper has built its own signed graph (132 edges, 6 loops) with nothing in the map to state what that computation preserves.

## Existing entries reused

| Id | Reuse | Boundary |
|---|---|---|
| D1-009, D8-169 | Quotient graph: preserves block-level adjacency | Takes the partition as input; certifies nothing about it |
| D3-143 | Paige-Tarjan: coarsest stable refinement of a given partition | Refines a partition; builds none from a classifier |
| D1-037 | Disjoint union by relabelling | No membership test against an existing domain |
| D1-030, D3-138 | Transitive closure: preserves reachability | Unsigned; collapses the path distinctions sign propagation needs |
| D1-097 | Product of posets; breaks totality | The componentwise order of a viability test is this one |
| D7-196 | Up-set generation | The up-set without the box hull below |
| D7-203 | Lexicographic product; preserves totality | Covers the first run's proposed lexicographic order, so that one is dropped |
| D6-028 | Derivative; preserves linearity | Covers the trend tests on stocks as an instance; nothing new needed |

## Proposed entries

Graded by how much of the paper needs each, which is a reading, not the map's tier.

**P1. Build a signed directed influence graph.** Input: typed variables, and directed edges each with a sign, the regime or conditions it holds in, and an evidence status. Output: the signed digraph. Preserves: direction, sign, regime, and the distinction between an edge assessed as zero and one not assessed. Breaks: magnitudes, delays. Projection to adjacency (D1-030) loses sign, regime and the unknown-versus-zero distinction. A typed routing relation, sending a risk class to a prong or a ledger term, is kept apart from causal edges, so that a route label never becomes an arrow. Needed by all 35 mechanism claims. No Mathlib declaration fits that we found; a signed digraph is writable as a map from pairs to a sign type over `Digraph` or a relation.

**P2. Propagate signs on a fixed-regime acyclic influence graph.** Input: a P1 graph restricted to one regime, acyclic, and a source and target. Output: the sign of the net effect: the product of edge signs along each path, combined over paths, and `ambiguous` where paths of opposite sign meet with no magnitudes to settle it. Preserves: the directional inference where every path agrees, under monotone edges and fixed controls. Breaks: magnitudes, timing, and any net sign where paths conflict. A graph with feedback needs separate stability and dynamical premises, which this entry does not supply. Needed by every chained mechanism; the paper's owed premise "a signed link holds in the regime in which it is used, with displacement and confounding accounted for" is this entry's hypothesis.

**P3. Loop sign.** Input: a P1 graph. Output: its cycles, each classed reinforcing (an even number of negative edges) or balancing (an odd number). Preserves: the sign of each cycle. Breaks: gain and delay, so the class says nothing of stability or of which loop dominates. Needed by the paper's graph and by the library claims P5, `gopinath2018banking-c1`, `carpenter2008-c1`, `kemp2022-c1`. This is loop analysis in the system dynamics sense (prior art, cited in the paper's own record), stated here as a map operation.

**P4. Partition induced by a classification.** Input: a declared domain and a classifier from it. Output: the nonempty fibres and the membership projection. Preserves: total coverage and unique membership, when the classifier is total and single-valued. Breaks: item identity within a block. For a partial or multivalued classifier the output reports the unclassified items and the overlaps instead of certifying a partition. Mathlib at `380f2aa`: `Setoid.ker` (`Mathlib/Data/Setoid/Basic.lean:78`) gives the equivalence of a function's fibres, `Setoid.isPartition_classes` (`Mathlib/Data/Setoid/Partition.lean:200`) shows any setoid's classes are a `Setoid.IsPartition` (`:193`), and `Setoid.classes_ker_subset_fiber_set` (`:66`) ties those classes to the fibres. The total case is therefore stated in Mathlib; the partial and multivalued reports are new. Needed by D1 to D3, D9, G5, C3 and R5, and by the library's `TS c25` and `c28`.

**P5. Conditional cover.** Input: a universe of responses, a set of conditions, and branch predicates. Output: the responses no branch covers and those several cover, each with a witness, under each named combination of failed conditions. Preserves: the implication from "all conditions hold" to "every response is covered". Breaks: the converse, which needs a feasible witness with the other conditions held. Needed by C3, the paper's claim that it states the conditions under which the trap has exactly two branches, and a third exists exactly where a condition fails. P4 is the case with no conditions.

**P6. Viability outer box.** Input: a viability set in a product of chains, coordinate ceilings, and the hypothesis that the set is upward closed. Output: the outer orthant from the coordinate infima at the best-case corners. Preserves: failing one coordinate test implies failing viability. Breaks: the joint dynamics, and any force of a passing test. The output lists adverse couplings that break upward closure, for which the box only flags. Builds on D1-097 and D7-196; Mathlib's `upperClosure` (`Mathlib/Order/UpperLower/Closure.lean:36`) gives the up-set half. Needed by I8, F9 and the library's `TS c29`.

**P7. Upper envelope over admissible accounts.** Input: a family of admissible accounting conventions and a quantity computed under each. Output: the pointwise maximum, with whether it is attained. Preserves: a negative envelope implies the quantity is negative under every convention. Breaks: the identity of one convention across periods, since the maximizer may change. Needed by the paper's solvency claims, which hold at the most generous convention.

Second tier, each needed by one or two claims and each a standard construction the map may already hold under other words: viability kernel (I8, F3, `TS c22`), common-cause fork (R7, `allen2017-c1`, `jones2008-c1`), separating equilibrium under single crossing (D6, D7), dominance and rent dissipation in a contest (M4, M6), allocation of a shared non-affine cost (I12, F2), replicator dynamics on a type simplex (D4, H5, H11), and a signed accounting comparison of two ledgers on one boundary (G2, G3). The paper would propose them one at a time, when a claim that uses one is ready to link.

## What would settle each

P1 to P3 are definitions plus one theorem each (P2: on an acyclic graph with agreeing paths, the sign of a monotone composition is the product of signs; P3: a cycle's sign is the parity of its negative edges), all writable in Lean without new axioms. P4's total case needs only a link to the declarations above. P5 to P7 are stated in the paper's own terms and would need a reader at Math_Map to judge whether they are general enough to be map entries or belong to the paper alone. That judgment is Math_Map's.
