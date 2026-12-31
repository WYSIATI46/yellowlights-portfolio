import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scanWorkflow, makePilotPlan, formatPilotPlaybook, createExample} from '../qa-coach/apps/centaur-composer/src/pilotPlan.mjs';

const build = (brief=createExample(),appliedMitigations={}) => makePilotPlan({...brief,risks:scanWorkflow(brief.workflow),appliedMitigations,example:true});
test('fictional inputs are freshly cloned, specific to one task and editable',()=>{
  const a=createExample(), b=createExample();
  a.workflow[0].action='Changed';a.capabilities[0].domain='unassigned';
  assert.notEqual(a.workflow[0].action,b.workflow[0].action);
  assert.notEqual(a.capabilities[0].domain,b.capabilities[0].domain);
  assert.ok(b.capabilities.every(c=>c.text.trim()&&c.domain!=='unassigned'));
  assert.equal(b.workflow.at(-1).type,'human');
});
test('fictional example produces real diagnostic flags and no fabricated performance outcomes',()=>{
  const p=build();
  assert.equal(p.counts.flagged,2);
  assert.equal(p.counts.planned,0);
  assert.equal(p.counts.unassigned,0);
  assert.deepEqual(p.workflow.map(n=>n.type),['human','ai','human']);
  assert.match(formatPilotPlaybook(p),/FICTIONAL EXAMPLE/);
  assert.match(formatPilotPlaybook(p),/No test cases have been run/);
});
test('planned custom safeguard and accountable owner are carried into export',()=>{
  const b=createExample(), risks=scanWorkflow(b.workflow);
  const p=build(b,{[risks[0].id]:'Require evidence review before approval.'});
  const report=formatPilotPlaybook(p);
  assert.equal(p.counts.planned,1);
  assert.match(report,/Planned safeguard: Require evidence review before approval/);
  assert.match(report,/Suggested safeguard \(not yet selected\)/);
  assert.ok(report.includes('Accountable human owner: '+b.owner));
  assert.ok(report.includes('Independent pilot reviewer: '+b.reviewer));
  assert.ok(report.includes(b.success));
  assert.ok(report.includes(b.stop));
});
test('changes to real brief and workflow are reflected in recomputed plan',()=>{
  const b=createExample();
  b.taskName='A different task';b.workflow=[{id:'new',type:'ai',action:'Draft'}];b.capabilities[0].domain='unassigned';
  const p=build(b);
  assert.equal(p.taskName,'A different task');
  assert.equal(p.counts.unassigned,1);
  assert.equal(p.counts.ai,1);
  assert.equal(p.risks[0].type,'Final decision accountability');
});
test('example opens first stage and navigation is sequential; workflow changes invalidate risk selection',()=>{
  const app=readFileSync(new URL('../qa-coach/apps/centaur-composer/src/App.tsx',import.meta.url),'utf8');
  assert.match(app,/onClick=\{\(\)=>start\(true\)\}/);
  assert.match(app,/setNotice\(''\);setStep\(0\)/);
  assert.match(app,/if\(ready\)setStep\(s=>s\+1\)/);
  assert.match(app,/update\(\{workflow\}\);setScanned\(false\);setMitigations\(\{\}\)/);
});
