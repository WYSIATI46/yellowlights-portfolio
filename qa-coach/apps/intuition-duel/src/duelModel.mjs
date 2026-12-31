// Forecast comparison is descriptive until an independently known binary outcome exists.
export const STORAGE_KEY = 'yl-intuition-duel-history';
export const isProbability = n => Number.isInteger(n) && n >= 0 && n <= 100;
export const gap = (a,b) => isProbability(a) && isProbability(b) ? Math.abs(a-b) : null;
export const signedDifference = (a,b) => isProbability(a) && isProbability(b) ? a-b : null;
export function brier(probability, outcome) {
  if (!isProbability(probability) || ![0,1].includes(outcome)) return null;
  return (probability/100-outcome)**2;
}
export function describeGap(a,b) {
  const d = signedDifference(a,b);
  if (d === null) return 'Comparison unavailable.';
  if (d === 0) return 'The estimates are identical. Agreement does not verify accuracy.';
  return `Your initial estimate is ${Math.abs(d)} percentage point${Math.abs(d)===1?'':'s'} ${d>0?'higher':'lower'} than the comparison. The difference is a prompt to examine assumptions, not evidence of error.`;
}
export function validHistory(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(r=>r && typeof r.id==='string' && typeof r.questionText==='string' && typeof r.domain==='string' && isProbability(r.userEstimate) && isProbability(r.aiEstimate) && Number.isFinite(r.timestamp))
    .slice(-20).map(r=>({
      id:r.id,questionText:r.questionText, domain:r.domain,userEstimate:r.userEstimate,aiEstimate:r.aiEstimate,timestamp:r.timestamp,
      source:['model','illustrative','legacy'].includes(r.source)?r.source:'legacy',
      ...(isProbability(r.revisedEstimate)?{revisedEstimate:r.revisedEstimate}:{}),
      ...(r.kind==='real'||r.kind==='fictional'?{kind:r.kind}:{}),
      ...(typeof r.resolutionDate==='string'?{resolutionDate:r.resolutionDate}:{}),
      ...(typeof r.resolutionSource==='string'?{resolutionSource:r.resolutionSource}:{})
    }));
}
export function loadHistory(storage) {
  try { return validHistory(JSON.parse(storage.getItem(STORAGE_KEY)||'[]')); } catch { return []; }
}
export function summarizeHistory(records) {
  const valid=validHistory(records);
  if(!valid.length) return {count:0,avgGap:null,meanDifference:null};
  return {count:valid.length, avgGap:valid.reduce((s,r)=>s+Math.abs(r.userEstimate-r.aiEstimate),0)/valid.length,
    meanDifference:valid.reduce((s,r)=>s+r.userEstimate-r.aiEstimate,0)/valid.length};
}
export const sourceLabel = source => source==='model'?'AI-generated estimate':source==='illustrative'?'Illustrative reference':'Legacy comparison · provenance unknown';
const item=reason=>({reason});
const make=(id,domain,text,aiEstimate,aiRationale,forReasons,againstReasons,humanFactors,aiFactors)=>({
  id,domain,text,aiEstimate,aiRationale,aiReasoningType:'Scenario reasoning',source:'illustrative',
  aiRightRationale:forReasons.map(item),aiWrongRationale:againstReasons.map(item),humanFactors,aiFactors
});
export const EXAMPLE = make('example','Technology Timelines',
  'Northstar, a fictional software team, plans to release a new reporting feature to 100% of customers within 12 weeks. In 20 similar releases, 12 met their deadline. This team has completed its prototype ahead of schedule, but still needs external security approval. Will the release reach 100% of customers by the end of week 12?',
  55,'The illustrative reference starts near the 60% historical success rate, adjusts upward for prototype progress and downward for the external dependency. The relative adjustments are judgments, not measured effects.',
  ['The prototype is ready earlier than planned.','12 of 20 comparable releases met the deadline.'],
  ['External approval is outstanding.','Full rollout could require remediation beyond the prototype.'],
  ['Are the 20 previous releases genuinely comparable?','What is the expected security review turnaround?'],
  ['Is prototype readiness a reliable signal of full rollout?','How much delay could the remaining dependency introduce?']);
