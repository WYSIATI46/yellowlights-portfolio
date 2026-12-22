import { ChoiceOption, GenericChoiceConfig } from '../types';

export const experimentConfigs: Record<string, GenericChoiceConfig> = {
  'confirmation': {
    setupTitle: 'The Research Phase',
    setupText: 'You strongly believe that drinking coffee is good for your health. You are doing research for an article. Which of these two studies are you more likely to read first?',
    options: [
      { id: 'pro', label: '"10 Hidden Health Benefits of Coffee"', researchPercentage: 85 },
      { id: 'con', label: '"The Dangerous Side Effects of Caffeine"', researchPercentage: 15 }
    ],
    resultTitle: 'The Filter',
    resultText: (choice) => choice === 'pro' ? 'You chose the article that confirms your existing belief.' : 'You chose the dissenting article, which is rare!',
    mechanismTitle: 'Confirmation Bias',
    mechanismText: 'We naturally seek out, interpret, and remember information that confirms our pre-existing beliefs, while ignoring or dismissing information that contradicts them. It takes less cognitive effort to agree than to update our worldview.',
    countermeasureTitle: 'Seek Disconfirmation',
    countermeasureText: 'Actively search for the strongest arguments against your beliefs. Ask yourself: "What would it take to prove me wrong?"'
  },
  'availability': {
    setupTitle: 'Assessing Risk',
    setupText: 'Which of the following causes more deaths globally each year?',
    options: [
      { id: 'shark', label: 'Shark Attacks', researchPercentage: 80 },
      { id: 'coconut', label: 'Falling Coconuts', researchPercentage: 20 }
    ],
    resultTitle: 'The Recall Trap',
    resultText: (choice) => choice === 'shark' ? 'Like most people, you chose sharks. But falling coconuts cause roughly 150 deaths a year, while sharks cause about 5.' : 'You chose coconuts! You avoided the availability heuristic.',
    mechanismTitle: 'Availability Heuristic',
    mechanismText: 'We judge the frequency or likelihood of an event by how easily examples come to mind. Shark attacks are highly publicized and terrifying, making them easy to recall, so we overestimate their frequency.',
    countermeasureTitle: 'Look at the Base Rates',
    countermeasureText: 'When assessing risk, ignore the vividness of the stories you remember. Look up the actual statistical probabilities (base rates).'
  },
  'sunk-cost': {
    setupTitle: 'The Movie Ticket',
    setupText: 'You bought a $20 non-refundable ticket to a movie. After 30 minutes, you realize the movie is absolutely terrible. What do you do?',
    options: [
      { id: 'stay', label: 'Stay and watch the rest', researchPercentage: 70 },
      { id: 'leave', label: 'Leave the theater', researchPercentage: 30 }
    ],
    resultTitle: 'The Investment Trap',
    resultText: (choice) => choice === 'stay' ? 'You chose to stay, suffering through the movie because you already paid.' : 'You chose to leave, cutting your losses!',
    mechanismTitle: 'Sunk Cost Fallacy',
    mechanismText: 'We factor past, unrecoverable investments (time, money, effort) into our current decisions. We stay in bad movies, bad investments, and bad relationships because we don\'t want to feel like we "wasted" our initial investment.',
    countermeasureTitle: 'The Clean Slate',
    countermeasureText: 'Ask yourself: "If I hadn\'t already invested in this, would I choose to do it right now?" If the answer is no, walk away.'
  },
  'halo': {
    setupTitle: 'The Interview',
    setupText: 'You are interviewing a candidate who is exceptionally well-dressed, charismatic, and physically attractive. Without seeing their test scores, how would you rate their technical competence?',
    options: [
      { id: 'high', label: 'Highly Competent', researchPercentage: 82 },
      { id: 'avg', label: 'Average Competence', researchPercentage: 18 }
    ],
    resultTitle: 'The Glow',
    resultText: (choice) => 'We tend to let one positive trait influence our overall judgment of a person.',
    mechanismTitle: 'Halo Effect',
    mechanismText: 'An observer\'s overall impression of a person influences their feelings about that person\'s specific character traits. If they are attractive or likable, we unconsciously assume they are also smart, reliable, and competent.',
    countermeasureTitle: 'Separate the Traits',
    countermeasureText: 'Evaluate specific traits independently. Use standardized rubrics for interviews and grading to prevent overall impressions from bleeding into specific assessments.'
  },
  'dunning-kruger': {
    setupTitle: 'Self-Assessment',
    setupText: 'Compared to the average driver on the road, how would you rate your own driving ability?',
    options: [
      { id: 'above', label: 'Above Average', researchPercentage: 88 },
      { id: 'average', label: 'Average', researchPercentage: 10 },
      { id: 'below', label: 'Below Average', researchPercentage: 2 }
    ],
    resultTitle: 'The Confidence Gap',
    resultText: (choice) => 'Statistically, it is impossible for 88% of people to be "above average".',
    mechanismTitle: 'Dunning-Kruger Effect',
    mechanismText: 'People with low ability at a task overestimate their ability. They lack the metacognitive skills to recognize their own incompetence. Conversely, highly competent people often underestimate their relative ability, assuming tasks are easy for everyone.',
    countermeasureTitle: 'Seek Objective Feedback',
    countermeasureText: 'Don\'t rely on self-assessment. Test your skills objectively and seek blunt feedback from experts.'
  },
  'hindsight': {
    setupTitle: 'The Prediction',
    setupText: 'Think of a recent unpredictable event (like a sports upset or a sudden market crash). Looking back, do you feel like you "knew it was going to happen all along"?',
    options: [
      { id: 'yes', label: 'Yes, the signs were obvious', researchPercentage: 78 },
      { id: 'no', label: 'No, it was truly a surprise', researchPercentage: 22 }
    ],
    resultTitle: 'The 20/20 Vision',
    resultText: (choice) => 'Once we know the outcome, our brains rewire our memories to make the event seem inevitable.',
    mechanismTitle: 'Hindsight Bias',
    mechanismText: 'Also known as the "I-knew-it-all-along" phenomenon. After an event has occurred, we see it as having been predictable, despite there having been little or no objective basis for predicting it.',
    countermeasureTitle: 'Keep a Decision Journal',
    countermeasureText: 'Write down your predictions and the reasoning behind them *before* events unfold. Reviewing this journal will quickly cure you of hindsight bias.'
  },
  'fundamental-attribution': {
    setupTitle: 'The Late Colleague',
    setupText: 'A coworker arrives 20 minutes late to an important meeting. What is your immediate assumption about why they are late?',
    options: [
      { id: 'internal', label: 'They are disorganized and disrespectful', researchPercentage: 75 },
      { id: 'external', label: 'They probably hit terrible traffic', researchPercentage: 25 }
    ],
    resultTitle: 'The Blame Game',
    resultText: (choice) => 'We tend to blame people\'s character for their mistakes, while blaming circumstances for our own.',
    mechanismTitle: 'Fundamental Attribution Error',
    mechanismText: 'We over-emphasize personality-based explanations for behaviors observed in others, while under-emphasizing situational explanations. If I am late, it\'s traffic. If you are late, you are irresponsible.',
    countermeasureTitle: 'Assume Positive Intent',
    countermeasureText: 'When someone makes a mistake, ask yourself: "What situational factors could have caused a reasonable person to do this?"'
  },
  'endowment': {
    setupTitle: 'The Coffee Mug',
    setupText: 'You are given a nice coffee mug for free. A few minutes later, someone offers to buy it from you. Which price is closer to what you would demand?',
    options: [
      { id: 'high', label: '$10 (I own it now)', researchPercentage: 85 },
      { id: 'low', label: '$3 (What I would pay for it)', researchPercentage: 15 }
    ],
    resultTitle: 'The Ownership Premium',
    resultText: (choice) => 'Simply owning an object makes it seem more valuable to us.',
    mechanismTitle: 'Endowment Effect',
    mechanismText: 'We demand much more to give up an object than we would be willing to pay to acquire it. Ownership creates a psychological attachment, and losing the object feels like a loss (tying into Loss Aversion).',
    countermeasureTitle: 'The Outsider Perspective',
    countermeasureText: 'If you are struggling to sell or get rid of something, ask: "If I didn\'t already own this, how much would I pay to buy it today?"'
  },
  'status-quo': {
    setupTitle: 'The Inheritance',
    setupText: 'You inherit $10,000 that is currently invested in a low-yield, moderate-risk mutual fund. What do you do with it?',
    options: [
      { id: 'keep', label: 'Leave it where it is', researchPercentage: 82 },
      { id: 'move', label: 'Move it to a better performing fund', researchPercentage: 18 }
    ],
    resultTitle: 'The Path of Least Resistance',
    resultText: (choice) => 'Most people stick with the default option, even if it is suboptimal.',
    mechanismTitle: 'Status Quo Bias',
    mechanismText: 'We prefer the current state of affairs. Any change from that baseline is perceived as a loss. This is why default options (like organ donation opt-outs or default retirement contributions) are so incredibly powerful.',
    countermeasureTitle: 'Zero-Based Decision Making',
    countermeasureText: 'Pretend you don\'t have the current setup. If you had $10,000 in cash right now, where would you put it? Do that.'
  },
  'bandwagon': {
    setupTitle: 'The New Tech',
    setupText: 'A new social media app launches. You don\'t really see the point of it. But then you hear that 90% of your friends have joined. Do you create an account?',
    options: [
      { id: 'yes', label: 'Yes, I should see what it is about', researchPercentage: 80 },
      { id: 'no', label: 'No, I still don\'t need it', researchPercentage: 20 }
    ],
    resultTitle: 'The Crowd Pull',
    resultText: (choice) => 'The popularity of a belief or action increases the likelihood of others adopting it.',
    mechanismTitle: 'Bandwagon Effect',
    mechanismText: 'We do or believe things because many other people do or believe the same. It\'s a heuristic that assumes "if everyone is doing it, it must be right," which saves us the effort of evaluating it ourselves.',
    countermeasureTitle: 'The Isolation Test',
    countermeasureText: 'Ask yourself: "If nobody else was doing this, would I still want to do it?"'
  },
  'decoy': {
    setupTitle: 'The Movie Theater Popcorn',
    setupText: 'You are at the movies and want popcorn. Which option do you choose?',
    options: [
      { id: 'small', label: 'Small: $3.00', researchPercentage: 15 },
      { id: 'medium', label: 'Medium: $6.50', researchPercentage: 5 },
      { id: 'large', label: 'Large: $7.00', researchPercentage: 80 }
    ],
    resultTitle: 'The Asymmetric Dominance',
    resultText: (choice) => 'The Medium option is a "decoy". It exists solely to make the Large option look like a great deal.',
    mechanismTitle: 'Decoy Effect',
    mechanismText: 'Preferences for either of two options change asymmetrically when a third, clearly inferior option is presented. The decoy makes the target option look like a bargain by comparison.',
    countermeasureTitle: 'Focus on Absolute Value',
    countermeasureText: 'Ignore the comparisons. Ask yourself: "Do I actually want a Large popcorn, and is it worth $7 to me?"'
  },
  'survivorship': {
    setupTitle: 'The Secret to Success',
    setupText: 'You want to build a billion-dollar startup. You read the biographies of Bill Gates, Steve Jobs, and Mark Zuckerberg. What do you conclude is the secret?',
    options: [
      { id: 'dropout', label: 'Drop out of college and take risks', researchPercentage: 65 },
      { id: 'luck', label: 'A mix of skill, timing, and extreme luck', researchPercentage: 35 }
    ],
    resultTitle: 'The Invisible Graveyard',
    resultText: (choice) => 'We focus on the winners and ignore the thousands of people who dropped out of college and failed.',
    mechanismTitle: 'Survivorship Bias',
    mechanismText: 'We concentrate on the people or things that "survived" some process and inadvertently overlook those that didn\'t because of their lack of visibility. This leads to false conclusions about causality.',
    countermeasureTitle: 'Look for the Failures',
    countermeasureText: 'Whenever you study success, actively seek out the failures who did the exact same things. What separates them is often just luck.'
  },
  'optimism': {
    setupTitle: 'Future Planning',
    setupText: 'Statistically, about 40-50% of marriages end in divorce. When you get married, what do you estimate your own chances of divorce are?',
    options: [
      { id: 'zero', label: '0% - It won\'t happen to me', researchPercentage: 85 },
      { id: 'avg', label: '40% - I am average', researchPercentage: 15 }
    ],
    resultTitle: 'The Rose-Colored Glasses',
    resultText: (choice) => 'We consistently believe we are less at risk of negative events than others.',
    mechanismTitle: 'Optimism Bias',
    mechanismText: 'We believe that we are more likely to experience positive events and less likely to experience negative events compared to others. This keeps us motivated, but leads to poor risk assessment.',
    countermeasureTitle: 'The Pre-Mortem',
    countermeasureText: 'Before a big project or decision, imagine it is one year later and it was a complete disaster. Write down all the reasons why it failed, then plan against them.'
  },
  'base-rate': {
    setupTitle: 'The Personality Profile',
    setupText: 'Tom is very shy and withdrawn, invariably helpful, but with little interest in people. Is Tom more likely to be a librarian or a salesperson?',
    options: [
      { id: 'librarian', label: 'Librarian', researchPercentage: 85 },
      { id: 'sales', label: 'Salesperson', researchPercentage: 15 }
    ],
    resultTitle: 'Ignoring the Math',
    resultText: (choice) => 'Most people say Librarian because the description matches the stereotype. But there are roughly 100x more salespeople than librarians in the world.',
    mechanismTitle: 'Base Rate Fallacy',
    mechanismText: 'We tend to ignore general statistical information (base rates) in favor of specific, descriptive information. Even if a salesperson is rarely shy, the sheer number of salespeople makes it statistically more likely Tom is one.',
    countermeasureTitle: 'Start with the Base Rate',
    countermeasureText: 'Before looking at the specific details of a case, ask: "What is the overall probability of this happening in the general population?"'
  },
  'recency': {
    setupTitle: 'The Memory Test',
    setupText: 'Imagine I read you a list of 20 random words. Which words are you most likely to remember?',
    options: [
      { id: 'end', label: 'The last few words I heard', researchPercentage: 75 },
      { id: 'middle', label: 'The words in the middle', researchPercentage: 25 }
    ],
    resultTitle: 'The Freshness Effect',
    resultText: (choice) => 'Information presented last is remembered best.',
    mechanismTitle: 'Recency Effect',
    mechanismText: 'We have better recall for items at the end of a list than for items in the middle. These items are still sitting in our short-term working memory when we are asked to recall them.',
    countermeasureTitle: 'Reorder Information',
    countermeasureText: 'When evaluating a long presentation or list of candidates, consciously review the ones in the middle, as your brain will naturally favor the last one you saw.'
  },
  'primacy': {
    setupTitle: 'First Impressions',
    setupText: 'You meet two people. Person A is described as "Intelligent, industrious, impulsive, critical, stubborn, envious." Person B is "Envious, stubborn, critical, impulsive, industrious, intelligent." Who do you like more?',
    options: [
      { id: 'a', label: 'Person A', researchPercentage: 80 },
      { id: 'b', label: 'Person B', researchPercentage: 20 }
    ],
    resultTitle: 'The Anchor of First Impressions',
    resultText: (choice) => 'The lists are identical, just reversed. But the first traits set the tone for how we interpret the rest.',
    mechanismTitle: 'Primacy Effect',
    mechanismText: 'We have better recall and give more weight to items at the beginning of a list. The first pieces of information we receive act as an anchor, coloring our interpretation of everything that follows.',
    countermeasureTitle: 'Delay Judgment',
    countermeasureText: 'Force yourself to withhold judgment until you have seen all the information, not just the introduction.'
  },
  'frequency-illusion': {
    setupTitle: 'The New Car',
    setupText: 'You just bought a distinctive yellow car. What happens the next day?',
    options: [
      { id: 'see', label: 'You see yellow cars everywhere', researchPercentage: 90 },
      { id: 'nothing', label: 'Nothing changes', researchPercentage: 10 }
    ],
    resultTitle: 'The Baader-Meinhof Phenomenon',
    resultText: (choice) => 'The number of yellow cars didn\'t increase; your brain just started noticing them.',
    mechanismTitle: 'Frequency Illusion',
    mechanismText: 'When you learn something new or acquire something, you suddenly start seeing it everywhere. It\'s a combination of selective attention (you are looking out for it) and confirmation bias (you remember seeing it).',
    countermeasureTitle: 'Trust the Data, Not Your Eyes',
    countermeasureText: 'When you feel like a trend is suddenly everywhere, look for actual statistical data before assuming the world has changed.'
  },
  'false-consensus': {
    setupTitle: 'The Pizza Debate',
    setupText: 'Do you like pineapple on pizza? Whatever your answer is, what percentage of the population do you think agrees with you?',
    options: [
      { id: 'majority', label: 'The majority of people agree with me', researchPercentage: 75 },
      { id: 'minority', label: 'I am in the minority', researchPercentage: 25 }
    ],
    resultTitle: 'The Echo Chamber',
    resultText: (choice) => 'We assume our own preferences are the norm.',
    mechanismTitle: 'False Consensus Effect',
    mechanismText: 'We overestimate the extent to which other people share our beliefs, attitudes, and behaviors. We surround ourselves with similar people, which reinforces the illusion that "everyone thinks like this."',
    countermeasureTitle: 'Assume You Are Weird',
    countermeasureText: 'Remember that your perspective is a sample size of one. Always seek out opposing viewpoints to gauge true public opinion.'
  },
  'actor-observer': {
    setupTitle: 'The Traffic Incident',
    setupText: 'You cut someone off in traffic because you are rushing to the hospital. Later, someone cuts you off. Why did they do it?',
    options: [
      { id: 'jerk', label: 'Because they are a reckless jerk', researchPercentage: 85 },
      { id: 'hurry', label: 'They must be in an emergency too', researchPercentage: 15 }
    ],
    resultTitle: 'The Double Standard',
    resultText: (choice) => 'We judge ourselves by our circumstances, but others by their character.',
    mechanismTitle: 'Actor-Observer Bias',
    mechanismText: 'We attribute our own actions to external, situational causes ("I was stressed"), while attributing other people\'s identical behaviors to internal, character causes ("They are a bad person").',
    countermeasureTitle: 'Flip the Script',
    countermeasureText: 'When someone does something wrong, imagine you did the exact same thing. What situational factors would you use to excuse your own behavior?'
  },
  'in-group': {
    setupTitle: 'The Coin Toss',
    setupText: 'You are randomly assigned to the "Blue Team" by a coin toss. You are given $10 to distribute to strangers. Who gets more?',
    options: [
      { id: 'blue', label: 'Strangers on the Blue Team', researchPercentage: 80 },
      { id: 'red', label: 'Strangers on the Red Team', researchPercentage: 20 }
    ],
    resultTitle: 'Tribalism on Demand',
    resultText: (choice) => 'Even completely arbitrary, meaningless group assignments create instant tribalism.',
    mechanismTitle: 'In-Group Favoritism',
    mechanismText: 'We give preferential treatment to others who are perceived to be in the same group. This happens even when the group distinction is entirely random and meaningless (the "minimal group paradigm").',
    countermeasureTitle: 'Blind the Process',
    countermeasureText: 'When making evaluations or distributing resources, remove group identifiers (names, photos, affiliations) to ensure fairness.'
  },
  'ostrich': {
    setupTitle: 'The Market Crash',
    setupText: 'The stock market just had its worst week in a decade. Do you log in to check your retirement portfolio?',
    options: [
      { id: 'avoid', label: 'No, I avoid looking at it', researchPercentage: 70 },
      { id: 'check', label: 'Yes, I check the damage', researchPercentage: 30 }
    ],
    resultTitle: 'Head in the Sand',
    resultText: (choice) => 'We actively avoid information that might cause psychological discomfort.',
    mechanismTitle: 'Ostrich Effect',
    mechanismText: 'We avoid negative financial, medical, or other information by pretending it doesn\'t exist. We fear that acknowledging the bad news will make it "real" and cause us pain.',
    countermeasureTitle: 'Automate the Hard Things',
    countermeasureText: 'Set up automated alerts or scheduled reviews so you are forced to confront reality, rather than relying on your willpower to seek out bad news.'
  },
  'ikea': {
    setupTitle: 'The Wobbly Table',
    setupText: 'You spend 3 hours assembling a slightly wobbly table from flat-pack furniture. How much do you value it compared to an identical, pre-assembled table?',
    options: [
      { id: 'more', label: 'I value mine more', researchPercentage: 75 },
      { id: 'same', label: 'I value them equally', researchPercentage: 25 }
    ],
    resultTitle: 'The Labor of Love',
    resultText: (choice) => 'Labor leads to love. We overvalue things we had a hand in creating.',
    mechanismTitle: 'IKEA Effect',
    mechanismText: 'We place a disproportionately high value on products we partially created. The effort we invest translates into emotional attachment, making us blind to objective flaws in our creations.',
    countermeasureTitle: 'The Third-Party Test',
    countermeasureText: 'When evaluating your own work, ask a neutral third party for their assessment. They don\'t share your emotional investment in the labor.'
  }
};
