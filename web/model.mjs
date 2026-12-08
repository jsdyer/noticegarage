export const norm = (s) => String(s).trim().replace(/\s+/g, " ").toUpperCase();
export const key = (v) =>
  JSON.stringify([norm(v.make), norm(v.model), String(v.year)]);
export function matches(rows, model, year) {
  return [
    ...new Map(
      rows
        .filter((r) =>
          r.variants.some(
            ([m, y]) => norm(m) === norm(model) && String(y) === String(year),
          ),
        )
        .map((r) => [r.number, r]),
    ).values(),
  ].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
export function comparison(rows) {
  const counts = new Map();
  for (const group of rows)
    for (const n of new Set(group.map((r) => r.number)))
      counts.set(n, (counts.get(n) || 0) + 1);
  return counts;
}
