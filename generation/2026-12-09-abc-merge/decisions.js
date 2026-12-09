// Role: the merge's authored decisions for D10 (round ABC-MERGE-001): which entries of ABC-CLAUDE-001 and
//   ABC-ROUTES-001 state the same concept, why, the order of the merged region, the conflicts this merge found
//   between paired readings, and the graded whole-or-part reading of each ABC-ROUTES-001 receipt.
// Contract: exports ORDER (the merged region in order: "c:X01" a Claude entry, "g:X01" a ChatGPT entry, or
//   "c:X01+g:X02" a pair), WHY (one line per key of ORDER saying why it is a pair or unique), CONFLICTS (per pair
//   key, a list of { field, note, settledBy? } naming a field the two readings state differently), GRADES (per
//   ABC-ROUTES-001 receipt, by entry id and position, the fields whose claim the window states only in part),
//   LINKS (per Mathlib link carried across a pair, whether it holds on the kept text) and TAGS (the tag
//   unification). Read by generation/2026-12-09-abc-merge/merge.mjs.
// Invariant: data only, authored by the merge session. Ids here are each round's own; the merge renumbers.
"use strict";

// The merged order, topic by topic. A pair is written claude+chatgpt.
const ORDER = [
  // Heights and the height machine
  "g:X01", "c:X01+g:X02", "c:X02+g:X05", "c:X03+g:X03", "g:X04", "c:X04+g:X06", "c:X05+g:X41", "c:X06+g:X42", "g:X43", "c:X07",
  "c:X08+g:X07", "g:X13", "g:X11", "g:X12", "g:X14",
  // The abc statements
  "c:X09+g:X08", "g:X09", "c:X10+g:X58", "g:X28", "c:X11", "c:X12", "c:X13",
  // Vojta
  "c:X14", "c:X15+g:X10", "c:X16+g:X15", "c:X17+g:X16", "g:X18", "c:X18+g:X17", "c:X19", "g:X62", "c:X20+g:X25", "c:X21+g:X26", "g:X27", "c:X22",
  // Belyi, Elkies and consequences
  "c:X23+g:X19", "g:X20", "c:X24+g:X21", "g:X24", "c:X25+g:X22", "c:X26+g:X23", "g:X40", "c:X27+g:X59", "c:X28", "c:X29",
  // Frey, Szpiro and the modular routes
  "c:X30+g:X29", "g:X30", "c:X31+g:X31", "g:X32", "c:X32+g:X33", "c:X33+g:X34", "c:X34", "c:X35", "g:X35", "g:X36", "c:X36+g:X37", "c:X37+g:X39", "c:X38", "g:X38", "c:X39",
  // Arakelov and Bogomolov-Miyaoka-Yau
  "c:X40+g:X44", "c:X41", "c:X42", "c:X43+g:X45", "g:X61", "c:X44", "c:X45",
  // Linear forms in logarithms
  "c:X46+g:X46", "c:X47", "c:X48", "g:X47", "c:X49+g:X48", "c:X50+g:X49", "c:X51+g:X50", "c:X52", "c:X53+g:X51",
  // Inter-universal Teichmuller theory
  "c:X54+g:X52", "c:X55", "c:X56", "c:X57+g:X53",
  // Failed and open routes
  "c:X58", "c:X59", "c:X60", "c:X61+g:X57",
  // The function-field analogue
  "c:X62+g:X54", "c:X63+g:X55", "c:X64+g:X56", "c:X65", "c:X66+g:X60",
];

