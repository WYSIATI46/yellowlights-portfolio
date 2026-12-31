import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeCalibration} from '../qa-coach/apps/judgment-calibrator/src/calibrationSummary.mjs';
test('eight true statements of ten 50% forecasts are reported without AI arithmetic',()=>{
 const r=Array.from({length:10},(_,i)=>({confidence:50,actual:i<8}));
 assert.deepEqual(summarizeCalibration(r),{count:10,trueCount:8,trueFrequency:80,meanConfidence:50,identicalConfidence:true});
});
test('empty session and mixed probabilities handled explicitly',()=>{
 assert.equal(summarizeCalibration([]),null);
 assert.deepEqual(summarizeCalibration([{confidence:20,actual:false},{confidence:80,actual:true}]),{count:2,trueCount:1,trueFrequency:50,meanConfidence:50,identicalConfidence:false});
});

import {brierScore, analyzeRound, resolveRecord} from '../qa-coach/apps/judgment-calibrator/src/calibrationSummary.mjs';
import {BANK,builtInRound,numericalRound,exampleRound,examplePracticeRound,validAIQuestions} from '../qa-coach/apps/judgment-calibrator/src/practiceBank.mjs';
test('Brier scores at endpoints, neutral and invalid probability',()=>{
 assert.equal(brierScore(100,true),0);assert.equal(brierScore(0,false),0);
 assert.equal(brierScore(100,false),1);assert.equal(brierScore(0,true),1);
 assert.equal(brierScore(50,false),.25);assert.equal(brierScore(50,true),.25);
 assert.throws(()=>brierScore(-1,true));assert.throws(()=>brierScore(101,false));assert.throws(()=>brierScore(NaN,true));assert.throws(()=>brierScore(50,null));
});
test('skipped and unresolved records do not enter metrics',()=>{
 const r=analyzeRound([{confidence:0,actual:false},{confidence:100,actual:true},{confidence:10,actual:null}]);
 assert.equal(r.brier,0);assert.equal(r.scored,2);assert.equal(r.unscored,1);
 assert.equal(r.points.length,2);assert.equal(r.points[1].range,'90–100%');assert.equal(r.gap,0);
 const empty=analyzeRound([{confidence:50,actual:null}]);assert.equal(empty.brier,null);assert.equal(empty.summary,null);assert.deepEqual(empty.points,[]);
});
test('chart buckets use actual mean confidence and frequency with boundary handling',()=>{
 const r=analyzeRound([{confidence:10,actual:true},{confidence:19,actual:false},{confidence:20,actual:true},{confidence:100,actual:false}]);
 assert.equal(r.points[0].confidence,14.5);assert.equal(r.points[0].frequency,50);assert.equal(r.points[0].count,2);
 assert.equal(r.points[1].confidence,20);assert.equal(r.points[2].confidence,100);
});
test('fictional demonstration is fully resolved; aggregate gap and score are correct',()=>{
 const r=analyzeRound(exampleRound()); assert.equal(r.scored,10);assert.equal(r.unscored,0);
 assert.equal(r.points.length,2);assert.equal(r.points[0].frequency,20);assert.equal(r.points[1].frequency,60);
 assert.ok(Math.abs(r.brier-.22)<1e-10);assert.equal(r.gap,10);
});
test('AI resolution requires independent evidence and explicit actual outcome; built-in result is immutable',()=>{
 const q={id:'q',domain:'test',text:'statement',isTrue:false,verified:false,aiReasoning:'suggestion'};
 assert.equal(resolveRecord(q,80,'note').actual,null);
 assert.equal(resolveRecord(q,80,'note',true,' ').actual,null);
 assert.equal(resolveRecord(q,80,'note',null,'source').actual,null);
 const r=resolveRecord(q,80,' note ',true,' consulted source ');assert.equal(r.actual,true);assert.equal(r.source,'consulted source');assert.equal(r.reasoning,'note');
 assert.equal(resolveRecord({...q,verified:true},80,'',true,'source').actual,false);
});
test('curated questions have unique IDs, nonblank answer keys and mixed outcomes',()=>{
 assert.equal(new Set(BANK.map(q=>q.id)).size,BANK.length);assert.ok(BANK.every(q=>q.verified&&q.explanation&&q.text));
 assert.ok(BANK.some(q=>q.isTrue)&&BANK.some(q=>!q.isTrue));
 for(const count of [5,10]){const set=builtInRound(count);assert.equal(set.length,count);assert.equal(new Set(set.map(q=>q.id)).size,count);}
});
test('numerical key matches actual arithmetic over deterministic high and low estimates',()=>{
 for(const v of [0,.2,.49,.5,.75,.999]){
  const set=numericalRound(10,()=>v);assert.equal(set.length,10);
  for(const q of set){const m=q.text.match(/(\d+) teams each complete (\d+) tasks.*at least ([\d,]+) tasks/); assert.ok(m);assert.equal(q.isTrue,Number(m[1])*Number(m[2])>=Number(m[3].replaceAll(',','')));assert.equal(q.verified,true);}
 }
});
test('AI set validation rejects missing, duplicate and malformed content',()=>{
 const good=Array.from({length:10},(_,i)=>({text:'Statement '+i,isTrue:i%2===0,aiReasoning:'Explanation'}));
 assert.equal(validAIQuestions(good),true);assert.equal(validAIQuestions(good.slice(0,9)),false);
 assert.equal(validAIQuestions([...good.slice(0,9),good[0]]),false);
 assert.equal(validAIQuestions(good.map(q=>({...q,isTrue:'true'}))),false);
});

test('guided example starts with questions and prefilled probabilities, then builds the same report through resolution',()=>{
 const example=examplePracticeRound();
 assert.equal(example.length,10);
 assert.equal(new Set(example.map(item=>item.question.id)).size,10);
 const records=[];
 for(const item of example){assert.equal(item.question.verified,true);records.push(resolveRecord(item.question,item.probability,''));}
 assert.deepEqual(records,exampleRound());
 assert.equal(analyzeRound(records).brier,analyzeRound(exampleRound()).brier);
});
