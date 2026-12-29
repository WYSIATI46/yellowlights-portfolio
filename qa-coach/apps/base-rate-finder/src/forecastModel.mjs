// Pure calculations. Unknown data are never converted to zero or a guessed rate.
export function integerCount(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}
export function probability(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (typeof value === 'string' && !/^\d+(?:\.\d+)?$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}
export function observedSample(successes, total, source) {
  const k = integerCount(successes), n = integerCount(total);
  if (k === null || n === null || n === 0 || k > n || typeof source !== 'string' || !source.trim()) return null;
  return { successes:k, total:n, rate:100 * (k / n) };
}
export function weightedForecast(initial, rate, outsideWeight) {
  if (![initial,rate,outsideWeight].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100)) return null;
  return rate * outsideWeight / 100 + initial * (100 - outsideWeight) / 100;
}
export function formatPercent(n) {
  return n === null ? 'Unknown' : `${Number(n.toFixed(1))}%`;
}
export function percentagePointChange(initial, adjusted) {
  const delta = Number((adjusted - initial).toFixed(1));
  return `${delta > 0 ? '+' : ''}${delta} pp`;
}
export function contextKey(plan, success, horizon) { return JSON.stringify([plan.trim(),success.trim(),horizon.trim()]); }
export function classKey(value) { return value ? JSON.stringify([value.title.trim(),value.description.trim(),value.origin]) : ''; }