const WHY = {
  "g:X01": "The product formula as an entry of its own; Claude's round uses it inside the Weil height (X01) without an entry for it.",
  "c:X01+g:X02": "Both define the absolute logarithmic Weil height of a projective point over a number field.",
  "c:X02+g:X05": "Both state Northcott: finitely many points of bounded height and bounded degree.",
  "c:X03+g:X03": "Both state the Weil height machine: line bundles to heights modulo bounded functions.",
  "g:X04": "Functoriality of heights under pullback as its own entry; Claude's X03 folds it into the height machine's statement.",
  "c:X04+g:X06": "Both state the Neron-Tate canonical height on an abelian variety.",
  "c:X05+g:X41": "Both define the Faltings height as the Arakelov degree of the metrized Hodge bundle.",
  "c:X06+g:X42": "Both state Arakelov's intersection pairing on arithmetic surfaces.",
  "g:X43": "Arakelov adjunction for a section; Claude's round has no entry for it.",
  "c:X07": "Gillet-Soule higher-dimensional intersection theory; the ChatGPT round stays on surfaces.",
  "c:X08+g:X07": "Both define the radical rad(n) as the product of the distinct primes dividing n; Claude's entry adds its counting-function form on P^1.",
  "g:X13": "The level-one truncated counting function for any divisor; Claude's X08 states only its P^1 instance, so this is kept apart.",
  "g:X11": "Local Weil functions and the identity h = m + N; Claude's round has no entry for it.",
  "g:X12": "The log-canonical height h_(K+D); Claude's round has no entry for it.",
  "g:X14": "The discriminant term d_k(P); Claude's X10 uses it inside a statement without an entry.",
  "c:X09+g:X08": "Both state the Masser-Oesterle abc conjecture over Q.",
  "g:X09": "abc over a fixed number field without a discriminant term; Claude's X10 is the bounded-degree form with the discriminant (paired with ChatGPT X58).",
  "c:X10+g:X58": "Both state abc over number fields of bounded degree with the field discriminant as an explicit term (Vojta 1998).",
  "g:X28": "Effective abc as a conjecture of its own; Claude's round names effectivity only inside implications.",
  "c:X11": "The Stewart-Tijdeman lower bound (infinitely many triples beyond rad times a growing factor); the ChatGPT round has no lower bound.",
  "c:X12": "The Robert-Stewart-Tenenbaum refinement; absent from the ChatGPT round.",
  "c:X13": "Ellenberg's congruence abc implies abc; absent from the ChatGPT round.",
  "c:X14": "Nevanlinna's main theorems; the ChatGPT round folds them into its dictionary entry X10.",
  "c:X15+g:X10": "Both state Vojta's dictionary between Nevanlinna theory and Diophantine approximation.",
  "c:X16+g:X15": "Both state Vojta's main conjecture.",
  "c:X17+g:X16": "Both state Vojta's conjecture with truncated counting functions for points of bounded degree.",
  "g:X18": "Vojta's Theorem 3.1, the ordinary conjecture implies the truncated one; Claude's round records this only as a relation.",
  "c:X18+g:X17": "Both state that abc is Vojta's truncated inequality on P^1 for 0 + 1 + infinity.",
  "c:X19": "van Frankenhuijsen's converse, abc implies Vojta for curves; absent from the ChatGPT round.",
  "g:X62": "Yasufuku's restricted abc from Vojta on blowups of P^2; absent from Claude's round.",
  "c:X20+g:X25": "Both state Roth's theorem.",
  "c:X21+g:X26": "Both state that abc implies Roth; the effective clause of Claude's entry is ChatGPT X27, kept apart.",
  "g:X27": "Effective abc implies effective Roth as its own entry; Claude's X21 states it in one clause.",
  "c:X22": "Schmidt's subspace theorem as Vojta for hyperplanes; absent from the ChatGPT round.",
  "c:X23+g:X19": "Both state Belyi's theorem.",
  "g:X20": "The reduced Belyi pullback and its log degree, the step of Elkies's proof; Claude's X24 has it only inside a proof sketch.",
  "c:X24+g:X21": "Both state Elkies's implication from abc to Mordell; the effective clause of Claude's entry is ChatGPT X24, kept apart.",
  "g:X24": "Effective abc implies effective Mordell as its own entry; Claude's X24 states it in one clause.",
  "c:X25+g:X22": "Both state Faltings's theorem.",
  "c:X26+g:X23": "Both state effective Mordell as open.",
  "g:X40": "Szpiro's small points conjecture implies effective Mordell; absent from Claude's round.",
  "c:X27+g:X59": "Both state that (effective) abc implies effective Siegel (Surroca).",
  "c:X28": "Granville-Stark, uniform abc implies no Siegel zeros; absent from the ChatGPT round.",
  "c:X29": "abc implies Fermat for large exponents; absent from the ChatGPT round.",
  "c:X30+g:X29": "Both define the Frey curve of an abc triple.",
  "g:X30": "The Frey curve's conductor and multiplicative reduction as their own entry; Claude's X30 states them inside the curve's statement.",
  "c:X31+g:X31": "Both state Szpiro's conjecture.",
  "g:X32": "The modified Szpiro conjecture as a conjecture of its own; Claude's X32 states it only inside its equivalence with abc.",
  "c:X32+g:X33": "Both state Oesterle's equivalence of the modified Szpiro conjecture with abc.",
  "c:X33+g:X34": "Both state what classical Szpiro gives toward abc through Frey curves, an abc inequality with a weaker exponent.",
  "c:X34": "Szpiro's inequality over function fields; absent from the ChatGPT round.",
  "c:X35": "The hyperelliptic Szpiro inequality (Bogomolov-Katzarkov-Pantev); absent from the ChatGPT round.",
  "g:X35": "Modular parametrization and the modular degree, defined; Claude's round has no definition entry.",
  "g:X36": "The modular degree conjecture as a conjecture of its own; Claude's X36 states it inside the route.",
  "c:X36+g:X37": "Both state the link from a modular degree bound through the Faltings height to Szpiro.",
  "c:X37+g:X39": "Both state the Faltings height bound h_F(E) <= (1/2 + epsilon) log N_E as a route to Szpiro and abc.",
  "c:X38": "Murty-Pasten unconditional bounds from modular forms; absent from the ChatGPT round.",
  "g:X38": "Pasten's Shimura-curve route over totally real fields; absent from Claude's round.",
  "c:X39": "The Frey-Serre-Ribet route to Fermat; absent from the ChatGPT round.",
  "c:X40+g:X44": "Both state the geometric Bogomolov-Miyaoka-Yau inequality.",
  "c:X41": "BMY fails in positive characteristic; absent from the ChatGPT round.",
  "c:X42": "Parshin's implication from arithmetic BMY to effective Mordell and Szpiro; absent from the ChatGPT round.",
  "c:X43+g:X45": "Both state the arithmetic BMY inequality as an open route.",
  "g:X61": "Nakashima-Takeda's arithmetic Miyaoka-Yau comparison with its norm term; absent from Claude's round.",
  "c:X44": "Effective Mordell over function fields; absent from the ChatGPT round.",
  "c:X45": "Vojta's proof of Mordell by Diophantine approximation; absent from the ChatGPT round.",
  "c:X46+g:X46": "Both state Baker's lower bound for linear forms in logarithms.",
  "c:X47": "The Baker-Wustholz explicit bound; the ChatGPT round cites it inside X46's receipt but has no entry.",
  "c:X48": "Yu's p-adic linear forms; absent from the ChatGPT round.",
  "g:X47": "Effective bounds for the S-unit equation; absent from Claude's round.",
  "c:X49+g:X48": "Both state the Stewart-Tijdeman upper bound.",
  "c:X50+g:X49": "Both state the Stewart-Yu 1991 bound.",
  "c:X51+g:X50": "Both state the Stewart-Yu 2001 bound.",
  "c:X52": "Baker's explicit abc conjecture; absent from the ChatGPT round.",
  "c:X53+g:X51": "Both record why linear forms in logarithms stop short of abc.",
  "c:X54+g:X52": "Both record inter-universal Teichmuller theory as a disputed route.",
  "c:X55": "The reduction to elliptic curves in general position; absent from the ChatGPT round.",
  "c:X56": "IUT III Corollary 3.12 as an entry of its own; the ChatGPT round cites it inside X52 and X53.",
  "c:X57+g:X53": "Both record the Scholze-Stix objection and Mochizuki's response.",
  "c:X58": "Szpiro's 2007 claimed proof, failed; absent from the ChatGPT round.",
  "c:X59": "The truncation gap (generated obstruction); absent from the ChatGPT round.",
  "c:X60": "The modular-degree route blocked by the known degree bounds (generated obstruction); absent from the ChatGPT round.",
  "c:X61+g:X57": "Both record why the function-field derivation proof does not transfer to number fields.",
  "c:X62+g:X54": "Both state the Mason-Stothers theorem.",
  "c:X63+g:X55": "Both state the Wronskian proof of Mason-Stothers.",
  "c:X64+g:X56": "Both state the characteristic p exception, t^p + 1 = (t + 1)^p.",
  "c:X65": "Fermat for polynomials; absent from the ChatGPT round.",
  "c:X66+g:X60": "Both state the function-field abc for curves as a degree bound by 2g - 2 plus the points over 0, 1 and infinity.",
};

