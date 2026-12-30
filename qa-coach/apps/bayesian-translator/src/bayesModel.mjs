// Pure, provider-independent Bayesian update. All rate inputs/outputs are percentages.
// A null posterior indicates impossible observed evidence, never a 0% probability.
export const RATE_KEYS = ['prior', 'sensitivity', 'fpr'];
export function parseRate(raw) {
  if (typeof raw !== 'number' && typeof raw !== 'string') return null;
  if (typeof raw === 'string' && !/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim())) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}
export function parseRates(raw) {
  const rates = Object.fromEntries(RATE_KEYS.map(k => [k, parseRate(raw[k])]));
  return RATE_KEYS.every(k => rates[k] !== null) ? rates : null;
}
export function calculateBayes(rates, observed = 'present', N = 1000) {
  if (!rates || RATE_KEYS.some(k => typeof rates[k] !== 'number' || parseRate(rates[k]) === null)) throw new RangeError('Each rate must be a number from 0 to 100.');
  if (!['present', 'absent'].includes(observed) || !Number.isInteger(N) || N <= 0) throw new RangeError('Invalid evidence outcome or population.');
  const {prior, sensitivity, fpr} = rates;
  const p = prior / 100;
  const notP = (100 - prior) / 100;
  const s = sensitivity / 100, f = fpr / 100;
  const ns = (100 - sensitivity) / 100, nf = (100 - fpr) / 100;
  const frequencies = {
    N, haveCondition: N*p, dontHaveCondition:N*notP,
    truePositives:N*p*s, falsePositives:N*notP*f,
    falseNegatives:N*p*ns, trueNegatives:N*notP*nf
  };
  const present = observed === 'present';
  const givenH = present ? sensitivity : 100-sensitivity;
  const givenNotH = present ? fpr : 100-fpr;
  const jointH = p * (givenH / 100);
  const jointNotH = notP * (givenNotH / 100);
  const marginal = jointH + jointNotH;
  const posteriorPct = marginal === 0 ? null : (jointH/marginal)*100;
  const likelihoodRatio = givenNotH === 0 ? (givenH === 0 ? null : Infinity) : givenH/givenNotH;
  const matchedH = present ? frequencies.truePositives : frequencies.falseNegatives;
  const matchedNotH = present ? frequencies.falsePositives : frequencies.trueNegatives;
  return {observed, prior, posteriorPct, changePct:posteriorPct===null?null:posteriorPct-prior,
    givenH, givenNotH, marginalPct:marginal*100, likelihoodRatio,
    matchedH, matchedNotH, matchedTotal:matchedH+matchedNotH, frequencies};
}
export function normalizeExtraction(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('AI returned incomplete rates.');
  const entries = [['prior','baseRate'],['sensitivity','sensitivity'],['fpr','falsePositiveRate']];
  return Object.fromEntries(entries.map(([k,v]) => {
    const value = data[v];
    if (value === null) return [k, ''];
    if (typeof value !== 'number' || parseRate(value) === null) throw new Error('AI returned invalid rates. Enter the values manually.');
    return [k, String(value)];
  }));
}
export function makeRecord({hypothesis,evidence,sourceNote,source,rates,observed,guess,originalGuessContext}, result) {
  return {
    schemaVersion:1, kind:'bayesian-update', hypothesis:hypothesis.trim(), evidence:evidence.trim(),
    source, sourceNote:sourceNote.trim(), observed, rates:{...rates},
    posteriorPct:result.posteriorPct, likelihoodRatio: Number.isFinite(result.likelihoodRatio) ? result.likelihoodRatio : null,
    likelihoodRatioStatus: result.likelihoodRatio === Infinity ? 'infinite' : result.likelihoodRatio === null ? 'undefined' : 'finite',
    changePercentagePoints:result.changePct, evidenceProbabilityPct:result.marginalPct,
    expectedCounts:result.frequencies,
    intuitiveEstimatePct:guess, intuitiveEstimateContext:guess!==null?originalGuessContext:null,
    qualification:'Conditional on stated inputs; rates are not verified or a calibration score.'
  };
}
