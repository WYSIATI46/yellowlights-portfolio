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
const synth={name:'The loop',formula:'La + Sc',description:'Illustrative competing motives.',useCase:'A fictional team continues a pilot.',type:'Compound'};
const weights=[{reason:'First factor'},{reason:'Second factor'},{reason:'Third factor'}];
const forecasts=[1,2,3].map(i=>({text:'Fictional project '+i+': will it reach its target in six months?',aiEstimate:45,aiReasoningType:'Scenario reasoning',aiRationale:'An illustrative estimate only.',aiRightRationale:weights,aiWrongRationale:weights,humanFactors:['Local context','Motivation','Experience'],aiFactors:['Consistency','Compare options','Consider alternatives']}));
const future=new Date(Date.now()+86400000*370).toISOString().slice(0,10);
const realForecasts=forecasts.map((q,i)=>({...q,text:'Will public event '+i+' meet a defined threshold?',resolutionDate:future,resolutionSource:'Published annual report'}));
const quiz=Array.from({length:10},(_,i)=>({text:'Practice statement '+i,isTrue:i%2===0,aiReasoning:'Provisional answer',difficulty:i<3?'Easy':i<6?'Medium':'Hard'}));
const fitQuestions=['What specific decision does this dashboard support?','Who makes that decision, and on what cadence?','What action changes if the key metric moves up? Moves down?','What threshold or signal would trigger an intervention?','Is there a counter-metric that could reverse this interpretation?','What is the cost of acting on a false signal in either direction?'];
const fit={gaps:[{type:'Threshold void',description:'No signal specified.'}],score:40,brief:['Define the owner','Choose a threshold','Document the next step']};
const risks=['Adoption','Cost','Timing'].map(title=>({title,description:'A potential risk',likelihood:'Medium',impact:'High'}));
const cases=[
 ['premortem.redteam',{name:'Pilot',goal:'Reduce cost',timeline:'6 weeks',category:'Project',failureStory:'No adoption',failureDrivers:['No testing']},{challenges:['What if adoption is low?','What if the baseline is wrong?','What would stop the pilot?']},{challenges:['duplicate','duplicate','duplicate']}],
 ['second-opinion.perspectives',{stance:'Use a pilot',lenses},{perspectives},{perspectives:[perspectives[0],perspectives[0]]}],
 ['second-opinion.synthesis',{stance:'Use a pilot',perspectives:perspectives.map(p=>({...p,userResponse:'I will seek evidence.'}))},{refinedStance:'Use a bounded pilot.',vulnerabilities:['No baseline','No owner']},{refinedStance:'Use a pilot',vulnerabilities:[]}],
 ['experience.narrative',{experienceType:'Vacation',moments:[{title:'Arrival',intensity:2},{title:'End',intensity:-1}]},{narrative:'I remember the arrival and the difficult ending.'},{narrative:''}],
 ['tradeoff.questions',{decision:'Buy or build',option:'Buy',criterion:'Cost',otherOptions:['Build']},{questions},{questions:['One']}],
 ['tradeoff.score',{option:'Buy',criterion:'Cost',questions,answer:'It is well within budget.'},{score:7},{score:11}],
 ['decision-speed.profile',{decision:'Pilot',answers,contexts},{questions:['What would change the decision?','Can the pilot be reversed?']},{questions:['Take 48 hours.']}],
 ['base-rate.reference-classes',{plan:'Pilot an analytics platform'},{classes:[{title:'Analytics pilots',description:'Compare scoped pilot outcomes.'},{title:'Platform launches',description:'Seek deployment data.'},{title:'Adoption initiatives',description:'Seek observed adoption outcomes.'}]},{classes:[{title:'Invented rate',description:'Fiction',baseRate:70}]}],

 ['bias-lab.scenario',{situation:'Hiring a project lead'},{title:'Hiring',domain:'Work',description:'Fictional exercise',revealText:'These choices illustrate possible biases.',steps:[1,2,3].map(n=>({title:'Stage '+n,context:'Decide how to proceed.',debiasingIntervention:'REFRAME: Consider alternatives.',options:[{text:'Ask for evidence',bias:'none'},{text:'Accept the first number',bias:'anchoring'},{text:'Follow the crowd',bias:'bandwagon'},{text:'Ask for a second view',bias:'none'}]}))},{title:'Invalid',steps:[]}],
 ['heuristics.example',{biasName:'Anchoring',biasDescription:'Relying too heavily on the first number.'},{setupTitle:'Price',setupText:'A seller suggests a price.',resultTitle:'Reflection',options:[{label:'Compare market prices',explanation:'Independent evidence can help.'},{label:'Accept the anchor',explanation:'The first price may influence you.'}],mechanismTitle:'Anchoring',mechanismText:'The first value may influence later judgments.',countermeasureTitle:'Independent estimate',countermeasureText:'Compare alternatives before seeing a price.'},{setupTitle:'Invalid',options:[{label:'Choice',researchPercentage:90}]}],

 ['bayes.extract',{claim:'Prior 0%, sensitivity 90%, no false positive rate stated'},{baseRate:0,sensitivity:90,falsePositiveRate:null},{baseRate:-1,sensitivity:90,falsePositiveRate:null}],
 ['bayes.explain',{prior:1,sensitivity:90,fpr:9,question:'Why is it surprising?'},{answer:'False positives can outnumber true positives.'},{answer:''}],
 ['ptce.synthesize',{symbols:['La','Sc']},synth,{...synth,formula:'La + Cb'}],
 ['ptce.analyze',{scenario:'A fictional team continues a pilot'},{title:'Possible mechanisms',assessment:'Consider sunk cost.',recommendation:'Review marginal future benefits.',elements:[{symbol:'Sc',reasoning:'Past spend may matter.'}]},{title:'Invalid',assessment:'A',recommendation:'B',elements:[{symbol:'ZZ',reasoning:'Unknown'}]}],
 ['ptce.roleplay',{archetype:synth,history:[{role:'user',content:'What would change your mind?'}]},{reply:'Perhaps a better alternative.'},{reply:''}],
 ['intuition.scenarios',{domain:'Product development'},{questions:forecasts},{questions:[{...forecasts[0],aiRightRationale:[{reason:'Invalid',weight:50}]}]}],
 ['intuition.forecasts',{domain:'Technology Timelines'},{questions:realForecasts},{questions:[{...realForecasts[0],resolutionDate:'2020-01-01'}]}],
 ['judgment.practice',{domain:'Science'},{questions:quiz},{questions:quiz.slice(0,9)}],
 ['judgment.lesson',{domain:'Arithmetic',focus:'confidence_variation'},{lesson:'Try assigning different probabilities based on the strength of your evidence, then verify the answers.'},{lesson:''}],
 ['protocol.alternatives',{statement:'Choose a tool',objectives:'Cost',alternatives:['Buy']},{suggestions:['Lease','Build','Pilot'],rationale:'Different approaches'},{suggestions:['Buy','Build','Pilot'],rationale:'Duplicate'}],
 ['protocol.scoring-insight',{statement:'Choose a tool',topChoice:'Pilot'},{insight:'Review the assumptions.'},{insight:''}],
 ['protocol.risks',{statement:'Choose a tool',topChoice:'Pilot'},{risks},{risks:[{...risks[0],likelihood:'Certain'}]}],
 ['protocol.memo',{rawText:'We are considering a pilot.'},{refined:'## Proposed pilot\nWe are considering a pilot.'},{refined:''}],
 ['fit.extract',{prose:'A sales dashboard'},{...fit,answers:fitQuestions.map(question=>({question,answer:'Not specified',hasGap:true}))},{...fit,answers:[]}],
 ['fit.analyze',{answers:Array(6).fill('Not specified')},fit,{...fit,score:105}],
 ['rights.decompose',{process:'Review project proposals'},{nodes:['Review proposal','Assess scope','Check budget','Decide next step']},{nodes:['Only one']}],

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
test('emotion 5 accepts review questions; rejects an AI-generated replacement score',async()=>{
 const d={...cases[6][1],answers:{...answers,emotion:5}};
 assert.equal((await harness({questions:['What is the actual deadline?']}).handle(req(cases[6][0],d))).status,200);
 assert.equal((await harness({score:100,title:'Delay',description:'Pause',tool:'Emotion De-escalator',warning:''}).handle(req(cases[6][0],d))).status,502);
});
test('intensity outside bounds is rejected',async()=>{const h=harness(cases[3][2]);assert.equal((await h.handle(req(cases[3][0],{...cases[3][1],moments:[{title:'A',intensity:20},{title:'B',intensity:2}]}))).status,400);assert.equal(h.calls.length,0)});

test('Bayes zero and unknown remain distinct',()=>{assert.equal(actions['bayes.extract'].output({baseRate:0,sensitivity:null,falsePositiveRate:0}),true);assert.equal(actions['bayes.extract'].output({baseRate:'0',sensitivity:null,falsePositiveRate:0}),false);});
test('Intuition rejects unsupported numerical rationale weights',()=>{const q=structuredClone(forecasts);q[0].aiRightRationale[0].weight=41;assert.equal(actions['intuition.scenarios'].output({questions:q}),false);});
test('PTCE rejects duplicate or unknown symbols',()=>{assert.equal(actions['ptce.synthesize'].validate({symbols:['La','La']}),false);assert.equal(actions['ptce.synthesize'].validate({symbols:['XX']}),false);});

test('Judgment accepts ten distinct examples of mixed difficulty without a predictable true/false quota',()=>{const q=quiz.map((x,i)=>({...x,isTrue:i<6,difficulty:'Medium'}));assert.equal(actions['judgment.practice'].output({questions:q}),true);assert.equal(actions['judgment.practice'].output({questions:[q[0],...q.slice(0,9)]}),false);});
test('Response contract telemetry is diagnostic without recording generated text',async()=>{const h=harness({questions:quiz.slice(0,9)});assert.equal((await h.handle(req('judgment.practice',{domain:'Science'}))).status,502);assert.equal(h.logs[0].responseIssue,'contract_validation');assert.equal(h.logs[0].questionCount,9);assert.ok(!JSON.stringify(h.logs).includes('Practice statement'));});

test('Intuition contract telemetry identifies invalid fields but never records user or generated text',async()=>{const q=structuredClone(forecasts);q[0].aiRightRationale=[{...q[0].aiRightRationale[0],weight:41},...q[0].aiRightRationale.slice(1)];q[0].aiEstimate=150;const h=harness({questions:q});assert.equal((await h.handle(req('intuition.scenarios',{domain:'Private fictional domain'}))).status,502);assert.equal(h.logs[0].questionCount,3);assert.deepEqual(h.logs[0].invalidFields,['aiEstimate','aiRightRationale']);assert.ok(!JSON.stringify(h.logs).includes('Private fictional domain'));assert.ok(!JSON.stringify(h.logs).includes('First factor'));});


test('Intuition requires whole percentage points, does not interpret fractions as percentages',()=>{
  const action=actions['intuition.scenarios'];
  for(const value of [0,1,35,100]){
    const q=structuredClone(forecasts);q[0].aiEstimate=value;
    assert.equal(action.output({questions:q}),true);
  }
  for(const value of [0.35,0.6,99.9,-1,101]){
    const q=structuredClone(forecasts);q[0].aiEstimate=value;
    assert.equal(action.output({questions:q}),false);
  }
  assert.equal(action.schema.properties.questions.items.properties.aiEstimate.type,'integer');
  assert.match(action.system,/35 for 35%/);
});

test('Intuition uses constrained concise reasoning labels',()=>{const action=actions['intuition.scenarios'];const labels=action.schema.properties.questions.items.properties.aiReasoningType.enum;assert.ok(labels.includes('Scenario reasoning'));for(const label of labels){const q=structuredClone(forecasts);q[0].aiReasoningType=label;assert.equal(action.output({questions:q}),true);}const q=structuredClone(forecasts);q[0].aiReasoningType='A long unstructured explanation';assert.equal(action.output({questions:q}),false);});

test('Intuition accepts bounded meaningful comparison factors of varying lengths',()=>{const action=actions['intuition.scenarios'];for(const n of [1,2,3,4,5,6]){const q=structuredClone(forecasts);q[0].humanFactors=Array.from({length:n},(_,i)=>'Factor '+i);q[0].aiFactors=['Model perspective'];assert.equal(action.output({questions:q}),true);}for(const invalid of [[],[''],[null],Array(7).fill('Fact')]){const q=structuredClone(forecasts);q[0].humanFactors=invalid;assert.equal(action.output({questions:q}),false);}});

test('framing follow-up requires two options; fictional examples never imply empirical response data',()=>{
 const framing={biasName:'Framing Effect',biasDescription:'Same facts presented differently'};
 const sample=cases.find(c=>c[0]==='heuristics.example')[2];
 assert.equal(actions['heuristics.example'].output(sample,framing),true);
 assert.equal(actions['heuristics.example'].output({...sample,options:[...sample.options,{label:'Third version',explanation:'Not equivalent'}]},framing),false);
});

test('speed constraint diagnostics report schema issue without recording generated or user text',async()=>{
 const h=harness({questions:['Private example statement.']});
 assert.equal((await h.handle(req('decision-speed.profile',cases[6][1]))).status,502);
 assert.deepEqual(h.logs[0].invalidFields,['questionPunctuation']);
 assert.ok(!JSON.stringify(h.logs).includes('Private example statement.'));
});


test('PTCE requires two to four distinct elements and rejects fabricated stability scores',()=>{const spec=actions['ptce.synthesize'];assert.equal(spec.validate({symbols:['La']}),false);assert.equal(spec.validate({symbols:['La','Sc','Cb','Sp','Ig']}),false);assert.equal(spec.output(synth,{symbols:['Sc','La']}),true);assert.equal(spec.output({...synth,stability:42},{symbols:['Sc','La']}),false);});


test('Judgment coaching receives only topic and practice focus, not quantitative session data',()=>{
 const action=actions['judgment.lesson'];
 assert.equal(action.validate({domain:'Arithmetic',focus:'confidence_variation'}),true);
 assert.equal(action.validate({domain:'Arithmetic',focus:'evidence_calibration'}),true);
 assert.equal(action.validate({domain:'Arithmetic',focus:'invalid'}),false);
 assert.equal(action.validate({records:[{domain:'Arithmetic',confidence:50,actual:true}]}),false);
 assert.equal(action.output({lesson:'Use independent sources to check your estimates.'}),true);
 assert.equal(action.output({lesson:'Your true-outcome frequency was 70%.'}),false);
});

test('Judgment safely trims a small overrun only after validating every distinct question',async()=>{
 const extras=[...quiz,...[10,11].map(i=>({...quiz[0],text:'Practice statement '+i}))];
 for(const list of [extras.slice(0,11),extras]){
  const h=harness({questions:list});const res=await h.handle(req('judgment.practice',{domain:'Science'}));assert.equal(res.status,200);assert.deepEqual(await res.json(),{questions:quiz});assert.equal(h.calls.length,2);
 }
 for(const list of [[...extras,{...quiz[0],text:'Thirteenth statement'}],[...quiz,quiz[0]],[...quiz,{...quiz[0],text:'Bad extra',isTrue:'false'}]]){
  const h=harness({questions:list});assert.equal((await h.handle(req('judgment.practice',{domain:'Science'}))).status,502);
 }
});


test('Intuition generation accepts 1–4 complete distinct questions but rejects out-of-range counts, duplicates, malformed rationale and past or invalid dates',()=>{
 for(const action of ['intuition.scenarios','intuition.forecasts']){
  const q=action==='intuition.forecasts'?realForecasts:forecasts;
  for(const n of [1,2,3])assert.equal(actions[action].output({questions:q.slice(0,n)}),true);
  assert.equal(actions[action].output({questions:[...q,{...q[0],text:'Extra question'}]}),true);
  assert.equal(actions[action].output({questions:[]}),false);
  assert.equal(actions[action].output({questions:[q[0],q[0]]}),false);
  assert.equal(actions[action].output({questions:[{...q[0],aiRightRationale:[{reason:'Unsupported weight',weight:5}]}]}),false);
  assert.equal(actions[action].output({questions:[{...q[0],aiRightRationale:[{reason:'A valid brief factor'}]}]}),true);
 }
 for(const date of ['2020-01-01','2030-02-30','tomorrow'])assert.equal(actions['intuition.forecasts'].output({questions:[{...realForecasts[0],resolutionDate:date}]}),false);
 assert.equal(actions['intuition.forecasts'].output({questions:[{...realForecasts[0],resolutionSource:''}]}),false);
});
