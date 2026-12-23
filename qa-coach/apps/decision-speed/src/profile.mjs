/** Transparent illustrative rubric, not a validated psychometric scale. */
export function calculateProfile(answers) {
  for (const key of ['reversibility','stakes','time','info','expertise','emotion']) {
    if (!Number.isInteger(answers[key]) || answers[key] < 1 || answers[key] > 5) throw new Error('All six ratings are required');
  }
  const {reversibility,stakes,time,info,expertise,emotion} = answers;
  // Separate effort warranted from time available; do not average away major consequences.
  const raw = reversibility + stakes + info + expertise;
  const base = (raw - 4) / 16 * 100;
  const material = stakes >= 4 || reversibility >= 4;
  const critical = stakes === 5 || reversibility === 5;
  const gaps = info >= 4 || expertise >= 4;
  const score = Math.max(base, critical ? 80 : material ? 60 : gaps ? 35 : 0);
  const urgent = time <= 2;
  const warnings = [];
  if (urgent && (material || gaps || score > 50)) warnings.push('Time is limited. Prioritize essential checks, independent advice where available, reversible steps and escalation; do not treat a lengthy review as mandatory.');
  if (emotion === 5) warnings.push('High emotional activation: pause and reassess if it is safe to wait. Do not delay urgent safety-critical action.');
  let title, description, tool;
  if (critical || score >= 75) {
    title = 'Use thorough, structured deliberation';
    description = 'A severe consequence, difficult reversal, or combination of other ratings warrants stronger checks. Compare alternatives, examine failure modes, and seek relevant independent expertise before commitment when time permits.';
    tool = 'Pre-mortem: identify failure modes and safeguards';
  } else if (material || score >= 50) {
    title = 'Use structured analysis';
    description = 'The ratings indicate meaningful risk or uncertainty. Clarify objectives, compare alternatives, challenge assumptions, and decide how much additional information could change the action.';
    tool = 'Structured option comparison';
  } else if (gaps || score >= 25) {
    title = 'Use a short, focused review';
    description = 'Check the most important missing information or unfamiliar assumptions. Timebox the review to fit the actual deadline, and prefer a reversible step when appropriate.';
    tool = 'Targeted evidence and assumption check';
  } else {
    title = 'A quick decision may be appropriate';
    description = 'Your ratings suggest relatively limited downside and uncertainty. Confirm the essential facts, then act promptly if appropriate. Experience alone is not evidence that intuition is reliable.';
    tool = 'Brief tradeoff and reversibility check';
  }
  if (urgent && (material || score >= 50 || gaps)) title = 'Use a rapid, risk-focused review';
  return {score, title, description, tool, warning: warnings.join(' ') || null};
}
