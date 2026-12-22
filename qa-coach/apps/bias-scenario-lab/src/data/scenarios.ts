import { Bias } from './biases';

export interface ScenarioOption {
  id: string;
  text: string;
  biasTriggered?: string;
}

export interface ScenarioStep {
  id: string;
  title: string;
  context: string;
  options: ScenarioOption[];
  debiasingIntervention?: string;
}

export interface Scenario {
  id: string;
  title: string;
  domain: string;
  description: string;
  steps: ScenarioStep[];
  embeddedBiases: string[];
  revealText: string;
}

export const scenarios: Scenario[] = [
  {
    id: 'hiring-1',
    title: 'The Salary Negotiation',
    domain: 'Hiring Decision',
    description: 'You are hiring a lead engineer. The market is tight. Make the right offer.',
    embeddedBiases: ['anchoring', 'sunk_cost', 'authority', 'confirmation', 'framing'],
    revealText: 'In this scenario, you faced multiple cognitive traps: an initial high salary anchor, pressure from an authority figure, framing of compensation, sunk costs from long interviews, and confirmation bias during team fit assessment.',
    steps: [
      {
        id: 'step-1',
        title: 'The Opening Move',
        context: 'You are interviewing Alex for a Lead Engineer role. Before you can ask about expectations, Alex says: "Just so we are aligned, my absolute floor is $220k." Your budget was $160k-$180k. What is your immediate response?',
        debiasingIntervention: 'PRE-MORTEM: Before hearing their number, write down your absolute ceiling based on market data ($180k). Do not adjust it based on their opening.',
        options: [
          { id: 'opt-1', text: '"That is higher than we budgeted, but let\'s see what we can do."', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: '"Our range is strictly $160k-$180k. If $220k is a hard floor, we should stop here."' },
          { id: 'opt-3', text: 'Say nothing, just nod and continue the interview.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Ask Alex to justify the $220k with competing offers.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Reference Check',
        context: 'A famous tech CEO, who is an investor in your company, strongly recommends Alex, saying "Alex is a 10x engineer, just pay whatever it takes." You have some doubts about Alex\'s system design skills. What do you do?',
        debiasingIntervention: 'SEPARATE EXPERTISE: The CEO is a great business leader, but are they evaluating the specific technical skills you need?',
        options: [
          { id: 'opt-1', text: 'Trust the CEO and skip the final technical screen.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Proceed with the standard technical screen regardless of the recommendation.' },
          { id: 'opt-3', text: 'Give Alex an easier technical screen since they are highly recommended.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Ask another engineering manager to interview Alex.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Counter-Offer',
        context: 'Alex is hesitant. You can offer a $20k signing bonus. How do you present it?',
        debiasingIntervention: 'RE-FRAMING: Consider how gains and losses are perceived. A bonus is a gain, but losing it is a penalty.',
        options: [
          { id: 'opt-1', text: '"If you don\'t sign today, you lose the $20k bonus."', biasTriggered: 'framing' },
          { id: 'opt-2', text: '"We are offering a $20k bonus if you sign today."' },
          { id: 'opt-3', text: '"Your total first-year compensation will be $200k."' },
          { id: 'opt-4', text: 'Ask the team to vote on whether to hire Alex.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Final Round',
        context: 'You\'ve now spent 15 hours interviewing Alex across 4 rounds. Your team is exhausted. Alex is still holding firm at $210k. A new, untested candidate just applied who might take $170k. What do you do?',
        debiasingIntervention: 'BASE RATE REMINDER: The 15 hours spent are gone. If you met Alex for the first time today at $210k, would you hire them?',
        options: [
          { id: 'opt-1', text: 'Offer $200k to close it. We\'ve invested too much time to start over.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Walk away and interview the new candidate.' },
          { id: 'opt-3', text: 'Offer $180k and let Alex walk if they say no.' },
          { id: 'opt-4', text: 'Offer a $20k signing bonus instead of higher base.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Team Fit',
        context: 'You really want to hire Alex. You ask the team for feedback, but you only ask the engineers who you know already liked Alex\'s resume. What is the risk here?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively seek out the interviewer who was most skeptical of Alex.',
        options: [
          { id: 'opt-1', text: 'It builds consensus and momentum for the hire.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'It ignores potential red flags from skeptical team members.' },
          { id: 'opt-3', text: 'It saves time since we already know we want to make an offer.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Give Alex a take-home test to prove their skills.' }
        ]
      }
    ]
  },
  {
    id: 'invest-1',
    title: 'The Market Crash',
    domain: 'Investment/Finance',
    description: 'The market is highly volatile. You need to manage the company treasury.',
    embeddedBiases: ['framing', 'bandwagon', 'availability', 'sunk_cost', 'authority'],
    revealText: 'You navigated a minefield of financial biases: framing of losses, herd mentality (bandwagon), overreacting to recent news (availability), holding onto losers (sunk cost), and blind trust in advisors (authority).',
    steps: [
      {
        id: 'step-1',
        title: 'The Proposal',
        context: 'Your treasury has $10M. A new hedging strategy is proposed. Option A guarantees you will save $3M. Option B has a 30% chance of saving all $10M and a 70% chance of saving nothing. Which do you choose?',
        debiasingIntervention: 'RE-FRAMING: Option A means you definitely lose $7M. Option B means a 70% chance of losing $10M. Does framing it as a loss change your mind?',
        options: [
          { id: 'opt-1', text: 'Option A (Guaranteed $3M saved)', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Option B (30% chance to save all)' },
          { id: 'opt-3', text: 'Delay the decision until tomorrow.', biasTriggered: 'status_quo' },
          { id: 'opt-4', text: 'Invest a small amount to see how it goes.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Panic',
        context: 'News breaks that a major bank might fail. Three of your competitor companies immediately liquidate their entire portfolios to cash, taking a 20% loss. Your advisors are screaming to do the same. What do you do?',
        debiasingIntervention: 'DEVIL\'S ADVOCATE: Why might the competitors be wrong? Are they overreacting to noise?',
        options: [
          { id: 'opt-1', text: 'Liquidate immediately. Everyone else is doing it.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Hold steady. Stick to the long-term strategy.' },
          { id: 'opt-3', text: 'Sell half to hedge bets.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Ask your financial advisor for their opinion.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Recent Crash',
        context: 'You remember a similar market dip two months ago that led to a 40% drop in a specific tech sector. You are tempted to short that sector now, even though macroeconomic indicators are different. What do you do?',
        debiasingIntervention: 'BASE RATES: Look at the historical frequency of such crashes under current conditions, not just the most recent vivid memory.',
        options: [
          { id: 'opt-1', text: 'Short the sector heavily based on recent memory.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Analyze the current macroeconomic data before making a move.' },
          { id: 'opt-3', text: 'Avoid the sector entirely just to be safe.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Wait for the next earnings report before deciding.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Underperforming Asset',
        context: 'You bought a startup\'s equity at $50/share. It is now at $15/share. The fundamentals have permanently worsened. Do you sell and take the loss, or hold hoping it recovers to $50?',
        debiasingIntervention: 'IGNORE PAST COSTS: If you had cash today, would you buy this stock at $15?',
        options: [
          { id: 'opt-1', text: 'Hold. I can\'t lock in a 70% loss.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Sell. The fundamentals are bad and the past price is irrelevant.' },
          { id: 'opt-3', text: 'Buy more to average down the cost basis.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Invest in a competitor instead.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Expert Advice',
        context: 'A famous TV finance guru confidently predicts a massive recession next week and advises buying gold. Your internal models show steady growth. Who do you listen to?',
        debiasingIntervention: 'EVALUATE EXPERTISE: TV gurus are incentivized for engagement, not accuracy. Trust your rigorous internal models.',
        options: [
          { id: 'opt-1', text: 'Buy gold. The guru knows best.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Stick to the internal models and ignore the TV prediction.' },
          { id: 'opt-3', text: 'Shift 50% of the portfolio to gold just in case.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Set a strict stop-loss order if you invest.' }
        ]
      }
    ]
  },
  {
    id: 'product-1',
    title: 'The Feature Launch',
    domain: 'Product Design',
    description: 'Your team is building a new AI feature. The deadline is looming.',
    embeddedBiases: ['planning_fallacy', 'confirmation', 'bandwagon', 'anchoring', 'sunk_cost'],
    revealText: 'Product development is rife with bias: underestimating timelines (Planning Fallacy), ignoring negative feedback (Confirmation), copying competitors blindly (Bandwagon), anchoring on initial pricing, and refusing to kill doomed features (Sunk Cost).',
    steps: [
      {
        id: 'step-1',
        title: 'Setting the Timeline',
        context: 'The CEO wants the new AI feature launched in 4 weeks. Your lead engineer says it might take 6 weeks, but if everything goes perfectly, 4 is possible. Similar past features took 8 weeks. What do you commit to?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Look at the last 3 similar features. They took 8 weeks. Base your estimate on history, not hope.',
        options: [
          { id: 'opt-1', text: 'Commit to 4 weeks. We can push the team hard.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'Commit to 6 weeks as a compromise.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-3', text: 'Commit to 8 weeks based on historical data.' },
          { id: 'opt-4', text: 'Run a quick A/B test on the new feature.' }
        ]
      },
      {
        id: 'step-2',
        title: 'User Testing',
        context: 'You run a beta test. 3 users love the feature. 2 users find it confusing and unusable. The 3 who loved it are power users. The 2 who struggled are your target demographic. How do you report the results?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively seek out why the target demographic failed. Do not dismiss them as "edge cases".',
        options: [
          { id: 'opt-1', text: 'Report that the feature is a success, but needs minor tweaks for some users.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Report a mixed result and delay the launch to fix the UX for the target demographic.' },
          { id: 'opt-3', text: 'Dismiss the 2 users as not understanding the product vision.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Ask the engineering team for their preference.' }
        ]
      },
      {
        id: 'step-3',
        title: 'Competitor Feature',
        context: 'Your biggest competitor just launched a flashy 3D avatar feature. Your roadmap is focused on core performance. The sales team demands you build avatars immediately because "everyone is doing it." What do you do?',
        debiasingIntervention: 'AVOID THE HERD: Does this feature actually solve a core user problem, or are you just copying for the sake of copying?',
        options: [
          { id: 'opt-1', text: 'Pivot the roadmap to build avatars immediately.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Stick to the core performance roadmap.' },
          { id: 'opt-3', text: 'Add a basic avatar feature to appease sales.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Release it to 5% of users as a beta.' }
        ]
      },
      {
        id: 'step-4',
        title: 'Pricing Strategy',
        context: 'You need to price the new AI add-on. A consultant suggests $99/month. Your cost analysis suggests $20/month is highly profitable. What price do you test first?',
        debiasingIntervention: 'IGNORE THE ANCHOR: The $99 suggestion is an anchor. Base your pricing on value and cost, not the first number spoken.',
        options: [
          { id: 'opt-1', text: 'Test at $89/month (close to the consultant\'s number).', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Test at $29/month based on cost and target margin.' },
          { id: 'opt-3', text: 'Test at $99/month exactly.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Delay the launch to fix all known bugs.' }
        ]
      },
      {
        id: 'step-5',
        title: 'Feature Creep',
        context: 'A secondary feature has been in development for 6 months and is buggy. It will take another 3 months to fix. It\'s not critical to the launch. Do you keep funding it?',
        debiasingIntervention: 'IGNORE PAST COSTS: If you hadn\'t spent 6 months on it, would you start building it today?',
        options: [
          { id: 'opt-1', text: 'Keep funding it. We can\'t waste 6 months of work.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Kill the feature and reallocate the engineers.' },
          { id: 'opt-3', text: 'Launch it buggy and fix it later.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Ask the CEO what they think we should do.' }
        ]
      }
    ]
  },
  {
    id: 'medical-1',
    title: 'The ER Diagnosis',
    domain: 'Medical/Health',
    description: 'A patient presents with ambiguous symptoms. Time is critical.',
    embeddedBiases: ['availability', 'authority', 'confirmation', 'framing', 'bandwagon'],
    revealText: 'Medical decisions are highly susceptible to bias: relying on recent vivid cases (Availability), deferring to seniors (Authority), seeking data to prove an initial guess (Confirmation), framing of survival rates, and following the herd (Bandwagon).',
    steps: [
      {
        id: 'step-1',
        title: 'Initial Assessment',
        context: 'A patient arrives with severe shortness of breath. You just treated three cases of a rare viral pneumonia this week. The attending physician (your boss) glances at the chart and says, "Looks like another viral pneumonia, start the protocol." What do you do?',
        debiasingIntervention: 'BASE RATE REMINDER: What is the most statistically common cause of these symptoms? Do not let recent vivid cases override base rates.',
        options: [
          { id: 'opt-1', text: 'Start the viral pneumonia protocol immediately.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Order a standard panel to rule out common causes like asthma or heart failure first.' },
          { id: 'opt-3', text: 'Agree with the attending but order a chest X-ray just in case.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Consult with a specialist before proceeding.' }
        ]
      },
      {
        id: 'step-2',
        title: 'Lab Results',
        context: 'You suspect a pulmonary embolism. You order a D-dimer test. It comes back slightly elevated, which can happen for many reasons. Do you immediately order an expensive CT scan to confirm your suspicion?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Are you only looking for data to confirm your initial guess? What else causes an elevated D-dimer?',
        options: [
          { id: 'opt-1', text: 'Yes, order the CT scan to confirm the embolism.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Evaluate other clinical signs before ordering the CT scan.' },
          { id: 'opt-3', text: 'Assume it is an embolism and start blood thinners.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Order a completely different type of scan.' }
        ]
      },
      {
        id: 'step-3',
        title: 'Treatment Options',
        context: 'The patient needs surgery. You can describe the risk in two ways: "There is a 10% mortality rate" or "There is a 90% survival rate." Which do you use to get informed consent?',
        debiasingIntervention: 'RE-FRAMING: Present both statistics to ensure the patient understands the absolute risk without framing bias.',
        options: [
          { id: 'opt-1', text: 'Focus on the 90% survival rate to keep them calm.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Present both the 90% survival and 10% mortality rates clearly.' },
          { id: 'opt-3', text: 'Focus on the 10% mortality rate so they take it seriously.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Ask the patient what they prefer to do.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Second Opinion',
        context: 'Three other doctors in the ER are discussing a similar case and all agree on a specific, off-label treatment. You have read recent studies suggesting it is ineffective. What do you do?',
        debiasingIntervention: 'DEVIL\'S ADVOCATE: Do not conform just because the group agrees. Bring up the recent studies.',
        options: [
          { id: 'opt-1', text: 'Go along with the off-label treatment. They must know something I don\'t.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Bring up the recent studies and challenge the consensus.' },
          { id: 'opt-3', text: 'Stay quiet but use the standard treatment for your patient.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Schedule a follow-up appointment in a week.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The VIP Patient',
        context: 'The patient is a local politician. The hospital administrator insists you admit them to the ICU "just to be safe," even though they meet criteria for a standard room. What do you do?',
        debiasingIntervention: 'EVALUATE AUTHORITY: The administrator has administrative authority, not medical expertise. Follow clinical guidelines.',
        options: [
          { id: 'opt-1', text: 'Admit to the ICU to avoid political trouble.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Admit to a standard room based on clinical guidelines.' },
          { id: 'opt-3', text: 'Keep them in the ER longer to delay the decision.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Review the patient\'s family history again.' }
        ]
      }
    ]
  },
  {
    id: 'conflict-1',
    title: 'The Co-Founder Dispute',
    domain: 'Interpersonal Conflict',
    description: 'Tensions are high between you and your co-founder over product direction.',
    embeddedBiases: ['confirmation', 'framing', 'anchoring', 'availability', 'authority'],
    revealText: 'Conflicts are fueled by biases: seeking only supportive opinions (Confirmation), reacting to negative framing, anchoring on initial demands, recalling only recent arguments (Availability), and deferring to board members (Authority).',
    steps: [
      {
        id: 'step-1',
        title: 'Gathering Feedback',
        context: 'You want to pivot the company to B2B; your co-founder wants to stay B2C. You decide to ask the team for their opinions. Who do you schedule 1-on-1s with first?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively seek out the smartest person who disagrees with you to stress-test your assumptions.',
        options: [
          { id: 'opt-1', text: 'The Head of Sales, who has been pushing for B2B for months.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'The Head of Marketing, who strongly believes in the B2C vision.' },
          { id: 'opt-3', text: 'A mix of junior employees to get a "pulse check".', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Ask a neutral third party to mediate the conflict.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Ultimatum',
        context: 'Your co-founder says, "If we go B2B, we will lose 80% of our current daily active users." How do you respond to this framing?',
        debiasingIntervention: 'RE-FRAMING: Translate the loss into the potential gain. What is the revenue value of the remaining 20% plus new B2B clients?',
        options: [
          { id: 'opt-1', text: '"Losing 80% is unacceptable, maybe we shouldn\'t pivot."', biasTriggered: 'framing' },
          { id: 'opt-2', text: '"Let\'s look at the revenue impact, not just the user count."' },
          { id: 'opt-3', text: '"We can just acquire new B2C users later."', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Schedule a one-on-one meeting to discuss the issue.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Mediation',
        context: 'You bring in an executive coach. The coach suggests a 50/50 split of engineering resources between B2B and B2C. You originally wanted 100% B2B. What do you do?',
        debiasingIntervention: 'IGNORE THE ANCHOR: The 50/50 split is an arbitrary anchor. What resource allocation actually makes strategic sense?',
        options: [
          { id: 'opt-1', text: 'Accept 50/50 as a fair compromise.', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Argue for an 80/20 split based on projected ROI.' },
          { id: 'opt-3', text: 'Demand 60/40 just to negotiate.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Ignore the conflict and hope it resolves itself.' }
        ]
      },
      {
        id: 'step-4',
        title: 'Past Grievances',
        context: 'During the argument, you recall a massive failure your co-founder had last month on a B2C campaign. You use this as proof that B2C is dead. Is this fair?',
        debiasingIntervention: 'BASE RATES: One recent failure does not invalidate the entire business model. Look at the long-term data.',
        options: [
          { id: 'opt-1', text: 'Yes, recent failures are the best predictor of future performance.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'No, I should look at the overall historical performance of our B2C efforts.' },
          { id: 'opt-3', text: 'Yes, I need to use whatever ammo I have to win the argument.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Reassign one of the employees to a different team.' }
        ]
      },
      {
        id: 'step-5',
        title: 'Board Member Input',
        context: 'A prominent board member, who made their fortune in real estate, tells you to stick to B2C because "consumer is always king." Do you listen?',
        debiasingIntervention: 'EVALUATE EXPERTISE: Does a real estate mogul have relevant expertise in your specific software market?',
        options: [
          { id: 'opt-1', text: 'Yes, they are a billionaire board member.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Take their input, but weight it against actual market data in your sector.' },
          { id: 'opt-3', text: 'Agree with them publicly to keep them happy.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Implement a new team communication policy.' }
        ]
      }
    ]
  },
  {
    id: 'policy-1',
    title: 'The City Budget',
    domain: 'Policy Choice',
    description: 'A controversial new city infrastructure project is up for a vote.',
    embeddedBiases: ['sunk_cost', 'bandwagon', 'planning_fallacy', 'framing', 'authority'],
    revealText: 'Public policy is often derailed by biases: throwing good money after bad (Sunk Cost), voting with the crowd (Bandwagon), wildly optimistic estimates (Planning Fallacy), manipulative framing, and deferring to charismatic leaders (Authority).',
    steps: [
      {
        id: 'step-1',
        title: 'The Transit Project',
        context: 'The city has spent $50M on a new light rail system. It is only 10% complete, and new estimates show it will cost $200M more than budgeted. Scrapping it costs $10M in penalty fees. Do you vote to continue funding?',
        debiasingIntervention: 'IGNORE PAST COSTS: If you were starting from scratch today with $0 invested, would you pay $200M for this rail system?',
        options: [
          { id: 'opt-1', text: 'Continue funding. We can\'t waste the $50M already spent.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Scrap the project, pay the $10M penalty, and reallocate the remaining budget.' },
          { id: 'opt-3', text: 'Delay the vote to commission another study.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Form a committee to study the issue further.' }
        ]
      },
      {
        id: 'step-2',
        title: 'Public Opinion',
        context: 'Polls show 75% of voters support a new stadium, even though independent economists say it will be a net loss for the city. How do you vote?',
        debiasingIntervention: 'AVOID THE HERD: Popular opinion does not change economic reality. Vote based on the data.',
        options: [
          { id: 'opt-1', text: 'Vote for the stadium. The voters want it.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Vote against the stadium based on the economic data.' },
          { id: 'opt-3', text: 'Abstain from voting to avoid backlash.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Run a pilot program in one neighborhood.' }
        ]
      },
      {
        id: 'step-3',
        title: 'Budget Extension',
        context: 'The stadium developers promise it will be built in 2 years. Every other stadium in the state took at least 4 years. Do you approve the 2-year timeline?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Look at the historical data for similar projects. Plan for 4 years.',
        options: [
          { id: 'opt-1', text: 'Approve the 2-year timeline. These developers seem motivated.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'Reject the timeline and budget for a 4-year project.' },
          { id: 'opt-3', text: 'Approve it but add a small contingency fund.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Ask the mayor for their official stance.' }
        ]
      },
      {
        id: 'step-4',
        title: 'Tax Proposal',
        context: 'To fund the stadium, you can propose a "1% Community Investment Levy" or a "1% Sales Tax Increase." Which do you choose?',
        debiasingIntervention: 'RE-FRAMING: Both are taxes. Be transparent about the cost to avoid manipulative framing.',
        options: [
          { id: 'opt-1', text: 'Call it a "Community Investment Levy" so it passes easily.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Call it a "Sales Tax Increase" for transparency.' },
          { id: 'opt-3', text: 'Hide the tax in a larger omnibus bill.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Hold a public town hall to gather feedback.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Mayor\'s Stance',
        context: 'The Mayor, a highly charismatic and popular former athlete, strongly endorses the stadium and guarantees it will revitalize downtown. Do you trust their assessment?',
        debiasingIntervention: 'EVALUATE EXPERTISE: The Mayor is popular, but are they an urban economist?',
        options: [
          { id: 'opt-1', text: 'Yes, the Mayor has great instincts.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'No, rely on the independent economic reports.' },
          { id: 'opt-3', text: 'Yes, opposing the Mayor is political suicide.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Look at how a neighboring city handled this.' }
        ]
      }
    ]
  },
  {
    id: 'marketing-1',
    title: 'The Ad Campaign',
    domain: 'Marketing Strategy',
    description: 'You are launching a multi-million dollar ad campaign for a new beverage.',
    embeddedBiases: ['anchoring', 'confirmation', 'bandwagon', 'sunk_cost', 'availability'],
    revealText: 'You navigated a minefield of marketing biases: anchoring on agency budgets, confirmation bias in focus groups, jumping on the competitor bandwagon, throwing good money after bad (sunk cost), and overreacting to a single tweet (availability).',
    steps: [
      {
        id: 'step-1',
        title: 'The Creative Pitch',
        context: 'The agency pitches a $5M budget for a celebrity endorsement. You originally planned for $2M. What is your response?',
        debiasingIntervention: 'PRE-MORTEM: Write down your budget before the pitch. Do not adjust it based on their opening number.',
        options: [
          { id: 'opt-1', text: '"Can we do it for $4M?"', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: '"Our budget is $2M. What can we do for that?"' },
          { id: 'opt-3', text: '"Let\'s ask for $4.5M to be safe."', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Ask the agency for a cheaper alternative.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Focus Group',
        context: 'You love the edgy "Neon" concept. In focus groups, 2 people love it, 8 hate it. What do you do?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively look for why your favorite idea might fail, rather than clinging to the 2 positive reviews.',
        options: [
          { id: 'opt-1', text: 'The 2 who loved it are our target demographic. Let\'s proceed.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'The data shows it\'s polarizing and mostly negative. Let\'s pivot.' },
          { id: 'opt-3', text: 'Let\'s run another focus group to find more people who like it.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Run a small test campaign on social media.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Competitor Move',
        context: 'Three rival brands just launched TikTok dance challenges. Your CMO says you must do one too. Do you agree?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Evaluate the tactic based on your strategy, not theirs. Are they just following a trend?',
        options: [
          { id: 'opt-1', text: 'Yes, we can\'t be left behind on TikTok.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Let\'s evaluate if a dance challenge fits our brand identity first.' },
          { id: 'opt-3', text: 'Let\'s do two TikTok challenges to beat them.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Ask the sales team what they think.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Failing Channel',
        context: 'You spent $1M on billboard ads that are generating zero sales. You have $500k left in the billboard budget. What do you do?',
        debiasingIntervention: 'BASE RATE REMINDER: The $1M is gone. If you had $500k today, would you spend it on these failing billboards?',
        options: [
          { id: 'opt-1', text: 'Spend the rest. We already bought the space, maybe it just needs time.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Cut our losses and move the $500k to digital ads.' },
          { id: 'opt-3', text: 'Redesign the billboards for $100k and keep running them.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Pause all advertising until the crisis passes.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The PR Crisis',
        context: 'A minor influencer tweeted a complaint about your drink. It got 100 likes. You remember a huge brand cancellation last year that started with one tweet. What do you do?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Look at the base rate of complaints vs. actual crises. 100 likes is statistically insignificant.',
        options: [
          { id: 'opt-1', text: 'Issue a massive public apology immediately before it blows up.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Monitor the situation. 100 likes is statistically insignificant for our scale.' },
          { id: 'opt-3', text: 'Pull the entire product line from stores just in case.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Hire a PR firm to handle the response.' }
        ]
      }
    ]
  },
  {
    id: 'cyber-1',
    title: 'The Data Breach',
    domain: 'Crisis Management',
    description: 'A potential data breach has been detected. You must lead the incident response.',
    embeddedBiases: ['authority', 'anchoring', 'framing', 'planning_fallacy', 'bandwagon'],
    revealText: 'You faced a high-pressure security crisis involving blind trust in authority, anchoring on ransom demands, manipulative framing of public statements, overly optimistic recovery timelines (planning fallacy), and industry bandwagoning.',
    steps: [
      {
        id: 'step-1',
        title: 'The Initial Alert',
        context: 'An automated alert flags unusual database activity. The senior IT director says, "It\'s just a glitch, ignore it." What do you do?',
        debiasingIntervention: 'SEPARATE EXPERTISE: Trust but verify, especially in high-stakes security. The director might be wrong.',
        options: [
          { id: 'opt-1', text: 'Okay, clear the alert. They know the system best.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'I need to verify the logs myself before clearing it.' },
          { id: 'opt-3', text: 'Just mute the alerts for now.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Hire an external cybersecurity firm to investigate.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Ransom Demand',
        context: 'Hackers demand $10 million in Bitcoin or they leak customer data. How do you respond?',
        debiasingIntervention: 'RE-FRAMING: Any negotiation validates their anchor and encourages future attacks.',
        options: [
          { id: 'opt-1', text: 'Offer them $5 million to see if they\'ll negotiate.', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Do not engage. Follow the FBI ransomware protocol.' },
          { id: 'opt-3', text: 'Ask if they\'ll take $8 million.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Shut down all servers immediately.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Public Statement',
        context: 'You must notify users. PR suggests saying: "99% of user data is safe." Legal suggests: "1% of user data was compromised." Which do you choose?',
        debiasingIntervention: 'RE-FRAMING: Consider how the message affects user trust long-term. Transparency is key in a crisis.',
        options: [
          { id: 'opt-1', text: 'Use the 99% safe message, it sounds much better.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Use the 1% compromised message. It\'s more transparent about the risk.' },
          { id: 'opt-3', text: 'Say "Almost all data is safe" to avoid numbers.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Ask the legal team for their advice.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The System Rebuild',
        context: 'The engineering team says they can rebuild the compromised servers in 48 hours. What timeline do you communicate to the board?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Look at similar past incidents, not optimistic estimates. Rebuilds always take longer.',
        options: [
          { id: 'opt-1', text: 'Promise the board we\'ll be fully operational in 2 days.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'Historically these rebuilds take a week. Let\'s communicate a 5-7 day timeline.' },
          { id: 'opt-3', text: 'Tell the board 3 days just to be safe.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Wait 24 hours to see if the hackers contact you again.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Industry Standard',
        context: 'Every other company in your sector is buying a new, expensive AI security tool. Your team hasn\'t evaluated it yet. Do you buy it?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Base security decisions on your specific threat model, not peer pressure.',
        options: [
          { id: 'opt-1', text: 'Buy it immediately. If everyone has it, we need it for compliance optics.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Wait and run a proper proof-of-concept test against our specific architecture.' },
          { id: 'opt-3', text: 'Buy two licenses just to show we are taking it seriously.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Buy a cheaper security tool instead.' }
        ]
      }
    ]
  },
  {
    id: 'finance-1',
    title: 'The House Purchase',
    domain: 'Personal Finance',
    description: 'You are buying your first home in a highly competitive real estate market.',
    embeddedBiases: ['anchoring', 'sunk_cost', 'availability', 'confirmation', 'framing'],
    revealText: 'You navigated the emotional rollercoaster of real estate: anchoring on list prices, falling for sunk costs in bidding wars, overreacting to vivid news (availability), confirming your biases about a "fixer-upper", and being manipulated by mortgage framing.',
    steps: [
      {
        id: 'step-1',
        title: 'The Listing Price',
        context: 'You find a house listed for $800k. Comparable homes in the neighborhood sold for $650k last month. What is your offer?',
        debiasingIntervention: 'PRE-MORTEM: Determine the home\'s value based on data before looking at the list price.',
        options: [
          { id: 'opt-1', text: 'Offer $750k. It\'s a $50k discount!', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Offer $650k based on the actual comparable sales data.' },
          { id: 'opt-3', text: 'Offer $780k so we don\'t insult them.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Ask a real estate agent for their opinion.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Bidding War',
        context: 'You\'ve spent $1,000 on an inspection and 3 months looking. Another buyer outbids your max budget by $10k. What do you do?',
        debiasingIntervention: 'BASE RATE REMINDER: The time and inspection money are gone. Is the house worth the new price today?',
        options: [
          { id: 'opt-1', text: 'Increase our bid by $15k. We can\'t lose it after all this effort.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Walk away. It\'s over our max budget.' },
          { id: 'opt-3', text: 'Drain our emergency fund to beat their bid.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Look for houses in a different neighborhood.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Crime Rate',
        context: 'You saw a news report about a burglary in the neighborhood last week. Statistically, it\'s one of the safest zip codes in the state. Do you proceed?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Rely on long-term data, not recent vivid anecdotes.',
        options: [
          { id: 'opt-1', text: 'Pull the offer. It\'s too dangerous.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Proceed. The statistical data shows it\'s safe, despite one news story.' },
          { id: 'opt-3', text: 'Demand a $20k discount because of the "crime wave".', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Check the local police reports yourself.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Fixer-Upper',
        context: 'You love the house\'s charm. The inspector points out severe foundation issues. You search online for "foundation repair easy fix". What is the risk?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Search for "worst case foundation repair costs" instead to get a balanced view.',
        options: [
          { id: 'opt-1', text: 'See? This blog says foundation issues aren\'t a big deal. Let\'s buy it.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'I\'m selectively looking for good news. I need to get a structural engineer\'s unbiased quote.' },
          { id: 'opt-3', text: 'Ignore the inspector, they are just being overly cautious.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Get a second opinion from another inspector.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Mortgage Rate',
        context: 'The lender offers two options: "Pay $5,000 upfront to save $15,000 over 30 years" OR "Keep your $5,000 now, but pay an extra $40/month." Which do you choose?',
        debiasingIntervention: 'RE-FRAMING: Translate both options into total lifetime cost to compare them equally.',
        options: [
          { id: 'opt-1', text: 'Keep the $5,000. I hate paying fees upfront.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Run a net-present-value calculation to see which is mathematically better for my timeline.' },
          { id: 'opt-3', text: 'Take the $40/month, it feels like less money.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Ask the lender for a different mortgage product.' }
        ]
      }
    ]
  },
  {
    id: 'education-1',
    title: 'The Curriculum Overhaul',
    domain: 'Education Administration',
    description: 'You are the Dean of a university department overhauling the core curriculum.',
    embeddedBiases: ['sunk_cost', 'authority', 'bandwagon', 'planning_fallacy', 'confirmation'],
    revealText: 'You navigated academic biases: holding onto outdated textbooks (sunk cost), deferring to a famous researcher on teaching methods (authority), buying trendy tech (bandwagon), underestimating committee timelines (planning fallacy), and ignoring struggling students (confirmation bias).',
    steps: [
      {
        id: 'step-1',
        title: 'The Legacy Textbooks',
        context: 'The department spent $200k on custom textbooks three years ago. They are now outdated, but the budget is tight. Do you keep using them?',
        debiasingIntervention: 'BASE RATE REMINDER: The $200k is gone. Are these the best books for the students today?',
        options: [
          { id: 'opt-1', text: 'Keep them. We can\'t waste a $200k investment.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Scrap them and move to open-source, up-to-date materials.' },
          { id: 'opt-3', text: 'Use them as the primary text but add a few modern handouts.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Ask the students what textbooks they prefer.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Star Professor',
        context: 'A Nobel laureate on your faculty insists that the introductory course should be highly theoretical, despite years of terrible student reviews. Do you agree?',
        debiasingIntervention: 'EVALUATE EXPERTISE: The professor is a brilliant researcher, but are they an expert in undergraduate pedagogy?',
        options: [
          { id: 'opt-1', text: 'Yes, they won a Nobel prize. They know what needs to be taught.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'No, rely on the pedagogical data and student outcomes to design the intro course.' },
          { id: 'opt-3', text: 'Let them teach it their way to avoid upsetting a star faculty member.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Have another professor co-teach the course.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The EdTech Trend',
        context: 'Every other university in your tier is buying VR headsets for their science labs. Your faculty hasn\'t asked for them. Do you buy them?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Evaluate VR based on your specific learning objectives, not peer pressure.',
        options: [
          { id: 'opt-1', text: 'Buy them immediately so we don\'t look behind the times.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Wait and see if faculty actually have a pedagogical use case for them.' },
          { id: 'opt-3', text: 'Buy a small batch just to put in the admissions brochure.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Survey the faculty about the VR headsets.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Rollout Timeline',
        context: 'The curriculum committee says they can rewrite all 20 syllabi and get them approved in one semester. Do you approve this timeline?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Look at how long previous curriculum overhauls took at your institution.',
        options: [
          { id: 'opt-1', text: 'Yes, if they work hard, one semester is plenty of time.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'No, historically this takes a full academic year. Let\'s plan for that.' },
          { id: 'opt-3', text: 'Approve it, but tell the President it will be done in two months.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Implement the changes over two years instead.' }
        ]
      },
      {
        id: 'step-5',
        title: 'Student Feedback',
        context: 'You survey students about the proposed changes. You mostly read the responses from the Honors College students, who love the rigorous new direction. What is the risk?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively seek out the students who are struggling or dropping out to get a complete picture.',
        options: [
          { id: 'opt-1', text: 'The best students love it, so we are on the right track.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'We are ignoring the average and struggling students who might be left behind.' },
          { id: 'opt-3', text: 'The Honors students are the only ones who understand the vision.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Hold a focus group with struggling students.' }
        ]
      }
    ]
  },
  {
    id: 'startup-1',
    title: 'The Pivot',
    domain: 'Startup Strategy',
    description: 'Your startup\'s initial product is failing. You need to decide whether to pivot or persevere.',
    embeddedBiases: ['confirmation', 'sunk_cost', 'availability', 'anchoring', 'bandwagon'],
    revealText: 'You navigated the chaos of a startup pivot: ignoring churn metrics (confirmation bias), clinging to old code (sunk cost), chasing unicorn myths (availability), anchoring on a friend\'s valuation, and adding AI just for the hype (bandwagon).',
    steps: [
      {
        id: 'step-1',
        title: 'The User Data',
        context: '90% of your users churn after one month, but a vocal group of 10% absolutely love the product. What do you focus on?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Focus on the 90% who churned to understand why the product is failing the broader market.',
        options: [
          { id: 'opt-1', text: 'Focus on the 10% who love it. They prove the product works.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Focus on the 90% who left to figure out what is fundamentally broken.' },
          { id: 'opt-3', text: 'Ignore the churn, it\'s just early adopters leaving.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Ask your investors what they think you should do.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Codebase',
        context: 'You decide to pivot to a B2B model. It requires a completely different backend. You spent 2 years building the current backend. What do you do?',
        debiasingIntervention: 'BASE RATE REMINDER: The 2 years of work are a sunk cost. What is the best technical decision for the new product?',
        options: [
          { id: 'opt-1', text: 'Try to hack the new B2B features into the old backend to save the code.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Scrap the old backend and build the right architecture for the B2B product.' },
          { id: 'opt-3', text: 'Keep the B2C product running just so the code doesn\'t go to waste.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Try to sell the company to a competitor.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The TechCrunch Article',
        context: 'You read an article about a startup that pivoted to a crypto model and became a unicorn in 6 months. Should you pivot to crypto?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Unicorn pivots are highly visible but statistically rare. Look at the base rate of pivot success.',
        options: [
          { id: 'opt-1', text: 'Yes, crypto is clearly the fastest way to a billion-dollar valuation.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'No, that is an extreme outlier. We need to pivot based on our actual user needs.' },
          { id: 'opt-3', text: 'Let\'s add a crypto token just in case it takes off.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Pivot to a completely different industry.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Valuation',
        context: 'An investor offers a $5M valuation for your seed round. You wanted $10M because your friend\'s startup just raised at $10M. How do you respond?',
        debiasingIntervention: 'PRE-MORTEM: Value your company based on your actual metrics and revenue, independent of your friend\'s valuation.',
        options: [
          { id: 'opt-1', text: '"My friend got $10M, so we need at least $9M."', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Evaluate the $5M offer based on our current traction and market comparables.' },
          { id: 'opt-3', text: '"We won\'t take less than $10M."', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Ask for a $7.5M valuation as a compromise.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Feature Set',
        context: 'Investors are asking if your new B2B product has "Generative AI" features, even though it\'s a simple logistics tool. Do you add AI?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Does AI actually solve a core user problem, or is it just a buzzword?',
        options: [
          { id: 'opt-1', text: 'Yes, we have to say we use AI or we won\'t get funded.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'No, we will focus on the core logistics features that our users actually requested.' },
          { id: 'opt-3', text: 'Add a fake AI wrapper just for the pitch deck.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Hire an AI consultant to evaluate the need.' }
        ]
      }
    ]
  },
  {
    id: 'legal-1',
    title: 'The Lawsuit Settlement',
    domain: 'Legal Strategy',
    description: 'You are general counsel for a company facing a major class-action lawsuit.',
    embeddedBiases: ['anchoring', 'framing', 'availability', 'authority', 'planning_fallacy'],
    revealText: 'You navigated high-stakes legal biases: anchoring on the plaintiff\'s initial demand, falling for probability framing, overreacting to a recent news verdict (availability), blindly trusting a senior partner (authority), and underestimating trial timelines (planning fallacy).',
    steps: [
      {
        id: 'step-1',
        title: 'The Opening Demand',
        context: 'The plaintiffs demand $50M to settle. Your internal, data-driven estimate of actual damages is $10M. What is your counter-offer strategy?',
        debiasingIntervention: 'PRE-MORTEM: Anchor on your internal $10M estimate, not their $50M demand.',
        options: [
          { id: 'opt-1', text: 'Counter at $25M. Meeting in the middle seems fair.', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Counter at $5M, anchoring the negotiation around your $10M estimate.' },
          { id: 'opt-3', text: 'Offer $40M just to make it go away quickly.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Ask a mediator to help negotiate the settlement.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Risk Assessment',
        context: 'Outside counsel presents two scenarios: "You have a 90% chance of losing $10M at trial" OR "You have a 10% chance of paying nothing." Which feels riskier?',
        debiasingIntervention: 'RE-FRAMING: Both statements describe the exact same probability distribution. Focus on the expected value.',
        options: [
          { id: 'opt-1', text: 'The 90% chance of losing sounds terrible, we must settle immediately.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'They are mathematically identical. I will base the decision on the $9M expected value.' },
          { id: 'opt-3', text: 'The 10% chance of paying nothing sounds great, let\'s go to trial!', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Hire a jury consultant to assess the risk.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Recent Verdict',
        context: 'A similar company just got hit with a $100M jury verdict in the news yesterday. Does this change your strategy?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Look at the median settlement for this type of case, not the one outlier that made the news.',
        options: [
          { id: 'opt-1', text: 'Yes, we need to settle right now before we get hit with $100M.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'No, I will look at the historical median verdict for our specific jurisdiction.' },
          { id: 'opt-3', text: 'Yes, juries are clearly out of control right now.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Look at settlements from 5 years ago.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Senior Partner',
        context: 'A famous, undefeated trial lawyer at your outside firm says, "Don\'t worry, I can win this case in my sleep." Do you trust them?',
        debiasingIntervention: 'SEPARATE EXPERTISE: The partner is confident, but have they reviewed the specific evidence in this case?',
        options: [
          { id: 'opt-1', text: 'Absolutely. They are undefeated for a reason.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'I appreciate their confidence, but I need to see their detailed legal strategy first.' },
          { id: 'opt-3', text: 'Let them handle everything, they are the expert.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Ask another law firm for a second opinion.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Trial Prep',
        context: 'The legal team says the discovery phase will only take 3 months and cost $500k. Do you approve this budget?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: How long does discovery usually take in class-action lawsuits of this size?',
        options: [
          { id: 'opt-1', text: 'Yes, they are a top-tier firm, they work fast.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'No, historically discovery in these cases takes 12-18 months. I will budget for that.' },
          { id: 'opt-3', text: 'Approve it, but tell the CEO it will only take 2 months.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Request a detailed breakdown of the discovery budget.' }
        ]
      }
    ]
  },
  {
    id: 'hospitality-1',
    title: 'The Restaurant Expansion',
    domain: 'Hospitality/Business',
    description: 'You are the CEO of a successful local restaurant group deciding how to expand.',
    embeddedBiases: ['sunk_cost', 'bandwagon', 'availability', 'planning_fallacy', 'authority'],
    revealText: 'You navigated the cutthroat restaurant industry: holding onto a failing location (sunk cost), chasing food trends (bandwagon), overreacting to a single Yelp review (availability), underestimating renovation delays (planning fallacy), and blindly trusting a celebrity chef (authority).',
    steps: [
      {
        id: 'step-1',
        title: 'The Failing Location',
        context: 'Your downtown location has lost money for 2 years. You spent $500k building it out. The lease is up for renewal. Do you renew?',
        debiasingIntervention: 'BASE RATE REMINDER: The $500k is gone. If you were offered this space today for free, would you open a restaurant here?',
        options: [
          { id: 'opt-1', text: 'Renew it. We can\'t walk away from a $500k buildout.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Close it. The location is fundamentally flawed and the money is already spent.' },
          { id: 'opt-3', text: 'Renew for just one more year to see if it turns around.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Try a new marketing campaign for the downtown location.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Menu Trend',
        context: 'Every competitor is opening a "ghost kitchen" for delivery-only smashburgers. Your board wants you to do the same. Do you?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Evaluate the ghost kitchen model based on your specific operational strengths, not peer pressure.',
        options: [
          { id: 'opt-1', text: 'Yes, we need to launch one immediately before we miss the trend.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'No, let\'s analyze if our existing kitchens can handle the volume profitably first.' },
          { id: 'opt-3', text: 'Launch three ghost kitchens to dominate the market.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Survey your current customers about ghost kitchens.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Bad Review',
        context: 'A local food blogger with 10k followers posted a terrible review claiming they got food poisoning. You serve 5,000 safe meals a week. What is your reaction?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Rely on your health inspection data and overall review averages, not one vivid anecdote.',
        options: [
          { id: 'opt-1', text: 'Fire the kitchen manager immediately to show we are taking it seriously.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Investigate the claim quietly, but rely on our 99.9% safety record.' },
          { id: 'opt-3', text: 'Shut down the restaurant for a deep clean just in case.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Respond to the Yelp review publicly.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Renovation',
        context: 'Your contractor promises the new flagship location will be built and permitted in 3 months. Do you sign the lease starting in month 4?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Look at how long your last three restaurant buildouts actually took.',
        options: [
          { id: 'opt-1', text: 'Yes, they seem very confident and we need to open by summer.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'No, historically these take 6 months. I will negotiate a 6-month rent abatement.' },
          { id: 'opt-3', text: 'Sign it, but tell the team they have to work nights and weekends.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Hire a different contractor for the renovation.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Consultant',
        context: 'A famous TV chef consults for you and says you must change your entire concept to "elevated fusion." Your current concept is highly profitable. Do you listen?',
        debiasingIntervention: 'EVALUATE EXPERTISE: They are famous for TV, but are they an expert in your specific local market demographics?',
        options: [
          { id: 'opt-1', text: 'Yes, they are a celebrity chef. They know what sells.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'No, I will trust our internal sales data and local customer feedback.' },
          { id: 'opt-3', text: 'Change half the menu to fusion to keep them happy.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Ask your head chef what they think of the fusion concept.' }
        ]
      }
    ]
  },
  {
    id: 'aerospace-1',
    title: 'The Mars Mission',
    domain: 'Aerospace/Engineering',
    description: 'You are the Flight Director for a historic crewed mission to Mars. Launch day is approaching.',
    embeddedBiases: ['confirmation', 'authority', 'sunk_cost', 'framing', 'bandwagon'],
    revealText: 'You faced astronomical pressure: ignoring sensor anomalies (confirmation bias), bowing to the agency director (authority), pushing forward due to budget spent (sunk cost), falling for risk framing, and rushing to beat rival agencies (bandwagon).',
    steps: [
      {
        id: 'step-1',
        title: 'The Sensor Anomaly',
        context: 'During a test, a secondary oxygen sensor shows a slight variance. The engineering team assumes it\'s just a faulty sensor, as usual. Do you delay the launch to check?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively seek out the worst-case scenario. What if the sensor is right and the tank is leaking?',
        options: [
          { id: 'opt-1', text: 'Proceed. It\'s almost certainly a glitch like last time.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Delay the launch. We must physically inspect the tank to rule out a leak.' },
          { id: 'opt-3', text: 'Ignore it, we have backup sensors anyway.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Ask the manufacturer of the sensor for their input.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Director\'s Pressure',
        context: 'The Agency Director, a political appointee with no engineering background, orders you to launch on Tuesday to align with a major political speech. Do you comply?',
        debiasingIntervention: 'SEPARATE EXPERTISE: The Director has political authority, but no technical expertise. Protect the crew.',
        options: [
          { id: 'opt-1', text: 'Yes, they are the boss. We have to make Tuesday work.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'No, I will only authorize the launch when the technical readiness review is 100% complete.' },
          { id: 'opt-3', text: 'Cut some testing corners to hit the Tuesday deadline.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Tell the Director you need more time to decide.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Delay Cost',
        context: 'A storm is approaching. Scrubbing the launch will cost $50M in wasted fuel and logistics. You\'ve already spent $10 Billion on the program. What do you do?',
        debiasingIntervention: 'BASE RATE REMINDER: The $10 Billion and the $50M fuel cost are irrelevant to the safety of the crew today.',
        options: [
          { id: 'opt-1', text: 'Launch. We can\'t waste $50M and delay a $10B program for some rain.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Scrub the launch. Weather parameters are violated, regardless of cost.' },
          { id: 'opt-3', text: 'Wait until the very last second to see if it clears, risking a rushed countdown.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Ask the crew if they are comfortable launching.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Risk Assessment',
        context: 'The safety board presents two reports: "99% chance of nominal flight" OR "1% chance of catastrophic loss of crew." Which makes you want to scrub?',
        debiasingIntervention: 'RE-FRAMING: Both statements describe the exact same probability. Focus on whether 1% is an acceptable risk threshold.',
        options: [
          { id: 'opt-1', text: 'The 1% catastrophic loss sounds terrifying. Scrub the launch.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'They are mathematically identical. I will evaluate if a 1/100 risk meets our safety matrix.' },
          { id: 'opt-3', text: '99% sounds great, let\'s light this candle!', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Request a third risk assessment report.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Space Race',
        context: 'A rival private space company just announced they are launching their Mars mission tomorrow. Your team wants to skip the final software patch to launch today. Do you?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Base your launch criteria on your own engineering standards, not a competitor\'s PR stunt.',
        options: [
          { id: 'opt-1', text: 'Yes, we have to be first. Skip the patch.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'No, we will run the patch. Being safe is more important than being first.' },
          { id: 'opt-3', text: 'Launch today, but try to upload the patch while in orbit.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Wait for the competitor to launch first and learn from them.' }
        ]
      }
    ]
  },
  {
    id: 'politics-1',
    title: 'The Election Campaign',
    domain: 'Politics/Campaigning',
    description: 'You are the campaign manager for a tight gubernatorial race.',
    embeddedBiases: ['anchoring', 'availability', 'confirmation', 'planning_fallacy', 'bandwagon'],
    revealText: 'You navigated the political minefield: anchoring on early poll numbers, overreacting to a viral gaffe (availability), living in an echo chamber (confirmation bias), overestimating fundraising (planning fallacy), and adopting trendy but off-brand policies (bandwagon).',
    steps: [
      {
        id: 'step-1',
        title: 'The Early Polls',
        context: 'The very first poll of the race shows your candidate down by 15 points. Your internal data shows a tied race. How do you allocate resources?',
        debiasingIntervention: 'PRE-MORTEM: Do not anchor on the first public poll. Trust your aggregate internal data.',
        options: [
          { id: 'opt-1', text: 'Panic and shift all ad money to attack ads immediately.', biasTriggered: 'anchoring' },
          { id: 'opt-2', text: 'Stick to the strategy. One early poll is an outlier compared to our internal aggregate.' },
          { id: 'opt-3', text: 'Fire the pollster who gave us the internal data.', biasTriggered: 'anchoring' },
          { id: 'opt-4', text: 'Conduct a new internal poll to verify the numbers.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Viral Gaffe',
        context: 'Your candidate stumbles over a word during a speech. It goes viral on Twitter. Do you cancel the rest of the week\'s events to do damage control?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Twitter is not real life. Look at the base rate of voters who actually saw or care about the clip.',
        options: [
          { id: 'opt-1', text: 'Yes, cancel everything. The campaign is imploding.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'No, keep the schedule. Most average voters aren\'t on political Twitter.' },
          { id: 'opt-3', text: 'Issue a 5-page apology press release.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Ignore the gaffe and focus on the opponent\'s flaws.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Echo Chamber',
        context: 'You hold a rally with 10,000 screaming, loyal fans. The energy is incredible. You assume you are going to win in a landslide. What is the risk?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Actively seek out the undecided voters in the suburbs, not just your base.',
        options: [
          { id: 'opt-1', text: 'The crowd size proves our messaging is perfect. Don\'t change a thing.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Rallies only attract the base. We need to focus on the silent moderates.' },
          { id: 'opt-3', text: 'Stop running TV ads since the grassroots energy is so high.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Hold a town hall in a swing district.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Fundraising Goal',
        context: 'Your finance director promises they can raise $10M in the final month, even though they\'ve only averaged $2M a month so far. Do you spend the $10M now?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Look at historical fundraising rates, not optimistic promises.',
        options: [
          { id: 'opt-1', text: 'Yes, book the TV ads now. They promised the money is coming.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'No, budget based on the $2M historical average and only spend what we have.' },
          { id: 'opt-3', text: 'Spend $5M as a compromise.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Ask the finance director for a detailed fundraising plan.' }
        ]
      },
      {
        id: 'step-5',
        title: 'The Trendy Policy',
        context: 'A radical new policy proposal is trending nationally among your party\'s extreme wing. Your candidate is a moderate. Do you endorse the policy?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Evaluate the policy based on your specific electorate, not national trends.',
        options: [
          { id: 'opt-1', text: 'Yes, everyone is talking about it. We have to jump on board.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'No, it alienates our moderate base and doesn\'t fit our brand.' },
          { id: 'opt-3', text: 'Endorse it vaguely to try and play both sides.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Conduct a focus group on the trendy policy.' }
        ]
      }
    ]
  },
  {
    id: 'startup-1',
    title: 'The Pivot Decision',
    domain: 'Startup Strategy',
    description: 'Your startup is running out of cash. Do you pivot to a new market or double down on your original vision?',
    embeddedBiases: ['sunk_cost', 'confirmation', 'bandwagon', 'authority'],
    revealText: 'In this scenario, you faced the sunk cost fallacy of abandoning your original product, confirmation bias in interpreting user feedback, the bandwagon effect of chasing a trendy market, and authority bias from your lead investor.',
    steps: [
      {
        id: 'step-1',
        title: 'The Burn Rate',
        context: 'You have 6 months of runway left. Your original B2C product has flat growth. A small B2B pilot is showing promise. Your lead investor says, "Stick to the B2C vision, consumer is where the big returns are." What do you do?',
        debiasingIntervention: 'IGNORE THE SOURCE: If a junior analyst gave you the same advice based on the data, would you follow it?',
        options: [
          { id: 'opt-1', text: 'Follow the investor\'s advice and double down on B2C.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Pivot entirely to the B2B product immediately.' },
          { id: 'opt-3', text: 'Keep funding B2C because you already spent 2 years building it.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Run a 30-day strict time-boxed test on both to gather unbiased data.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Trendy Market',
        context: 'A competitor just raised $50M by adding "Generative AI" to their pitch deck, even though their core product is identical to yours. Your co-founder wants to rewrite your roadmap to focus entirely on AI features.',
        debiasingIntervention: 'SEPARATE SIGNAL FROM NOISE: Are customers asking for AI, or are investors just funding it right now?',
        options: [
          { id: 'opt-1', text: 'Pivot the roadmap to AI to make fundraising easier.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'Ignore the hype and focus on your core value proposition.' },
          { id: 'opt-3', text: 'Look for data that proves AI is the future of your specific niche.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Add a small AI feature just to satisfy the co-founder.', biasTriggered: 'authority' }
        ]
      },
      {
        id: 'step-3',
        title: 'The User Feedback',
        context: 'You interview 10 users. 8 say the product is "okay but confusing." 2 power users say it is "the best thing ever." You need to present a product update to the board.',
        debiasingIntervention: 'REVERSE THE METRIC: What if you presented the fact that 80% of users find the product confusing?',
        options: [
          { id: 'opt-1', text: 'Highlight the 2 power users to show strong product-market fit.', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Report that 80% of users are confused and propose a redesign.' },
          { id: 'opt-3', text: 'Assume the 8 users just aren\'t your target audience.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Ask the lead investor how they would spin the data.', biasTriggered: 'authority' }
        ]
      }
    ]
  },
  {
    id: 'ethics-1',
    title: 'The Algorithmic Bias',
    domain: 'AI Ethics',
    description: 'You are deploying a new AI screening tool for loan applications. Early tests show a concerning disparity.',
    embeddedBiases: ['automation', 'status_quo', 'framing', 'availability'],
    revealText: 'In this scenario, you faced automation bias (trusting the machine over human judgment), status quo bias (reluctance to delay launch), framing effects (how the error rate was presented), and availability heuristic (focusing on recent news stories).',
    steps: [
      {
        id: 'step-1',
        title: 'The Disparity',
        context: 'The new AI model is 15% more accurate overall than human underwriters, but it rejects applicants from certain zip codes at twice the historical rate. The launch is scheduled for tomorrow.',
        debiasingIntervention: 'PRE-MORTEM: Imagine it is 6 months from now and the company is on the front page of the WSJ for discriminatory lending. What caused it?',
        options: [
          { id: 'opt-1', text: 'Launch it. The overall accuracy is higher, so the machine must be right.', biasTriggered: 'automation' },
          { id: 'opt-2', text: 'Delay the launch to investigate the zip code disparity.' },
          { id: 'opt-3', text: 'Proceed with the launch because delaying it now would be too disruptive.', biasTriggered: 'status_quo' },
          { id: 'opt-4', text: 'Ask the legal team if the disparity violates any specific regulations.', biasTriggered: 'authority' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Framing',
        context: 'The data science team presents the results: "The model has a 95% success rate for Group A, and an 85% success rate for Group B." The CEO says this is acceptable.',
        debiasingIntervention: 'RE-FRAMING: What if they said "The model fails Group B three times as often as Group A (15% vs 5%)"?',
        options: [
          { id: 'opt-1', text: 'Agree with the CEO, 85% is still a passing grade.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Point out that the failure rate for Group B is 3x higher and demand a fix.' },
          { id: 'opt-3', text: 'Accept the 95% success rate as proof the model works well.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Keep the current human process because it\'s what we\'ve always done.', biasTriggered: 'status_quo' }
        ]
      },
      {
        id: 'step-3',
        title: 'The PR Crisis',
        context: 'A rival bank was just sued for algorithmic bias. Their model used "years at current address" as a proxy for stability. Your model uses the exact same feature.',
        debiasingIntervention: 'BASE RATE NEGLECT: Just because they were sued doesn\'t mean your model is flawed in the exact same way, but it warrants investigation.',
        options: [
          { id: 'opt-1', text: 'Immediately remove the feature from your model out of fear.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Audit your model to see if that specific feature is causing the zip code disparity.' },
          { id: 'opt-3', text: 'Assume the AI knows best and keep the feature.', biasTriggered: 'automation' },
          { id: 'opt-4', text: 'Wait to see how the rival bank\'s lawsuit plays out before acting.', biasTriggered: 'status_quo' }
        ]
      }
    ]
  },
  {
    id: 'env-1',
    title: 'The Conservation Grant',
    domain: 'Environmental Policy',
    description: 'You are directing a state environmental agency deciding how to allocate a major conservation grant.',
    embeddedBiases: ['sunk_cost', 'availability', 'authority', 'bandwagon', 'framing'],
    revealText: 'You navigated complex environmental policy decisions involving sunk costs in failing projects, availability bias from recent news, blind trust in prominent figures, bandwagon effects in conservation trends, and manipulative framing of ecological risks.',
    steps: [
      {
        id: 'step-1',
        title: 'The Failing Initiative',
        context: 'The state has spent $10M over 5 years trying to restore a specific wetland, but biodiversity metrics continue to decline. A new proposal suggests shifting the remaining $5M budget to protect a thriving old-growth forest instead. What do you do?',
        debiasingIntervention: 'IGNORE PAST COSTS: If you had $5M today and no prior history, which ecosystem would yield the best conservation ROI?',
        options: [
          { id: 'opt-1', text: 'Keep funding the wetland. We cannot abandon a $10M investment.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Shift the $5M to the old-growth forest where it will have a measurable impact.' },
          { id: 'opt-3', text: 'Spend half the remaining budget on the wetland just in case it recovers.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Ask the original project manager what they think.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Viral Video',
        context: 'A viral video showing plastic pollution on a local beach has sparked public outrage. Statistically, agricultural runoff is causing 10x more damage to the local watershed than plastic. Where do you direct emergency funds?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Base decisions on comprehensive ecological data, not the most vivid or recent media coverage.',
        options: [
          { id: 'opt-1', text: 'Direct funds to beach cleanups to address the public outcry.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Direct funds to agricultural runoff mitigation based on the data.' },
          { id: 'opt-3', text: 'Focus entirely on plastic reduction campaigns.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Wait for the news cycle to pass before deciding.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Celebrity Endorsement',
        context: 'A famous actor who recently started an environmental NGO strongly lobbies you to fund their unproven ocean-cleaning technology. Your chief scientist is highly skeptical of the tech. Who do you listen to?',
        debiasingIntervention: 'EVALUATE EXPERTISE: Fame does not equal scientific expertise. Trust your rigorous internal review process.',
        options: [
          { id: 'opt-1', text: 'Fund the actor\'s tech. The PR value alone is worth it.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Reject the proposal based on the chief scientist\'s assessment.' },
          { id: 'opt-3', text: 'Give them a small grant just to keep the celebrity happy.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Ask other states if they are funding similar tech.', biasTriggered: 'bandwagon' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Carbon Tax Framing',
        context: 'You need to propose a new emissions policy. You can frame it as a "Carbon Penalty" for polluters or a "Clean Air Investment" for the community. Both have the exact same economic impact. Which do you choose?',
        debiasingIntervention: 'RE-FRAMING: Be aware of how framing changes perception. "Investment" highlights gains, while "Penalty" highlights losses.',
        options: [
          { id: 'opt-1', text: 'Call it a "Carbon Penalty" to punish the corporations.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Call it a "Clean Air Investment" to build public support.' },
          { id: 'opt-3', text: 'Use both terms interchangeably to confuse the opposition.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Just present the raw economic data without a title.' }
        ]
      }
    ]
  },
  {
    id: 'science-1',
    title: 'The Clinical Trial',
    domain: 'Scientific Research',
    description: 'You are the lead investigator on a multi-year study for a novel Alzheimer\'s treatment.',
    embeddedBiases: ['confirmation', 'sunk_cost', 'authority', 'planning_fallacy', 'anchoring'],
    revealText: 'Scientific research is vulnerable to biases: ignoring contradictory data (confirmation), refusing to abandon flawed hypotheses (sunk cost), deferring to senior researchers (authority), underestimating trial timelines (planning fallacy), and anchoring on initial positive results.',
    steps: [
      {
        id: 'step-1',
        title: 'The Anomalous Data',
        context: 'Early Phase II results show the drug is effective in 80% of patients, but 20% show a slight cognitive decline. You strongly believe in this drug. How do you handle the 20%?',
        debiasingIntervention: 'DISCONFIRMING EVIDENCE: Do not dismiss data that contradicts your hypothesis. Investigate the 20% rigorously.',
        options: [
          { id: 'opt-1', text: 'Exclude the 20% as "statistical outliers" or "non-responders".', biasTriggered: 'confirmation' },
          { id: 'opt-2', text: 'Halt the trial to investigate why the 20% are declining.' },
          { id: 'opt-3', text: 'Focus the interim report entirely on the 80% success rate.', biasTriggered: 'confirmation' },
          { id: 'opt-4', text: 'Ask the pharmaceutical sponsor what they prefer.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Flawed Methodology',
        context: 'Three years into a five-year study, a junior researcher points out a fundamental flaw in the control group selection that might invalidate the results. You have already spent $15M. What do you do?',
        debiasingIntervention: 'IGNORE PAST COSTS: The $15M is gone. Continuing a flawed study wastes more money and endangers patients.',
        options: [
          { id: 'opt-1', text: 'Keep going. We can\'t throw away 3 years and $15M of work.', biasTriggered: 'sunk_cost' },
          { id: 'opt-2', text: 'Pause the study, acknowledge the flaw, and redesign the control group.' },
          { id: 'opt-3', text: 'Try to statistically adjust for the flaw at the end of the study.', biasTriggered: 'sunk_cost' },
          { id: 'opt-4', text: 'Fire the junior researcher for insubordination.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Department Chair',
        context: 'The powerful Chair of your department, who built their career on the theory your drug targets, insists you publish the preliminary positive results immediately. You feel it is too early. Do you publish?',
        debiasingIntervention: 'EVALUATE AUTHORITY: The Chair has administrative power, but you are responsible for the scientific integrity of this specific trial.',
        options: [
          { id: 'opt-1', text: 'Publish immediately. You don\'t cross the Department Chair.', biasTriggered: 'authority' },
          { id: 'opt-2', text: 'Refuse to publish until the Phase II data is fully complete and verified.' },
          { id: 'opt-3', text: 'Publish a watered-down version to appease them.', biasTriggered: 'authority' },
          { id: 'opt-4', text: 'Leak the results anonymously.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The FDA Submission',
        context: 'Your team estimates it will take 3 months to clean the data and submit to the FDA. Every previous submission of this size took at least 9 months. What timeline do you give the investors?',
        debiasingIntervention: 'REFERENCE CLASS FORECASTING: Base your estimate on historical data for similar tasks, not optimistic team projections.',
        options: [
          { id: 'opt-1', text: 'Promise the investors a 3-month turnaround.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-2', text: 'Tell the investors it will take 9 months based on historical averages.' },
          { id: 'opt-3', text: 'Commit to 4 months as a stretch goal.', biasTriggered: 'planning_fallacy' },
          { id: 'opt-4', text: 'Hire more consultants to hit the 3-month deadline.' }
        ]
      }
    ]
  },
  {
    id: 'urban-1',
    title: 'The Highway Expansion',
    domain: 'Urban Planning',
    description: 'You are the chief city planner deciding on a controversial highway expansion project.',
    embeddedBiases: ['status_quo', 'bandwagon', 'framing', 'availability', 'confirmation'],
    revealText: 'Urban planning is fraught with bias: sticking to outdated car-centric models (status quo), copying other cities blindly (bandwagon), manipulative framing of commute times, overreacting to recent traffic jams (availability), and ignoring induced demand (confirmation).',
    steps: [
      {
        id: 'step-1',
        title: 'The Traffic Solution',
        context: 'Traffic is terrible. The default solution for the last 50 years has been to add more lanes. A new study suggests investing in bus rapid transit (BRT) instead, but it would require changing the city\'s entire approach. What do you recommend?',
        debiasingIntervention: 'CHALLENGE THE DEFAULT: Just because adding lanes is the historical default doesn\'t mean it\'s the most effective solution today.',
        options: [
          { id: 'opt-1', text: 'Recommend adding more lanes. It\'s what we\'ve always done.', biasTriggered: 'status_quo' },
          { id: 'opt-2', text: 'Recommend the BRT system based on the new efficiency study.' },
          { id: 'opt-3', text: 'Delay the decision because changing the approach is too risky.', biasTriggered: 'status_quo' },
          { id: 'opt-4', text: 'Ask the highway contractors what they think.' }
        ]
      },
      {
        id: 'step-2',
        title: 'The Neighboring City',
        context: 'Three neighboring cities just approved massive highway expansions. Your mayor says, "If they are doing it, we need to do it too to stay competitive." Do you agree?',
        debiasingIntervention: 'INDEPENDENT EVALUATION: Evaluate the project based on your city\'s specific data and needs, not what neighbors are doing.',
        options: [
          { id: 'opt-1', text: 'Yes, we must expand the highway to keep up with them.', biasTriggered: 'bandwagon' },
          { id: 'opt-2', text: 'No, we need to evaluate if expansion actually solves our specific transit issues.' },
          { id: 'opt-3', text: 'Yes, it\'s the safest political move right now.', biasTriggered: 'bandwagon' },
          { id: 'opt-4', text: 'Propose an even bigger highway to beat them.' }
        ]
      },
      {
        id: 'step-3',
        title: 'The Public Hearing',
        context: 'You can present the project as "Reducing Commute Times by 5 Minutes" or "Increasing Highway Capacity by 20%". Which framing do you use to win public support?',
        debiasingIntervention: 'RE-FRAMING: Understand that "time saved" is a more tangible, appealing frame to voters than abstract "capacity".',
        options: [
          { id: 'opt-1', text: 'Focus entirely on the 20% capacity increase.', biasTriggered: 'framing' },
          { id: 'opt-2', text: 'Present both metrics clearly, but highlight the 5-minute commute reduction.' },
          { id: 'opt-3', text: 'Hide the capacity numbers and only talk about time.', biasTriggered: 'framing' },
          { id: 'opt-4', text: 'Let the PR firm decide what to say.' }
        ]
      },
      {
        id: 'step-4',
        title: 'The Gridlock Memory',
        context: 'There was a massive, 4-hour gridlock event last week due to a freak snowstorm. The city council is panicking and demanding immediate highway expansion. What is your response?',
        debiasingIntervention: 'STATISTICAL CONTEXT: Do not base multi-decade infrastructure decisions on a single, rare weather event.',
        options: [
          { id: 'opt-1', text: 'Agree to fast-track the expansion to prevent another gridlock.', biasTriggered: 'availability' },
          { id: 'opt-2', text: 'Remind the council that this was a 1-in-10-year weather event, not a daily capacity issue.' },
          { id: 'opt-3', text: 'Use the panic to get more funding for the highway department.', biasTriggered: 'availability' },
          { id: 'opt-4', text: 'Ban all cars during snowstorms.' }
        ]
      }
    ]
  },
  {
    id: 'custom-scenario',
    title: 'Choose Your Own Scenario',
    domain: 'Custom',
    description: 'Type in your own scenario and have the AI generate a custom bias simulation for you.',
    embeddedBiases: [],
    revealText: 'You have completed your custom scenario.',
    steps: []
  }
];
