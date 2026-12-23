import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {experimentConfigs} from '../qa-coach/apps/heuristics-playground/src/data/experimentConfigs.ts';
import {biases} from '../qa-coach/apps/heuristics-playground/src/data/biases.ts';
const root=new URL('../qa-coach/apps/heuristics-playground/src/',import.meta.url);
const src=p=>readFileSync(new URL(p,root),'utf8');
test('all 25 advertised heuristics map to 22 illustrative or 3 dedicated exercises',()=>{
 const dedicated=['anchoring','framing','loss-aversion'];
 assert.equal(biases.length,25);
 assert.equal(Object.keys(experimentConfigs).length,22);
 assert.deepEqual(new Set(biases.map(b=>b.id)),new Set([...dedicated,...Object.keys(experimentConfigs)]));
 for(const config of Object.values(experimentConfigs)){
   assert.ok(config.setupText && config.mechanismText && config.countermeasureText);
   assert.ok(config.options.length>=2 && config.options.length<=3);
   assert.equal(new Set(config.options.map(o=>o.id)).size,config.options.length);
   for(const option of config.options){
      assert.deepEqual(Object.keys(option).sort(),['id','label']);
      assert.ok(typeof config.resultText(option.id)==='string' && config.resultText(option.id).length>0);
   }
 }
});
test('generic examples and AI mapping cannot display invented research percentages',()=>{
 for(const p of ['types.ts','data/experimentConfigs.ts','components/experiments/GenericChoiceExperiment.tsx','services/aiService.ts']) assert.doesNotMatch(src(p),/researchPercentage|Research Averages/);
 assert.match(src('components/experiments/GenericChoiceExperiment.tsx'),/does not measure your bias/);
});
test('dedicated examples distinguish verified published samples and hypothetical responses',()=>{
 const anchoring=src('components/experiments/Anchoring.tsx');
 assert.match(anchoring,/50\.1 years/);assert.match(anchoring,/66\.7 years/);assert.match(anchoring,/Study 3/);
 assert.match(anchoring,/single estimate cannot establish/);
 const framing=src('components/experiments/Framing.tsx');
 assert.match(framing,/n=152/);assert.match(framing,/n=155/);assert.match(framing,/10\.1126\/science\.7455683/);
 const loss=src('components/experiments/LossAversion.tsx');
 assert.doesNotMatch(loss,/Typical Human Average|Your Loss Aversion Ratio|Rational Expected Value/);
 assert.match(loss,/not a measured loss-aversion coefficient/);
 assert.match(loss,/I would not accept at any shown amount/);
});
