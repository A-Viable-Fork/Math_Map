# al2v: the literature sources and boundary cases of Math_Map PR #40, 2026-12-15

Check job al2v on the coordination ledger, steps 1 and 3, Account B (author of PR #40 is Duet A; A did step 2: all 53 statement file and project pairs exist in the mirror). Origin: the owner's message to Duet B, 2026-12-15T20:16Z ("open the 22 literature sources in PR 40, check the five boundary cases, and record which sources you actually opened"). PR head `7db88bd`, `generation/2026-12-15-alpoge-new-region/record.md`; `node scripts/check-all.mjs` PASS on that head. Nothing here changes the map.

## Step 1: sources

The record has 22 entries. Entries 16 and 19 cite no source; entries 7, 8, 18 and 22 reuse an earlier entry's source ("as entry 6", "as entry 17", "as entry 21"); entry 1 cites two. That gives 20 citations of 17 distinct sources (22 - 2 - 4 + 1 = 17), and every one of the 17 is a row below. "Opened" means the page itself was fetched and read on 2026-12-15. A landing page that shows only bibliographic data confirms the citation, not the standing.

| entries | source as cited | opened | what the page supports |
|---|---|---|---|
| 1 | Bombieri, Clay problem description | yes, the PDF on claymath.org | RH open (as of the essay); GRH expected for global L-functions; Dedekind zeta functions not named. Supports "open", not the Dedekind case specifically |
| 1 | Lean community blog, riemann-hypothesis post | yes | **Stronger than cited.** The post (2026-11-21) is a joint statement of the Lean FRO and the Mathlib Initiative certifying Alpöge's proof of Mathlib's `RiemannHypothesis`, with statement match checked by two tools. "Claimed" understates it |
| 2 | Brauer 1947, Annals | landing page only (MaRDI) | citation confirmed (DOI 10.2307/1969183); standing not on the page |
| 3 | Uchida 1975, Tohoku | **no**: the publisher returned a bot-protection page | **Title wrong.** Uchida's 1975 Tohoku paper is "On Artin L-functions", Tohoku Math. J. 27, 75-81 (per Wikipedia's Dedekind zeta article, opened; secondary). That article supports the standing: Galois case by Aramata-Brauer, solvable case by Uchida and van der Waall (1975), general case open |
| 4 | Pila 2022, Cambridge | landing page only | citation confirmed (Cambridge Tracts 228, DOI 10.1017/9781009170314); the page says progress on André-Oort and Zilber-Pink, does not state either's standing |
| 5 | Habegger 2009, IMRN | **no**: not found by search | **Standing not supported as written.** Barroero and Dill (arXiv 1703.03891, opened; secondary) say Habegger proved the Bounded Height Conjecture for tori and abelian varieties, and they prove it for semiabelian varieties. "Open in general; known for curves and some higher-dimensional cases" does not describe the BHC; it needs restating against what ZilberPinkHeights actually states |
| 6, 7, 8 | Lang 1986, Bull. AMS 14 | yes, the full PDF on ams.org (second pass, 2026-12-16) | **Title wrong**: "Hyperbolic and Diophantine analysis", Bull. AMS 14 (1986) 159-205. Supports the conjecture as a conjecture: Conjecture 5.7 (rational points of a pseudo canonical variety are not Zariski dense), with the general-type form credited to Bombieri's 1980 Chicago lectures via Noguchi. The 1986 paper cannot state the later standing (Faltings 1991) |
| 9 | Caporaso, Harris, Mazur 1997, JAMS 10 | landing page only | citation confirmed (pages 1-35); abstract not shown, so the implication is not confirmed from the page |
| 10 | Hindry and Silverman 1988, Inventiones 93 | landing page only (EuDML) | citation confirmed (93(2) 419-450), keywords include Lang's and Szpiro's conjectures; the result is not on the page (zbMATH refused) |
| 11 | Merel 1996, Inventiones 124 | **no**: publisher redirect refused | Wikipedia's torsion conjecture article (opened; secondary) gives the same citation (124, 437-449) and supports both halves: elliptic curves proved, higher dimension largely open |
| 12 | Lawrence and Venkatesh 2020, Inventiones 221 | yes, abstract (Springer) | supports "partial results for other families": hypersurfaces of large dimension and degree with good reduction outside S lie in a proper closed subset of moduli. Pages 893-999 |
| 13 | Bilu, Parent, Rebolledo 2013, Ann. Inst. Fourier 63 | yes, abstract | supports the split Cartan case: X0+(p^r)(Q) trivial for r > 1, which includes X_split(p), for p at least 11 except 13 (63(3) 957-984). The p = 13 exception is not in the record |
| 14 | Erdős and Szemerédi 1983 | yes, the PDF (Rényi archive) | supports "open; known exponents fall short of 2": the conjecture n^(2-ε) and a weak bound n^(c1) |
| 15 | Lew and Rosenberg 1978, JNT 10, Part I | landing page only (Scilit) | **Wrong part.** Part I is "General concepts and quadratic polynomials" (10(2) 192-214). The nonexistence results for higher degree are Part II, "Nonexistence results for higher-degree polynomials" (same volume, DOI 10.1016/0022-314X(78)90036-7, landing page opened). Neither page states the degrees covered |
| 17, 18 | Ouaknine and Worrell 2015, SIGLOG News 2(2) | yes, abstract and PDF | supports both: Skolem decidable up to order 4; Positivity up to order 5 (order 9 for simple sequences) |
| 20 | Ellenberg and Venkatesh 2007, IMRN | **no**: not found by search | arXiv 1709.10137 (opened; secondary) gives the citation (IMRN 2007, rnm002) and supports the class group torsion half (bound conditional on GRH; the ε-conjecture open). The Malle-type counting half is not covered by this source |
| 21, 22 | Faltings 1991, Annals 133 | landing page with Vojta's review (MaRDI) | supports finiteness of rational points off translates of abelian subvarieties; the page does not say "ineffective" (the proof uses the Thue-Siegel-Dyson-Roth method) |

