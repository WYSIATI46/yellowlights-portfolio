import test from 'node:test';
import assert from 'node:assert/strict';
import {scanWorkflow, makePilotPlan, formatPilotPlaybook} from '../qa-coach/apps/centaur-composer/src/pilotPlan.mjs';
import {calculateProfile} from '../qa-coach/apps/decision-speed/src/profile.mjs';

const ai = {id:'a',type:'ai',action:'Generate options'};
const human = {id:'h',type:'human',action:'Review independently'};
const joint = {id:'j',type:'hybrid',action:'Resolve discrepancies'};
test('AI followed by human flags anchoring; reverse flags ignored critique and final accountability',()=>{
  assert.deepEqual(scanWorkflow([ai,human]).map(r=>r.type),['Anchoring risk']);
  assert.deepEqual(scanWorkflow([human,ai]).map(r=>r.type),['Uncritical or ignored review','Final decision accountability']);
});
test('joint step is not mistaken for pure automation',()=>{
  assert.equal(scanWorkflow([joint]).length,0);
  assert.equal(scanWorkflow([ai]).at(-1).type,'Final decision accountability');
  assert.equal(scanWorkflow([human]).at(-1).type,'No AI contribution');
});
test('pilot counts actual workflow, records no fabricated results, distinguishes proposed safeguards',()=>{
  const workflow=[ai,human,joint], risks=scanWorkflow(workflow);
  const data={taskName:'Test task',stakes:80,reversibility:90,frequency:50,capabilities:[{domain:'unassigned',text:'Ethical judgment'}],workflow,risks,appliedMitigations:{},success:'No critical errors',stop:'Any critical error'};
  let plan=makePilotPlan(data);
  assert.deepEqual(plan.counts,{human:1,ai:1,hybrid:1,unassigned:1,flagged:1,planned:0});
  assert.match(formatPilotPlaybook(plan),/No test cases have been run/);
  assert.match(formatPilotPlaybook(plan),/Suggested safeguard \(not yet selected\)/);
  data.appliedMitigations[risks[0].id]='Independent check';
  plan=makePilotPlan(data);
  assert.equal(plan.counts.planned,1);
  assert.match(formatPilotPlaybook(plan),/Planned safeguard: Independent check/);
  assert.match(formatPilotPlaybook(plan),/Stop\/escalation criteria: Any critical error/);
  assert.match(formatPilotPlaybook(plan),/human-only, AI-only/);
  assert.equal(plan.workflow[2].type,'hybrid');
});
const low={reversibility:1,stakes:1,time:5,info:1,expertise:1,emotion:1};
test('low risk may use quick review',()=>assert.match(calculateProfile(low).title,/quick decision/));
test('high stakes or irreversible decisions cannot be averaged into quick review',()=>{
  for(const key of ['reversibility','stakes']) {
    for(const rating of [4,5]) {
      const p=calculateProfile({...low,[key]:rating});
      assert.ok(p.score>=60);
      assert.doesNotMatch(p.title,/quick decision/);
    }
  }
});
test('urgent high stakes calls for rapid risk-focused checks without mandatory delay',()=>{
  const p=calculateProfile({...low,stakes:5,time:1,emotion:5});
  assert.match(p.title,/rapid, risk-focused/);
  assert.match(p.warning,/do not treat a lengthy review as mandatory/);
  assert.match(p.warning,/Do not delay urgent safety-critical action/);
});
test('missing expertise cannot be described as assured intuition',()=>{
  assert.match(calculateProfile({...low,expertise:5}).title,/focused review/);
});
test('missing inputs rejected',()=>assert.throws(()=>calculateProfile({stakes:5})));
test('every rating combination yields bounded profile with correct material-risk floor',()=>{
  for(let n=0;n<5**6;n++){
    let t=n; const a={};
    for(const key of Object.keys(low)){a[key]=1+(t%5);t=Math.floor(t/5);}
    const r=calculateProfile(a);
    assert.ok(r.score>=0&&r.score<=100);
    if(a.stakes>=4||a.reversibility>=4)assert.ok(r.score>=60);
    if(a.emotion===5)assert.match(r.warning,/safe to wait/);
  }
});