export const EXAMPLE_OUTCOME = {value:0,detail:'In this fictional continuation, the security team required a remediation cycle. Full deployment occurred in week 14, so the event did not occur by week 12.'};
export const EXAMPLE_DRAFT = {estimate:70,forText:'The prototype is ahead of schedule and the team has delivered similar releases before.',againstText:'Security approval is outside the team’s direct control.'};
export const PRESETS = [
  {...EXAMPLE,id:'technology',domain:'Technology Timelines'},
  make('market','Market Trends','A fictional regional coffee chain has 10 stores. Following a price increase, 6 of 8 comparable chains maintained unit sales for three months. This chain has loyal customers but a new low-cost competitor. Will total units sold in the next three months be at least as high as in the prior three months?',55,'The small reference class suggests a starting point above even odds; the new competitor and seasonality add uncertainty.',['Comparable chains often maintained volume.','Loyal customers may be less price-sensitive.'],['A cheaper competitor could draw customers.','Seasonality could change the comparison.'],['How comparable are the eight chains?','How much do customers substitute between chains?'],['Could seasonality explain past volume?','Is unit volume measured consistently?']),
  make('career','Career Outcomes','A fictional company invites 40 internal applicants to final interviews for 12 promotion slots. A candidate has strong performance reviews and has never managed a team. Will this candidate receive one of the 12 offers within four weeks?',35,'The unconditional selection rate is 30%. Positive reviews could raise the estimate, but management experience may matter; neither adjustment is quantified.',['Positive performance reviews are relevant.','The candidate reached the final stage.'],['Management experience may be important.','Other finalists may have stronger qualifications.'],['What criteria will the panel actually use?','How comparable are the finalists?'],['Do performance reviews predict selection?','Is the reference rate an appropriate starting point?']),
  make('policy','Policy Forecasts','A fictional city council of nine members needs five votes to pass a transit pilot. Four members publicly support it, two oppose it, and three are undecided. No vote is scheduled yet. Will the pilot pass within 90 days?',55,'One more supporter is needed, but timing and uncertainty about undecided members make a confident estimate unwarranted.',['Four of five required votes are stated.','Three members remain undecided.'],['Public commitments can change.','The vote may not occur within 90 days.'],['What would undecided members need to support it?','How is a vote scheduled?'],['Are votes correlated rather than independent?','Could timing matter more than support?']),
  make('people','Interpersonal Predictions','A fictional 30-person team invites everyone to a voluntary mentoring program. In the previous program, 14 people attended at least half the sessions. This version offers flexible scheduling but coincides with a busy quarter. Will at least 15 employees attend half or more of the next six sessions?',50,'Past participation is just below the target. Flexible scheduling could help, while workload could offset it.',['Flexible scheduling reduces a practical barrier.','Previous participation nearly met the target.'],['A busy quarter could limit attendance.','Interest may differ from actual attendance.'],['What conflicts matter to this team?','Why did people stop attending last time?'],['Is the previous program comparable?','How exactly will attendance be tracked?'])
];
export function normalizeGenerated(questions,domain,kind='fictional') {
  if (!Array.isArray(questions)||questions.length<1||questions.length>4) throw new Error('AI returned an incomplete set of scenarios. Please try again.');
  const nonempty=x=>typeof x==='string'&&x.trim().length>0;
  const reasonList=a=>Array.isArray(a)&&a.length>0&&a.every(x=>x&&nonempty(x.reason));
  const factors=a=>Array.isArray(a)&&a.length>0&&a.every(nonempty);
  if(!questions.every(q=>q&&nonempty(q.text)&&isProbability(q.aiEstimate)&&nonempty(q.aiRationale)&&nonempty(q.aiReasoningType)&&reasonList(q.aiRightRationale)&&reasonList(q.aiWrongRationale)&&factors(q.humanFactors)&&factors(q.aiFactors))||
      new Set(questions.map(q=>q.text.trim().toLowerCase())).size!==questions.length) throw new Error('AI returned an invalid scenario. Please try again.');
  if(kind==='real'&&!questions.every(q=>validFutureDate(q.resolutionDate)&&nonempty(q.resolutionSource))) throw new Error('AI returned a question without a valid future deadline or resolution source. Please try again.');
  return questions.slice(0,3).map((q,i)=>({...q,id:`generated-${Date.now()}-${i}`,domain,source:'model',kind}));
}
export function validFutureDate(value, today=new Date().toISOString().slice(0,10)){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<=today)return false;
  const d=new Date(value+'T00:00:00Z');
  return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value;
}
export function freshQuestions(items,seen){
  const normalize=t=>t.trim().toLowerCase().replace(/\s+/g,' ');
  const past=new Set(seen.map(normalize));
  return items.filter(q=>!past.has(normalize(q.text)));
}
export function summaryCounts(records){
  const rows=validHistory(records);
  return {higher:rows.filter(r=>r.userEstimate>r.aiEstimate).length,lower:rows.filter(r=>r.userEstimate<r.aiEstimate).length,equal:rows.filter(r=>r.userEstimate===r.aiEstimate).length};
}
