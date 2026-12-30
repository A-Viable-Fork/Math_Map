# The files of a map

Everything is JSON text you can edit by hand. `check` reads all of it and names every mistake.

```
my-map/
  map.json      whose map it is, the prefix, and the packs it reads
  words.json    the words your entries use: kinds, invariants, predicates, tags
  entries/      one file per entry, or a file holding a list of them
  sources/      texts your entries quote, kept as they were
  things/       imported lists of things, kept as they were
  runs.json     what each run of a check found, for which implementation, and whether it was seen to load it; written by the tool
```

`map.json` has `root`, the project folder relative to the map (`".."` unless you change it). Code and check files are named from there, and checks run there.

## An entry

```json
{
  "id": "shop.move",
  "name": "Move stock between two places",
  "kind": "Transformer",
  "tags": ["shop.stock"],
  "description": "Takes an amount from one place and adds it to another, in one step.",
  "input": "A stock record, two places and an amount. There must be enough in the first place.",
  "output": "The new record, with everything moved now in the second place; or a refusal, with the record unchanged.",
  "preserved": "The total over all places. No place goes below zero.",
  "broken": "The count of each place.",
  "actsOn": { "input": ["shop.record"], "output": ["shop.record"] },
  "invariants": {
    "preserved": [{ "invariant": "shop.total", "phrase": "the total over all places" }],
    "broken": [{ "invariant": "shop.each-count", "phrase": "the count of each place" }],
    "output": []
  },
  "hypotheses": [
    { "role": "requires", "predicate": "shop.enough-there", "field": "input", "phrase": "there must be enough in the first place" }
  ],
  "code": { "files": ["stock.mjs"] },
  "checks": [
    { "id": "move-total", "run": ["node", "check-stock.mjs", "move-total"], "files": ["check-stock.mjs"], "shows": ["preserved:shop.total"] }
  ],
  "writer": "who wrote the code"
}
```

**The sentences** (`description` to `broken`) are for people. All five are needed. "Nothing." is an answer.

**kind** is Transformer (changes or computes something), Constructor (makes something new) or Correspondence (relates two things).

**actsOn** lists the kinds of object taken and given. Two entries fit in a chain when the kinds one gives cover the kinds the next one takes.

**invariants** ties the sentences to words the tool can follow. Each has a `phrase`, copied from the matching sentence, so the two cannot drift apart. `preserved` was true and stays true. `broken` may be lost: list it when it can happen, even rarely. `output` is made true by this step, or true again.

**hypotheses** says what must hold for the entry to keep its promise, and what it does to such conditions for later steps. The roles:

| Role | Meaning |
|---|---|
| requires | must hold on the way in |
| establishes | holds on the way out |
| keeps | if it held, it still does |
| destroys | may no longer hold |
| silent | you looked, and the entry says nothing about it |

A condition an entry leaves unmentioned is dropped at that step, so write `keeps` where it matters. `given` on an establishes or keeps row lists predicates that must hold for the row to count.

