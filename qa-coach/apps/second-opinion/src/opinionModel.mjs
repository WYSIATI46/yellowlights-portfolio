export const LENSES = [
 { name:"The Devil's Advocate", short:'Devil’s advocate', desc:'Makes the strongest case against your preferred position.', objection:'What is the strongest credible counterargument, including the merits of doing something different?', question:'What is the best alternative you have not seriously considered?', falsification:'What observation or comparison would weaken that counterargument?' },
 { name:'The Skeptical Scientist', short:'Skeptical scientist', desc:'Separates evidence from assumptions and asks what would test them.', objection:'Which critical assumption has the weakest evidence? Consider selection effects and comparable cases.', question:'What evidence, independent of your own expectations, would materially change your view?', falsification:'What result from a fair test would show this concern was overstated?' },
 { name:'The Affected Outsider', short:'Affected outsider', desc:'Considers people affected by the decision who do not share your incentives.', objection:'Who bears the cost or risk if the decision is wrong, and what might you be missing about their experience?', question:'How could you hear directly from affected people, including those least likely to speak up?', falsification:'What feedback or outcome would show that the anticipated burden is not material?' },
 { name:'The Long-View Strategist', short:'Long-view strategist', desc:'Examines longer-term effects, reversibility and opportunity costs.', objection:'What may be attractive now but costly later? Consider lock-in, reversibility and foregone options.', question:'How would you assess this decision after the initial excitement or urgency has passed?', falsification:'What longer-term evidence would show the concern does not apply?' },
 { name:'The Contrarian Expert', short:'Contrarian expert', desc:'Imagines a knowledgeable critic with a competing explanation or approach.', objection:'What plausible competing explanation could fit the same observations?', question:'What would distinguish the competing explanation from yours?', falsification:'What observation would rule out the competing explanation?' },
 { name:'The Ethical Auditor', short:'Ethical auditor', desc:'Examines fairness, values, consent and unintended consequences.', objection:'Could the approach conflict with a stated value, create unequal burdens or produce avoidable harm?', question:'Which trade-offs require explicit consent, safeguards or accountability?', falsification:'What evidence would show safeguards are effective in practice?' },
 { name:'The First-Principles Thinker', short:'First-principles thinker', desc:'Challenges the problem definition, constraints and underlying mechanisms.', objection:'Are you solving the underlying problem or optimizing a familiar solution?', question:'If you started with the desired outcome rather than the proposed solution, what else might work?', falsification:'What evidence would establish that the proposed mechanism is necessary or substantially better?' },
 { name:'The Implementation Realist', short:'Implementation realist', desc:'Tests whether ownership, capacity and operational dependencies support execution.', objection:'Which operational dependencies or resource constraints could make the plan impractical?', question:'Who owns delivery, and what capabilities, time and support would they need to execute the plan?', falsification:'What evidence would show the team can deliver within the proposed schedule and constraints without displacing essential work?' },
];
export const EXAMPLE_STANCE = 'I think our fictional 120-person company should roll out an AI assistant to every employee next month. A small group of enthusiastic early adopters reports saving time on routine writing tasks, and licenses are within budget. I expect broader access to improve productivity quickly, so I would rather skip a controlled pilot and avoid delaying adoption.';
export const EXAMPLE_LENSES = [LENSES[0].name,LENSES[1].name,LENSES[2].name];
const examples = [
 ['A company-wide rollout assumes the cost of delay exceeds the value of learning first. A small, time-boxed pilot could preserve momentum while limiting costly workflow or security mistakes.','What would a short pilot actually cost, and what decision-relevant information could it produce?','A credible comparison shows a pilot would add little useful information while delaying benefits materially.'],
 ['Enthusiastic early adopters are a self-selected group. Their reported time savings may not reflect broader roles, quality, or time spent checking AI output.','How would you measure net time saved and work quality against a comparable baseline across different roles?','A representative evaluation finds material net productivity improvements without deteriorating quality, after including verification time.'],
 ['Employees who handle sensitive information or unfamiliar workflows may face new burdens. A blanket rollout could shift review work to managers or create unequal access to training.','Which employee groups would bear extra review or privacy risks, and how will you hear from them before rollout?','Representative employee feedback and a monitored trial find manageable review costs and effective safeguards across roles.'],
 ['An immediate rollout may encourage dependency before the company understands ongoing costs, vendor changes, and how easily it can reverse the decision.','What triggers would make you scale back or switch tools after rollout?','A trial establishes reversible workflows and credible ongoing costs within agreed limits.'],
 ['Reported savings could reflect novelty, changes in task mix, or work being shifted rather than true net productivity.','What comparison would separate the assistant’s contribution from these alternative explanations?','Comparable tasks show sustained net gains after controlling for task mix and verification work.'],
 ['Unclear guidance could create pressure to use AI even where it is a poor fit, or expose sensitive information.','What rules, training and opt-out options protect employees and customers?','A monitored trial shows the guardrails are understood, effective and applied consistently.'],
 ['Providing licenses is an input, not the desired outcome. The bottleneck may be process design, unclear ownership, or review time rather than access.','Which specific workflows constrain productivity, and what is the least complex intervention for each?','Workflow measurements show missing AI access is a material bottleneck and alternatives offer less benefit.'],
 ['Affordable licenses do not establish implementation readiness. IT, training and support teams may lack capacity to onboard 120 employees in one month while maintaining their existing responsibilities.','Who owns training, support and safe access, and how would you establish that they have enough capacity before launch?','A representative onboarding trial and resourced implementation plan demonstrate that training, support and access requirements can be met within the proposed month.']
];
export function canonicalLenses(names) { return LENSES.filter(l=>names.includes(l.name)).map(l=>l.name); }
export function contextKey(stance,lenses,demo=false) { return JSON.stringify([stance.trim(),canonicalLenses(lenses),demo]); }
export function validStance(stance) {return typeof stance==='string' && stance.trim().split(/\s+/).filter(Boolean).length>=10 && stance.length<=1800;}
export function validLenses(lenses) {return Array.isArray(lenses)&&lenses.length>=2&&lenses.length<=4&&canonicalLenses(lenses).length===lenses.length;}
export function practicePerspectives(lenses, demo=false) {
 return canonicalLenses(lenses).map(lens=>{
   const index=LENSES.findIndex(l=>l.name===lens);
   const l=LENSES[index];
   const [objection,question,falsification]=demo?examples[index]:[l.objection,l.question,l.falsification];
   return {lens,objection,question,falsification};
 });
}
const fields=['lens','objection','question','falsification'];
const nonempty=(s,limit)=>typeof s==='string'&&s.trim().length>0&&s.length<=limit;
export function validatePerspectives(data,names) {
 if(!validLenses(names)||!data||!Array.isArray(data.perspectives)||data.perspectives.length!==names.length) return null;
 const items=data.perspectives;
 if(!items.every(p=>p&&typeof p==='object'&&Object.keys(p).length===4&&fields.every(k=>Object.hasOwn(p,k))&&names.includes(p.lens)&&nonempty(p.objection,1200)&&nonempty(p.question,600)&&nonempty(p.falsification,600))||new Set(items.map(p=>p.lens)).size!==names.length) return null;
 return canonicalLenses(names).map(name=>items.find(p=>p.lens===name));
}
export function validateSynthesis(data) {
 return !!data&&typeof data==='object'&&Object.keys(data).length===2&&nonempty(data.refinedStance,2000)&&Array.isArray(data.vulnerabilities)&&data.vulnerabilities.length>=2&&data.vulnerabilities.length<=3&&data.vulnerabilities.every(x=>nonempty(x,500))&&new Set(data.vulnerabilities.map(x=>x.trim().toLowerCase())).size===data.vulnerabilities.length;
}
export function synthesisPayload(stance,perspectives,reflections) {
 return {stance:stance.trim(),perspectives:perspectives.map(({lens,objection,question,falsification})=>({lens,objection,question,falsification,userResponse:(reflections[lens]||'').trim()}))};
}
export function memoKey(stance,perspectives,reflections) {return JSON.stringify(synthesisPayload(stance,perspectives,reflections));}
