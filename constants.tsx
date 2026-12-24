import type { Project, BlogPost } from './types';

// Preserve the full inventory. Deferred artifacts are not listed in the January release.
export const ALL_PROJECTS: Project[] = [
  { id: 'heuristics-playground', title: 'Heuristics Playground', description: 'Explore 25 interactive exercises on heuristics and cognitive biases. See where shortcuts help, where they mislead, and how to check your reasoning.', tags: ['Science', 'UI'], link: 'https://yellowlights.ai/heuristics-playground/' },
  { id: 'cognitive-mapping-01', title: 'PTCE Visualization Engine', description: 'Explore an interactive periodic table of 16 cognitive mechanisms. Combine elements to examine how biases and heuristics might interact.', tags: ['Science', 'UI'], link: 'https://yellowlights.ai/periodic-table/' },
  { id: 'intuition-duel', title: 'AI vs Human Intuition Duel', description: 'Compare your probability estimates with illustrative AI estimates. Explore disagreements, challenge assumptions, and practice thinking in probabilities.', tags: ['Behavioral', 'Science'], link: 'https://yellowlights.ai/intuition-duel/' },
  { id: 'bias-scenario-lab', title: 'Bias Scenario Lab', description: 'Experiential simulations engineered to trigger specific cognitive biases. Identify the trap before it closes.', tags: ['Behavioral', 'Science'], link: 'https://yellowlights.ai/bias-scenario-lab/' },
  { id: 'judgment-calibrator', title: 'The Judgment Calibrator', description: 'Practice assigning probabilities to factual statements. Compare your confidence with observed outcomes and track your calibration as you learn.', tags: ['Science', 'Logic'], link: 'https://yellowlights.ai/judgment-calibrator/' },
  { id: 'reasoning-coach', title: 'Guided Reasoning Coach', description: 'Walks you through complex problems step by step, surfacing assumptions, alternatives, and blind spots at each stage.', tags: ['Logic', 'Architecture'], link: 'https://yellowlights.ai/reasoning-coach/' },
  { id: 'second-opinion', title: 'Second Opinion Simulator', description: 'Challenge a decision or belief using structured alternative perspectives. Explore objections, test assumptions, and identify missing evidence.', tags: ['Behavioral', 'Logic'], link: 'https://yellowlights.ai/second-opinion/' },
  { id: 'tradeoff-visualizer', title: 'Tradeoff Visualizer', description: 'Compare alternatives using your own criteria, weights, and scores. Visualize tradeoffs and test how sensitive the ranking is to your priorities.', tags: ['Architecture', 'Logic'], link: 'https://yellowlights.ai/tradeoff-visualizer/' },
  { id: 'decision-speed', title: 'Decision Speed Calibrator', description: 'Match the depth of deliberation to the stakes, reversibility, and uncertainty of a decision. Explore when to pause and when to proceed.', tags: ['Behavioral', 'Science'], link: 'https://yellowlights.ai/decision-speed/' },
  { id: 'base-rate-finder', title: 'Base Rate Finder', description: 'Define a relevant reference class and compare its observed outcomes with your initial estimate. Bring the outside view into your forecast.', tags: ['Science', 'Logic'], link: 'https://yellowlights.ai/base-rate-finder/' },
  { id: 'centaur-composer', title: 'Centaur Decision Composer', description: 'Design a human-AI decision workflow. Assign responsibilities, identify risks, and plan how to test the collaboration.', tags: ['Architecture', 'AI'], link: 'https://yellowlights.ai/centaur-composer/' },
  { id: 'values-compass', title: 'Values Clarification Compass', description: 'Surfaces and ranks your actual values — not the ones you assume you hold — before a high-stakes decision demands you choose.', tags: ['Architecture', 'Behavioral'], link: 'https://yellowlights.ai/values-compass/' },
  { id: 'sunk-cost', title: 'Sunk Cost Escape Hatch', description: 'Reframes decisions held hostage by prior investment entirely around future value, severing the anchor of past cost.', tags: ['Behavioral', 'Architecture'], link: 'https://yellowlights.ai/sunk-cost/' },
  { id: 'prospect-theory', title: 'Prospect Theory Lab', description: 'Explore an illustrative model of loss aversion, reference dependence, and diminishing sensitivity. See how changing expectations changes perceived value.', tags: ['Science', 'Behavioral'], link: 'https://yellowlights.ai/prospect-theory/' },
  { id: 'signal-noise', title: 'Signal vs. Noise Filter', description: 'Assess decision inputs by their estimated relevance, actionability, and potential bias. Prioritize evidence and identify what needs further investigation.', tags: ['Science', 'Logic'], link: 'https://yellowlights.ai/signal-noise/' },
  { id: 'experiencing-remembering', title: 'Experiencing vs. Remembering Self', description: 'Explore how the moments and ending of an experience may influence its remembered value. Design with both perspectives in mind.', tags: ['Behavioral', 'Architecture'], link: 'https://yellowlights.ai/experiencing-remembering/' },
  { id: 'premortem-studio', title: 'Pre-Mortem & Red Team Studio', description: 'Assume the decision has already failed, then reconstruct why — before you\'ve committed and while you can still change course.', tags: ['Logic', 'Architecture'], link: 'https://yellowlights.ai/premortem-studio/' },
  { id: 'bayesian-translator', title: 'The Bayesian Translator', description: 'Turn supplied probability rates into Bayes’ theorem, natural frequencies, and icon arrays. Make conditional probability easier to understand.', tags: ['Science', 'Logic'], link: 'https://yellowlights.ai/bayesian-translator/' },
];

