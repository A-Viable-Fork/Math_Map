// Role: the worked example's program: how many of a thing are kept in each place. Everything in it is invented.
// Contract: each function takes a record { places: { name: count }, moves: [] } and returns a new one, or throws
//   with the old one untouched. move carries a request id: the same request twice moves things
//   once, and an id reused for another move is refused.
// Invariant: no place ever holds less than nothing.
const whole = (n) => { if (!Number.isInteger(n) || n <= 0) throw new Error("the amount must be a whole number above zero"); };

export function move(rec, { id, from, to, amount }) {
  whole(amount);
  if (from === to) throw new Error("the two places are the same");
  const seen = rec.moves.find((m) => m.id === id);
  if (seen) { if (seen.from === from && seen.to === to && seen.amount === amount) return rec; throw new Error("that request id was used for another move"); }
  if ((rec.places[from] ?? 0) < amount) throw new Error("not enough there");
  return { places: { ...rec.places, [from]: rec.places[from] - amount, [to]: (rec.places[to] ?? 0) + amount }, moves: [...rec.moves, { id, from, to, amount }] };
}

export function use(rec, { from, amount }) {
  whole(amount);
  if ((rec.places[from] ?? 0) < amount) throw new Error("not enough there");
  return { ...rec, places: { ...rec.places, [from]: rec.places[from] - amount } };
}

export function undoMove(rec, id) {
  const m = rec.moves.find((x) => x.id === id);
  if (!m) throw new Error("no such move");
  if ((rec.places[m.to] ?? 0) < m.amount) throw new Error("what was moved is no longer all there");
  return { places: { ...rec.places, [m.to]: rec.places[m.to] - m.amount, [m.from]: rec.places[m.from] + m.amount }, moves: rec.moves.filter((x) => x.id !== id) };
}
