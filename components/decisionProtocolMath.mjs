// Deterministic helpers shared by scoring and outcome uncertainty.
export const formatWeightedScore = score => (Math.round((score + 1e-9) * 10) / 10).toFixed(1);
export const sameScore = (a, b) => Math.abs(a - b) < 1e-9;

export function weightedScore(criteria, ratings) {
  const percentages = criteria.map(c => Math.round(c.weight * 100));
  const total = percentages.reduce((sum, weight) => sum + weight, 0);
  if (!total) return NaN;
  return criteria.reduce((sum, c, i) => sum + percentages[i] * (ratings?.[c.id] ?? 5), 0) / total;
}

export function parseOutcome(value) {
  if (typeof value !== 'string') return NaN;
  const match = value.trim().match(/^([+-]?)\s*\$?\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)\s*([kmb])?$/i);
  if (!match) return NaN;
  const result = Number(match[1] + match[2].replace(/,/g, '')) * ({ k: 1e3, m: 1e6, b: 1e9 }[match[3]?.toLowerCase()] ?? 1);
  return Number.isFinite(result) ? result : NaN;
}

export function rangePosition(value, min, max) {
  return max === min ? 50 : Math.min(100, Math.max(0, (value - min) / (max - min) * 100));
}

export function simulateTriangular(min, mode, max, n = 10000, random = Math.random) {
  if (![min, mode, max].every(Number.isFinite) || min >= max || mode < min || mode > max || !Number.isInteger(n) || n < 1) {
    throw new Error('Invalid triangular simulation inputs');
  }
  const values = [];
  const f = (mode - min) / (max - min);
  for (let i = 0; i < n; i++) {
    const u = random();
    values.push(u < f
      ? min + Math.sqrt(u * (max - min) * (mode - min))
      : max - Math.sqrt((1 - u) * (max - min) * (max - mode)));
  }
  values.sort((a, b) => a - b);
  return {
    mean: values.reduce((sum, v) => sum + v, 0) / n,
    median: values[Math.floor(n / 2)],
    p10: values[Math.floor(n * 0.1)],
    p90: values[Math.floor(n * 0.9)],
    probLoss: values.filter(v => v < 0).length / n,
  };
}
