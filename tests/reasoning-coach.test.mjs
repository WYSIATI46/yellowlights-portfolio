import test from 'node:test';
import assert from 'node:assert/strict';
import {initialData,initialCommitment,namedOptions,stageIssue,firstIncomplete,choiceIssue,reviewPayload,reviewBodyBytes,newAlternative,UNKNOWN,NOT_APPLICABLE,noteStatus,displayNote,reviewNote,markUnknownOutcomes} from '../qa-coach/src/reasoningModel.ts';
const context={decision:'Which supplier approach?',type:'Other',customType:'Procurement',stakes:'Medium'};
function fixture(){
  const d=initialData();d.goal='Improve reliability';d.criteria='Fewer late shipments';d.horizon='Six months';
  d.options[0]={...d.options[0],name:'Renew',assumptions:'Capacity',support:'',contradict:'',unknowns:'Need records',outcomes:{favorable:'Improves',plausible:'Stable',unfavorable:'Worse'}};
  d.options[1]={...d.options[1],name:'Pilot',assumptions:'Capacity',support:'Trial delivery',contradict:'',unknowns:'',outcomes:{favorable:'Improves',plausible:'Stable',unfavorable:'Worse'}};
  d.reflections[0]='Review independent data';return d;
}
test('initial draft prompts for goal and success criteria',()=>assert.equal(firstIncomplete(initialData()),1));
test('two genuine alternatives are enough; empty third does not become an option',()=>{const d=fixture();assert.equal(stageIssue(d,2),'');assert.equal(namedOptions(d).length,2);});
test('duplicate labels are rejected case-insensitively',()=>{const d=fixture();d.options[1].name=' renew ';assert.match(stageIssue(d,2),/distinct/);});
test('per-alternative assumptions are required for each named option',()=>{const d=fixture();d.options[1].assumptions='';assert.match(stageIssue(d,3),/1 remaining/);});
test('unknowns qualify as evidence review without inventing supporting evidence',()=>{const d=fixture();assert.equal(stageIssue(d,4),'');d.options[0].unknowns='';assert.match(stageIssue(d,4),/1 remaining/);});
test('outcomes need shared horizon and distinct scenario fields',()=>{const d=fixture();d.horizon='';assert.match(stageIssue(d,5),/horizon/);d.horizon='Month';d.options[1].outcomes.plausible='';assert.match(stageIssue(d,5),/1 remaining/);});
test('completed reasoning is valid and provider input contains no committed choice or internal IDs',()=>{const d=fixture();assert.equal(firstIncomplete(d),null);let p=reviewPayload(context,d);assert.equal(p.context.type,'Procurement');assert.equal(p.data.version,2);assert.deepEqual(p.data.alternatives.map(a=>a.name),['Renew','Pilot']);assert.equal('commit' in p.data,false);assert.equal('id' in p.data.alternatives[0],false);assert.ok(reviewBodyBytes(context,d)<12000);});
test('commitment requires rationale action and reconsideration; defer is a legitimate outcome',()=>{const d=fixture();let c=initialCommitment();assert.match(choiceIssue(c,d),/Select/);c={choice:'defer',rationale:'Need data',action:'Contact supplier tomorrow',reconsider:'When records arrive'};assert.equal(choiceIssue(c,d),'');c.choice='missing-id';assert.match(choiceIssue(c,d),/Select/);});
test('new alternative has isolated fields and removal does not shift existing notes',()=>{const d=fixture();d.options.push(newAlternative('option-4'));let kept=d.options.filter(o=>o.id!=='option-1');assert.equal(kept[0].id,'option-2');assert.equal(kept[0].support,'Trial delivery');assert.equal(kept.at(-1).support,'');});

test('standalone uncertainty and not-applicable markers are distinct from evidence and blank fields',()=>{
  for (const value of ['N/A',' n/a. ','not applicable']) {
    assert.equal(noteStatus(value),'not-applicable'); assert.equal(displayNote(value),NOT_APPLICABLE);
  }
  for (const value of ["I don't know","I don’t know.",'UNKNOWN','Insufficient information','not sure!']) {
    assert.equal(noteStatus(value),'unknown'); assert.equal(displayNote(value),UNKNOWN);
  }
  assert.equal(noteStatus('   '),'unrecorded'); assert.equal(displayNote(''),'Not recorded'); assert.equal(reviewNote(''),''); assert.equal(reviewNote('...'),UNKNOWN);
  assert.equal(reviewNote("I don't know the cause; check shipment records"),"I don't know the cause; check shipment records");
  assert.equal(reviewNote('No evidence has been gathered'),'No evidence has been gathered');
});
test('mark remaining outcomes preserves substantive scenarios and other explicit markers',()=>{
  const original={favorable:'Target reached',plausible:'  ',unfavorable:'N/A'};
  const updated=markUnknownOutcomes(original);
  assert.deepEqual(updated,{favorable:'Target reached',plausible:UNKNOWN,unfavorable:'N/A'});
  assert.equal(original.plausible,'  ');
  assert.deepEqual(markUnknownOutcomes(updated),updated);
});
test('honest uncertainty allows the review without fabricated evidence or forecasts',()=>{
  const d=fixture();
  d.options[1].assumptions=UNKNOWN;
  d.options[1].support='';
  d.options[1].contradict='';
  d.options[1].unknowns=UNKNOWN;
  d.options[1].outcomes=markUnknownOutcomes({favorable:'',plausible:'',unfavorable:'N/A'});
  d.reflections[1]='I don’t know.';
  assert.equal(firstIncomplete(d),null);
  const p=reviewPayload(context,d).data.alternatives[1];
  assert.deepEqual(p,{name:'Pilot',assumptions:UNKNOWN,support:'',contradict:'',unknowns:UNKNOWN,outcomes:{favorable:UNKNOWN,plausible:UNKNOWN,unfavorable:NOT_APPLICABLE}});
  assert.equal(reviewPayload(context,d).data.reflections[1].answer,UNKNOWN);
  assert.equal(d.options[1].outcomes.unfavorable,'N/A');
});
