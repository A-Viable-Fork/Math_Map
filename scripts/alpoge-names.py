# Role: joins the deobfuscation repository's proposed names onto the scripts/leandag.mjs declaration graphs of the
#   Alpöge proofs, component by component, with each file's local overrides first.
# Contract: python3 -I scripts/alpoge-names.py <deobfuscation repo> <graph dir> <out dir>
#   Writes <out dir>/<project>.names.tsv.gz (every declaration: internal name, kind, file, file reading, proposed
#   reading, reach level, how each component was named) and prints coverage counts as JSON.
# Invariant: every reading is a proposal from the deobfuscation repository (credited there to a GPT-family model and a
#   human maintainer); the join adds no reading of its own. A component with no proposal keeps its scrambled form.
import csv, gzip, json, os, re, sys, collections
deob, gdir, outdir = sys.argv[1:4]
os.makedirs(outdir, exist_ok=True)
glob_names = {}
for f in sorted(os.listdir(os.path.join(deob, "Edition/Names"))):
    for r in csv.DictReader(open(os.path.join(deob, "Edition/Names", f), encoding="utf8"), delimiter="\t"):
        glob_names.setdefault(r["original"], r["reading"])
mod_read, local = {}, {}
for f in sorted(os.listdir(os.path.join(deob, "Edition/Index"))):
    for r in csv.DictReader(open(os.path.join(deob, "Edition/Index", f), encoding="utf8"), delimiter="\t"):
        loc = {}
        for item in (r.get("locals") or "").split():
            if ":" in item:
                k, v = item.split(":", 1)
                loc.setdefault(k, v)
        for p in r["projects"].split():
            mod_read[(p.strip(), r["original"])] = r["reading"]
            local[(p.strip(), r["original"])] = loc
SCR = re.compile(r"^[wvVW]\d{6}$")
summary = {}
for gf in sorted(os.listdir(gdir)):
    if not gf.endswith(".graph.json"): continue
    proj = gf[:-len(".graph.json")]
    g = json.load(open(os.path.join(gdir, gf)))
    c = collections.Counter()
    out = gzip.open(os.path.join(outdir, proj + ".names.tsv.gz"), "wt", encoding="utf8")
    out.write("internal\tkind\tfile\tfile_reading\treading\treach\tsources\n")
    for name, kind, rel, line, reach, *_ in g["decls"]:
        mod = rel[:-5].replace("/", ".")
        loc = local.get((proj, mod), {})
        parts, srcs = [], []
        for comp in name.split("."):
            if not SCR.match(comp): parts.append(comp); srcs.append("plain"); continue
            if comp in loc: parts.append(loc[comp]); srcs.append("local")
            elif comp in glob_names: parts.append(glob_names[comp]); srcs.append("table")
            else: parts.append(comp); srcs.append("none")
        scr = [s for s in srcs if s != "plain"]
        last = srcs[-1]
        c["decls"] += 1
        if not scr: c["no_scrambled_component"] += 1
        elif all(s != "none" for s in scr): c["fully_named"] += 1
        elif any(s != "none" for s in scr): c["partly_named"] += 1
        else: c["unnamed"] += 1
        c["last_" + last] += 1
        if reach >= 2:
            c["reachable"] += 1
            if last != "none": c["reachable_last_named"] += 1
        lvl = {4: "exact", 3: "narrow", 2: "strict", 1: "mid", 0: "upper", -1: "dead"}[reach]
        out.write("\t".join([name, kind, rel, mod_read.get((proj, mod), ""), ".".join(parts), lvl, ",".join(srcs)]) + "\n")
    out.close()
    c["files_with_reading"] = sum(1 for r in g["files"] if (proj, r[:-5].replace("/", ".")) in mod_read)
    c["files"] = len(g["files"])
    summary[proj] = dict(c)
print(json.dumps({"tableEntries": len(glob_names), "projects": summary}, indent=1))
