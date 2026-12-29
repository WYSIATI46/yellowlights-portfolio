import test from 'node:test';
import assert from 'node:assert/strict';
import { createAIHandler } from '../server/ai/service.mjs';
const ORIGIN = 'https://yl-preview.vercel.app';
const env = {
  VERCEL_ENV: 'preview', VERCEL_URL: 'yl-preview.vercel.app',
  YL_AI_ENABLED: 'true', ANTHROPIC_API_KEY: 'test-provider-key',
  UPSTASH_REDIS_REST_URL: 'https://redis.example.test', UPSTASH_REDIS_REST_TOKEN: 'test-redis-token'
};
const record = {
  action: 'reasoning-coach.review',
  context: { decision: 'Review a manufacturing outsourcing decision', type: 'Business Strategy', stakes: 'High' },
  data: { goal: 'Improve quality', options: ['Keep','Outsource','Pilot'], assumptions: 'Capacity', evidence: 'Small sample', forecast: { best: 'Improves', base: 'Unchanged', worst: 'Falls' }, biases: ['confirmation'], commit: 'Run a pilot' }
};
const questions = ['What is your comparison group?', 'What evidence would reverse your judgment?', 'What would trigger stopping the pilot?'];
const provider = () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ questions }) }], usage: { input_tokens: 220, output_tokens: 35 } });
const request = ({ body = record, origin = ORIGIN, method = 'POST', headers = {} } = {}) => new Request(ORIGIN+'/api/ai', {
  method, headers: { origin, 'sec-fetch-site': 'same-origin', 'x-vercel-forwarded-for': '203.0.113.12', 'content-type': 'application/json', ...headers },
  ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {})
});
function harness({ overrides = {}, redisResult = 0, redisStatus = 200, response = provider(), providerStatus = 200, providerThrows } = {}) {
  const calls = [], logs = [];
  const handle = createAIHandler({ env: {...env,...overrides}, clock: () => new Date('2026-12-21T22:00:00Z'), logger: s => logs.push(JSON.parse(s)), fetcher: async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body), headers: options.headers });
    if (url === env.UPSTASH_REDIS_REST_URL) return Response.json({ result: redisResult }, { status: redisStatus });
    assert.equal(url, 'https://api.anthropic.com/v1/messages');
    if (providerThrows) throw providerThrows;
    return Response.json(response, { status: providerStatus });
  }});
  return { handle, calls, logs };
}
test('success: reserve first, fixed model and prompt, bounded output, validate response, log only metadata', async () => {
  const h = harness(); const res = await h.handle(request());
  assert.equal(res.status, 200); assert.deepEqual(await res.json(), { questions }); assert.equal(res.headers.get('cache-control'),'no-store');
  assert.equal(h.calls.length, 2); assert.equal(h.calls[0].body[0], 'EVAL'); assert.equal(h.calls[0].body[2], '3');
  assert.ok(h.calls[0].body[3].includes('2026-12')); assert.ok(h.calls[0].body[4].includes('2026-12-21'));
  assert.ok(!h.calls[0].body.join(' ').includes('203.0.113.12'));
  assert.equal(h.calls[1].body.model, 'claude-haiku-5-5'); assert.equal(h.calls[1].body.max_tokens, 640);
  assert.equal(h.calls[1].body.messages.length, 1); assert.equal(h.calls[1].body.output_config.format.type,'json_schema');
  assert.equal(h.logs[0].inputTokens, 220); assert.equal(h.logs[0].outputTokens, 35);
  assert.ok(!JSON.stringify(h.logs).includes('manufacturing')); assert.ok(!JSON.stringify(h.logs).includes('test-provider-key'));
});
for (const [name,overrides] of [
  ['disabled', { YL_AI_ENABLED: 'false' }],
  ['production requires second enable flag', { VERCEL_ENV: 'production' }],
  ['missing provider key', { ANTHROPIC_API_KEY: '' }],
  ['missing quota store', { UPSTASH_REDIS_REST_TOKEN: '' }],
  ['unapproved model', { YL_AI_MODEL: 'arbitrary-model' }],
  ['invalid quota config', { YL_AI_MONTHLY_REQUESTS: '10000000' }]
]) test(name+' fails closed', async () => {
  const h=harness({overrides}); assert.equal((await h.handle(request())).status,503); assert.equal(h.calls.length,0);
});
for (const [name,opts,status] of [
  ['GET', {method:'GET'},405],
  ['cross origin', {origin:'https://attacker.example'},403],
  ['spoofed cross-site header', {headers:{'sec-fetch-site':'cross-site'}},403],
  ['unsupported content type', {headers:{'content-type':'text/plain'}},415],
  ['unknown action', {body:{...record,action:'chat'}},400],
  ['arbitrary model parameter', {body:{...record,model:'expensive'}},400],
  ['malformed JSON', {body:'{bad'},400],
  ['missing field', {body:{...record,context:{decision:'x'}}},400],
  ['overlong field', {body:{...record,context:{...record.context,decision:'x'.repeat(2001)}}},400],
  ['oversized body', {body:'x'.repeat(12001)},413],
  ['missing trusted IP', {headers:{'x-vercel-forwarded-for':''}},503]
]) test(name+' rejected without provider call', async () => {
  const h=harness(); assert.equal((await h.handle(request(opts))).status,status); assert.equal(h.calls.length,0);
});
for (const result of [1,2,3]) test('quota denial '+result+' blocks provider',async()=>{
  const h=harness({redisResult:result}); const res=await h.handle(request()); assert.equal(res.status,429);
  assert.ok(Number(res.headers.get('retry-after'))>0); assert.equal(h.calls.length,1);
  assert.equal(h.logs[0].quotaScope, ['monthly','daily','per_ip_hourly'][result-1]);
  assert.equal(h.logs[0].quotaLimit, [400,60,10][result-1]);
  assert.equal(h.logs[0].quotaResetUtc, ['2027-01-01T00:00:00.000Z','2026-12-22T00:00:00.000Z','2026-12-21T23:00:00.000Z'][result-1]);
  assert.equal(h.logs[0].retryAfterSeconds, Number(res.headers.get('retry-after')));
  assert.ok(!JSON.stringify(h.logs).includes('203.0.113.12'));
  assert.ok(!JSON.stringify(h.logs).includes('test-redis-token'));
});
test('quota store failure does not fall back to unlimited traffic',async()=>{
  const h=harness({redisStatus:503}); assert.equal((await h.handle(request())).status,503); assert.equal(h.calls.length,1);
});
test('provider refusal or invalid JSON does not become fake questions',async()=>{
  for (const response of [
    {...provider(),stop_reason:'max_tokens'},
    {...provider(),content:[{type:'text',text:'not json'}]},
    {...provider(),content:[{type:'text',text:JSON.stringify({questions:['duplicate','duplicate','duplicate']})}]},
    {...provider(),content:[{type:'text',text:JSON.stringify({questions:['one']})}]}
  ]) {
    const h=harness({response}); const res=await h.handle(request()); assert.equal(res.status,502); assert.equal((await res.json()).questions,undefined);
    assert.equal(h.calls.length,2);
  }
});
test('provider 429 sanitized, no automatic retry',async()=>{
  const h=harness({providerStatus:429,response:{error:'SECRET billing detail'}}); const res=await h.handle(request());
  assert.equal(res.status,503); assert.ok(!(await res.text()).includes('SECRET')); assert.equal(h.calls.length,2);
});
test('provider timeout sanitized, no automatic retry',async()=>{
  const h=harness({providerThrows:new DOMException('timed out','TimeoutError')}); assert.equal((await h.handle(request())).status,504); assert.equal(h.calls.length,2);
});

