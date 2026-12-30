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

import {rankOptions,leaderIds,exactScore,nearestLeaderChange,distinctNames,EXAMPLE} from '../src/decisionMath.mjs';
test('fictional case is fully scored with exact rankings, distinct tradeoffs and a real lead reversal',()=>{
  const {options,criteria,scores}=EXAMPLE;
  assert.equal(criteria.reduce((sum,c)=>sum+c.weight,0),100);
  const base=rankOptions(options,criteria,scores);
  assert.deepEqual(base.map(x=>[x.id,x.points]),[['o3',780],['o1',740],['o2',660]]);
  assert.equal(exactScore(base[0].points),'7.80');
  assert.deepEqual(leaderIds(base),['o3']);
  const alternate=changeWeight(criteria,'c4',60);
  assert.deepEqual(leaderIds(rankOptions(options,alternate,scores)),['o1']);
  assert.deepEqual(criteria.map(c=>c.weight),[25,25,25,15,10]);
});
test('nearest change uses the same allocation policy and is genuinely nearest',()=>{
  const {options,criteria,scores}=EXAMPLE;
  for(const criterion of criteria){
    const changes=nearestLeaderChange(options,criteria,scores,criterion.id);
    for(const result of changes||[]){
      const distance=Math.abs(result.delta);
      const base=leaderIds(rankOptions(options,criteria,scores));
      for(let d=1;d<distance;d++) for(const sign of [-1,1]){
        const w=criterion.weight+d*sign;
        if(w>=0&&w<=100)assert.deepEqual(leaderIds(rankOptions(options,changeWeight(criteria,criterion.id,w),scores)),base);
      }
      assert.deepEqual(rankOptions(options,changeWeight(criteria,criterion.id,result.weight),scores).filter(r=>r.points===rankOptions(options,changeWeight(criteria,criterion.id,result.weight),scores)[0].points).map(r=>r.name),result.leaders);
    }
  }
});
test('exact ties, zero weights, and no change across the full slider domain',()=>{
  const opts=[{id:'a',name:'A'},{id:'b',name:'B'}];
  const crit=[{id:'x',weight:100},{id:'y',weight:0}];
  const same={a:{x:5,y:5},b:{x:5,y:5}};
  assert.deepEqual(leaderIds(rankOptions(opts,crit,same)),['a','b']);
  assert.equal(nearestLeaderChange(opts,crit,same,'x'),null);
  assert.deepEqual(nearestLeaderChange(opts,crit,{a:{x:5,y:9},b:{x:5,y:1}},'x'),[{weight:99,delta:-1,leaders:['A']}]);
  assert.deepEqual(rankOptions(opts,crit,{a:{x:5,y:5},b:{x:5}}),[]);
});
test('duplicate or blank names invalid while distinct trimmed names valid',()=>{
  assert.equal(distinctNames([{name:' A '},{name:'a'}]),false);
  assert.equal(distinctNames([{name:' '},{name:'B'}]),false);
  assert.equal(distinctNames([{name:' A '},{name:'B'}]),true);
});
