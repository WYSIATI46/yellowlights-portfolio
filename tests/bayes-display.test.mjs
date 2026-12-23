import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formatPosterior,formatExpectedCount,allocateIconCounts} from '../qa-coach/apps/bayesian-translator/src/bayesDisplay.mjs';
test('rare probabilities and counts are never rounded to exact zero or certainty',()=>{
 assert.equal(formatPosterior(NaN),'Undefined');assert.equal(formatPosterior(0),'0.0%');
 assert.equal(formatPosterior(100),'100.0%');assert.equal(formatPosterior(0.0001),'<0.1%');assert.equal(formatPosterior(99.9999),'>99.9%');
 assert.equal(formatExpectedCount(0),'0');assert.equal(formatExpectedCount(.001),'<0.01');assert.equal(formatExpectedCount(.01),'0.01');
});
test('icon legend and allocation sum to 1000 across rounding ties and rare outcomes',()=>{
 const keys=['truePositives','falsePositives','falseNegatives','trueNegatives'];
 for(const vals of [[9,89.1,1,900.9],[0.00999,0.099999,0.00001,999.890001],[333.5,333.5,332.5,.5],[0,0,0,1000]]){
  const f={N:1000,...Object.fromEntries(keys.map((k,i)=>[k,vals[i]]))};
  const icons=allocateIconCounts(f);assert.equal(Object.values(icons).reduce((s,v)=>s+v,0),1000);
  for(const k of keys){assert.ok(Number.isInteger(icons[k]));assert.ok(Math.abs(icons[k]-f[k])<1);}
 }
});
