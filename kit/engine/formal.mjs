// Role: stands where scripts/formal.mjs stands in the full map, for the one name the hypothesis rows import from it.
// Contract: exports excerptFile(path), the path of a Mathlib excerpt in the full repository. The kit ships no excerpts.
// Invariant: no file is read.
export const excerptFile = (path) => `excerpts/mathlib-${path.replace(/\.lean$/, "").replace(/\//g, ".")}.txt`;
