import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {brier,gap,describeGap,validHistory,loadHistory,summarizeHistory,sourceLabel,EXAMPLE,EXAMPLE_OUTCOME,EXAMPLE_DRAFT,PRESETS,normalizeGenerated} from '../qa-coach/apps/intuition-duel/src/duelModel.mjs';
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
test('generated responses require three valid distinct questions, integer percentages, bilateral reasoning, and model provenance',()=>{
 const example=structuredClone(EXAMPLE);delete example.source;delete example.id;delete example.domain;
 const list=[0,50,100].map((n,i)=>({...example,text:'Fictional scenario '+i,aiEstimate:n}));
 const generated=normalizeGenerated(list,'Custom');assert.equal(generated.length,3);
 assert.ok(generated.every(q=>q.source==='model'&&q.domain==='Custom'));
 assert.throws(()=>normalizeGenerated([], 'Custom'));
 assert.throws(()=>normalizeGenerated([list[0],list[0],list[2]], 'Custom'));
 assert.throws(()=>normalizeGenerated([{...list[0],aiEstimate:.5},list[1],list[2]], 'Custom'));
 assert.throws(()=>normalizeGenerated([{...list[0],aiRightRationale:[]},list[1],list[2]], 'Custom'));
});
test('first-stage example, blinded estimate, revision, explicit outcome and save safeguards',()=>{
 const code=readFileSync(new URL('../qa-coach/apps/intuition-duel/src/App.tsx',import.meta.url),'utf8');
 assert.match(code,/onClick=\{\(\)=>start\(true\)\}/);
 assert.match(code,/function start\(demo:boolean\).*setStep\(0\)/);
 assert.match(code,/function lock\(\)[\s\S]*?setStep\(2\)/);
 assert.match(code,/onClick=\{\(\)=>setStep\(3\)\}/);
 assert.match(code,/onClick=\{\(\)=>setStep\(4\)\}/);
 assert.match(code,/onClick=\{\(\)=>setRevealed\(true\)\}/);
 assert.match(code,/if\(saved\|\|example\|\|!question\)return/);
 assert.match(code,/locked&&question&&/);
 assert.doesNotMatch(code,/Calibration Score|Victory|Winner|AI slightly lower/);
});
test('AI action receives only a topic and requires the evidence visible to both participants',()=>{
 const service=readFileSync(new URL('../qa-coach/apps/intuition-duel/src/services/aiService.ts',import.meta.url),'utf8');
 const actions=readFileSync(new URL('../server/ai/actions.mjs',import.meta.url),'utf8');
 assert.match(service,/callAI<.*>\('intuition.scenarios',\{domain:domainName\}\)/);
 assert.match(actions,/concrete fictional facts shared with the human/);
 assert.match(actions,/only the facts visible in the question/);
});
