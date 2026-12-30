// Role: the module hooks watch.mjs registers: they note each ES module a watched program loads.
// Contract: initialize({ out }) names the file; load appends "load PATH" for every file: URL, then loads it as usual.
// Invariant: never changes what is loaded or how.
import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

let out;
export async function initialize(data) { out = data?.out; }
export async function load(url, context, next) {
  if (out && url.startsWith("file:")) appendFileSync(out, `load ${fileURLToPath(url)}\n`);
  return next(url, context);
}
