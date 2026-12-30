import test from 'node:test';
import assert from 'node:assert/strict';
import {LENSES,EXAMPLE_LENSES,EXAMPLE_STANCE,contextKey,validStance,validLenses,practicePerspectives,validatePerspectives,validateSynthesis,synthesisPayload,memoKey} from '../qa-coach/apps/second-opinion/src/opinionModel.mjs';
import {generatePerspectives,generateSynthesis} from '../qa-coach/apps/second-opinion/src/lib/ai.ts';
import {actions} from '../server/ai/actions.mjs';

const items=practicePerspectives(EXAMPLE_LENSES,true);
const synthesis={refinedStance:'A conditional expansion is worth considering after a pilot.',vulnerabilities:['Representative sample missing','Net benefit not measured']};
test('all eight example and self-guided lenses are complete and valid; no invented statistics',()=>{
 assert.equal(LENSES.length,8);
 for(let i=0;i<LENSES.length;i++)for(let j=i+1;j<LENSES.length;j++){
  const names=[LENSES[i].name,LENSES[j].name];
  for(const demo of [false,true]){
   const perspectives=practicePerspectives(names,demo);
   assert.deepEqual(perspectives.map(p=>p.lens),names);
   assert.equal(actions['second-opinion.perspectives'].validate({stance:EXAMPLE_STANCE,lenses:names}),true);
   assert.equal(actions['second-opinion.perspectives'].output({perspectives},{stance:EXAMPLE_STANCE,lenses:names}),true);
   assert.equal(actions['second-opinion.synthesis'].validate(synthesisPayload(EXAMPLE_STANCE,perspectives,{})),true);
  }
 }
 assert.equal(validLenses([EXAMPLE_LENSES[0],EXAMPLE_LENSES[0]]),false);
 assert.equal(validLenses(LENSES.map(l=>l.name)),false);
 assert.equal(validStance('  '),false);assert.equal(validStance(EXAMPLE_STANCE),true);
});
test('keys ignore selection order but invalidate changed stance, lenses or example provenance',()=>{
 const k=contextKey(EXAMPLE_STANCE,EXAMPLE_LENSES,true);
 assert.equal(k,contextKey(' '+EXAMPLE_STANCE+' ',[...EXAMPLE_LENSES].reverse(),true));
 assert.notEqual(k,contextKey(EXAMPLE_STANCE+' Changed.',EXAMPLE_LENSES,true));
 assert.notEqual(k,contextKey(EXAMPLE_STANCE,EXAMPLE_LENSES.slice(0,2),true));
 assert.notEqual(k,contextKey(EXAMPLE_STANCE,EXAMPLE_LENSES,false));
 assert.notEqual(memoKey(EXAMPLE_STANCE,items,{}),memoKey(EXAMPLE_STANCE,items,{[items[0].lens]:'Response'}));
});
test('response validation rejects duplicate, unknown, blank, extra and malformed fields; restores requested lens order',()=>{
 assert.deepEqual(validatePerspectives({perspectives:[...items].reverse()},EXAMPLE_LENSES),items);
 for(const bad of [[items[0],items[0],items[2]],[null,...items.slice(1)],[{...items[0],question:' '},...items.slice(1)],[{...items[0],lens:'Fake expert'},...items.slice(1)],[{...items[0],probability:80},...items.slice(1)],[]])assert.equal(validatePerspectives({perspectives:bad},EXAMPLE_LENSES),null);
 assert.equal(validateSynthesis(synthesis),true);
 for(const bad of [{refinedStance:' ',vulnerabilities:['a','b']},{refinedStance:'a',vulnerabilities:['x','X']},{refinedStance:'a',vulnerabilities:[]},null,{...synthesis,scores:[1]}])assert.equal(validateSynthesis(bad),false);
});
test('optional skipped reflections remain empty, never synthetic rebuttals',()=>{
 const data=synthesisPayload(EXAMPLE_STANCE,items,{[items[0].lens]:'I am uncertain.'});
 assert.equal(data.perspectives[0].userResponse,'I am uncertain.');
 assert.equal(data.perspectives[1].userResponse,'');
 assert.equal(actions['second-opinion.synthesis'].validate(data),true);
});
test('fixed same-origin requests, ordered response and exact data contract',async()=>{
 const calls=[];
 const fetcher=async(url,init)=>{const body=JSON.parse(init.body);calls.push({url,body,credentials:init.credentials});return Response.json(body.action.endsWith('perspectives')?{perspectives:[...items].reverse()}:synthesis)};
 assert.deepEqual(await generatePerspectives(EXAMPLE_STANCE,EXAMPLE_LENSES,fetcher),items);
 assert.deepEqual(await generateSynthesis(EXAMPLE_STANCE,items,{},fetcher),synthesis);
 assert.equal(calls.length,2);
 assert.ok(calls.every(c=>c.url==='/api/ai'&&c.credentials==='same-origin'));
 assert.deepEqual(calls[0].body,{action:'second-opinion.perspectives',data:{stance:EXAMPLE_STANCE,lenses:EXAMPLE_LENSES}});
 assert.deepEqual(calls[1].body,{action:'second-opinion.synthesis',data:synthesisPayload(EXAMPLE_STANCE,items,{})});
 assert.ok(calls.every(c=>actions[c.body.action].validate(c.body.data)));
 await assert.rejects(generatePerspectives('a'.repeat(13000),EXAMPLE_LENSES,fetcher),/too long/);assert.equal(calls.length,2);
});
test('rate limits, invalid JSON, network failures, and malformed content fail with recoverable messages',async()=>{
 for(const [fetcher,pattern] of [[async()=>Response.json({error:{code:'rate_limited'}},{status:429}),/usage limit/],[async()=>new Response('<html>'),/temporarily unavailable/],[async()=>{throw Error('private secret')},/temporarily unavailable/],[async()=>Response.json({perspectives:[null]}),/incomplete perspectives/]])await assert.rejects(generatePerspectives(EXAMPLE_STANCE,EXAMPLE_LENSES,fetcher),pattern);
 await assert.rejects(generateSynthesis(EXAMPLE_STANCE,items,{},async()=>Response.json({refinedStance:'',vulnerabilities:[]})),/incomplete review/);
});

test('implementation realist is selectable as a fourth lens and has a tailored fictional example',()=>{
 const names=[...EXAMPLE_LENSES,'The Implementation Realist'];
 assert.equal(validLenses(names),true);
 assert.equal(validLenses([...names,LENSES[3].name]),false);
 const perspectives=practicePerspectives(names,true);
 assert.match(perspectives.at(-1).objection,/120 employees/);
 assert.match(perspectives.at(-1).question,/training, support and safe access/);
 assert.equal(actions['second-opinion.perspectives'].validate({stance:EXAMPLE_STANCE,lenses:names}),true);
 assert.deepEqual(validatePerspectives({perspectives},names),perspectives);
 assert.equal(actions['second-opinion.synthesis'].validate(synthesisPayload(EXAMPLE_STANCE,perspectives,{})),true);
});
