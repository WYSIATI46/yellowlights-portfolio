/** Transparent illustrative rubric, not a validated psychometric scale. */
export const DIMENSIONS = [
  {id:'reversibility', title:'Reversibility', prompt:'If this turns out to be the wrong choice, how difficult would it be to undo?', options:[
    ['Very easy','Undo it quickly with little cost.'],['Fairly easy','Some effort or expense to reverse.'],['Moderate','Reversal takes meaningful time or resources.'],['Difficult','Significant costs or commitments would remain.'],['Nearly impossible','Consequences are effectively permanent.']]},
  {id:'stakes', title:'Stakes', prompt:'How serious are the plausible consequences of getting this decision wrong?', options:[
    ['Minimal','Little meaningful downside.'],['Low','A manageable inconvenience or loss.'],['Moderate','Meaningful impact, but recoverable.'],['High','Major consequences for people, resources, or objectives.'],['Severe','Potentially lasting or critical consequences.']]},
  {id:'time', title:'Time available', prompt:'When must you actually commit, before waiting creates a meaningful cost or risk?', options:[
    ['Minutes to hours','A decision is needed shortly.'],['Today','There is time for a brief review today.'],['1–2 days','Some time for a structured check.'],['Several days','Time to gather evidence and consult others.'],['Weeks or longer','A more extensive review may be feasible.']]},
  {id:'info', title:'Information gaps', prompt:'How much decision-relevant information is still missing?', options:[
    ['Small','I have the key facts I need.'],null,['Moderate','Some important pieces are missing.'],null,['Large','Major evidence gaps or unknowns remain.']]},
  {id:'expertise', title:'Domain familiarity', prompt:'How familiar are you with decisions like this in a comparable setting?', options:[
    ['High','Relevant experience and feedback in similar situations.'],null,['Moderate','Some relevant experience, but limits remain.'],null,['Low','This is largely unfamiliar territory.']]},
  {id:'emotion', title:'Emotional activation', prompt:'How much might your emotional state be influencing your judgment right now?', options:[
    ['Low','Calm and able to consider alternatives.'],null,['Moderate','Emotionally invested, but able to reflect.'],null,['High','Strong anxiety, excitement, anger, or urgency.']]},
];
export const LEVELS = ['Quick check','Focused review','Structured analysis','Thorough review'];
export const APPROACHES = ['Quick check','Focused review','Structured analysis','Thorough review','Rapid risk-focused review','Pause and reassess'];
export const EXAMPLE = {
  decision:'Should our customer-support team commit to a one-year AI triage platform contract, or run a limited pilot first? The vendor’s discounted offer expires today.',
  answers:{reversibility:4, stakes:4, time:2, info:5, expertise:3, emotion:3},
  contexts:{
    reversibility:'The annual contract and integration costs would be difficult to unwind; a short pilot is more reversible.',
    stakes:'A poor rollout could increase response times and damage customer trust.',
    time:'The vendor discount expires today, but the business can operate without the new platform.',
    info:'We lack measured accuracy on our own support tickets, especially sensitive requests.',
    expertise:'The team has deployed workflow tools before, but has little experience evaluating AI triage.',
    emotion:'Leadership is excited about speed gains and worried about missing the discount.'
  }
};
export const EXAMPLE_QUESTIONS = [
  'Is the discount deadline also the true operational deadline, or is there a meaningful option to negotiate?',
  'What evidence from a limited pilot would distinguish a useful triage system from one that adds rework?',
  'Could the team agree on human review, stop criteria and reversibility before committing to the annual contract?'
];
export function labelFor(id, rating) {
  return DIMENSIONS.find(d=>d.id===id)?.options[rating-1]?.[0] || 'Not rated';
}
export function validAnswers(answers) {
  return DIMENSIONS.every(d=>Number.isInteger(answers?.[d.id]) && answers[d.id]>=1 && answers[d.id]<=5);
}
export function validReview(value) {
  return value && typeof value==='object' && Array.isArray(value.questions) &&
    value.questions.length>=1 && value.questions.length<=5 &&
    value.questions.every(q=>typeof q==='string' && q.trim().length>1 && q.trim().endsWith('?') && q.length<=450) &&
    new Set(value.questions.map(q=>q.trim().toLowerCase())).size===value.questions.length;
}
export function calculateProfile(answers) {
  if (!validAnswers(answers)) throw new Error('All six ratings are required');
  const {reversibility,stakes,time,info,expertise,emotion} = answers;
  // Review effort is distinct from time available and emotional activation.
  const base = (reversibility + stakes + info + expertise - 4) / 16 * 100;
  const material = stakes >= 4 || reversibility >= 4;
  const critical = stakes === 5 || reversibility === 5;
  const gaps = info >= 4 || expertise >= 4;
  const score = Math.max(base, critical ? 80 : material ? 60 : gaps ? 35 : 0);
  const level = score >= 75 ? 3 : score >= 50 ? 2 : score >= 25 ? 1 : 0;
  const urgent = time <= 2;
  const warnings = [];
  if (urgent && (material || gaps || score >= 50)) warnings.push('Time is limited. Prioritize essential checks, independent advice where available, reversible steps and escalation; do not treat a lengthy review as mandatory.');
  if (emotion === 5) warnings.push('High emotional activation: pause and reassess if it is safe to wait. Do not delay urgent safety-critical action.');
  const titles = ['A quick decision may be appropriate','Use a short, focused review','Use structured analysis','Use thorough, structured deliberation'];
  const descriptions = [
    'Your ratings suggest relatively limited downside and uncertainty. Confirm the essential facts and then act promptly if appropriate. Experience alone does not guarantee reliable intuition.',
    'Focus on the pieces of evidence or assumptions most likely to change your action. Timebox the review and favor a reversible step when appropriate.',
    'Meaningful risk or uncertainty warrants comparing alternatives, challenging assumptions and clarifying what evidence could change the decision.',
    'The potential consequences, difficulty of reversal or combination of other ratings warrants careful checks, failure-mode analysis and relevant independent expertise when time permits.'
  ];
  const tools = ['Brief tradeoff and reversibility check','Targeted evidence and assumption check','Structured option comparison','Pre-mortem: identify failure modes and safeguards'];
  const normalSteps = [
    ['Confirm the essential facts and intended outcome.','Check that a mistake is manageable or reversible.','Set a stopping point and act if nothing material is missing.'],
    ['Identify the one or two unknowns most likely to change your choice.','Check the strongest available evidence or ask a relevant colleague.','Set a timebox and choose a reversible next step where possible.'],
    ['Clarify objectives and compare the viable alternatives.','Challenge the most consequential assumptions with evidence or independent input.','Identify a reversible test, safeguard or decision trigger before committing.'],
    ['Compare alternatives, including waiting or a smaller commitment.','Examine failure modes, worst plausible outcomes and missing evidence.','Seek relevant independent expertise and document safeguards or conditions for commitment.'],
  ];
  let title=titles[level], approach=LEVELS[level], steps=normalSteps[level], description=descriptions[level];
  if (urgent && (material || score >= 50 || gaps)) {
    title='Use a rapid, risk-focused review'; approach=APPROACHES[4];
    description='The available time is short, but the review warranted by your ratings is not necessarily small. Concentrate on the most consequential checks that fit the real deadline.';
    steps=['Verify the actual deadline and consequences of waiting.','Check the most serious downside and the one unknown that could change the action; seek relevant independent input if feasible.','Choose a reversible or safeguarded next step, or escalate if the risk cannot be managed within the time available.'];
  } else if (emotion === 5 && level===0 && !urgent) {
    title='Pause briefly, then reassess'; approach=APPROACHES[5];
    description='The underlying choice appears to warrant a quick review, but high emotional activation may be important. Reassess when clearer if it is safe to pause.';
  }
  const drivers = [];
  if (stakes >=4) drivers.push({id:'stakes',text:stakes===5?'Severe downside creates a thorough-review floor.':'High stakes set a structured-review floor.'});
  if (reversibility >=4) drivers.push({id:'reversibility',text:reversibility===5?'A nearly irreversible commitment creates a thorough-review floor.':'Difficulty reversing the choice sets a structured-review floor.'});
  if (info >=4) drivers.push({id:'info',text:'Important missing evidence calls for at least a focused review.'});
  if (expertise >=4) drivers.push({id:'expertise',text:'Limited domain familiarity calls for at least a focused review.'});
  if (!drivers.length) drivers.push({id:'combined',text:'The combined four review ratings determine the level; no high-risk floor was triggered.'});
  return {score,base,level,title,approach,description,tool:tools[level],steps,drivers,urgent,timeLabel:labelFor('time',time),warnings,warning:warnings.join(' ')||null};
}
