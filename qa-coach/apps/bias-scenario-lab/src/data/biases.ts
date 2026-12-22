export interface Bias {
  id: string;
  name: string;
  definition: string;
  triggerConditions: string;
  countermeasures: string[];
  symbol: string;
}

export const biases: Record<string, Bias> = {
  anchoring: {
    id: 'anchoring',
    name: 'Anchoring Bias',
    definition: 'Relying too heavily on the first piece of information offered (the "anchor") when making decisions.',
    triggerConditions: 'High uncertainty, numerical estimates, initial proposals in negotiations.',
    countermeasures: [
      'Generate an alternative anchor before entering the situation.',
      'Acknowledge the anchor and explicitly decide to ignore it.',
      'Ask for the reasoning behind the initial number.'
    ],
    symbol: 'An'
  },
  sunk_cost: {
    id: 'sunk_cost',
    name: 'Sunk Cost Fallacy',
    definition: 'Continuing a behavior or endeavor as a result of previously invested resources (time, money or effort).',
    triggerConditions: 'Significant prior investment, public commitment, fear of admitting failure.',
    countermeasures: [
      'Ask: "If I hadn\'t already invested in this, would I start it today?"',
      'Separate the decision-maker from the original investor.',
      'Focus on future costs and benefits, ignoring past ones.'
    ],
    symbol: 'Sc'
  },
  framing: {
    id: 'framing',
    name: 'Framing Effect',
    definition: 'Drawing different conclusions from the same information, depending on how it is presented.',
    triggerConditions: 'Information presented as a gain vs. a loss, emotional language.',
    countermeasures: [
      'Reframe the problem in the opposite way (e.g., from loss to gain).',
      'Translate percentages into absolute numbers.'
    ],
    symbol: 'Fr'
  },
  bandwagon: {
    id: 'bandwagon',
    name: 'Bandwagon Effect',
    definition: 'The tendency to do or believe things because many other people do or believe the same.',
    triggerConditions: 'Group settings, visible public opinion, uncertainty.',
    countermeasures: [
      'Make decisions privately before sharing with the group.',
      'Appoint a "devil\'s advocate" to challenge the consensus.'
    ],
    symbol: 'Bw'
  },
  planning_fallacy: {
    id: 'planning_fallacy',
    name: 'Planning Fallacy',
    definition: 'Underestimating the time, costs, and risks of future actions and overestimating the benefits.',
    triggerConditions: 'Complex projects, first-time endeavors, optimistic environments.',
    countermeasures: [
      'Use "reference class forecasting" (look at similar past projects).',
      'Break the project down into smaller, detailed steps.'
    ],
    symbol: 'Pf'
  },
  confirmation: {
    id: 'confirmation',
    name: 'Confirmation Bias',
    definition: 'Searching for, interpreting, and remembering information in a way that confirms one\'s preconceptions.',
    triggerConditions: 'Deeply held beliefs, ambiguous data, emotional attachment to an outcome.',
    countermeasures: [
      'Actively seek out disconfirming evidence.',
      'Ask: "What would have to be true for my belief to be wrong?"'
    ],
    symbol: 'Cb'
  },
  authority: {
    id: 'authority',
    name: 'Authority Bias',
    definition: 'The tendency to attribute greater accuracy to the opinion of an authority figure and be more influenced by that opinion.',
    triggerConditions: 'Presence of experts, hierarchical organizations, high-pressure situations.',
    countermeasures: [
      'Evaluate the advice independently of the person giving it.',
      'Ask: "Does this person have true expertise in this specific domain?"'
    ],
    symbol: 'Au'
  },
  availability: {
    id: 'availability',
    name: 'Availability Heuristic',
    definition: 'Relying on immediate examples that come to a given person\'s mind when evaluating a specific topic, concept, method or decision.',
    triggerConditions: 'Recent vivid events, highly publicized news, emotional memories.',
    countermeasures: [
      'Look for statistical base rates rather than memorable anecdotes.',
      'Keep a decision journal to track actual outcomes over time.'
    ],
    symbol: 'Av'
  }
};
