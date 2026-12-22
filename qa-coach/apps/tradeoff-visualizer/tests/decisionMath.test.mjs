import test from 'node:test';
import assert from 'node:assert/strict';
import {allocatePercentages, changeWeight, weightedResult, completeRow, displayScore} from '../src/decisionMath.mjs';
const criteria = [30,25,20,15,10].map((weight,i)=>({id:String(i),weight}));
const scores = values => Object.fromEntries(values.map((v,i)=>[String(i),v]));
test('illustrative baseline totals and rounding',()=>{
  assert.equal(weightedResult(criteria,scores([9,9,4,3,10])).points,720);
  assert.equal(weightedResult(criteria,scores([8,7,6,8,5])).points,705);
  assert.equal(weightedResult(criteria,scores([7,8,9,9,8])).points,805);
  assert.equal(displayScore(705),'7.1');
});
test('integer weights sum to 100 for equal allocation and repeated slider moves',()=>{
  assert.deepEqual(allocatePercentages([1,1,1]),[34,33,33]);
  let c=criteria;
  for(let i=0;i<200;i++){
    const target=(i*13)%101;
    c=changeWeight(c,String(i%5),target);
    assert.equal(c.reduce((s,x)=>s+x.weight,0),100);
    assert.equal(c[i%5].weight,target);
    assert.ok(c.every(x=>Number.isInteger(x.weight)&&x.weight>=0));
  }
});
test('one criterion remains 100; an all-zero remainder can be redistributed',()=>{
  assert.equal(changeWeight([{id:'a',weight:100}],'a',30)[0].weight,100);
  const c=changeWeight([{id:'a',weight:100},{id:'b',weight:0},{id:'c',weight:0}],'a',40);
  assert.deepEqual(c.map(x=>x.weight),[40,30,30]);
});
test('missing, out-of-range and fractional ratings cannot be scored',()=>{
  for(const vals of [[9,9,4,3],[9,9,4,3,11],[9,9,4,3,1.5],[9,9,4,3,0],[9,9,4,3,-1]]){
    assert.equal(completeRow(criteria,scores(vals)),false);
    assert.equal(weightedResult(criteria,scores(vals)),null);
  }
});
test('sensitivity can change the leading option',()=>{
  const adjusted=[50,30,5,5,10].map((weight,i)=>({id:String(i),weight}));
  assert.ok(weightedResult(adjusted,scores([9,9,4,3,10])).points>weightedResult(adjusted,scores([7,8,9,9,8])).points);
});
