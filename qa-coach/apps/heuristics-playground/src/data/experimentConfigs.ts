import type { GenericChoiceConfig } from '../types';

// These are illustrative scenarios, not participant datasets or diagnostic instruments.
export const experimentConfigs: Record<string, GenericChoiceConfig> = {
  "confirmation": {
    setupTitle: "The Research Phase",
    setupText: "You think coffee improves health. Two fictional studies reach different conclusions. Which would you read first?",
    options: [{"id":"pro","label":"A study reporting benefits"},{"id":"con","label":"A study reporting harms"},{"id":"both","label":"Both, checking their methods"}],
    resultTitle: "Selective evidence",
    mechanismTitle: "Confirmation Bias",
    mechanismText: "People can favor evidence that supports existing beliefs, including in how they search for and interpret information.",
    countermeasureTitle: "Seek disconfirmation",
    countermeasureText: "Look for credible evidence on both sides. Ask what evidence would change your mind.",
    resultText: () => "The order in which you seek evidence can affect what you learn. A single reading choice does not establish bias."
  },
  "availability": {
    setupTitle: "Assessing risk",
    setupText: "Two equally large fictional towns have the same observation period. One widely publicized incident type appears in the news every day; another rarely receives coverage. Which do you think caused more incidents?",
    options: [{"id":"vivid","label":"The widely reported type"},{"id":"quiet","label":"The rarely reported type"},{"id":"unknown","label":"Cannot tell from coverage"}],
    resultTitle: "Visibility is not frequency",
    mechanismTitle: "Availability Heuristic",
    mechanismText: "Ease of recalling examples can influence judgments of frequency. Accessibility can be informative, but may be distorted by publicity or recent experiences.",
    countermeasureTitle: "Check the denominator",
    countermeasureText: "Compare actual incident counts and comparable populations over the same period.",
    resultText: () => "In this invented example, the incident counts could be 2 and 20 respectively. News coverage alone does not reveal either count."
  },
  "sunk-cost": {
    setupTitle: "The Movie Ticket",
    setupText: "You bought a non-refundable $20 movie ticket. After 30 minutes, you find the movie unenjoyable. What would you do?",
    options: [{"id":"stay","label":"Stay for the rest"},{"id":"leave","label":"Leave and do something else"}],
    resultTitle: "Past cost, future choice",
    mechanismTitle: "Sunk Cost Fallacy",
    mechanismText: "Irrecoverable investment can influence choices even when it should not affect the prospective costs and benefits.",
    countermeasureTitle: "Compare future options",
    countermeasureText: "If the ticket cost were already gone, which option would have the best remaining consequences?",
    resultText: () => "The ticket price is unrecoverable either way. What matters now is the remaining enjoyment, time and any costs of leaving. Staying could still be reasonable."
  },
  "halo": {
    setupTitle: "The Interview",
    setupText: "A candidate is charming and well-dressed. You have not yet reviewed their work sample. How do you assess their technical competence?",
    options: [{"id":"high","label":"Assume high competence"},{"id":"avg","label":"Assume average competence"},{"id":"unknown","label":"Reserve judgment"}],
    resultTitle: "Separate the evidence",
    mechanismTitle: "Halo Effect",
    mechanismText: "An overall favorable or unfavorable impression can spill over into judgments of separate attributes.",
    countermeasureTitle: "Separate the traits",
    countermeasureText: "Assess each relevant skill with the same rubric and evidence before forming an overall judgment.",
    resultText: () => "A positive impression is not sufficient evidence of technical ability. Relevant work samples and structured criteria can reveal more."
  },
  "dunning-kruger": {
    setupTitle: "The Confidence Gap",
    setupText: "A new analyst finishes a task and estimates that their score is near the top of the group, but no results have been released. What can you conclude?",
    options: [{"id":"over","label":"They are overestimating"},{"id":"accurate","label":"They are probably accurate"},{"id":"unknown","label":"We need their actual result"}],
    resultTitle: "Confidence needs a benchmark",
    mechanismTitle: "Dunning–Kruger Effect",
    mechanismText: "Some studies report larger self-assessment errors among lower performers. Statistical effects can also produce this pattern; the underlying explanation remains debated.",
    countermeasureTitle: "Seek objective feedback",
    countermeasureText: "Record an estimate before a task, then compare it with measured performance across many tasks.",
    reference: {"label":"Gignac & Zajenkowski (2020); statistical explanations are debated","url":"https://www.sciencedirect.com/science/article/abs/pii/S0160289620300271"},
    resultText: () => "An estimate alone cannot establish miscalibration or low ability. Compare the estimate with independently scored performance."
  },
  "hindsight": {
    setupTitle: "The Prediction",
    setupText: "Think of an unexpected event. After learning the outcome, you feel you would have predicted it. How would you check that impression?",
    options: [{"id":"memory","label":"Recall how I felt beforehand"},{"id":"record","label":"Check a prediction recorded beforehand"}],
    resultTitle: "Outcome knowledge matters",
    mechanismTitle: "Hindsight Bias",
    mechanismText: "Knowing an outcome can make it seem more foreseeable than it was before the event.",
    countermeasureTitle: "Keep a decision journal",
    countermeasureText: "Record predictions and reasons in advance, then compare them with outcomes.",
    resultText: () => "A contemporaneous record provides stronger evidence of what you expected before learning the outcome."
  },
  "fundamental-attribution": {
    setupTitle: "The Late Colleague",
    setupText: "A coworker arrives 20 minutes late. You do not know why. Which explanation comes to mind?",
    options: [{"id":"internal","label":"They are disorganized"},{"id":"external","label":"Travel delays"},{"id":"unknown","label":"I need more information"}],
    resultTitle: "Multiple explanations",
    mechanismTitle: "Fundamental Attribution Error",
    mechanismText: "When explaining others’ behavior, people may overemphasize dispositional causes relative to situational factors. Context matters.",
    countermeasureTitle: "Consider alternatives",
    countermeasureText: "Ask what information would distinguish a situational explanation from a personal tendency.",
    resultText: () => "Neither explanation follows from lateness alone. Consider circumstances and behavior patterns before concluding."
  },
  "endowment": {
    setupTitle: "The Coffee Mug",
    setupText: "Imagine receiving a mug as a gift. You would have paid $3 for it before receiving it. What would be your minimum selling price now?",
    options: [{"id":"same","label":"$3"},{"id":"more","label":"$10"},{"id":"keep","label":"I would rather keep it"}],
    resultTitle: "Ownership and valuation",
    mechanismTitle: "Endowment Effect",
    mechanismText: "In some contexts, ownership is associated with a gap between willingness to accept and willingness to pay.",
    countermeasureTitle: "Compare valuations",
    countermeasureText: "Ask what you would pay to replace the item today; consider practical reasons for any difference.",
    resultText: () => "A higher selling price than buying price is consistent with an ownership effect, but attachment, transaction costs or changed preferences can also explain it."
  },
  "status-quo": {
    setupTitle: "The Default Workflow",
    setupText: "Your team inherits an existing scheduling tool. A different tool may offer similar features, at similar cost. What do you do?",
    options: [{"id":"keep","label":"Keep the current tool"},{"id":"compare","label":"Compare both using the same criteria"}],
    resultTitle: "The default is not a verdict",
    mechanismTitle: "Status Quo Bias",
    mechanismText: "People can favor an existing or default option beyond what its practical benefits and switching costs justify.",
    countermeasureTitle: "Compare from a neutral starting point",
    countermeasureText: "Assess each choice as if it were not already the default, then account for real switching costs.",
    resultText: () => "Keeping the current tool might be sensible because switching has costs. Compare the alternatives before choosing."
  },
  "bandwagon": {
    setupTitle: "The New Tech",
    setupText: "A new messaging app does not seem useful to you. In this fictional scenario, 90% of your friends have joined. Would you join?",
    options: [{"id":"yes","label":"Join"},{"id":"no","label":"Do not join"},{"id":"review","label":"Assess my actual use case"}],
    resultTitle: "Popularity and usefulness",
    mechanismTitle: "Bandwagon Effect",
    mechanismText: "Other people’s choices can influence preferences, sometimes through social proof or conformity. In networks, popularity can also create genuine value.",
    countermeasureTitle: "Evaluate both signals",
    countermeasureText: "Ask which benefits come from others using the app and whether those benefits meet your own needs.",
    resultText: () => "Popularity may be relevant if you want to communicate with friends. It does not establish every other benefit of an app."
  },
  "decoy": {
    setupTitle: "The Storage Plans",
    setupText: "Choose a fictional monthly storage plan.",
    options: [{"id":"small","label":"50 GB · $6"},{"id":"decoy","label":"90 GB · $11"},{"id":"large","label":"100 GB · $10"}],
    resultTitle: "The comparison",
    mechanismTitle: "Decoy Effect",
    mechanismText: "Adding an option dominated by one alternative but not another can shift relative preferences toward the dominating option.",
    countermeasureTitle: "Check the original alternatives",
    countermeasureText: "Remove the dominated option and compare the remaining plans against your actual storage needs.",
    resultText: () => "The 90 GB option costs more and offers less than the 100 GB option. Its presence may affect the comparison, but we cannot infer that from one choice."
  },
  "survivorship": {
    setupTitle: "The Secret to Success",
    setupText: "You read profiles of three successful founders who left university early. What conclusion does that sample support?",
    options: [{"id":"dropout","label":"Leaving university causes startup success"},{"id":"unknown","label":"We need outcomes for unsuccessful founders too"}],
    resultTitle: "The missing outcomes",
    mechanismTitle: "Survivorship Bias",
    mechanismText: "Filtering on a successful outcome can hide cases that failed, producing misleading conclusions about what caused success.",
    countermeasureTitle: "Look for the missing cases",
    countermeasureText: "Compare people who made similar choices but had different outcomes, using a clear reference class.",
    resultText: () => "A sample selected for success cannot establish that dropping out increases the chance of success."
  },
  "optimism": {
    setupTitle: "Future Planning",
    setupText: "A fictional reference class shows that 40 of 100 comparable projects ran late. Your new project seems well planned. What probability would you initially assign to running late?",
    options: [{"id":"low","label":"5%"},{"id":"base","label":"40%, then update with evidence"},{"id":"high","label":"70%"}],
    resultTitle: "The outside view",
    mechanismTitle: "Optimism Bias",
    mechanismText: "Optimistic expectations can lead to underestimating adverse outcomes in some circumstances. Confidence may be justified when relevant evidence supports it.",
    countermeasureTitle: "Use a pre-mortem",
    countermeasureText: "Start from comparable outcomes, identify how your project differs and imagine how delays could occur.",
    resultText: () => "The historical rate is 40% in this invented dataset. Your project may differ, but a large adjustment should have supporting evidence."
  },
  "base-rate": {
    setupTitle: "The Personality Profile",
    setupText: "In a fictional group, 100 people are librarians and 900 are salespeople. Half the librarians and one in ten salespeople are shy. A randomly selected shy person is more likely to be which?",
    options: [{"id":"librarian","label":"Librarian"},{"id":"sales","label":"Salesperson"}],
    resultTitle: "Count the cases",
    mechanismTitle: "Base Rate Neglect",
    mechanismText: "Descriptive evidence can overshadow prior frequencies. Here both the prevalence and the likelihood of the description matter.",
    countermeasureTitle: "Combine the evidence",
    countermeasureText: "Use natural frequencies or Bayes’ rule to combine base rates and the diagnostic information.",
    resultText: () => "There are 50 shy librarians and 90 shy salespeople. Of the 140 shy people, 90 are salespeople (about 64%). These are invented counts, not occupational statistics."
  },
  "recency": {
    setupTitle: "The Memory Test",
    setupText: "Imagine hearing a list of 20 unrelated words and immediately recalling as many as possible. Which portion might be easier to remember?",
    options: [{"id":"end","label":"The last few words"},{"id":"middle","label":"The middle words"}],
    resultTitle: "Order and recall",
    mechanismTitle: "Recency Effect",
    mechanismText: "Recent items may be more accessible during immediate recall. Delay and intervening tasks can change the effect.",
    countermeasureTitle: "Revisit all information",
    countermeasureText: "When reviewing a sequence, use notes or a checklist rather than relying on what comes most readily to mind.",
    resultText: () => "Immediate free recall often exhibits a recency effect. This question is about your expectation, not a measurement of your memory."
  },
  "primacy": {
    setupTitle: "First Impressions",
    setupText: "Two fictional profiles contain the same traits in reverse order: A is intelligent, industrious, impulsive, critical; B is critical, impulsive, industrious, intelligent. Which makes a stronger first impression?",
    options: [{"id":"a","label":"Profile A"},{"id":"b","label":"Profile B"},{"id":"equal","label":"Neither"}],
    resultTitle: "Identical information, different order",
    mechanismTitle: "Primacy Effect",
    mechanismText: "Information encountered early can receive disproportionate weight in some memory and impression-formation tasks.",
    countermeasureTitle: "Delay judgment",
    countermeasureText: "Review every trait or piece of evidence before assigning an overall evaluation.",
    resultText: () => "Both profiles contain the same traits. Your choice may reflect how order influences an impression, but it does not measure a personal bias."
  },
  "frequency-illusion": {
    setupTitle: "The New Car",
    setupText: "You buy a distinctive yellow car. The next day, you notice many more yellow cars. What explains this?",
    options: [{"id":"see","label":"I may be paying closer attention"},{"id":"trend","label":"The number of yellow cars must have increased"},{"id":"unknown","label":"Either could be true"}],
    resultTitle: "Attention is not incidence",
    mechanismTitle: "Frequency Illusion",
    mechanismText: "After encountering something new or personally relevant, selective attention may make it seem more common.",
    countermeasureTitle: "Check comparable counts",
    countermeasureText: "Compare observations drawn from the same places and periods before concluding that a trend has changed.",
    resultText: () => "Increased noticing can occur without an actual change in prevalence. You need comparable counts to distinguish the possibilities."
  },
  "false-consensus": {
    setupTitle: "The Pizza Debate",
    setupText: "Think about your opinion on pineapple pizza. Without survey data, how confident are you that most other people share it?",
    options: [{"id":"majority","label":"Very confident"},{"id":"minority","label":"Not very confident"},{"id":"unknown","label":"I would need a representative survey"}],
    resultTitle: "Your view is not a survey",
    mechanismTitle: "False Consensus Effect",
    mechanismText: "People may overestimate how widely their own views or choices are shared, especially when their social circles are similar.",
    countermeasureTitle: "Seek broader evidence",
    countermeasureText: "Compare your intuition with a representative survey rather than assuming your network reflects the population.",
    resultText: () => "Your preference alone cannot establish what the population believes. A representative sample is needed to check your estimate."
  },
  "actor-observer": {
    setupTitle: "The Traffic Incident",
    setupText: "You make an abrupt lane change because you are rushing. Later another driver does the same. What explanations would you consider?",
    options: [{"id":"jerk","label":"Their personality"},{"id":"hurry","label":"Their circumstances"},{"id":"both","label":"Both, for both drivers"}],
    resultTitle: "Check the double standard",
    mechanismTitle: "Actor–Observer Bias",
    mechanismText: "The classic hypothesis proposes different explanations for our own and others’ actions. A large meta-analysis found no general asymmetry across situations, so treat it as a contextual possibility.",
    countermeasureTitle: "Flip the perspective",
    countermeasureText: "Ask whether you are using different explanations for the same behavior and what evidence would justify that.",
    reference: {"label":"Malle (2006), meta-analysis of 173 studies","url":"https://pubmed.ncbi.nlm.nih.gov/17073526/"},
    resultText: () => "Without more evidence, either person may have personal or situational reasons. Apply comparable standards to both."
  },
  "in-group": {
    setupTitle: "The Coin Toss",
    setupText: "A coin toss randomly assigns you to Blue Team. You have $10 to distribute between two strangers, one on each team. How do you allocate it?",
    options: [{"id":"blue","label":"More to Blue"},{"id":"red","label":"More to Red"},{"id":"equal","label":"Split evenly"}],
    resultTitle: "An arbitrary group",
    mechanismTitle: "In-Group Favoritism",
    mechanismText: "Even minimal group assignments can influence allocation decisions in some settings. The size and direction depend on the task and context.",
    countermeasureTitle: "Use relevant criteria",
    countermeasureText: "When appropriate, apply transparent allocation criteria independently of arbitrary group identifiers.",
    resultText: () => "Team membership alone does not provide evidence of merit or need. Different allocations could have many explanations."
  },
  "ostrich": {
    setupTitle: "The Unwelcome Report",
    setupText: "A project is running behind. A new status report might contain bad news. How do you respond?",
    options: [{"id":"avoid","label":"Put off opening it"},{"id":"check","label":"Review it now"},{"id":"schedule","label":"Schedule a specific review"}],
    resultTitle: "Information has timing and costs",
    mechanismTitle: "Ostrich Effect",
    mechanismText: "People may avoid potentially unpleasant information even when it would improve a decision.",
    countermeasureTitle: "Build a review routine",
    countermeasureText: "Set an explicit time to review decision-relevant information and identify what you would do with it.",
    resultText: () => "Avoiding an unpleasant report can delay corrective action. Deliberately scheduling a review may be reasonable if immediate action is not needed."
  },
  "ikea": {
    setupTitle: "The Wobbly Table",
    setupText: "You assemble a slightly wobbly table yourself. Another table is otherwise identical, but was pre-assembled. Which would you value more?",
    options: [{"id":"more","label":"The one I assembled"},{"id":"same","label":"Both equally"},{"id":"less","label":"The pre-assembled table"}],
    resultTitle: "Effort and value",
    mechanismTitle: "IKEA Effect",
    mechanismText: "Personal effort in successfully creating a product can increase its perceived value in some conditions.",
    countermeasureTitle: "Use a neutral comparison",
    countermeasureText: "Ask an independent person to assess the finished products against the same criteria. Distinguish enjoyment of making something from product quality.",
    resultText: () => "The value of doing the work can differ from the value of the finished product. Pride or attachment can be legitimate preferences."
  },
};
