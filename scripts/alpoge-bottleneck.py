# Role: the reading guide's shared-bottleneck claim (queue job al4) on the text-parse graphs of scripts/leandag.mjs.
# Contract: python3 -I scripts/alpoge-bottleneck.py project-11=<graph> project-zeros=<graph>, either or both, each the
#   out.graph.json that `node scripts/leandag.mjs <mirror>/Arithmetic/project-NN out.json` writes; prints, per project, the target declaration,
#   its reach level, which Statements roots reach it, a shortest path from each final theorem, the declarations it
#   dominates from that theorem, whether that theorem still reaches the target's direct dependencies with the target
#   removed, how much of what lies below the target it dominates, and, given both graphs, the import-closure comparison
#   of the target's file across the two projects. The 13-and-2 split of P/M91195.lean across all projects and the
#   comparison of P/M32970.lean were made by hand from git blob ids and file text, not by this script (al4f).
# Invariant: reads the graph files only; prints names and counts, never Lean source.
import json, sys
from collections import deque
TARGET = "w357961.v810778.w423685"
FINAL = {"project-11": "Statements/AbcInequalityRationals", "project-zeros": "Statements/ExtendedRiemannHypothesis"}
LEVEL = {4: "exact", 3: "narrow", 2: "strict", 1: "mid", 0: "upper", -1: "unreached"}
graphs = {}
for arg in sys.argv[1:]:
    # the project is named on the command line, never guessed from the path (al4f: a folder with -11 in its name
    # mislabelled project-zeros)
    proj, sep, path = arg.partition("=")
    if not sep or proj not in FINAL: sys.exit(f"alpoge-bottleneck: give each graph as project-11=<path> or project-zeros=<path>, not {arg!r}")
    g = json.load(open(path)); graphs[proj] = g
    D = g["decls"]; idx = {d[0]: i for i, d in enumerate(D)}
    E = [set(d[5]) for d in D]
    t = idx.get(TARGET)
    print(f"== {proj}: {len(D)} decls; target {'found' if t is not None else 'MISSING'}")
    if t is None: continue
    print(f"   target kind {D[t][1]}, file {D[t][2]} line {D[t][3]}, reach level {LEVEL[D[t][4]]}, out-edges {len(E[t])}")
    roots = [i for i, d in enumerate(D) if d[2].startswith("Statements/")]
    def reach(seed, banned=None):
        seen = set(); st = list(seed)
        while st:
            i = st.pop()
            if i in seen or i == banned: continue
            seen.add(i); st.extend(E[i])
        return seen
    hit = [D[r][2] + ":" + D[r][0].split(".")[-1] for r in roots if t in reach([r])]
    print(f"   Statements roots: {len(roots)}; roots that reach the target: {len(hit)}")
    for h in sorted(set(x.split(':')[0] for x in hit)): print(f"     {h}")
    finals = [r for r in roots if D[r][2].startswith(FINAL[proj])]
    print(f"   final-theorem roots in {FINAL[proj]}*: {[D[r][0].split('.')[-1] + ' (' + D[r][1] + ')' for r in finals]}")
    for r in finals:
        prev = {r: None}; q = deque([r])
        while q:
            i = q.popleft()
            if i == t: break
            for j in E[i]:
                if j not in prev: prev[j] = i; q.append(j)
        if t not in prev: print(f"   {D[r][0].split('.')[-1]}: does not reach the target"); continue
        p = []; i = t
        while i is not None: p.append(i); i = prev[i]
        print(f"   {D[r][0].split('.')[-1]}: shortest path, {len(p)-1} steps: " + " -> ".join(D[i][0].split('.')[-1] for i in reversed(p)))
        full = reach([r]); without = reach([r], banned=t)
        dominated = full - without
        deps = E[t]
        print(f"   from it: reaches {len(full)}; with the target removed reaches {len(without)}; dominated by the target {len(dominated)} (target included)")
        print(f"   target's direct dependencies still reached without it: {len(deps & without)} of {len(deps)}")
        below = reach([t]) - {t}
        print(f"   below the target: {len(below)}; of them dominated by it {len(below & dominated)} ({100 * len(below & dominated) / max(len(below), 1):.0f}%), reached other ways {len(below - dominated)}")
if set(graphs) != set(FINAL): sys.exit(0)  # the closure comparison needs both projects
for proj, g in graphs.items():
    files = g["files"]
    rel = "P/M91195.lean"
    def modrel(m): return m.replace(".", "/") + ".lean"
    seen = set(); st = [rel]
    while st:
        f = st.pop()
        if f in seen or f not in files: continue
        seen.add(f); st.extend(modrel(m) for m in files[f]["imports"])
    g["_closure"] = {f: files[f]["hash"] for f in seen}
a, b = graphs["project-11"]["_closure"], graphs["project-zeros"]["_closure"]
same = [f for f in a if b.get(f) == a[f]]
print(f"== import closure of P/M91195.lean: project-11 {len(a)} files, project-zeros {len(b)} files; same path and hash {len(same)}; paths in both {len(set(a) & set(b))}")
diff = sorted(f for f in set(a) & set(b) if a[f] != b[f])
print(f"   paths in both with different bytes: {len(diff)}" + (": " + ", ".join(diff[:12]) if diff else ""))
