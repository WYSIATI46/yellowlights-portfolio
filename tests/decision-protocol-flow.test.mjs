import test from 'node:test';
import assert from 'node:assert/strict';
import {EXAMPLE,validNames,validWeights,completeScores,rankOptions,tiedLeaders,evenWeights,parseEstimates,scenarioResult,sensitivity} from '../components/decisionProtocolFlow.mjs';
test('fictional example has distinct options, 100% weights, complete user ratings and correct rankings',()=>{
 const {options,criteria,scores}=EXAMPLE;
 assert.ok(completeScores(options,criteria,scores));
 const r=rankOptions(options,criteria,scores);assert.equal(r[0].id,'o3');assert.equal(r[0].score,7.8);assert.equal(r[1].id,'o1');assert.equal(r[1].score,7.4);assert.equal(r[2].score,6.6);
});
test('invalid and incomplete entries cannot produce rankings',()=>{
 const {options,criteria,scores}=EXAMPLE;
 assert.equal(validNames([{name:'x'},{name:' X '}]),false);
 assert.equal(validNames([{name:'x'},{name:' '}]),false);
 assert.equal(validWeights([{weight:50},{weight:49}]),false);
 assert.equal(validWeights([{weight:-1},{weight:101}]),false);
 assert.deepEqual(rankOptions(options,criteria,{}),[]);
 assert.deepEqual(rankOptions(options,criteria,{...scores,o1:{...scores.o1,c1:11}}),[]);
 assert.deepEqual(rankOptions(options,criteria,{...scores,o1:{...scores.o1,c1:4.5}}),[]);
});
test('equal weights sum to 100; tie leaders and sensitivity respect score precision',()=>{
 const {options,criteria}=EXAMPLE;
 assert.equal(evenWeights(options).reduce((s,x)=>s+x.weight,0),100);
 const scores=Object.fromEntries(options.map(o=>[o.id,Object.fromEntries(criteria.map(c=>[c.id,5]))]));
 const r=rankOptions(options,criteria,scores);assert.equal(tiedLeaders(r).length,3);assert.deepEqual(sensitivity(r,criteria,options,scores),[]);
});
test('simulation handles negative values, order validation, and conditional mean',()=>{
 assert.ok(parseEstimates({worst:'$500K',likely:'$200K',best:'$100K'}).error);
 assert.ok(parseEstimates({worst:'-50K',likely:'500K',best:'200K'}).error);
 assert.ok(parseEstimates({worst:'bad',likely:'0',best:'200K'}).error);
 let i=0;const s=scenarioResult(EXAMPLE.outcomes,()=> (++i-0.5)/10000);assert.ok(Math.abs(s.mean-160000)<100);assert.ok(s.p10<s.median&&s.median<s.p90);assert.ok(s.probLoss>0&&s.probLoss<1);
});
