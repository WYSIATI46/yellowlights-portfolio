import test from 'node:test';
import assert from 'node:assert/strict';
import { DIMENSIONS, LEVELS, APPROACHES, EXAMPLE, EXAMPLE_QUESTIONS, validAnswers, validReview, labelFor, calculateProfile } from '../qa-coach/apps/decision-speed/src/profile.mjs';
const low={reversibility:1,stakes:1,time:5,info:1,expertise:1,emotion:1};
test('fictional scenario is fully populated and demonstrates urgency versus effort',()=>{
  assert.ok(validAnswers(EXAMPLE.answers));
  assert.ok(DIMENSIONS.every(d=>EXAMPLE.contexts[d.id]&&labelFor(d.id,EXAMPLE.answers[d.id])!=='Not rated'));
  const p=calculateProfile(EXAMPLE.answers);
  assert.equal(p.level,3);assert.equal(p.approach,'Rapid risk-focused review');
  assert.equal(p.timeLabel,'Today');assert.ok(p.drivers.length>=3);assert.ok(validReview({questions:EXAMPLE_QUESTIONS}));
});
test('review effort remains invariant under time and emotion changes',()=>{
  const a={...low,stakes:4,info:5};
  const baseline=calculateProfile(a);
  for(let time=1;time<=5;time++)for(let emotion=1;emotion<=5;emotion++){
    const p=calculateProfile({...a,time,emotion});
    assert.equal(p.score,baseline.score);assert.equal(p.level,baseline.level);
    if(time<=2){assert.equal(p.approach,'Rapid risk-focused review');assert.match(p.warning,/Time is limited/);}
    if(emotion===5)assert.match(p.warning,/Do not delay urgent safety-critical action/);
  }
});
test('high emotional activation triggers an actionable pause without inflating review effort',()=>{
  let p=calculateProfile({...low,emotion:5});
  assert.equal(p.level,0);assert.equal(p.score,0);assert.equal(p.approach,'Pause and reassess');assert.match(p.title,/Pause briefly/);
  p=calculateProfile({...low,emotion:5,time:1});
  assert.match(p.warning,/Do not delay urgent safety-critical action/);assert.equal(p.score,0);
});
test('critical ratings cannot be averaged away, even with a short deadline',()=>{
  for(const key of ['stakes','reversibility']) {
    const p=calculateProfile({...low,[key]:5,time:1});
    assert.equal(p.level,3);assert.equal(p.score,80);
    assert.equal(p.approach,'Rapid risk-focused review');assert.match(p.steps[0],/deadline/);
  }
});
test('rubric bands, steps, driver records, recommended approaches stay consistent for all realizable ratings',()=>{
  const combinations=DIMENSIONS.map(d=>d.options.flatMap((option,i)=>option?[i+1]:[]));
  for(const a of combinations[0])for(const b of combinations[1])for(const c of combinations[2])
  for(const d of combinations[3])for(const e of combinations[4])for(const f of combinations[5]){
    const p=calculateProfile({reversibility:a,stakes:b,time:c,info:d,expertise:e,emotion:f});
    assert.equal(p.level,Math.min(3,Math.floor(p.score/25)));
    assert.ok(LEVELS[p.level]);assert.ok(APPROACHES.includes(p.approach));assert.equal(p.steps.length,3);
    assert.ok(p.drivers.length>0);assert.equal(p.urgent,c<=2);
  }
});
test('empty, incomplete and malformed inputs cannot generate a result',()=>{
  for(const a of [null,{}, {...low,time:0},{...low,stakes:5.5},{...low,emotion:'5'}]) {
    assert.equal(validAnswers(a),false);assert.throws(()=>calculateProfile(a));
  }
});
test('AI review must contain distinct, bounded actual question strings',()=>{
  for(const r of [null,{}, {questions:[]},{questions:['Do it now.']},{questions:['?']},{questions:['Same?','same?']},{questions:['a'.repeat(451)+'?']}]){
    assert.ok(!validReview(r));
  }
  assert.ok(validReview({questions:['Could the deadline be negotiated?','What evidence would change the choice?']}));
});
