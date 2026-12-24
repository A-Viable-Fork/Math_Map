# Everyday-search check (queue job ms1v)

The searches in `searches.json` were written and committed before the new search was run, and before the other-names
file or the builder's practice searches were opened. The scores come in a later commit.

- `draw.mjs` draws the 80 targets with seed 20261224 from the map on main (342f8eb), stubs left out: 40 from D9 and
  D5, 40 from the other domains. Run `node checks/ms1v/draw.mjs` to see the same draw.
- Each target has one everyday search that avoids the words of its name, and its fair answers, listed before scoring.
- 30 searches have no right answer in the map: 15 close to something that is there, 15 far from anything.
- The nearest-entries test has 15 rewordings of existing entries (seed 20261225) and 15 new entries.
