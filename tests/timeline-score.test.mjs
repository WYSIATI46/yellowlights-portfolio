import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreTimeline} from '../qa-coach/apps/experiencing-remembering/src/timelineScore.mjs';
const score=(a)=>scoreTimeline(a.map(intensity=>({intensity})));
test('sample timeline preserves entered ratings precisely',()=>assert.deepEqual(score([2,5,8,4,-1]),{peakIndex:2,peak:8,end:-1,memoryScore:3.5,experienceScore:3.6}));
test('strong negative peak is not overlooked; ties use earliest signed rating',()=>{assert.deepEqual(score([3,-10,2]),{peakIndex:1,peak:-10,end:2,memoryScore:-4,experienceScore:-5/3});assert.equal(score([-8,8,1]).peak,-8);assert.equal(score([0,0]).memoryScore,0);});
test('reject invalid timeline ratings and insufficient moments',()=>{for(const a of [[],[1],[0,NaN],[12,0]])assert.throws(()=>score(a));});

import {actions} from '../server/ai/actions.mjs';
test('lesson and narrative leave bounded output headroom',()=>{assert.equal(actions['judgment.lesson'].maxTokens,500);assert.equal(actions['experience.narrative'].maxTokens,450);assert.match(actions['judgment.lesson'].system,/90 words/);});
