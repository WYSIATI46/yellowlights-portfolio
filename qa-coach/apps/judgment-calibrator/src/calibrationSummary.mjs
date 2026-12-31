// Deterministic scoring. AI-generated suggestions never enter the score without independent resolution.
export function brierScore(probability, actual) {
  if (!Number.isFinite(probability) || probability < 0 || probability > 100 || typeof actual !== 'boolean') throw new RangeError('A resolved forecast requires a probability from 0 to 100 and a boolean outcome.');
  return (probability / 100 - Number(actual)) ** 2;
}
export function summarizeCalibration(records) {
  if (!records.length) return null;
  const count=records.length;
  const trueCount=records.filter(r=>r.actual).length;
  return {count,trueCount,trueFrequency:100*trueCount/count,
    meanConfidence:records.reduce((s,r)=>s+r.confidence,0)/count,
    identicalConfidence:records.every(r=>r.confidence===records[0].confidence)};
}
export function analyzeRound(records) {
  const scored=records.filter(r=>typeof r.actual==='boolean');
  const summary=summarizeCalibration(scored);
  const buckets=Array.from({length:10},(_,i)=>({range:i===9?'90–100%':`${i*10}–<${(i+1)*10}%`,count:0,probabilitySum:0,trueCount:0}));
  for(const r of scored) {
    brierScore(r.confidence,r.actual);
    const b=buckets[Math.min(9,Math.floor(r.confidence/10))];
    b.count++; b.probabilitySum+=r.confidence; b.trueCount+=Number(r.actual);
  }
  const points=buckets.filter(b=>b.count).map(b=>({range:b.range,count:b.count,confidence:b.probabilitySum/b.count,frequency:100*b.trueCount/b.count,trueCount:b.trueCount}));
  return {scored:scored.length,unscored:records.length-scored.length,summary,points,
    brier:summary?scored.reduce((sum,r)=>sum+brierScore(r.confidence,r.actual),0)/scored.length:null,
    gap:summary?summary.meanConfidence-summary.trueFrequency:null};
}
export function resolveRecord(question, confidence, reasoning, resolution=null, evidence='') {
  if (!Number.isFinite(confidence)||confidence<0||confidence>100) throw new RangeError('Choose a probability first.');
  const confirmed=question.verified || (typeof resolution==='boolean' && !!evidence.trim());
  return {id:question.id,domain:question.domain,text:question.text,confidence,reasoning:reasoning.trim(),
    actual:confirmed?(question.verified?question.isTrue:resolution):null,
    origin:question.verified?'built-in':'ai',suggested:question.isTrue,
    source:question.verified?'Built-in answer key':confirmed?evidence.trim():'',
    explanation:question.explanation??question.aiReasoning??''};
}
