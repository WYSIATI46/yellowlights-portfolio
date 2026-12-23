// Descriptive session statistics, not calibrated predictions or a diagnosis.
export function summarizeCalibration(records) {
  if (!records.length) return null;
  const count=records.length;
  const trueCount=records.filter(r=>r.actual).length;
  return {count,trueCount,trueFrequency:100*trueCount/count,
    meanConfidence:records.reduce((s,r)=>s+r.confidence,0)/count,
    identicalConfidence:records.every(r=>r.confidence===records[0].confidence)};
}
