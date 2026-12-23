import test from 'node:test';
import assert from 'node:assert/strict';
import {weightedScore, formatWeightedScore, sameScore, parseOutcome, rangePosition, simulateTriangular} from '../components/decisionProtocolMath.mjs';

test('shared AI adoption case matches Tradeoff Visualizer', () => {
  const criteria = [30,25,20,15,10].map((w,i)=>({id:String(i),weight:w/100}));
  const score = ratings=>weightedScore(criteria,Object.fromEntries(ratings.map((r,i)=>[String(i),r])));
  assert.equal(score([9,9,4,3,10]),7.2);
  assert.equal(score([8,7,6,8,5]),7.05);
  assert.equal(score([7,8,9,9,8]),8.05);
  assert.equal(formatWeightedScore(7.05),'7.1');
  assert.equal(formatWeightedScore(8.05),'8.1');
});
test('zero-weight items cannot alter ranking; equal values recognized as tie',()=>{
  const c=[{id:'a',weight:1},{id:'b',weight:0}];
  assert.equal(weightedScore(c,{a:7,b:10}),7);
  assert.equal(weightedScore(c,{a:7,b:1}),7);
  assert.ok(sameScore(7,7));
});
test('currency inputs reject partial or malformed text',()=>{
  assert.equal(parseOutcome('-$180K'),-180000);
  assert.equal(parseOutcome('$1.5M'),1500000);
  assert.equal(parseOutcome('50,000'),50000);
  for(const s of ['123junk','5K garbage','1,23','','Infinity','1e10']) assert.ok(Number.isNaN(parseOutcome(s)));
});
test('triangular simulation approximates exact mean; bounds and quantiles valid',()=>{
  let i=0;const res=simulateTriangular(-180000,120000,450000,10000,()=> (++i-0.5)/10000);
  assert.ok(Math.abs(res.mean-130000)<100);
  assert.ok(res.p10>=-180000 && res.p90<=450000 && res.p10<res.median && res.median<res.p90);
  assert.ok(Math.abs(res.probLoss-(180000**2/(630000*300000)))<0.001);
  assert.equal(rangePosition(0,-100,100),50);
  assert.throws(()=>simulateTriangular(0,-1,100));
});