export const DEFERRED_PROJECT_IDS = new Set(['bias-scenario-lab', 'values-compass', 'sunk-cost']);
export const PROJECTS = ALL_PROJECTS.filter(project => !DEFERRED_PROJECT_IDS.has(project.id));

// QA-only: use same-origin paths for portfolio artifacts so reviewers exercise the preview, not production.
export function artifactPreviewHref(link?: string) {
  if (!link) return undefined;
  const url = new URL(link);
  return ['yellowlights.ai', 'www.yellowlights.ai'].includes(url.hostname)
    ? url.pathname + url.search + url.hash
    : link;
}

// This list defines visible Journal order; ARTICLES also retains archived routes.
export const BLOG_POSTS: BlogPost[] = [
  {
    id: '21',
    slug: 'relevance-an-unfinished-education',
    title: 'Relevance: An Unfinished Education',
    excerpt: 'The unlikely journey from working-class Portland to behavioral decision science, and the people, risks, and ideas behind Yellowlights.ai.',
    date: 'October 2026',
    readTime: '24 min read',
    tags: ['HISTORY', 'BEHAVIORAL']
  },
  {
    id: "29",
    slug: "two-systems-one-mind",
    title: "Two Systems, One Mind: When to Trust Your Gut",
    excerpt: "Fast thinking is not inherently flawed, and slow thinking is not inherently superior. Understanding when intuition deserves our confidence.",
    date: "December 2026",
    readTime: "11 min read",
    tags: ["BEHAVIORAL", "SCIENCE"],
  },
  {
    id: "26",
    slug: "terrible-predictions",
    title: "Why Smart People Make Terrible Predictions",
    excerpt: "Even the world's leading experts on judgment underestimate their own projects. The inside view, the outside view, and the discipline of forecasting.",
    date: "December 2026",
    readTime: "12 min read",
    tags: ["SCIENCE", "LOGIC"],
  },
  {
    id: "27",
    slug: "knowing-your-biases",
    title: "Why Knowing Your Biases Won't Stop Them",
    excerpt: "Understanding cognitive biases is not the same as overcoming them. What the science tells us about education, practice, feedback, and decision architecture.",
    date: "December 2026",
    readTime: "10 min read",
    tags: ["BEHAVIORAL", "ARCHITECTURE"],
  },
  {
    id: "28",
    slug: "human-oversight-ai",
    title: "When Human Oversight Makes AI Worse",
    excerpt: "Human oversight is not an automatic safeguard. The emerging science of human-AI collaboration reveals where judgment adds value and where it gets in the way.",
    date: "December 2026",
    readTime: "13 min read",
    tags: ["AI", "ARCHITECTURE"],
  },
  {
    id: '1',
    slug: 'yellow-light',
    title: 'The Yellow Light: In Praise of the Intentional Pause',
    excerpt: 'In a world built for instant responses, the pause is the most radical design choice available. A case for deliberate hesitation.',
    date: 'March 2026',
    readTime: '11 min read',
    tags: ['BEHAVIORAL', 'SCIENCE']
  },
  {
    id: '4',
    slug: 'architects-of-judgment',
    title: 'The Architects of Judgment: A History of Decision Science',
    excerpt: "From Aristotle's phronesis to AI-augmented forecasting, the lineage of thinkers who built the science of how we choose.",
    date: 'March 2026',
    readTime: '14 min read',
    tags: ['HISTORY', 'SCIENCE']
  },
  {
    id: '5',
    slug: 'soldier-mapped-mind',
    title: 'The Soldier Who Mapped the Mind: A Portrait of Amos Tversky',
    excerpt: 'He was the most brilliant psychologist of his generation. He died at fifty-nine. History has been catching up ever since.',
    date: 'March 2026',
    readTime: '12 min read',
    tags: ['TRIBUTE', 'BEHAVIORAL']
  },
  {
    id: '6',
    slug: 'mind-behind-mirror',
    title: 'The Mind Behind the Mirror: A Portrait of Daniel Kahneman',
    excerpt: 'He spent his life mapping the flaws in human judgment. At ninety, he made his final decision. The most deliberate of all.',
    date: 'March 2026',
    readTime: '12 min read',
    tags: ['TRIBUTE', 'BEHAVIORAL']
  },
  {
    id: '7',
    slug: 'two-minds-one-idea',
    title: 'Two Minds, One Idea: The Collaboration That Rewired How We Think',
    excerpt: "For a decade, Kahneman and Tversky were inseparable. What they built changed economics, law, and medicine — and how any honest person looks at their own mind.",
    date: 'March 2026',
    readTime: '13 min read',
    tags: ['TRIBUTE', 'SCIENCE']
  },
  {
    id: '17',
    slug: 'rabble-rouser-thaler',
    title: 'The Rabble-Rouser Who Made Economics Human: A Portrait of Richard Thaler',
    excerpt: 'He kept a chalkboard nobody else could read. Four decades later, it earned him a Nobel Prize.',
    date: 'July 2026',
    readTime: '10 min read',
    tags: ['HISTORY', 'BEHAVIORAL']
  },
  {
    id: '18',
    slug: 'most-cited-man-sunstein',
    title: 'The Most Cited Man in Law: A Portrait of Cass Sunstein',
    excerpt: "He's the most frequently cited legal scholar in America. The real question is whether there's anything he hasn't written about.",
    date: 'July 2026',
    readTime: '9 min read',
    tags: ['HISTORY', 'SCIENCE']
  },
  {
    id: '13',
    slug: 'foxes-hedgehogs',
    title: 'Foxes, Hedgehogs, and the Discipline of Being Wrong Less Often',
    excerpt: 'Philip Tetlock spent decades studying expert prediction. What he found should unsettle anyone who trusts their own convictions.',
    date: 'March 2026',
    readTime: '11 min read',
    tags: ['SCIENCE', 'LOGIC']
  },
  {
    id: '20',
    slug: 'failure-to-disagree',
    title: 'The Failure to Disagree: How Two Rival Schools of Decision Science Found Common Ground',
    excerpt: "Two camps spent decades talking past each other. Then they wrote a paper together and, to their own surprise, couldn't find a fight worth having.",
    date: 'July 2026',
    readTime: '13 min read',
    tags: ['BEHAVIORAL', 'SCIENCE']
  },
  {
    id: '19',
    slug: 'michael-lewis',
    title: 'The Man Who Explained Us to Ourselves: A Portrait of Michael Lewis',
    excerpt: "A review he didn't like led him, eight years and one unlikely friendship later, to write the truest book of his career.",
    date: 'July 2026',
    readTime: '15 min read',
    tags: ['HISTORY', 'BEHAVIORAL']
  },
  {
    id: '8',
    slug: 'running-old-software',
    title: "You're Not Irrational. You're Running Old Software.",
    excerpt: "Cognitive bias isn't a character flaw. It's an evolutionary mismatch — ancient hardware running in a modern environment.",
    date: 'March 2026',
    readTime: '10 min read',
    tags: ['BEHAVIORAL', 'SCIENCE']
  },
  {
    id: '14',
    slug: 'bias-always-bug',
    title: 'Is Bias Always a Bug? The Adaptive Case for Heuristics',
    excerpt: "The debiasing industry assumes your intuitions are the enemy. Gerd Gigerenzer disagrees — and so does the data.",
    date: 'March 2026',
    readTime: '11 min read',
    tags: ['SCIENCE', 'BEHAVIORAL']
  },
  {
    id: '10',
    slug: 'confidence-not-accuracy',
    title: "Confidence Is Not Accuracy: A Field Guide to Knowing What You Don't Know",
    excerpt: 'The most dangerous thing a decision-maker can do is confuse how certain they feel with how right they are.',
    date: 'March 2026',
    readTime: '11 min read',
    tags: ['SCIENCE', 'LOGIC']
  },
  {
    id: '12',
    slug: 'noise-not-hearing',
    title: "The Noise You're Not Hearing",
    excerpt: 'Everyone talks about bias. Almost no one is talking about the larger problem: random variability in judgments that should be identical.',
    date: 'March 2026',
    readTime: '11 min read',
    tags: ['SCIENCE', 'LOGIC']
  },
  {
    id: '11',
    slug: 'pre-decision',
    title: 'The Pre-Decision: Why What Happens Before the Choice Matters Most',
    excerpt: 'The quality of most decisions is determined before deliberation begins. Everything is framing.',
    date: 'March 2026',
    readTime: '10 min read',
    tags: ['ARCHITECTURE', 'LOGIC']
  },
  {
    id: '9',
    slug: 'speed-trap',
    title: 'The Speed Trap: How Urgency Hijacks Your Best Thinking',
    excerpt: "Modern work culture rewards urgency. It penalizes deliberation. Here's the cognitive cost nobody's accounting for.",
    date: 'March 2026',
    readTime: '10 min read',
    tags: ['BEHAVIORAL', 'SCIENCE']
  },
  {
    id: '3',
    slug: 'systemic-heuristics',
    title: 'Systemic Heuristics in Institutional Logic',
    excerpt: "Organizations don't just inherit their founders' ideas — they inherit their biases. A structural analysis of how shortcuts become policy.",
    date: 'March 2026',
    readTime: '15 min read',
    tags: ['BEHAVIORAL', 'ARCHITECTURE']
  },
  {
    id: '16',
    slug: 'decision-hygiene',
    title: 'Decision Hygiene as Organizational Infrastructure',
    excerpt: 'Training individuals to think better rarely works. Redesigning the environment they decide inside of usually does.',
    date: 'March 2026',
    readTime: '11 min read',
    tags: ['ARCHITECTURE', 'LOGIC']
  },
  {
    id: '15',
    slug: 'biased-oracle',
    title: 'The Biased Oracle: What LLMs Get Wrong About Judgment',
    excerpt: "AI doesn't just inherit human cognitive biases — in key domains, it amplifies them. The question isn't whether to use it. It's how.",
    date: 'March 2026',
    readTime: '12 min read',
    tags: ['SCIENCE', 'AI']
  },
  {
    id: "22",
    slug: "human-judgment-algorithm",
    title: "When Human Judgment Adds Value to the Algorithm",
    excerpt: "Two retail field experiments reveal why adjusting an algorithm’s inputs can help while overriding its decisions can hurt.",
    date: "November 2026",
    readTime: "10 min read",
    tags: ["SCIENCE", "AI"],
  },
  {
    id: "23",
    slug: "booking-experimentation",
    title: "When the Boss Has a Hypothesis",
    excerpt: "Booking.com made testing a challenge to authority. Its own experiment-quality audit shows why that culture also needs scrutiny.",
    date: "November 2026",
    readTime: "11 min read",
    tags: ["BEHAVIORAL", "SCIENCE"],
  },
  {
    id: "25",
    slug: "too-good-to-go",
    title: "The Surprise Bag: How Too Good To Go Made Surplus Desirable",
    excerpt: "Too Good To Go turned uncertain surplus into a marketplace. Its growth raises questions about value and measurable waste reduction.",
    date: "November 2026",
    readTime: "12 min read",
    tags: ["BEHAVIORAL", "SCIENCE"],
  },
  {
    id: "30",
    slug: "psychology-of-thinking-different",
    title: "The Psychology of Thinking Different: Apple's Fifty-Year Experiment",
    excerpt: "From the single-button mouse to autonomous AI agents, Apple's history offers lessons in designing technology around the capabilities and limitations of the human mind.",
    date: "December 2026",
    readTime: "32 min read",
    tags: ["BEHAVIORAL", "ARCHITECTURE"],
  },
];
