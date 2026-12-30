import { weightedScore, sameScore, parseOutcome, simulateTriangular } from './decisionProtocolMath.mjs';

export const STAGES = ['Frame decision','Alternatives','Criteria & weights','Score options','Uncertainty','Pre-mortem','Decision memo'];
export const validNames = items => items.length >= 2 && items.length <= 5 && items.every(x => x.name.trim() && x.name.trim().length <= 300) && new Set(items.map(x => x.name.trim().toLowerCase())).size === items.length;
export const validWeights = criteria => criteria.every(c => Number.isInteger(c.weight) && c.weight >= 0 && c.weight <= 100) && criteria.reduce((s,c)=>s+c.weight,0) === 100;
export const validRating = n => Number.isInteger(n) && n >= 1 && n <= 10;
export const completeScores = (options,criteria,scores) => validNames(options) && validNames(criteria) && validWeights(criteria) && options.every(o=>criteria.every(c=>validRating(scores[o.id]?.[c.id])));
export const rankOptions = (options,criteria,scores) => completeScores(options,criteria,scores) ? options.map(o=>({...o, score:weightedScore(criteria.map(c=>({...c,weight:c.weight/100})),scores[o.id])})).sort((a,b)=>b.score-a.score) : [];
export const tiedLeaders = rankings => rankings.filter(r=>sameScore(r.score,rankings[0].score));
export const evenWeights = items => items.map((item,i)=>({...item,weight:Math.floor(100/items.length)+(i<100%items.length?1:0)}));
export function parseEstimates(outcomes) {
  const [worst,likely,best] = [outcomes.worst,outcomes.likely,outcomes.best].map(parseOutcome);
  if (![worst,likely,best].every(v=>Number.isFinite(v)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER)) return {error:'Enter three valid dollar values, such as -$50K, $120K, or $450K.'};
  if (worst>=best || likely<worst || likely>best) return {error:'Worst must be below best, and most likely must lie between them.'};
  return {worst,likely,best};
}
export function scenarioResult(outcomes, random=Math.random) {
  const parsed=parseEstimates(outcomes); if(parsed.error) return parsed;
  return {...parsed, ...simulateTriangular(parsed.worst,parsed.likely,parsed.best,10000,random)};
}
export function sensitivity(rankings,criteria,options,scores) {
  if(rankings.length<2 || tiedLeaders(rankings).length>1) return [];
  return criteria.filter(c=>c.weight>0&&c.weight<100).flatMap(c=>{
    const rest=criteria.filter(x=>x.id!==c.id).map(x=>({...x,weight:x.weight/100}));
    const after=options.map(o=>({...o,score:weightedScore(rest,scores[o.id])})).sort((a,b)=>b.score-a.score);
    return after.length>1 && !sameScore(after[0].score,after[1].score) && after[0].id!==rankings[0].id ? [{criterion:c.name,leader:after[0].name}] : [];
  });
}
export const EXAMPLE={
 statement:'How should our product team improve its collaboration tools?',
 objectives:'Within six months, reduce handoff delays and duplicate work without disrupting active product launches. Keep annual net costs within the agreed budget.',
 stakes:'$100K–$500K',reversibility:'Moderate',
 options:[{id:'o1',name:'Upgrade existing tools'},{id:'o2',name:'Adopt a specialist platform'},{id:'o3',name:'Run a phased pilot'}],
 criteria:[{id:'c1',name:'Affordability',weight:25},{id:'c2',name:'Team adoption',weight:25},{id:'c3',name:'Capabilities',weight:25},{id:'c4',name:'Rollout speed',weight:15},{id:'c5',name:'Implementation confidence',weight:10}],
 scores:{o1:{c1:9,c2:7,c3:5,c4:9,c5:8},o2:{c1:4,c2:8,c3:9,c4:5,c5:6},o3:{c1:7,c2:9,c3:8,c4:6,c5:9}},
 selected:'o3',
 outcomes:{worst:'-120000',likely:'180000',best:'420000'}, horizon:'12 months',
 risks:[{id:'r1',description:'The pilot has low participation and fails to represent the broader team.',likelihood:'medium',impact:'high',mitigation:'Recruit representative teams and set minimum participation before interpreting results.'},{id:'r2',description:'Integration work consumes more engineering time than anticipated.',likelihood:'medium',impact:'high',mitigation:'Time-box integration and document an exit criterion.'},{id:'r3',description:'Early enthusiasm is mistaken for sustained adoption.',likelihood:'high',impact:'medium',mitigation:'Measure active use and handoff time again after the novelty period.'}],
 judgment:'o3',rationale:'A phased pilot balances adoption and capabilities while limiting the commitment. The model favors it, but the adoption assumptions remain untested.',
 evidence:'Compare pilot and baseline handoff times, active usage, and integration costs at 90 days. Reconsider if adoption or cycle time fails to improve.'
};
