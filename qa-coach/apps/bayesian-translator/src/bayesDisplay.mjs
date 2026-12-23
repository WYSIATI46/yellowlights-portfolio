// Display helpers keep exact probability math separate from visual rounding.
export function formatPosterior(pct) {
  if (!Number.isFinite(pct)) return 'Undefined';
  const rounded=pct.toFixed(1);
  if(pct>0 && Number(rounded)===0) return '<0.1%';
  if(pct<100 && Number(rounded)===100) return '>99.9%';
  return rounded+'%';
}
export function formatExpectedCount(value) {
  if(value>0 && value<0.01) return '<0.01';
  return value.toLocaleString('en-US',{maximumFractionDigits:2});
}
export function allocateIconCounts(f) {
  const keys=['truePositives','falsePositives','falseNegatives','trueNegatives'];
  const entries=keys.map(key=>({key,base:Math.floor(f[key]),remainder:f[key]-Math.floor(f[key])}));
  const counts=Object.fromEntries(entries.map(e=>[e.key,e.base]));
  const target=Math.round(f.N);
  let left=target-entries.reduce((s,e)=>s+e.base,0);
  entries.sort((a,b)=>b.remainder-a.remainder);
  for(let i=0;i<left;i++) counts[entries[i%entries.length].key]++;
  return counts;
}