// Fields the two readings of a pair state differently in substance (a different claim, not a paraphrase). A
// conflicted field is unchecked unless settledBy names the receipt that settles it. Field names are the merged
// entry's: statement, hypotheses, status, description, input, output, preserved, broken.
const CONFLICTS = {
  "c:X10+g:X58": [{ field: "statement", note: "The form of the inequality differs: Claude's reading puts the discriminant inside the factor (1 + epsilon), as h <= (1 + epsilon)(N^(1) + d(k)) + C, with d(k) the logarithmic root discriminant of the field; ChatGPT's reads h <= N^(1) + d_Q(t) + epsilon h + O(1), with the discriminant term of the point outside it. Neither round receipts the displayed formula whole." }],
  "c:X15+g:X10": [{ field: "status", note: "Claude's round grades the dictionary a heuristic (a translation table, each translated statement proved or conjectured on its own); ChatGPT's grades it a theorem (the paired First Main Theorem identities). No receipt in either round states the dictionary's status." }],
  "c:X21+g:X26": [{ field: "hypotheses", note: "Claude's round assumes abc over the number field generated by alpha (marked recalled); ChatGPT's assumes rational abc only, through a radical bound for binary forms. The receipt kept (Baek-Lee, on status) says Roth follows from abc and does not say which form." }],
  "c:X33+g:X34": [
    { field: "statement", note: "The exponent differs: Claude's round says classical Szpiro gives abc with exponent 6/5 + epsilon (Oesterle, recalled; its Wikipedia window attributes the bound rad(abc)^(1.2 + epsilon) to the modified Szpiro conjecture, not to the classical one); ChatGPT's derives exponent 3/2 + epsilon/4 for c by the direct comparison on Frey curves. The merge fetched von Kanel 2013, Pasten 2017, Barrios 2020 and Pasten-Sepulveda 2024 (all before the cutoff) to settle it; none states either exponent." },
    { field: "status", note: "Claude's round grades the implication a theorem; ChatGPT's grades the route blocked (the direct comparison loses the exponent). The two may describe the same fact from two sides; no receipt settles it." }],
  "c:X37+g:X39": [
    { field: "statement", note: "What the bound h_F(E) <= (1/2 + epsilon) log N_E gives differs: Claude's round says it is equivalent to Szpiro's conjecture (form recalled); ChatGPT's says it would yield sharp abc through the modified Szpiro height. No receipt in either round." },
    { field: "status", note: "Claude's round grades the bound a conjecture; ChatGPT's grades the route open. No receipt settles it." }],
  "c:X53+g:X51": [{ field: "status", note: "Claude's round grades the entry an obstruction (the entry names what blocks the route); ChatGPT's grades it blocked (the route stops here). The two explanations differ in emphasis (the product of logarithmic heights; the dependence of the constant on S) and agree that the bound stays exponential. No receipt states the status." }],
  "c:X61+g:X57": [{ field: "status", note: "Claude's round grades the entry an obstruction; ChatGPT's grades it blocked. Both readings are inferred; neither round receipts the impossibility." }],
};