**checks** each have `run` (the program, then its arguments), `files` (the test's own files) and `shows` (the claims it tests, as `preserved:ID`, `broken:ID`, `output:ID`, or a sentence such as `input`). Exit 0 means the claim held and 1 that it failed. Exit 2 means the check could not be made, and counts for nothing. Any program works, in any language. `seconds` changes the limit of 120. Two traps: a test runner that finds no test often reports success, and a test that crashes counts as a failure.

**implementations** list the ways the promise is kept, in place of `code`: `[{ "id": "a", "files": ["stock.mjs"] }, { "id": "b", "files": ["stock-b.mjs"] }]`. Every check then runs once for each implementation, and each claim's standing is kept for each one apart, naming it: `preserved shop.total, implementation b [contradicted]`. A chain carries the weakest implementation's standing, and its row says which. Removing an implementation leaves the others' results as they were. An entry without `implementations` keeps one unnamed implementation, its `code` files, and reads as before, old run records included.

A check learns which implementation it is testing from two environment variables: `MAPKIT_IMPLEMENTATION`, the id (unset for an entry without `implementations`), and `MAPKIT_FILES`, the implementation's files, one per line, relative to the project folder, in the order the entry lists them. The example's `check-stock.mjs` imports the first. They are environment variables and not a last argument because an argument changes the command, and many test runners read an extra argument as a filter or a path: one that matches no test often reports success, the trap named above.

`run` watches every Node program a check starts, through `watch.mjs`, and sees which files it loads as code. A run counts only when it loaded the implementation it was given: one of the files only that implementation names (or, if it has none of its own, any of its files), and no file only another implementation names. Any other run is shown as "not shown to have used it" and counts for nothing, pass or fail. A check that starts no Node program cannot be watched: for a named implementation that is also "not shown to have used it", so such a check never makes a claim tested; for an entry without `implementations` it counts as it always did. Reading a file as data is not loading it. Only the files a check loads are seen, so a check written in another language, or one that loads the implementation and tests a copy it never loads, is beyond what the watch can tell.

**receipts** quote a text kept in `sources/`: `{ "field": "preserved", "invariant": "shop.total", "file": "manual.txt", "quote": "..." }`. Leave `invariant` out to support the whole sentence. The tool checks that the quote is there. Whether it says what the entry claims is your judgment.

**counterexamples** show why a requirement is needed: `{ "drops": "shop.enough-there", "field": "input", "phrase": "...", "witness": "a small case where it goes wrong without it" }`.

**about** links an entry to an imported thing: `{ "thing": "backups", "operation": "keep", "assumes": ["backups.A3"] }`.

**context** follows a label through a chain, for rules like "once private data has been read, nothing may be sent": `{ "raises": ["read-private"], "basis": "why" }` on one entry, `forbids` on another, `clears` on a third.

Also allowed: `conditions` (hypotheses in prose) and `note` (stays in your map).

## The words

`words.json` holds seven lists and one object.

- **carriers**, the object: each kind of thing and its parent, or null. `{ "shop.record": null, "shop.van-record": "shop.record" }` says a van record can go wherever a record can.
- **invariants**: `{ id, name, carrier, class, definition }`. The class decides what a chain may say:

| class | Is about | A chain can say it survives |
|---|---|---|
| state | one moment | yes |
| step | one step | yes |
| trace | the history of one run | yes |
| relational | two runs compared, such as "nobody can tell which record was hidden" | no, it asks for a check of the whole |
| hyperproperty | all runs together | no, it asks for a check of the whole |

- **predicates**: `{ id, carrier, definition }`, conditions that can hold of an input.
- **relations** between invariants: `{ from, to, kind: "implies" or "equivalent", over: "state" or "preservation", because }`. If P implies Q, a step that keeps P can still break Q, so an implication over `state` carries only what a step makes true. Use `preservation` when keeping one means keeping the other.
- **implications** between predicates: `{ from, to, because }`.
- **tags**: `{ id, definition }`.
- **context** and **counterexamples** can stay empty: entries carry their own.

Write `definitional` in place of `because` only where the definitions alone make it so.

A pack's words can be used as they are. `words` lists them, and one of your carriers may have a pack's carrier as its parent.

## Choosing good words

An invariant is good when two people would agree, looking at a record before and after, whether it held. "The data is correct" fails that. "Every weight still has the photo it came with" passes.

Write what a step breaks as carefully as what it keeps. An empty `broken` is a strong claim.

Invariant or predicate? An invariant is something you want to survive the chain. A predicate is something a step needs before it starts. One fact can be both, under two ids.

Give a refusal the same care as a success: what is unchanged when the operation says no?

## Reading a chain

| It says | Meaning |
|---|---|
| match | the step before gives every kind this one takes |
| narrowing | this step takes a more special kind than it is sure to get |
| partial | some of what it takes has to come from elsewhere |
| mismatch | nothing it takes is given |
| survives | every step that touches it keeps it |
| broken | a step may lose it, and nothing brings it back |
| restored | lost, then made true again |
| unknown | a step that touches it says nothing about it |
| whole-chain check required | no single step can settle it |
| met, unknown, violated | how each requirement stands, given what you said with `--given` |

`chain` exits with an error when something you named in `--require` is broken, when a step is marked known wrong, and, with `--require-hypotheses`, when a requirement is violated.
