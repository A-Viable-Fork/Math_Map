# Everyday-search check (ms1v): results

Verdict: **confirmed**. The ranked word search with other names passes every threshold in the job, and other names
are worth writing for the other domains, D4 first. The searches were committed (6cb63e9) before anything here ran;
`score.mjs` produced `results.json`, and no weight or cut-off was changed.

## Scores (80 targets, seed 20261224; 95% Wilson intervals)

| Search | D9 and D5: first / top 5 / top 10 | Other domains: first / top 5 / top 10 |
|---|---|---|
| Exact text, as on main | 0 / 0 / 0 (0 to 0.09) | 0 / 0 / 0 (0 to 0.09) |
| Ranked, no other names | 18 / 23 / 24 | 22 / 28 / 30 |
| Ranked, with other names | 27 / 32 / 32 | 23 / 28 / 30 |

- Top 5 on D9 and D5 with other names: 32 of 40 (0.65 to 0.90). Threshold 24: passes.
- Other names add 9 to the top 5 on D9 and D5 (23 to 32). Threshold 6, and the kill line at 3: passes.
- The 40 from domains with no other names lose nothing in the top 5 (28 and 28). Threshold: lose at most 2.
- The exact text search finds none of the 80 everyday searches, because a whole sentence is never a substring of an
  entry. That is the case the word search was built for.

## Searches with no answer

26 of 30 were told that nothing in the map is close (threshold 20): 12 of the 15 near ones and 14 of the 15 far ones.
The four that got an answer:

- "swap two qubits only when a third qubit is one" (a Fredkin gate) gives the SWAP gate first.
- "invert a harmonic function through a sphere" (a Kelvin transform) gives the spherical harmonic transforms.
- "cheapest route between two nodes of a weighted graph" (shortest paths) gives Kron reduction and the Y-Delta entries.
- "a training plan for a first marathon" gives tensor-train decomposition and first-passage time, on "train" and
  "first". This is the one answer that is plainly wrong; the other three are near neighbours.

## Misses (top 5, with other names): 20 of 80

| Kind | D9 and D5 | Other domains |
|---|---|---|
| Missing name (shares words only through the description and the other fields) | 1 | 8 |
| Poor ranking (shares a name or other-name word, still outside the top 5) | 6 | 3 |
| No shared word | 1 | 1 |

On D9 and D5 the misses left are mostly ranking: the Laplace, Sumudu, Karhunen-Loeve and sequence transforms, and the
key-revocation and decrypt entries, share words with the search but fall below the "close" cut-off. On the other
domains 8 of 12 misses are missing names, 4 of them in D4. Other names are what would fix those.

## Nearest entries

- Rewordings of 15 existing entries (seed 20261225): the original comes first for 10, in the top 5 for 14. The miss is
  "Isomorphism", whose rewording shares no word with its terse entry.
- 15 new entries: each gets its nearest neighbours, and they are the right ones where the map has a sibling (Fredkin
  gate gives SWAP, Kelvin transform the spherical harmonics, PageRank the random walk on a graph).
- The top score does not tell a rewording from a new entry: rewordings score 2.0 to 61, new entries 0.2 to 23. The
  command reports neighbours and blocks nothing, as its contract says, so this is a limit to know and not a fault.

## Thirty other names read against their entries (seed 20261226)

None is wrong. Four lists hold a name broad enough to pull unrelated searches to the entry:

- D5-X04 (Markov process from its generator): "semigroup", the general algebra word.
- D5-061 (Hilbert-Schmidt integral operator): "compact operator", the whole class.
- D5-X03 (random walk on a graph): "pagerank", a damped walk with jumps, not this chain.
- D5-032 (DsiHT): "unitary decomposition", which every gate synthesis is.

## The frozen commit

`node scripts/check-all.mjs` at 0b77302: PASS, 18 checks. `node --test scripts/wordsearch.test.mjs`: 8 of 8 pass.

## Should other names be written for the rest of the map?

Yes. Without other names the ranked search already reaches 28 of 40 in the top 5 on the other domains, and 8 of its 12
misses there are the kind other names fix. The work: 1,962 entries with no other names (D7 487, D4 439, D8 255, D2 207,
D3 189, D6 163, D1 124, D10 88). ms1 wrote 744 names for 205 entries, about 3.6 each, so the rest is about 7,000 names,
nearly ten times ms1's naming. D4 holds half the sampled missing-name misses and should go first; a check like this one,
with fresh targets, should follow each domain or pair of domains. Replacing the four broad names above is a small fix
for whoever writes the next batch.
