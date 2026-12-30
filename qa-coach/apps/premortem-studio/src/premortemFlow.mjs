export const STEPS = ['setup','failure','success','causal','redteam','tripwires','report'];
export const LIMITS = {name:500,goal:2000,timeline:300,story:2500,driver:500,response:1500,tripwire:500,action:500,owner:150,decision:1000,drivers:12,tripwires:12};
export const clean = value => typeof value === 'string' ? value.trim() : '';
export const filled = values => values.map(clean).filter(Boolean);
export const blankTripwire = () => ({condition:'',action:'',owner:'',date:''});
export const blankPlan = () => ({name:'',goal:'',timeline:'',category:'',failureStory:'',successStory:'',failureDrivers:['',''],successDrivers:['',''],redTeamChallenges:[],tripwires:[blankTripwire()],decision:'',nextAction:''});
export const manualChallenges = () => [
 {challenge:'Which critical dependency is outside your control, and what could you do if it fails?',response:''},
 {challenge:'Which assumption is least supported by evidence, and how could you test it before committing?',response:''},
 {challenge:'What would convince you to change course, even after investing time or money?',response:''},
];
export const aiPayload = d => ({name:clean(d.name),goal:clean(d.goal),timeline:clean(d.timeline),category:clean(d.category),failureStory:clean(d.failureStory),failureDrivers:filled(d.failureDrivers)});
export const contextKey = d => JSON.stringify(aiPayload(d));
export function validChallenges(result) {
 const q = result?.challenges;
 return Array.isArray(q) && q.length===3 && q.every(x=>typeof x==='string'&&clean(x)&&clean(x).length<=450) && new Set(q.map(x=>clean(x).toLowerCase())).size===3;
}
export const activeTripwires = d => d.tripwires.filter(t=>[t.condition,t.action,t.owner,t.date].some(clean));
export function stageIssue(step,d) {
 if(step==='setup' && ![d.name,d.goal,d.timeline,d.category].every(clean)) return 'Enter a decision, desired outcome, time horizon and category.';
 if(step==='failure' && !clean(d.failureStory)) return 'Describe how the decision failed, looking back from the future.';
 if(step==='success' && !clean(d.successStory)) return 'Describe how the decision succeeded, looking back from the same future.';
 if(step==='causal' && (!filled(d.failureDrivers).length || !filled(d.successDrivers).length)) return 'Identify at least one failure driver and one success driver.';
 if(step==='tripwires') {
  const rows=activeTripwires(d);
  if(!rows.length) return 'Add at least one observable tripwire and a response.';
  if(rows.some(t=>!clean(t.condition)||!clean(t.action))) return 'Complete the condition and response for every tripwire, or remove incomplete rows.';
 }
 return '';
}
export const firstIncomplete = d => STEPS.slice(0,-1).find(s=>stageIssue(s,d));
export const unanswered = d => d.redTeamChallenges.filter(c=>!clean(c.response)).length;
export function examplePlan() {
 return {
 name:'Pilot an AI-assisted customer support workflow',
 goal:'Within 12 weeks, reduce median first-response time from 8 hours to 4 hours while maintaining at least 90% audited answer accuracy and customer satisfaction at or above 85%. Begin with a 20% ticket sample.',
 timeline:'12 weeks from pilot kickoff',category:'Project',
 failureStory:'Twelve weeks later, the pilot was paused. Response times fell, but agents trusted plausible wrong drafts and stopped checking product policy. Experienced agents avoided the tool because correcting drafts took longer than writing replies. The team reported faster responses before noticing quality deterioration, and customer satisfaction fell.',
 successStory:'Twelve weeks later, the pilot hit the four-hour response target without sacrificing answer quality or satisfaction. Agents treated AI drafts as starting points, reviewed them against current product policy, and gave weekly feedback. The team expanded the pilot only when accuracy, satisfaction and adoption held together.',
 failureDrivers:['Outdated policy content was treated as a reliable source.','Agents faced pressure to send drafts quickly rather than verify them.','The dashboard emphasized speed and hid quality deterioration.'],
 successDrivers:['A representative pilot cohort tested the workflow before expansion.','Agents received examples and protected time for training.','Quality and customer satisfaction were reviewed alongside response time.'],
 redTeamChallenges:[{challenge:'The median response time improves because easy tickets dominate the pilot. How will you know the result generalizes to complex tickets?',response:'Stratify the pilot by issue complexity and compare baseline and pilot performance within each group.'},{challenge:'Agents may rubber-stamp convincing but incorrect drafts. How will you detect errors before customers do?',response:'Independently audit a random weekly sample and track error categories; require human review for sensitive or unusual tickets.'},{challenge:'If experienced agents reject the workflow while new agents adopt it, what would that tell you?',response:'Compare correction time and feedback by tenure. Revise the workflow with experienced agents before expanding.'}],
 tripwires:[{condition:'Weekly audited accuracy falls below 90% in a sample of at least 50 replies.',action:'Pause expansion, inspect error categories and restore the previous workflow for affected ticket types.',owner:'Support quality lead',date:''},{condition:'Customer satisfaction falls below 85% for two consecutive weekly reviews.',action:'Freeze rollout and review the affected customer journeys before deciding whether to resume.',owner:'Pilot owner',date:''},{condition:'Median response time remains above 4 hours by week 8.',action:'Investigate bottlenecks and revise the workflow; do not expand solely on adoption.',owner:'Operations analyst',date:''}],
 decision:'Revise before proceeding',nextAction:'Agree on the audit sample and rollback criteria with support leadership before kickoff.'
 };
}
export const SOURCE_LABELS = {manual:'General reflection prompts',ai:'AI-generated challenges',example:'Fictional example challenges'};
