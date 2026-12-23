type Outcome = 'truePositives'|'falsePositives'|'falseNegatives'|'trueNegatives';
export function formatPosterior(pct:number):string;
export function formatExpectedCount(value:number):string;
export function allocateIconCounts(f: Record<Outcome,number>&{N:number}):Record<Outcome,number>;
