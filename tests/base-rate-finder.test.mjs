import test from 'node:test';
import assert from 'node:assert/strict';
import {observedSample, probability, weightedForecast, formatPercent, percentagePointChange, contextKey, classKey} from '../qa-coach/apps/base-rate-finder/src/forecastModel.mjs';
import {generateReferenceClasses} from '../qa-coach/apps/base-rate-finder/src/lib/ai.ts';
const validClasses=[{title:'Regional logistics teams',description:'Seek outcomes for comparable delivery process rollouts.'},{title:'Delivery process improvements',description:'Compare on-time delivery rates at six months.'},{title:'Operational change pilots',description:'Check the evaluation period and success definition.'}];
test('observed rate requires valid integer counts and provenance; zero and unknown differ',()=>{
  assert.equal(observedSample('12','30','Synthetic data').rate,40);
  assert.equal(observedSample('0','30','Dataset').rate,0);
  assert.equal(observedSample('30','30','Dataset').rate,100);
  for(const args of [['','30','Dataset'],['0','0','Dataset'],['31','30','Dataset'],['-1','30','Dataset'],['1.5','30','Dataset'],['1e1','30','Dataset'],['1','30',' '],['1','9007199254740992','Dataset']]) assert.equal(observedSample(...args),null,args.join('/'));
});
test('initial probability accepts explicit endpoints and decimals, never substitutes a default',()=>{
  for(const n of ['0','100','45.5'])assert.equal(probability(n),Number(n));
  for(const n of ['',' ','-1','101','Infinity','NaN',null])assert.equal(probability(n),null);
});
test('blend preserves endpoints and remains bounded without intermediate rounding',()=>{
  assert.equal(weightedForecast(80,40,75),50);
  assert.equal(weightedForecast(80,40,100),40);
  assert.equal(weightedForecast(80,40,0),80);
  assert.equal(weightedForecast(20,80,50),50);
  assert.equal(weightedForecast(0,100,50),50);
  assert.equal(weightedForecast(42,42,75),42);
  assert.equal(weightedForecast(80,null,75),null);
  assert.equal(weightedForecast(80,40,101),null);
  assert.equal(formatPercent(weightedForecast(50,100/3,100)),'33.3%');
  assert.equal(percentagePointChange(80,50),'-30 pp');
  assert.equal(percentagePointChange(20,50),'+30 pp');
  assert.equal(formatPercent(null),'Unknown');
});
test('changes to the defined event, horizon or reference class are distinct',()=>{
  assert.equal(contextKey(' plan ','success','six months'),contextKey('plan','success','six months'));
  assert.notEqual(contextKey('plan','success','six months'),contextKey('plan','success','one year'));
  assert.notEqual(classKey({title:'A',description:'B',origin:'manual'}),classKey({title:'A',description:'B',origin:'AI suggestion'}));
});
test('AI request is same-origin, fixed action and bounded; no estimate or provider keys are sent',async()=>{
  const calls=[];const mock=async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body),credentials:opts.credentials});return Response.json({classes:validClasses})};
  assert.deepEqual(await generateReferenceClasses('Situation: fictional plan\nSuccess: defined event\nTime horizon: six months',mock),validClasses);
  assert.equal(calls.length,1);assert.equal(calls[0].url,'/api/ai');assert.equal(calls[0].credentials,'same-origin');assert.equal(calls[0].body.action,'base-rate.reference-classes');assert.deepEqual(Object.keys(calls[0].body.data),['plan']);
  await assert.rejects(generateReferenceClasses('x'.repeat(13000),mock),/too long/);assert.equal(calls.length,1);
});
test('bad AI payloads and duplicate or invented rate fields fail closed',async()=>{
  for(const classes of [[],[null,...validClasses.slice(1)],[validClasses[0],validClasses[0],validClasses[1]],[{...validClasses[0],baseRate:75},...validClasses.slice(1)],[{title:' ',description:'x'},...validClasses.slice(1)]])await assert.rejects(generateReferenceClasses('Test',async()=>Response.json({classes})),/incomplete/);
});
test('rate limits, network failures and invalid JSON return safe, actionable messages',async()=>{
  await assert.rejects(generateReferenceClasses('Test',async()=>Response.json({error:{code:'rate_limited'}},{status:429})),/usage limit/);
  await assert.rejects(generateReferenceClasses('Test',async()=>{throw Error('raw secret')}),/temporarily unavailable/);
  await assert.rejects(generateReferenceClasses('Test',async()=>new Response('<html>')),/temporarily unavailable/);
  await assert.rejects(generateReferenceClasses('Test',async()=>Response.json({error:{code:'bad_response'}},{status:502})),/incomplete suggestions/);
});
