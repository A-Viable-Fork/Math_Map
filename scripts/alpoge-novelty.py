# Role: first-pass novelty census of the Alpöge projects' own definitions against Mathlib at the proofs' pin.
# Contract: python3 -I scripts/alpoge-novelty.py <mirror Arithmetic dir> <mathlib dir> <graph dir> <out.json>
#   Classifies each strict-reachable def/abbrev of each project (from the scripts/leandag.mjs graphs, out.graph.json per project in <graph dir>) as: built on other project
#   declarations; a thin alias of one Mathlib name; an exact duplicate of a Mathlib def (same normalized type and
#   body); a body-only duplicate (same normalized body, different type text); or an unmatched leaf. Counts are per
#   distinct normalized definition across projects as well as per project.
# Invariant: text comparison only. A match is a lead to read, never a ruling; a miss proves no novelty.
import json, os, re, sys, gzip, hashlib, collections

arith, mathlib, gdir, outp = sys.argv[1:5]
ID = r"(?:«[^»\n]*»|[^\W\d][\w'!?₀-ₜᵢ-ᵪⱼ]*)"
TOK = re.compile(r"(?<![\w'.])@?" + ID + r"(?:\." + ID + r")*")
DEF = re.compile(r"^(?:@\[[^\]]*\]\s*)*(?:(?:private|protected|noncomputable|public|nonrec|partial)\s+)*(def|abbrev)\s+(" + ID + r"(?:\." + ID + r")*)(.*)$")
TOPSTART = re.compile(r"^\S")
BINDER = re.compile(r"[({⦃]\s*((?:" + ID + r"\s+)*" + ID + r")\s*:(?!=)")
FUNB = re.compile(r"(?:fun|λ|∀|∃!?|∑|∏|⨆|⨅|⋃|⋂)\s+([^,=↦]*?)(?:=>|↦|,)")
KEYWORDS = set("fun λ let have show from by if then else match with do at in Type Sort Prop where deriving".split())

def strip_comments(s):
    s = re.sub(r"/-.*?-/", lambda m: "\n" * m.group(0).count("\n"), s, flags=re.S)
    return re.sub(r"--[^\n]*", "", s)

def blocks(text):
    lines = text.split("\n")
    i = 0
    while i < len(lines):
        m = DEF.match(lines[i])
        if not m:
            i += 1; continue
        j = i + 1
        while j < len(lines) and not TOPSTART.match(lines[j]):
            j += 1
        yield i + 1, m.group(1), m.group(2), (m.group(3) + "\n" + "\n".join(lines[i + 1:j]))
        i = j

def normalize(rest):
    # rest = binders and type, then := body (or equation compiler). Locals become positional.
    locals_ = []
    for m in BINDER.finditer(rest):
        locals_ += m.group(1).split()
    for m in FUNB.finditer(rest):
        locals_ += [t for t in re.findall(ID, m.group(1)) if t not in KEYWORDS]
    loc = {}
    for t in locals_:
        if t not in loc: loc[t] = f"v{len(loc)}"
    def rep(m):
        t = m.group(0).lstrip("@")
        if t in loc: return loc[t]
        if t in KEYWORDS: return t
        return t.split(".")[-1]  # globals by last component: open namespaces differ between the two sources
    s = TOK.sub(rep, rest)
    s = re.sub(r"\s+", " ", s).strip()
    if ":=" in s:
        typ, body = s.split(":=", 1)
    else:
        typ, body = s, ""
    return typ.strip(), body.strip()

def h(s): return hashlib.sha1(s.encode()).hexdigest()

# Mathlib index
ml_full, ml_body, ml_names = {}, collections.defaultdict(list), set()
for root, _, fs in os.walk(os.path.join(mathlib, "Mathlib")):
    for f in fs:
        if not f.endswith(".lean"): continue
        p = os.path.join(root, f)
        t = strip_comments(open(p, encoding="utf8").read())
        for ln, kind, name, rest in blocks(t):
            typ, body = normalize(rest)
            rel = os.path.relpath(p, mathlib) + ":" + str(ln)
            if body:
                ml_full.setdefault(h(typ + "|" + body), (name, rel))
                if len(body) >= 12: ml_body[h(body)].append((name, rel))
print("mathlib defs indexed", len(ml_full), file=sys.stderr)

DEFK = {"def", "abbrev", "structure", "class", "inductive", "class inductive", "opaque", "irreducible_def", "instance", "theorem", "lemma"}
res = {}
distinct = {}
samples = collections.defaultdict(list)
for proj in sorted(os.listdir(arith)):
    g = json.load(open(os.path.join(gdir, proj + ".graph.json")))
    decls = g["decls"]
    byloc = {(d[2], d[3]): i for i, d in enumerate(decls)}
    counts = collections.Counter()
    src = os.path.join(arith, proj, "src")
    for rel in g["files"]:
        if rel.startswith("Statements/"): continue
        t = strip_comments(open(os.path.join(src, rel), encoding="utf8").read())
        for ln, kind, name, rest in blocks(t):
            i = byloc.get((rel, ln))
            if i is None: counts["unlocated"] += 1; continue
            d = decls[i]
            if d[4] < 2: continue  # strict-reachable only
            onProject = len(d[5]) > 0
            typ, body = normalize(rest)
            key = h(typ + "|" + body)
            if onProject: cls = "built-on-project"
            elif re.fullmatch(r"@?" + ID + r"(?:\." + ID + r")*(?: v\d+)*", body or "x x"):
                cls = "thin-alias"
            elif key in ml_full: cls = "exact-mathlib-duplicate"
            elif len(body) >= 12 and h(body) in ml_body: cls = "body-matches-mathlib"
            else: cls = "unmatched-leaf"
            counts[cls] += 1
            distinct.setdefault(key, cls)
            if cls in ("exact-mathlib-duplicate", "body-matches-mathlib") and len(samples[cls]) < 25:
                m = ml_full.get(key) or ml_body[h(body)][0]
                samples[cls].append({"project": proj, "decl": d[0], "file": rel, "mathlib": m[0], "at": m[1]})
    res[proj] = dict(counts)
    print(proj, dict(counts), file=sys.stderr)
dc = collections.Counter(distinct.values())
json.dump({"mathlib": "d13f23b723b8a846827a245b89c10fc7d3f11612", "perProject": res, "distinctNormalized": dict(dc), "matches": samples}, open(outp, "w"), indent=1, ensure_ascii=False)
print("distinct", dict(dc), file=sys.stderr)
