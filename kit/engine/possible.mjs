// Role: "can I make this, and what am I missing?" Given what is on hand and moves that say what they use up, need,
//   and give, finds the shortest way to a goal, or the smallest things that are short.
// Contract: amount(text) -> BigInt in billionths, throwing on anything but a plain decimal of up to nine places;
//   show(BigInt) -> text; plan({ moves, have, goal, limit? }) -> { answer: "yes", steps } | { answer: "no", short:
//   [{ missing: Map, steps }] } | { answer: "too big", looked }. A move is { id, takes, needs, gives }, each a Map
//   from kind to amount; have and goal are Maps too. short lists every smallest stock the goal can be reached from, as
//   what is missing from have, best first; empty means no move leads there.
// Invariant: exact. It works backwards from the goal, keeping only the smallest stocks that suffice (backward
//   coverability of a Petri net, which always ends), so how much is on hand never makes it slower. More on hand never
//   turns a yes into a no. It never answers "no" when it stopped early.
const UNIT = 1000000000n;
export function amount(x) {
  const m = /^(\d+)(?:\.(\d{1,9}))?$/.exec(String(x)); if (!m) throw new Error(`"${x}" is not an amount: write a plain number such as 20 or 0.75`);
  return BigInt(m[1]) * UNIT + BigInt((m[2] || "").padEnd(9, "0"));
}
export const show = (n) => { const f = (n % UNIT).toString().padStart(9, "0").replace(/0+$/, ""); return `${n / UNIT}${f ? `.${f}` : ""}`; };

const get = (m, k) => m.get(k) || 0n;
const covers = (big, small) => { for (const [k, n] of small) if (get(big, k) < n) return false; return true; };

export function plan({ moves, have, goal, limit = 4000 }) {
  const wants = new Map([...goal].filter(([, n]) => n > 0n));
  if (covers(have, wants)) return { answer: "yes", steps: [] };
  const kept = [{ need: wants, steps: [] }];
  for (let i = 0; i < kept.length; i++) {
    const { need, steps } = kept[i];
    for (const v of moves) {
      if (![...v.gives].some(([k, n]) => n > 0n && need.has(k))) continue;
      // What must be there before v so that v can be done and `need` is there after it.
      const before = new Map();
      for (const k of new Set([...need.keys(), ...v.takes.keys(), ...v.needs.keys()])) {
        const start = get(v.takes, k) + get(v.needs, k), after = get(need, k) + get(v.takes, k) - get(v.gives, k), n = after > start ? after : start;
        if (n > 0n) before.set(k, n);
      }
      if (kept.some((x) => covers(before, x.need))) continue;
      const found = { need: before, steps: [v.id, ...steps] };
      if (covers(have, before)) return { answer: "yes", steps: found.steps };
      if (kept.length >= limit) return { answer: "too big", looked: limit };
      kept.push(found);
    }
  }
  const made = new Set(moves.flatMap((v) => [...v.gives.keys()]));
  const least = kept.filter((x) => x.steps.length && !kept.some((y) => y !== x && y.steps.length && covers(x.need, y.need)));
  const short = least.map((x) => ({ steps: x.steps, missing: new Map([...x.need].filter(([k, n]) => get(have, k) < n).map(([k, n]) => [k, n - get(have, k)])) }));
  const makeable = (s) => [...s.missing.keys()].filter((k) => made.has(k)).length;
  short.sort((a, b) => a.missing.size - b.missing.size || makeable(a) - makeable(b) || a.steps.length - b.steps.length);
  return { answer: "no", short };
}
