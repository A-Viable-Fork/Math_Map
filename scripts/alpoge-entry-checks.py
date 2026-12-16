# Role: tags each of the 41 Alpöge statements in the docs/alpoge/README.md seating draft as passing or not passing
#   the deobfuscation repository's final entry check, at one or more pinned commits of that repository.
# Contract: python3 -I scripts/alpoge-entry-checks.py <deobfuscation repo clone> <seating README> <commit> [<commit>...]
#   Prints a TSV on stdout in seating order: seat, statement, parts, checked parts and draft parts at the first
#   commit, projects, then one final_check_<short commit> column per commit (pass or draft).
# Invariant: a statement passes at a commit when every one of its entries in the "## Results" table of
#   EntryPoints/README.md carries the verdict "Checked" there; any other verdict (Draft) leaves it in draft. The
#   verdicts are the deobfuscation repository's own; this script adds none and reads no Lean source.
import re, subprocess, sys, collections

deob, seating = sys.argv[1], sys.argv[2]
commits = sys.argv[3:]
if not commits:
    sys.exit("usage: alpoge-entry-checks.py <deob repo> <seating README> <commit> [<commit>...]")

def results(commit):
    text = subprocess.run(["git", "-C", deob, "show", f"{commit}:EntryPoints/README.md"],
                          capture_output=True, text=True, check=True).stdout
    rows, on = [], False
    for line in text.splitlines():
        if line.startswith("## Results"):
            on = True
            continue
        if on and line.startswith("## "):
            break
        if on and line.startswith("| ["):
            cells = [c.strip() for c in line.strip("|").split("|")]
            stmt, part = re.match(r"\[([^\]]+)\]", cells[0]).group(1).split(".", 1)
            rows.append((stmt, part, cells[1].replace("project-", ""), cells[3].startswith("**Checked**")))
    by = collections.OrderedDict()
    for r in rows:
        by.setdefault(r[0], []).append(r)
    return by

def seats(path):
    md = open(path, encoding="utf8").read()
    out = []
    direct = re.search(r"\*\*Direct fit.*?\n\n(.*?)\n\n", md, re.S).group(1)
    out += [("direct", l.strip("|").split("|")[0].strip()) for l in direct.splitlines()[2:]]
    adj = re.search(r"\*\*Adjacent[^\n]*", md).group(0).split("**", 2)[2]
    out += [("adjacent", n) for n in re.findall(r"([A-Z][A-Za-z]+) \(", adj)]
    new = re.search(r"\*\*New region[^\n]*", md).group(0).split("**", 2)[2]
    out += [("new region", n) for n in re.findall(r"(?:: |, )([A-Z][A-Za-z]+)", new)]
    return out

table = seats(seating)
names = [n for _, n in table]
if len(names) != 41 or len(set(names)) != 41:
    sys.exit(f"seating table read as {len(names)} names, {len(set(names))} distinct; expected 41")
tags = [results(c) for c in commits]
for c, by in zip(commits, tags):
    diff = set(names) ^ set(by)
    if diff:
        sys.exit(f"{c}: statements differ from the seating table: {sorted(diff)}")
short = [subprocess.run(["git", "-C", deob, "rev-parse", "--short=7", c], capture_output=True, text=True,
                        check=True).stdout.strip() for c in commits]
print("\t".join(["seat", "statement", "parts", "checked_parts", "draft_parts", "projects"]
                + [f"final_check_{s}" for s in short]))
for seat, s in table:
    first = tags[0][s]
    draft = [f"{r[1]} ({r[2]})" for r in first if not r[3]]
    projects = ",".join(sorted({r[2] for r in first}))
    marks = ["pass" if all(r[3] for r in by[s]) else "draft" for by in tags]
    print("\t".join([seat, s, str(len(first)), str(len(first) - len(draft)), ";".join(draft) or "-", projects] + marks))
