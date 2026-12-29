export type Context = { decision: string; type: string; customType: string; stakes: string };
export type Outcome = { favorable: string; plausible: string; unfavorable: string };
export type Alternative = {
  id: string; name: string; assumptions: string;
  support: string; contradict: string; unknowns: string;
  outcomes: Outcome;
};
export type RecordData = {
  goal: string; criteria: string; constraints: string;
  options: Alternative[]; horizon: string; reflections: string[];
};
export type Commitment = { choice: string; rationale: string; action: string; reconsider: string };
export const MAX_OPTIONS = 6;
export const STAGES = [
  { title: 'Clarify the goal', description: 'Define what you want to achieve and how you will judge success.', help: 'A decision can pursue more than one goal. Identify what matters most and which limits are non-negotiable.' },
  { title: 'Map the alternatives', description: 'List genuinely distinct courses of action. Do not rank them yet.', help: 'Consider maintaining the status quo, waiting, combining approaches, or a small reversible experiment. Two genuine alternatives are enough; three or more may reveal overlooked options.' },
  { title: 'Surface assumptions', description: 'What must be true for each alternative to succeed?', help: 'An assumption is a belief you rely on but have not established. Think about the assumptions that, if false, could change the decision.' },
  { title: 'Evaluate evidence', description: 'Examine what you know, what challenges each alternative, and what is still unknown.', help: 'Evidence can include verifiable observations, relevant experiences or research. Distinguish it from an expectation. If evidence is absent, say so rather than inventing it.' },
  { title: 'Explore possible outcomes', description: 'Consider favorable, plausible and unfavorable outcomes for each alternative.', help: 'Use a common time horizon. The plausible case is a reasonable central scenario, not a prediction or a precise probability. The favorable and unfavorable cases should be realistic, not extreme fantasies.' },
  { title: 'Challenge your reasoning', description: 'Look for gaps in the reasoning rather than labeling yourself as biased.', help: 'These prompts are thought exercises, not a diagnosis. Answer the ones most relevant to your decision; note what you would do to test your reasoning.' },
  { title: 'Review and decide', description: 'Compare the alternatives, optionally invite an AI critique, then decide on a next step.', help: 'The AI is a thinking partner, not an authority. You may decide, defer, or run an experiment. A well-reasoned decision can still have an unfavorable outcome.' }
] as const;
export const REFLECTIONS = [
  { title: 'Disconfirming evidence', question: 'What evidence would make you reconsider your reasoning?', hint: 'Confirmation bias: actively seek evidence that might overturn your current thinking.' },
  { title: 'Past investment', question: 'If you were starting today, what would you do differently?', hint: 'Sunk cost: past time or money is not itself a future benefit.' },
  { title: 'Uncertainty', question: 'Which important assumption are you least certain about, and how could you test it?', hint: 'Overconfidence: distinguish confidence from the strength of evidence.' },
  { title: 'Outside perspective', question: 'What might a thoughtful outsider notice that you have overlooked, including the consequences of doing nothing?', hint: 'Anchoring and status quo: test alternatives against the same goals and criteria.' }
] as const;
export const newAlternative = (id: string): Alternative => ({
  id, name: '', assumptions: '', support: '', contradict: '', unknowns: '',
  outcomes: { favorable: '', plausible: '', unfavorable: '' }
});
export const initialData = (): RecordData => ({
  goal: '', criteria: '', constraints: '', options: [1,2,3].map(n => newAlternative('option-'+n)),
  horizon: '', reflections: REFLECTIONS.map(() => '')
});
export const initialCommitment = (): Commitment => ({choice:'', rationale:'', action:'', reconsider:''});
export const nonempty = (s: string) => s.trim().length > 0;
export const namedOptions = (d: RecordData) => d.options.filter(x => nonempty(x.name));
export const optionReady = (o: Alternative, stage: number) => stage === 3 ? nonempty(o.assumptions) :
  stage === 4 ? [o.support,o.contradict,o.unknowns].some(nonempty) :
  stage === 5 ? Object.values(o.outcomes).every(nonempty) : false;
export function stageIssue(d: RecordData, stage: number): string {
  const opts = namedOptions(d);
  if (stage === 1 && (!nonempty(d.goal) || !nonempty(d.criteria))) return 'Enter your goal and at least one success criterion.';
  if (stage === 2) {
    if (opts.length < 2) return 'Enter at least two distinct alternatives.';
    if (new Set(opts.map(o=>o.name.trim().toLowerCase())).size !== opts.length) return 'Use distinct names for your alternatives.';
  }
  if (stage >= 3 && stage <= 5) {
    if (opts.length < 2) return 'Return to Map the alternatives and add two distinct options.';
    if (stage === 5 && !nonempty(d.horizon)) return 'Specify a common time horizon.';
    const remaining = opts.filter(o=>!optionReady(o,stage)).length;
    if (remaining) return 'Review '+remaining+' remaining '+(remaining===1?'alternative.':'alternatives.');
  }
  if (stage === 6 && !d.reflections.some(nonempty)) return 'Respond to at least one challenge prompt.';
  return '';
}
export function firstIncomplete(d: RecordData): number | null {
  for (let s=1;s<=6;s++) if(stageIssue(d,s)) return s;
  return null;
}
export function choiceIssue(c: Commitment, d: RecordData): string {
  if (c.choice !== 'defer' && !namedOptions(d).some(o=>o.id===c.choice)) return 'Select an alternative or choose to defer.';
  if (!nonempty(c.rationale) || !nonempty(c.action) || !nonempty(c.reconsider)) return 'Record your rationale, next action, and reconsideration trigger.';
  return '';
}
export function reviewPayload(context: Context, d: RecordData) {
  return {
    context: { decision: context.decision.trim(), type: context.type === 'Other' ? context.customType.trim() || 'Other' : context.type, stakes: context.stakes },
    data: {
      version: 2 as const, goal: d.goal.trim(), criteria: d.criteria.trim(), constraints: d.constraints.trim(),
      alternatives: namedOptions(d).map(o=>({
        name:o.name.trim(), assumptions:o.assumptions.trim(), support:o.support.trim(), contradict:o.contradict.trim(), unknowns:o.unknowns.trim(),
        outcomes: { favorable:o.outcomes.favorable.trim(), plausible:o.outcomes.plausible.trim(), unfavorable:o.outcomes.unfavorable.trim() }
      })), horizon:d.horizon.trim(), reflections: REFLECTIONS.flatMap((p,i)=>nonempty(d.reflections[i]||'')?[{question:p.question,answer:d.reflections[i].trim()}]:[])
    }
  };
}
export function reviewBodyBytes(context: Context, d: RecordData) {
  return new TextEncoder().encode(JSON.stringify({action:'reasoning-coach.review',...reviewPayload(context,d)})).length;
}
