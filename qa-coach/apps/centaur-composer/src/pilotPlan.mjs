/** Rule-based workflow review; these flags are prompts, not a validated risk model. */
export function scanWorkflow(workflow) {
  const risks = [];
  const add = (nodeId, suffix, type, description, mitigationOptions) => risks.push({
    id: `${nodeId}-${suffix}`, nodeId, type, description,
    mitigationOptions, defaultMitigation: mitigationOptions[0],
  });
  for (let i = 0; i < workflow.length - 1; i++) {
    const current = workflow[i], next = workflow[i + 1];
    if (current.type === 'ai' && next.type === 'human') {
      add(next.id, 'anchoring', 'Anchoring risk', 'If human reviewers see the AI output first, their own judgment may be unduly influenced.',
        ['Require human to log an independent preliminary judgment before revealing AI output.',
         'Blind the reviewer to the AI recommendation until they assess the evidence.',
         'Ask reviewers to identify what evidence would overturn the AI suggestion.']);
    }
    if (current.type === 'human' && next.type === 'ai') {
      add(next.id, 'critique', 'Uncritical or ignored review', 'AI critique can be mistaken or ignored; neither party should rubber-stamp the other.',
        ['Require a human to document how material AI critiques were addressed.',
         'Verify the strongest critique against independent evidence.',
         'Route unresolved disagreements to an accountable human reviewer.']);
    }
  }
  if (workflow.length && !['human','hybrid'].includes(workflow.at(-1).type)) {
    add('global', 'accountability', 'Final decision accountability', 'The workflow ends with AI. Check who has authority to approve, override, or stop the decision.',
      ['Require an authorized human to approve decisions before consequential actions.',
       'Limit autonomous action to approved low-risk cases with rollback and escalation rules.',
       'Define a human owner and route exceptions for review.']);
  }
  if (workflow.length && !workflow.some(n => n.type === 'ai' || n.type === 'hybrid')) {
    add('global', 'no-ai', 'No AI contribution', 'This workflow is human-only. Use it as a baseline rather than claiming a hybrid advantage.',
      ['Identify an AI task to test against the existing human-only process.']);
  }
  return risks;
}

export function makePilotPlan({ taskName, stakes, reversibility, frequency, capabilities, workflow, risks, appliedMitigations, success, stop }) {
  return {
    taskName: taskName.trim(), stakes, reversibility, frequency,
    capabilities: capabilities.map(c => ({...c})), workflow: workflow.map(n => ({...n})),
    counts: {
      human: workflow.filter(n => n.type === 'human').length,
      ai: workflow.filter(n => n.type === 'ai').length,
      hybrid: workflow.filter(n => n.type === 'hybrid').length,
      unassigned: capabilities.filter(c => c.domain === 'unassigned').length,
      flagged: risks.length, planned: risks.filter(r => Boolean(appliedMitigations[r.id]?.trim())).length,
    },
    risks: risks.map(r => ({type:r.type, description:r.description, mitigation:appliedMitigations[r.id]?.trim() || r.defaultMitigation, planned:Boolean(appliedMitigations[r.id]?.trim())})),
    success: success.trim(), stop: stop.trim(),
    approach: [
      'Select representative cases, including difficult and unusual cases. Use the same cases and available evidence for all three approaches.',
      'Run human-only, AI-only and proposed human–AI workflows independently; avoid exposing participants to the other outputs. Use retrospective or shadow cases before live decisions.',
      'Agree a task-specific quality rubric and acceptable error rates before testing. Assess anonymized outputs with the same rubric; use resolved outcomes when available.',
      'Record quality, time per case, rework/cost and consequential errors for each approach. Check disagreement and performance across case types.',
      'Compare observed results and uncertainty; do not assume a hybrid advantage. Do not expand until success criteria are met and safeguards have been checked.'
    ],
  };
}

export function formatPilotPlaybook(plan) {
  return [
    'CENTAUR DECISION COMPOSER — PROPOSED PILOT PLAYBOOK',
    plan.taskName, 'Planning document only. No test cases have been run and no performance has been measured.',
    '', 'TASK CONTEXT (subjective 0–100 ratings; not probabilities)',
    `Stakes: ${plan.stakes}/100 | Difficulty of reversal: ${plan.reversibility}/100 | Frequency: ${plan.frequency}/100`,
    '', 'CAPABILITY MAPPING', ...plan.capabilities.map(c => `- ${c.text}: ${c.domain}`),
    '', 'WORKFLOW', ...plan.workflow.map((n,i) => `${i+1}. [${n.type}] ${n.action}`),
    '', 'RULE-BASED RISK FLAGS (not exhaustive)',
    ...(plan.risks.length ? plan.risks.map(r => `- ${r.type}: ${r.description}\n  ${r.planned ? 'Planned safeguard' : 'Suggested safeguard (not yet selected)'}: ${r.mitigation}`) : ['No flags from the limited rule set; further review required.']),
    '', 'PILOT VALIDATION', ...plan.approach.map((s,i) => `${i+1}. ${s}`),
    '', 'Success criteria: ' + plan.success, 'Stop/escalation criteria: ' + plan.stop,
    'Assign a pilot owner and reviewer, confirm data permissions, and document results before rollout.'
  ].join('\n');
}
