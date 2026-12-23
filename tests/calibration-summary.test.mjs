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
