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

// Rank using integer points (hundredths of a point), not the rounded display.
export function rankOptions(options, criteria, scores) {
  if (!options.every(o => completeRow(criteria, scores[o.id]))) return [];
  return options.map(o => ({ ...o, ...weightedResult(criteria, scores[o.id]) }))
    .sort((a,b) => b.points - a.points);
}
export const leaderIds = results => results.filter(r => r.points === results[0]?.points).map(r=>r.id).sort();
export const exactScore = points => (points / 100).toFixed(2);
export const distinctNames = items => items.every(o => o.name.trim()) &&
  new Set(items.map(o=>o.name.trim().toLocaleLowerCase())).size === items.length;

// Search the actual integer slider space, with the same allocation policy as the UI.
// A change includes winning outright, losing outright, or joining/leaving a tie.
export function nearestLeaderChange(options, criteria, scores, id) {
  const base = criteria.find(c=>c.id===id);
  const current = rankOptions(options, criteria, scores);
  if (!base || !current.length || criteria.length<2) return null;
  const key = leaderIds(current).join('|');
  for(let distance=1;distance<=100;distance++){
    const candidates=[];
    for(const weight of [base.weight-distance,base.weight+distance]){
      if(weight<0||weight>100) continue;
      const adjusted=changeWeight(criteria,id,weight);
      const ranked=rankOptions(options,adjusted,scores);
      if(leaderIds(ranked).join('|')!==key)
        candidates.push({weight,delta:weight-base.weight,leaders:ranked.filter(r=>r.points===ranked[0].points).map(r=>r.name)});
    }
    if(candidates.length) return candidates;
  }
  return null;
}

export const EXAMPLE = {
  decision: 'How should our product team improve its collaboration tools?',
  options: [
    {id:'o1',name:'Upgrade existing tools'},
    {id:'o2',name:'Adopt a specialist platform'},
    {id:'o3',name:'Run a phased pilot'},
  ],
  criteria: [
    {id:'c1',name:'Affordability',weight:25},
    {id:'c2',name:'Team adoption',weight:25},
    {id:'c3',name:'Capabilities',weight:25},
    {id:'c4',name:'Rollout speed',weight:15},
    {id:'c5',name:'Implementation confidence',weight:10},
  ],
  scores: {
    o1:{c1:9,c2:7,c3:5,c4:9,c5:8},
    o2:{c1:4,c2:8,c3:9,c4:5,c5:6},
    o3:{c1:7,c2:9,c3:8,c4:6,c5:9},
  }
};
