import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {brier,gap,describeGap,validHistory,loadHistory,summarizeHistory,sourceLabel,EXAMPLE,EXAMPLE_OUTCOME,EXAMPLE_DRAFT,PRESETS,normalizeGenerated,validFutureDate,freshQuestions,summaryCounts} from '../qa-coach/apps/intuition-duel/src/duelModel.mjs';
const rec=(extras={})=>({id:'a',domain:'Technology',questionText:'Question',userEstimate:70,aiEstimate:55,timestamp:1,...extras});
test('probability boundaries and ties have genuine absolute differences',()=>{
 assert.equal(gap(0,100),100);assert.equal(gap(50,50),0);assert.equal(gap(30,90),60);
 assert.equal(gap(-1,0),null);assert.equal(gap(0.5,50),null);
 assert.match(describeGap(60,40),/20 percentage points higher/);
 assert.match(describeGap(0,40),/40 percentage points lower/);
 assert.match(describeGap(0,0),/Agreement does not verify accuracy/);
});
test('Brier is calculated only for explicit binary outcomes',()=>{
 assert.equal(brier(0,0),0);assert.equal(brier(100,1),0);assert.equal(brier(0,1),1);assert.equal(brier(100,0),1);
 assert.equal(brier(50,0),.25);assert.equal(brier(50,1),.25);assert.equal(brier(70,null),null);
 assert.equal(brier(101,1),null);assert.equal(brier(50,2),null);
 assert.equal(brier(EXAMPLE_DRAFT.estimate,EXAMPLE_OUTCOME.value).toFixed(3),'0.490');
 assert.equal(brier(EXAMPLE.aiEstimate,EXAMPLE_OUTCOME.value).toFixed(3),'0.303');
});
test('history is backward-compatible, bounded, validated, and uses descriptive comparisons',()=>{
 const old=rec(), modern=rec({id:'b',userEstimate:30,aiEstimate:50,source:'model',revisedEstimate:45});
 assert.deepEqual(validHistory([null,old,modern,rec({userEstimate:101}),rec({aiEstimate:'80'})]),[{...old,source:'legacy'},modern]);
 assert.equal(validHistory(Array.from({length:25},(_,i)=>rec({id:String(i)}))).length,20);
 assert.deepEqual(summarizeHistory([old,modern]),{count:2,avgGap:17.5,meanDifference:-2.5});
 assert.deepEqual(summarizeHistory([]),{count:0,avgGap:null,meanDifference:null});
 assert.deepEqual(loadHistory({getItem(){throw Error('denied')}}),[]);
 assert.deepEqual(loadHistory({getItem(){return '{'}}),[]);
});
test('offline scenarios and example are labeled illustrative rather than live AI',()=>{
 assert.equal(EXAMPLE.source,'illustrative');assert.equal(PRESETS.length,5);
 for(const p of PRESETS){assert.equal(p.source,'illustrative');assert.match(p.text,/fictional/i);assert.ok(p.aiRightRationale.length>=2&&p.aiWrongRationale.length>=2);}
 assert.equal(sourceLabel('illustrative'),'Illustrative reference');
 assert.equal(sourceLabel('model'),'AI-generated estimate');
});
test('generated responses accept a short complete set and reject malformed or duplicate forecasts',()=>{
 const example=structuredClone(EXAMPLE);delete example.source;delete example.id;delete example.domain;
 const list=[0,50,100].map((n,i)=>({...example,text:'Fictional scenario '+i,aiEstimate:n}));
 for(const n of [1,2,3]){const generated=normalizeGenerated(list.slice(0,n),'Custom');assert.equal(generated.length,n);assert.ok(generated.every(q=>q.source==='model'&&q.domain==='Custom'));}
 assert.equal(normalizeGenerated([...list,{...list[0],text:'Extra question'}],'Custom').length,3);
 assert.throws(()=>normalizeGenerated([], 'Custom'));
 assert.throws(()=>normalizeGenerated([list[0],list[0],list[2]], 'Custom'));
 assert.throws(()=>normalizeGenerated([{...list[0],aiEstimate:.5},list[1],list[2]], 'Custom'));
 assert.throws(()=>normalizeGenerated([{...list[0],aiRightRationale:[]},list[1],list[2]], 'Custom'));
 assert.throws(()=>normalizeGenerated([...list,{...list[0],text:'Extra question',aiEstimate:-3}],'Custom'));
});
test('real forecasts must have a future calendar deadline and plausible named resolution source',()=>{
 const future=new Date(Date.now()+86400000*370).toISOString().slice(0,10);
 const example={...EXAMPLE,text:'Will the public event happen?',resolutionDate:future,resolutionSource:'Published annual report'};
 const generated=normalizeGenerated([example],'Technology','real');assert.equal(generated[0].kind,'real');
 for(const date of ['2020-01-01','2030-02-30','2030-13-01','soon'])assert.throws(()=>normalizeGenerated([{...example,resolutionDate:date}],'Technology','real'));
 assert.throws(()=>normalizeGenerated([{...example,resolutionSource:''}],'Technology','real'));
 assert.equal(validFutureDate('2032-02-29','2031-01-01'),true);
 assert.equal(validFutureDate('2031-02-29','2030-01-01'),false);
 assert.equal(validFutureDate('2031-01-01','2031-01-01'),false);
});
test('repeated questions are filtered before continuing the duel, and comparisons remain descriptive',()=>{
 const questions=[{text:'First question?'},{text:'Next question?'}];assert.deepEqual(freshQuestions(questions,[' FIRST  question? ']),[questions[1]]);
 const history=[rec({userEstimate:70,aiEstimate:55}),rec({userEstimate:50,aiEstimate:50}),rec({userEstimate:0,aiEstimate:50})];assert.deepEqual(summaryCounts(history),{higher:1,equal:1,lower:1});
});
test('production-style domain grid and streamlined blind → reveal workflow are retained',()=>{
 const app=readFileSync(new URL('../qa-coach/apps/intuition-duel/src/App.tsx',import.meta.url),'utf8');
 for(const domain of ['Technology Timelines','Market Trends','Career Outcomes','Policy Forecasts','Interpersonal Predictions','Geopolitics','Health & Medicine','Climate & Environment','Arts & Culture','Space Exploration','Energy Transitions','Education & Learning','Food & Agriculture','Transportation & Mobility','Urban Planning','Sports & Athletics','Artificial Intelligence']) assert.ok(app.includes(domain));
 assert.ok(app.includes('Choose Your Own')&&app.includes('className="domain-grid"'));
 assert.match(app,/onClick=\{\(\)=>begin\(true\)\}/);assert.match(app,/function begin\(demo:boolean\).*setView\('domain'\)/);
 assert.match(app,/function lock\(\)[\s\S]*?setView\('reveal'\)/);
 assert.match(app,/if\(!example\)\{/);
 assert.match(app,/if\(outcomeRevealed\)return/);
 assert.match(app,/!outcomeRevealed&&<details className="optional-revision"/);
 assert.match(app,/onClick=\{\(\)=>setOutcomeRevealed\(true\)\}/);
 assert.match(app,/if\(index\+1<questions.length\)/);
 assert.match(app,/if\(token!==requestId.current\)return/);
 assert.match(app,/controller.current\?\.abort\(\)/);
 assert.doesNotMatch(app,/Your Calibration Score|AI Calibration Score|AI slightly lower|Stage \d of/);
});
test('AI actions send the topic only, require future real forecasts or shared fictional facts, and reject unsupported weights',()=>{
 const service=readFileSync(new URL('../qa-coach/apps/intuition-duel/src/services/aiService.ts',import.meta.url),'utf8');
 const actions=readFileSync(new URL('../server/ai/actions.mjs',import.meta.url),'utf8');
 assert.match(service,/callAI<.*>\(kind==='real'\?'intuition.forecasts':'intuition.scenarios',\{domain:domainName\},signal\)/);
 assert.match(actions,/fictional facts visible to both sides/);
 assert.match(actions,/You have no live research tools/);
 assert.match(actions,/future deadline/);
});
