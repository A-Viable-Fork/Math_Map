// Role: loaded by `run` into every Node program a check starts, to see which files that program loads as code.
// Contract: does nothing unless MAPKIT_WATCH names a file. Then it appends "node" to that file at once, and "load PATH"
//   for each file loaded as a module: ES modules as they load (through watch-hooks.mjs), CommonJS ones at exit. It
//   needs Node's module.register; without it, it writes nothing, so the program counts as unwatched.
// Invariant: it records and never changes what is loaded. A file only read as data is not recorded.
import * as mod from "node:module";
import { appendFileSync } from "node:fs";

const out = process.env.MAPKIT_WATCH;
if (out && typeof mod.register === "function") {
  appendFileSync(out, "node\n");
  mod.register("./watch-hooks.mjs", import.meta.url, { data: { out } });
  process.on("exit", () => {
    const require = mod.createRequire(import.meta.url);
    const seen = Object.keys(require.cache).filter((f) => f.startsWith("/") || /^[A-Za-z]:[\\/]/.test(f));
    if (seen.length) appendFileSync(out, seen.map((f) => `load ${f}\n`).join(""));
  });
}