test('marketplace KV aliases work without explicitly named Upstash credentials', async () => {
  const h = harness({overrides:{UPSTASH_REDIS_REST_URL:undefined,UPSTASH_REDIS_REST_TOKEN:undefined,KV_REST_API_URL:env.UPSTASH_REDIS_REST_URL,KV_REST_API_TOKEN:'test-marketplace-token'}});
  assert.equal((await h.handle(request())).status,200);
  assert.equal(h.calls[0].headers.authorization,'Bearer test-marketplace-token');
});
test('partial explicit pair does not mix with Marketplace credentials', async () => {
  const h=harness({overrides:{UPSTASH_REDIS_REST_TOKEN:undefined,KV_REST_API_URL:env.UPSTASH_REDIS_REST_URL,KV_REST_API_TOKEN:'other-key'}});
  assert.equal((await h.handle(request())).status,503); assert.equal(h.calls.length,0);
});

const structuredRecord = {
  action: 'reasoning-coach.review',
  context: { decision:'Compare supplier options', type:'Business Strategy', stakes:'Medium' },
  data: { version:2, goal:'Improve reliability', criteria:'Reduce late orders', constraints:'Maintain budget',
    alternatives:['Renew contract','Pilot another supplier'].map(name=>({name,assumptions:'Capacity available',support:'Recent delivery records',contradict:'',unknowns:'Need service data',outcomes:{favorable:'On-time delivery',plausible:'Modest improvement',unfavorable:'Cost increases'}})),
    horizon:'Six months', reflections:[{question:'What would change your mind?',answer:'Independent reliability data'}] }
};
test('v2 Coach reviews balanced alternatives before commitment using the bounded existing endpoint', async()=>{
  const h=harness(); const res=await h.handle(request({body:structuredRecord}));
  assert.equal(res.status,200); assert.deepEqual(await res.json(),{questions}); assert.equal(h.calls.length,2);
  const sent=JSON.stringify(h.calls[1].body);
  assert.ok(sent.includes('Renew contract')); assert.ok(sent.includes('Pilot another supplier'));
  assert.ok(sent.includes('do not assume the first alternative')); assert.ok(!sent.includes('selectedChoice'));
});
for(const [name,modify] of [
  ['missing alternative evidence',r=>Object.assign(r.data.alternatives[0],{support:'',contradict:'',unknowns:''})],
  ['duplicate alternative',r=>r.data.alternatives[1].name=r.data.alternatives[0].name],
  ['invalid outcome',r=>r.data.alternatives[0].outcomes.plausible=''],
  ['unsupported arbitrary commitment',r=>r.data.commit='Select first'],
  ['oversized assumption',r=>r.data.alternatives[0].assumptions='x'.repeat(601)],
  ['too few alternatives',r=>r.data.alternatives.pop()],
  ['missing time horizon',r=>r.data.horizon=''],
  ['empty reflection',r=>r.data.reflections=[]]
])test('v2 Coach rejects '+name+' before provider call',async()=>{
  const r=structuredClone(structuredRecord);modify(r);const h=harness();const res=await h.handle(request({body:r}));
  assert.equal(res.status,400); assert.equal(h.calls.length,0);
});

test('v2 AI review accepts honest uncertainty and instructs the provider not to manufacture scenarios',async()=>{
  const r=structuredClone(structuredRecord);
  Object.assign(r.data.alternatives[1],{assumptions:'Insufficient information',support:'',contradict:'',unknowns:'Insufficient information',
    outcomes:{favorable:'Insufficient information',plausible:'Not applicable',unfavorable:'Insufficient information'}});
  r.data.reflections[0].answer='Insufficient information';
  const h=harness(); const res=await h.handle(request({body:r}));
  assert.equal(res.status,200); assert.equal(h.calls.length,2);
  const sent=h.calls[1].body;
  assert.match(sent.system,/not as evidence, forecasts, or proof/);
  assert.match(sent.system,/Do not invent missing scenarios/);
  assert.match(JSON.stringify(sent.messages),/Insufficient information/);
  assert.match(JSON.stringify(sent.messages),/Not applicable/);
});