// The merge's whole-or-part reading of ABC-ROUTES-001's receipts. That round raised a field to sourced on any
// receipt naming it; this merge applies ABC-CLAUDE-001's rule (sourced only by receipts that together state the
// whole field). Listed here: receipt (entry id, position in its list) and the fields its window states only in
// part, with why. Every other ABC-ROUTES-001 receipt was read as stating its fields whole.
const PART = [
  ["X01", 0, ["output"], "the window states deg(f) = 0 by the product formula; reading it as the sum of local logarithms needs the definition of deg, outside the window"],
  ["X02", 0, ["output"], "the window states the case n = 2 (a point on the line x0 + x1 + x2 = 0), not every n"],
  ["X15", 0, ["input"], "the window lacks the finite set S of places"],
  ["X17", 1, ["output"], "the window states (1 - epsilon) h(P) <= N^(1)(D, P) + O(1); the log c and log rad(abc) form needs the dictionary h = log c, N^(1) = log rad(abc)"],
  ["X35", 0, ["output"], "the window defines the modular degree as an integer; the clause on the optimal curve is not in it"],
  ["X37", 1, ["output"], "the window gives log Delta_E <= 12 h(E) + 16; the bound h_F <= (1/2) log deg + 9 is in the other window"],
  ["X37", 2, ["output"], "the extracted text of (3.3) drops the factor 1/2 in front of log delta"],
  ["X53", 0, ["description"], "the window locates the gap at Corollary 3.12; 'at the comparison of log-volume quantities' is not in it"],
  ["X62", 0, ["broken"], "the window breaks off at 'as S is'; the need for uniform constants is not stated in it"],
];

