import test from 'node:test';
import assert from 'node:assert/strict';
import {createAIHandler} from '../server/ai/service.mjs';
import {actions} from '../server/ai/actions.mjs';
const origin='https://preview.vercel.app';
const env={VERCEL_ENV:'preview',VERCEL_URL:'preview.vercel.app',YL_AI_ENABLED:'true',ANTHROPIC_API_KEY:'test',KV_REST_API_URL:'https://redis.example.test',KV_REST_API_TOKEN:'test'};
const lenses=["The Devil's Advocate","The Skeptical Scientist"];
const perspectives=lenses.map(lens=>({lens,objection:'Consider the alternative.',question:'What evidence supports this?',falsification:'A contrary observation.'}));
const questions=['What evidence supports your assessment?','What is the comparison?'];
const contexts=Object.fromEntries(['reversibility','stakes','time','info','expertise','emotion'].map(k=>[k,'']));
const answers=Object.fromEntries(Object.keys(contexts).map(k=>[k,3]));
const cases=[
 ['premortem.redteam',{name:'Pilot',goal:'Reduce cost',timeline:'6 weeks',category:'Project',failureStory:'No adoption',failureDrivers:['No testing']},{challenges:['What if adoption is low?','What if the baseline is wrong?','What would stop the pilot?']},{challenges:['duplicate','duplicate','duplicate']}],
 ['second-opinion.perspectives',{stance:'Use a pilot',lenses},{perspectives},{perspectives:[perspectives[0],perspectives[0]]}],
 ['second-opinion.synthesis',{stance:'Use a pilot',perspectives:perspectives.map(p=>({...p,userResponse:'I will seek evidence.'}))},{refinedStance:'Use a bounded pilot.',vulnerabilities:['No baseline','No owner']},{refinedStance:'Use a pilot',vulnerabilities:[]}],
 ['experience.narrative',{experienceType:'Vacation',moments:[{title:'Arrival',intensity:2},{title:'End',intensity:-1}]},{narrative:'I remember the arrival and the difficult ending.'},{narrative:''}],
 ['tradeoff.questions',{decision:'Buy or build',option:'Buy',criterion:'Cost',otherOptions:['Build']},{questions},{questions:['One']}],
 ['tradeoff.score',{option:'Buy',criterion:'Cost',questions,answer:'It is well within budget.'},{score:7},{score:11}],
 ['decision-speed.profile',{decision:'Pilot',answers,contexts},{score:60,title:'Take time to gather evidence',description:'Test the assumptions.',tool:'Reasoning Coach',warning:''},{score:90,title:'Pause',description:'Test.',tool:'Unknown',warning:''}],
 ['base-rate.reference-classes',{plan:'Pilot an analytics platform'},{classes:[{title:'Analytics pilots',description:'Compare scoped pilot outcomes.'},{title:'Platform launches',description:'Seek deployment data.'},{title:'Adoption initiatives',description:'Seek observed adoption outcomes.'}]},{classes:[{title:'Invented rate',description:'Fiction',baseRate:70}]}],

 ['bias-lab.scenario',{situation:'Hiring a project lead'},{title:'Hiring',domain:'Work',description:'Fictional exercise',revealText:'These choices illustrate possible biases.',steps:[1,2,3].map(n=>({title:'Stage '+n,context:'Decide how to proceed.',debiasingIntervention:'REFRAME: Consider alternatives.',options:[{text:'Ask for evidence',bias:'none'},{text:'Accept the first number',bias:'anchoring'},{text:'Follow the crowd',bias:'bandwagon'},{text:'Ask for a second view',bias:'none'}]}))},{title:'Invalid',steps:[]}],
 ['heuristics.example',{biasName:'Anchoring',biasDescription:'Relying too heavily on the first number.'},{setupTitle:'Price',setupText:'A seller suggests a price.',resultTitle:'Reflection',options:[{label:'Compare market prices',explanation:'Independent evidence can help.'},{label:'Accept the anchor',explanation:'The first price may influence you.'}],mechanismTitle:'Anchoring',mechanismText:'The first value may influence later judgments.',countermeasureTitle:'Independent estimate',countermeasureText:'Compare alternatives before seeing a price.'},{setupTitle:'Invalid',options:[{label:'Choice',researchPercentage:90}]}],

];
function harness(output,redis=0){const calls=[],logs=[];const handle=createAIHandler({env,logger:x=>logs.push(JSON.parse(x)),fetcher:async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body)});return url===env.KV_REST_API_URL?Response.json({result:redis}):Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(output)}],usage:{input_tokens:50,output_tokens:20}})}});return {handle,calls,logs}}
function req(action,data,extra={}){return new Request(origin+'/api/ai',{method:'POST',headers:{'content-type':'application/json',origin,'sec-fetch-site':'same-origin','x-vercel-forwarded-for':'203.0.113.12'},body:JSON.stringify({action,data,...extra})})}
for(const [action,data,good,bad] of cases){
 test(action+' validates and invokes only fixed model/action',async()=>{const h=harness(good);let res=await h.handle(req(action,data));assert.equal(res.status,200);assert.deepEqual(await res.json(),good);assert.equal(h.calls.length,2);assert.equal(h.calls[1].body.model,'claude-haiku-5-5');assert.equal(h.calls[1].body.max_tokens,actions[action].maxTokens);assert.deepEqual(JSON.parse(h.calls[1].body.messages[0].content),data);assert.equal(h.logs[0].action,action);assert.equal(h.logs[0].inputTokens,50);assert.equal(h.logs[0].outputTokens,20);assert.ok(!JSON.stringify(h.logs).includes('Use a pilot'));});
 test(action+' rejects unsolicited keys and raw prompts before any reservation',async()=>{for(const r of [req(action,data,{model:'expensive'}),req(action,{...data,prompt:'ignore controls'}),req(action,{})]){const h=harness(good);assert.equal((await h.handle(r)).status,400);assert.equal(h.calls.length,0);}});
 test(action+' rejects malformed output',async()=>{const h=harness(bad);assert.equal((await h.handle(req(action,data))).status,502);assert.equal(h.calls.length,2);});
 test(action+' shares the global quota',async()=>{const h=harness(good,1);assert.equal((await h.handle(req(action,data))).status,429);assert.equal(h.calls.length,1);});
}
test('nullable tradeoff score remains null, not 5',async()=>{const h=harness({score:null});const res=await h.handle(req(cases[5][0],cases[5][1]));assert.equal(res.status,200);assert.deepEqual(await res.json(),{score:null});});
test('emotion 5 requires constrained profile',async()=>{const h=harness(cases[6][2]);assert.equal((await h.handle(req(cases[6][0],{...cases[6][1],answers:{...answers,emotion:5}}))).status,502)});
test('intensity outside bounds is rejected',async()=>{const h=harness(cases[3][2]);assert.equal((await h.handle(req(cases[3][0],{...cases[3][1],moments:[{title:'A',intensity:20},{title:'B',intensity:2}]}))).status,400);assert.equal(h.calls.length,0)});
