// Integer percentage allocation keeps the displayed weights and the weights used
// for calculations identical. Largest-remainder allocation breaks ties by input order.
export function allocatePercentages(values, total = 100) {
  if (!values.length) return [];
  const sum = values.reduce((a, b) => a + b, 0);
  const quotas = values.map(value => sum > 0 ? value / sum * total : total / values.length);
  const allocated = quotas.map(Math.floor);
  const remainder = total - allocated.reduce((a, b) => a + b, 0);
  const order = quotas.map((q, i) => ({ i, fraction: q - allocated[i] }))
    .sort((a, b) => b.fraction - a.fraction || a.i - b.i);
  for (let i = 0; i < remainder; i++) allocated[order[i].i]++;
  return allocated;
}
export function changeWeight(criteria, id, requested) {
  if (!criteria.some(c => c.id === id) || !Number.isFinite(requested)) return criteria;
  if (criteria.length === 1) return criteria.map(c => ({ ...c, weight: 100 }));
  const target = Math.max(0, Math.min(100, Math.round(requested)));
  const others = criteria.filter(c => c.id !== id);
  const redistributed = allocatePercentages(others.map(c => c.weight), 100 - target);
  let i = 0;
  return criteria.map(c => ({ ...c, weight: c.id === id ? target : redistributed[i++] }));
}
export const validScore = value => Number.isInteger(value) && value >= 1 && value <= 10;
export const completeRow = (criteria, scores = {}) => criteria.every(c => validScore(scores[c.id]));
export function weightedResult(criteria, scores = {}) {
  if (!completeRow(criteria, scores)) return null;
  const points = criteria.reduce((sum, c) => sum + scores[c.id] * c.weight, 0);
  const breakdown = Object.fromEntries(criteria.map(c => [c.id, scores[c.id] * c.weight / 100]));
  return { points, total: points / 100, breakdown };
}
export const displayScore = points => (Math.round(points / 10) / 10).toFixed(1);