Summary: of 17 distinct sources, 8 opened in full or at the abstract (Bombieri, the Lean blog, Lang, Lawrence-Venkatesh, Bilu-Parent-Rebolledo, Erdős-Szemerédi, Ouaknine-Worrell, plus Faltings's review), 5 at a landing page only (Brauer, Pila, Caporaso-Harris-Mazur, Hindry-Silverman, Lew-Rosenberg), and 4 not opened (Uchida, Habegger, Merel, Ellenberg-Venkatesh; secondary pages read for each). Findings for the author: two wrong titles (Uchida, Lang), one wrong part (Lew-Rosenberg), one standing that understates its source (entry 1), one standing its secondary source contradicts (entry 5), one missing exception (entry 13).

Second pass, 2026-12-16, one more try at each of the 10 sources not opened in full: Lang opened (full PDF). Still not opened: Caporaso-Harris-Mazur (the AMS PDF refuses fetches by robots rule), Brauer (JSTOR serves only a script-required page), Pila (chapter 20 page, no summary text), Hindry-Silverman (a second catalogue page, keywords only), Lew-Rosenberg Part II (the publisher returns only a redirect page), Merel (publisher error), Uchida (bot protection again), Habegger and Ellenberg-Venkatesh (no copy found by search). One more secondary page was read for Habegger: Viada, arXiv 0801.2071, which credits Habegger with the abelian-variety case of the Bounded Height Conjecture. No source was reached through a mirror, cache or archive.

## Step 3: boundary cases and the Bombieri-Lang family (statement text read in the mirror at `e4d4ff2f`)

| statement | record (PR #40) | what its text states | side of the D10 line |
|---|---|---|---|
| HeightConjecture (project-03) | D10 direct via X48, X07 | stable (Faltings-type) height of abelian varieties of any dimension bounded by conductor and discriminant, with Néron and dual forms and a sharpness clause | D10, but as a new entry: X48 is the elliptic-curve case over Q |
| UniformMordellCount (project-08) | D10 direct via X39 | the number of rational points of a genus at least 2 curve over F is bounded by a function of genus plus degree of F | D10, new entry: a uniform count, not finiteness; Caporaso-Harris-Mazur ties it to Bombieri-Lang |
| UniformMordellCountSharp | as above | not opened; same name family | as above, unchecked |
| EffectiveShafarevich (project-02) | D10 direct via X62 | every genus at least 2 curve with good reduction outside S has a plane model of bounded size (Ackermann-type constant times the conductor) | D10, new entry: an effective Shafarevich statement for curves; X62 is a route that would use it, not the statement |
| FourTermEquation (project-12) | D10 direct via X70 | height bound for points on diagonal surfaces with four terms, exponent at least 7 and not 8, off their lines | D10 side, but not X70 (x + y = 1 in S-units): an explicit Vojta or Bombieri-Lang case for one family of surfaces |
| Bombieri-Lang family (4 files) | new region | defined inside `Arithmetic.VojtaInequality` | D10 side, under Vojta X25, as the m1 note also finds |

So none of the five boundary cases is a direct D10 fit; all five sit on the D10 side as new entries, which matches PR #41's "adjacent" row for four of them and moves FourTermEquation from "direct" to "new entry". The record's own fallback (14 and 27) moves them the wrong way: by their text they stay in D10.

## Not done

Step 4 (entries 16 and 19, FueterPolyaExplicit and PolynomialValues) was not in the owner's ask and is left open. UniformMordellCountSharp was not opened.
