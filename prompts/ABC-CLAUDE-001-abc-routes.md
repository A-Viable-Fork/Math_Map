# Routes to the abc conjecture (ABC-CLAUDE-001)

**Date:** 2026-12-09
**Given to:** two runners, each on its own branch (`claude/abc-routes`, `chatgpt/abc-routes`); this file records the prompt as the claude runner received it. The other branch was not read.
**Round:** `generation/2026-12-09-abc-claude-001`

---

Work in A-Viable-Fork/Math_Map on a new branch named <runner>/abc-routes off its default branch, where <runner> is claude or chatgpt as fits the tool running this prompt. Another session answers the same prompt on the other branch; do not read or touch it. Do not open a pull request. Follow Math_Map's CLAUDE.md and its README sections "Trust tiers", "Evidence per claim", "Generation" and "Audit": this is a generation round, every entry at the generated tier with each field's claim unchecked unless you land a receipt. Run its check-all before every commit.

Hard rule: author from the literature as it stood before 2026-12-07. Do not search for, open or use anything about the 2026-12-07 announcement of proofs of abc, Vojta, effective Mordell or related results, or about its authors' recent work. If a search result touches it, do not open it, and record that it appeared. State this rule and that you kept it at the top of your report.

Author a region of the known routes to the abc conjecture and their ingredients, 40 to 80 entries in Math_Map's entry format, under a new domain or subdomain as its README prescribes for a new region. Cover at least:
- heights on projective varieties and number fields, Weil and Néron-Tate heights, the height machine;
- Vojta's dictionary between Nevanlinna theory and Diophantine approximation, and Vojta's main conjecture, and how abc follows from it;
- Belyi maps and Elkies's derivation of Mordell from abc; abc implies Roth and the effective forms;
- Frey curves, Szpiro's conjecture and its equivalence with abc, modular degree and Faltings height routes;
- Arakelov intersection theory on arithmetic surfaces and the arithmetic Bogomolov-Miyaoka-Yau route;
- linear forms in logarithms (Baker) and the effective bounds of Stewart and Tijdeman and of Stewart and Yu;
- Mochizuki's inter-universal Teichmüller theory as a disputed route, with the Scholze-Stix objection, stated neutrally;
- the routes recorded as failed or open, each with what blocks it;
- the function-field analogue (Mason-Stothers) and why its proof does not transfer.

Each entry carries its statement, hypotheses, the known status (theorem, conjecture, disputed), its relations to other entries, and receipts where you can land them: a paper by DOI or arXiv id, at the page or section, verified to exist. A field you cannot receipt stays unchecked; never cite from memory without saying so. Link Mathlib declarations only where they exist at the Mathlib pin Math_Map uses.

Finish with a report at docs/rounds/<date>_abc_routes_<runner>.md (or where Math_Map keeps round reports): your runner, entry count, receipts landed, the coverage list above checked off, the hard rule kept, and the cost. Commit and push.