// Mathlib links (mapfill/formal.js) carried across a pair whose kept text came from the other side: whether the
// link's match grade still holds on the kept field. Keyed "side:id field decl".
const LINKS = {
  "c:X01 output Height.logHeight": { holds: true, why: "the kept output (ChatGPT's) evaluates the height for primitive integer coordinates; Mathlib's tuple height stays related to it, as to the reading it was judged against." },
  "c:X02 output NumberField.finite_setOfPred_logHeight\u2081_le": { holds: true, why: "the kept output (ChatGPT's) is the finite set of bounded height and degree; Mathlib's finiteness inside one number field stays a special case, as both rounds graded it." },
  "g:X06 input WeierstrassCurve.Affine.Point.naiveHeight_eq_logHeight": { holds: true, why: "the kept input (Claude's) names an abelian variety with a symmetric line bundle; on an elliptic curve the naive height Mathlib identifies is the input to the canonical height, an ingredient as before." },
  "c:X08 statement Nat.radical_eq_prod_primeFactors": { holds: true, match: "special", why: "the kept statement (ChatGPT's description) defines rad(n) for nonzero integers n; the natural-number declaration covers positive n only, so the link is special, not exact (the integer declaration, ChatGPT's link, is on the description)." },
  "c:X62 description Polynomial.abc": { holds: true, why: "the kept description (ChatGPT's) states Mathlib's declaration: a + b + c = 0, nonzero, pairwise coprime (Mathlib's a coprime to b, the same given the sum), either all derivatives vanish or the maximum degree is below deg rad(abc), Mathlib's degree plus one at most deg rad for each. Exact and whole, as Claude's round graded it on its own description." },
  "c:X62 statement Polynomial.abc": { holds: true, match: "exact", whole: true, why: "the kept statement is ChatGPT's description, the same text the description link holds on; there Mathlib states it exactly and whole, without the sign change Claude's statement needed." },
  "c:X63 statement Polynomial.wronskian": { holds: true, why: "the kept statement (ChatGPT's description) turns on the common Wronskian; Mathlib's definition stays an ingredient." },
};

