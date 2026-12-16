---
Kind: expression
Author: an agent session (Duet A), on the operator's commission
Commission: coordination queue job al2 on A-Viable-Fork/Repo-Infrastructure, branch coordination (origin: the Math_Map project, the operator's yes of 2026-12-15 to the proposed split; component: domain-kernels)
Date: 2026-12-15
---

# Generation: an outline for a new region holding the Alpöge statements outside the abc routes

## Reaching for

On 2026-12-07 Alpöge published 41 Lean statements, and on 2026-12-12 Lean proofs of all 41 were sent to Sutherland, who reports that every check that finished accepts them with Lean's three standard axioms only, and that whether each statement says what is intended is not settled. Some of the 41 are forms of conjectures the abc routes region (D10) already holds. The rest belong to no region of the map. This record proposes an outline for a region that holds them: one entry per statement file, with the project it is proved in, the conjecture's standing in the literature as it stood before 2026-12-07, and a second claimed route where OpenAI's manuscripts of 2026-12-12 claim the same conjecture.

Nothing here is map data. Every entry is a proposal at generated tier. No Lean source is copied: the proofs carry no licence, so only statement file names appear.

## Seeds

- The statement files under `src/Statements/` in each of the 15 projects of the unofficial mirror `github.com/Deicyde/alpoge-dec14` at commit `e4d4ff2f`, which says it is an unmodified copy of the tarballs on Sutherland's page. A statement file here is a file in that folder whose name does not end in `Proved`, `Proved` followed by capital letters, or `Definitions`. That gives 53 files and 41 distinct names, matching the 41 published statements; 9 names occur in more than one project.
- The entries of the abc routes region (D10) in `map.json` on main at `1c001d6`, read by name.
- `history.md` of `github.com/openai/math` at `d8a83e9`, section "December 12, 2026" (twelve manuscripts).
- The literature standing of each conjecture is recalled, not read in this job. Each source below is named so the checker can open it; none was opened here.

## The split

The criterion: a statement fits D10 directly when D10 holds an entry for that conjecture itself or for its effective or sharp form. By that criterion 19 names fit D10 and 22 need the new region. This split is this record's own reading. It was made before the Math_Map seating draft was available and has not been compared with it; queue job al5 compares the split with Rubinstein's grouping.

Fit D10 directly (19), with the D10 entry each matches, in plain words:

| Statement file | Project | D10 entry it matches |
|---|---|---|
| AbcInequalityRationals | project-11 | the Masser-Oesterlé abc conjecture (X16), effective abc (X19) |
| AbcInequalityFields | project-13 | number-field abc (X17), abc with the discriminant term (X18) |
| AbcInequalityRelative | project-02, project-13 | abc over number fields with the discriminant term (X18) |
| SzpiroConjecture | project-05, project-10 | Szpiro's conjecture (X47) |
| SzpiroConjectureSharp | project-01, project-10 | Szpiro's conjecture (X47), the Faltings height form of Szpiro (X56) |
| HeightConjecture | project-03 | the modified Szpiro height conjecture (X48), the Faltings height (X07); a boundary case |
| VojtaConjecture | project-06 | Vojta's main conjecture (X25), Vojta's truncated conjecture (X26) |
| EffectiveRoth | project-11 | Roth's theorem (X31), conditional effective Roth (X33) |
| EffectiveRidout | project-03 | Roth's theorem (X31), as its p-adic form |
| EffectiveSubspace | project-11 | the Schmidt subspace theorem as Vojta for hyperplanes (X34) |
| EffectiveMordell | project-03 | effective Mordell (X40) |
| EffectiveMordellSharp | project-03, project-06 | effective Mordell (X40) |
| SharpMordellConjecture | project-02 | Mordell-Faltings finiteness (X39), effective Mordell (X40) |
| MordellPlaneCurves | project-11 | Mordell-Faltings finiteness (X39), effective Mordell (X40) |
| UniformMordellCount | project-08 | Mordell-Faltings finiteness (X39), as a uniform count; a boundary case |
| UniformMordellCountSharp | project-03, project-08 | as UniformMordellCount; a boundary case |
| BogomolovMiyaokaYau | project-02 | the Bogomolov-Miyaoka-Yau inequality (X60), the arithmetic BMY route (X63) |
| EffectiveShafarevich | project-02 | Parshin's implication from arithmetic BMY to effective Mordell and Szpiro (X62), through the Shafarevich conjecture for curves; a boundary case |
| FourTermEquation | project-12 | effective bounds for the S-unit equation (X70); a boundary case |

The five boundary cases fit D10 through an entry that is a neighbour rather than the conjecture itself. If the operator draws the line tighter, they move to the new region and the count becomes 14 and 27.

## Candidates: the new region (22 entries)

Standing is as of the literature before 2026-12-07. "Second route" names an OpenAI manuscript of 2026-12-12 that claims the same conjecture; none of those claims has been checked outside OpenAI.

| # | Statement file | Project | Standing in the literature, with a source to open | Second claimed route |
|---|---|---|---|---|
| 1 | ExtendedRiemannHypothesis | project-zeros | Open for Dedekind zeta functions in general. The Riemann hypothesis case was claimed with a Lean proof by Alpöge in November 2026. Source: Bombieri, "Problems of the Millennium: the Riemann Hypothesis", Clay Mathematics Institute; the Lean community blog post on the Riemann hypothesis, leanprover-community.github.io/blog/posts/riemann-hypothesis/ | "The extended Riemann hypothesis for Dedekind zeta functions" (family 384) |
| 2 | ArtinHolomorphy | project-zeros | Open in general. Brauer proved Artin L-functions meromorphic; holomorphy is known for monomial representations and for many two-dimensional cases through modularity. Source: Brauer, "On Artin's L-series with general group characters", Annals of Mathematics 48 (1947) | none |
| 3 | DedekindConjecture | project-zeros | Open in general. Known when the extension is Galois (Aramata, Brauer) and when its normal closure is solvable (Uchida; van der Waall, 1975). Source: Uchida, "On Dedekind's zeta-function", Tohoku Mathematical Journal 27 (1975) | none |
| 4 | ZilberPinkConjecture | project-zilber-pink | Open. Special cases proved, among them André-Oort (Pila, Shankar and Tsimerman). Source: Pila, "Point-Counting and the Zilber-Pink Conjecture", Cambridge University Press (2022) | "Effective Zilber-Pink for mixed Shimura varieties" (family 383); covers the mixed Shimura setting, so the overlap is partial |
| 5 | ZilberPinkHeights | project-zilber-pink | The bounded height form is open in general; known for curves and some higher-dimensional cases. Source: Habegger, "On the bounded height conjecture", International Mathematics Research Notices (2009) | as entry 4, partial |
| 6 | BombieriLangConjecture | project-01, project-05 | Open in dimension above one. Curves: Faltings; subvarieties of abelian varieties: Faltings (1991). Source: Lang, "Hyperbolicity and Diophantine analysis", Bulletin of the AMS 14 (1986) | "Vojta's conjecture and strong Bombieri-Lang" (family 383) |
| 7 | BombieriLangHeights | project-04, project-05, project-09 | Open; a height form of entry 6. Source: as entry 6 | as entry 6 |
| 8 | BombieriLangHypersurface | project-04 | Open; entry 6 for hypersurfaces. Source: as entry 6 | as entry 6, if the manuscript's hypersurface case matches; not checked |
| 9 | UniformBombieriLang | project-04 | Open. Caporaso, Harris and Mazur proved that Bombieri-Lang implies a uniform bound on rational points of curves. Source: Caporaso, Harris and Mazur, "Uniformity of rational points", Journal of the AMS 10 (1997) | as entry 6, as an application; not checked |
| 10 | LangSilvermanConjecture | project-01 | Open in general. Known for elliptic curves with integral j-invariant and for bounded Szpiro ratio (Hindry and Silverman). Source: Hindry and Silverman, "The canonical height and integral points on elliptic curves", Inventiones Mathematicae 93 (1988) | none |
| 11 | TorsionConjecture | project-01 | Elliptic curves: proved (Mazur over the rationals, Merel over number fields). Abelian varieties of higher dimension: open. Source: Merel, "Bornes pour la torsion des courbes elliptiques sur les corps de nombres", Inventiones Mathematicae 124 (1996) | none |
| 12 | ShafarevichVarieties | project-01 | Proved for curves and abelian varieties (Faltings 1983); partial results for other families, among them Lawrence and Venkatesh. Source: Lawrence and Venkatesh, "Diophantine problems and p-adic period mappings", Inventiones Mathematicae 221 (2020) | none |
| 13 | SerreUniformityQuestion | project-04, project-06, project-07, project-08 | Open. Known for Borel subgroups (Mazur) and normalizers of split Cartan subgroups (Bilu, Parent and Rebolledo); the non-split Cartan case remains. Source: Bilu, Parent and Rebolledo, "Rational points on X0+(p^r)", Annales de l'Institut Fourier 63 (2013) | none |
| 14 | ErdosSzemeredi | project-03 | Open; the best exponents fall short of 2. Source: Erdős and Szemerédi, "On sums and products of integers" (1983) | none |
| 15 | FueterPolyaConjecture | project-05, project-07 | Open in general; proved for polynomials of degree at most 4 (Lew and Rosenberg). Source: Lew and Rosenberg, "Polynomial indexing of integer lattice-points I", Journal of Number Theory 10 (1978) | none |
| 16 | FueterPolyaExplicit | project-03 | Not determined in this pass: its statement does not read as a form of entry 15 at a first look, and the name alone does not say which result it is | none known |
| 17 | SkolemProblem | project-03 | Open; decidable for recurrences of order at most 4. Source: Ouaknine and Worrell, "On linear recurrence sequences and loop termination", ACM SIGLOG News (2015) | none |
| 18 | SkolemPositivity | project-03 | Open; decidable up to order 5. Source: as entry 17 | none |
| 19 | PolynomialValues | project-07 | Not determined in this pass: the statement concerns how few values a binary polynomial bounded below takes, in a Landau form, and which named conjecture it states is not settled here | none known |
| 20 | ClassGroupsAndFields | project-11 | Open: upper bounds of Malle type for counting number fields and bounds for torsion in class groups. Source: Ellenberg and Venkatesh, "Reflection principles and bounds for class group torsion", International Mathematics Research Notices (2007) | none |
| 21 | EffectiveFaltings | project-02 | Faltings proved finiteness off translates of abelian subvarieties (1991), ineffectively; an effective form is open. Source: Faltings, "Diophantine approximation on abelian varieties", Annals of Mathematics 133 (1991) | none |
| 22 | EffectiveFaltingsCosets | project-05 | as entry 21 | none |

## Against the obvious

The obvious outline would seat every statement by its name. This one seats by the region the map already has, so the line between D10 and the new region follows D10's entries, and the five boundary cases are named instead of hidden. The obvious outline would also take Sutherland's "all 41 pass" as a new status; here every entry stays a proposal, and the status the Math_Map project proposed ("kernel-checked, unpublished, fidelity unsettled") is left for the operator to rule.

## Handoff

| Candidate | To | As | What would kill it |
|---|---|---|---|
| The 19 and 22 split | queue job al5 and the operator | proposal | a statement whose own text puts it on the other side, or a ruling that draws the line elsewhere |
| Each of the 22 entries | the checker | proposal | a cited source that does not support the standing given, or a statement file name absent from the mirror at `e4d4ff2f` |
| Entries 16 and 19 | the operator or an outside reader | open question | none yet; their standing is not determined |
| Second routes | grading | proposal | a manuscript that, once read, does not claim the conjecture the statement states |