// The Mathlib links each round made at the pin 380f2aa, as its branch's mapfill/formal.js had them (ids are the
// round's own). The merge renumbers them and writes them through mapfill/d10-abc.js.
const L = (side, id, field, decl, file, match, note, whole) => ({ side, id, field, decl, file, match, note, ...(whole ? { whole: true } : {}) });
const MATHLIB = [
  L("c", "X62", "description", "Polynomial.abc", "Mathlib/NumberTheory/FLT/MasonStothers.lean", "exact", "Mason-Stothers over a field, in Mathlib's form: a + b + c = 0, a coprime to b, all nonzero; either each degree plus one is at most the degree of rad(abc), or all three derivatives vanish. The entry's description restates this declaration.", true),
  L("c", "X62", "statement", "Polynomial.abc", "Mathlib/NumberTheory/FLT/MasonStothers.lean", "general", "The statement's form (a + b = c, max degree at most deg rad - 1, not all derivatives zero) follows from Mathlib's by replacing c with -c; the sign change is not a Mathlib declaration."),
  L("c", "X65", "statement", "Polynomial.flt", "Mathlib/NumberTheory/FLT/Polynomial.lean", "exact", "Fermat for polynomials: n >= 3, n nonzero in k, a, b, c nonzero, a coprime to b, a^n + b^n = c^n gives natDegree zero for all three. The entry's statement restates this declaration.", true),
  L("c", "X01", "output", "Height.logHeight", "Mathlib/NumberTheory/Height/Basic.lean", "related", "Mathlib's logarithmic height of a tuple over a field with admissible absolute values: the relative (not absolute, degree-normalized) Weil height of the point the tuple represents."),
  L("c", "X02", "output", "NumberField.finite_setOfPred_logHeight\u2081_le", "Mathlib/NumberTheory/Height/NumberField.lean", "special", "Northcott inside one number field K: finitely many elements of K of bounded height. The entry's statement over all fields of bounded degree is not in Mathlib at the pin."),
  L("c", "X04", "description", "WeierstrassCurve.Affine.approx_parallelogram_law", "Mathlib/NumberTheory/Height/EllipticCurve.lean", "ingredient", "The naive height on an elliptic curve satisfies the parallelogram law up to a bounded error: the input to Tate's limit. The canonical height itself is not in Mathlib at the pin."),
  L("c", "X08", "statement", "Nat.radical_eq_prod_primeFactors", "Mathlib/RingTheory/Radical/NatInt.lean", "exact", "rad(n) is the product of the distinct primes dividing n: the statement's first sentence. Its counting-function form is not in Mathlib."),
  L("c", "X20", "description", "Liouville.exists_pos_real_of_irrational_root", "Mathlib/NumberTheory/Transcendental/Liouville/Basic.lean", "related", "Liouville's inequality: an irrational root of a degree-d integer polynomial has approximation exponent at most d. Roth's exponent 2 is not in Mathlib at the pin."),
  L("c", "X63", "statement", "Polynomial.wronskian", "Mathlib/RingTheory/Polynomial/Wronskian.lean", "ingredient", "The Wronskian a b' - a' b, the object Snyder's proof turns on."),
  L("g", "X02", "description", "Projectivization.logHeight_mk", "Mathlib/NumberTheory/Height/Projectivization.lean", "ingredient", "The projective height equals the tuple height of a representative. The entry also specifies absolute normalization over number fields."),
  L("g", "X02", "output", "Rat.logHeight_eq_max_abs_of_gcd_eq_one", "Mathlib/NumberTheory/Height/NumberField.lean", "exact", "For a nonzero primitive integer tuple, the logarithmic height is the logarithm of the maximum absolute coordinate."),
  L("g", "X05", "output", "NumberField.finite_setOfPred_logHeight\u2081_le", "Mathlib/NumberTheory/Height/NumberField.lean", "special", "Height sublevel sets in a fixed number field are finite. The entry also allows varying fields of bounded degree and ample heights on projective varieties."),
  L("g", "X06", "input", "WeierstrassCurve.Affine.Point.naiveHeight_eq_logHeight", "Mathlib/NumberTheory/Height/EllipticCurve.lean", "ingredient", "Identifies the naive height on an elliptic curve with the projective height of the x-coordinate. The canonical height requires the additional limiting construction."),
  L("g", "X07", "description", "Int.radical_eq_prod_primeFactors", "Mathlib/RingTheory/Radical/NatInt.lean", "exact", "The integer radical is the product of the primes dividing the absolute value."),
  L("g", "X54", "description", "Polynomial.abc", "Mathlib/NumberTheory/FLT/MasonStothers.lean", "exact", "The three strict degree inequalities are equivalent to the maximum-degree bound. With a+b+c=0, coprimality of a and b implies pairwise coprimality."),
];

// Tags: the two rounds' D10 tags, unified. ChatGPT's effectivity is Claude's effective; the three tags both
// defined (height, approximation, obstruction) keep Claude's definition, with ChatGPT's recorded in record.md.
const TAG_RENAME = { effectivity: "effective" };

module.exports = { ORDER, WHY, CONFLICTS, PART, LINKS, TAG_RENAME, MATHLIB };
