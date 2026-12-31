// Self-contained, stable statements with deterministic answer keys. No provider calls or live facts.
const items = [
 ['Reasoning','If every analyst is a researcher and some researchers are artists, at least one analyst must be an artist.',false,'The artists may all be researchers who are not analysts. The premises do not establish an overlap.'],
 ['Probability','Two independent fair coin flips have a 75% chance of producing at least one heads.',true,'HH, HT, TH and TT are equally likely. Three of the four outcomes include heads.'],
 ['Numerical estimation','A price that falls by 20% and then rises by 20% returns to its original value.',false,'Starting at 100 gives 80, then 96. The percentage increase applies to a smaller base.'],
 ['Probability','A fair die that rolls a six three times in a row is less likely to roll a six on its next roll.',false,'The rolls are independent. The next roll still has a one-in-six chance.'],
 ['Reasoning','If a documented rule says all approved requests have a signature, an unsigned request cannot be approved under that rule.',true,'An unsigned request fails a necessary condition for approval.'],
 ['Numerical estimation','A team that completes 18 tasks per day for 23 days completes more than 400 tasks.',true,'18 × 23 = 414, which exceeds 400.'],
 ['Probability','Drawing one card from a standard 52-card deck gives the same probability of drawing a heart as drawing a queen.',false,'There are 13 hearts and four queens, so the probabilities differ.'],
 ['Numerical estimation','If a metric rises from 40 to 50, that is a 25% relative increase.',true,'The change is 10, divided by the original 40: 25%.'],
 ['Reasoning','If two independent methods give the same estimate, that alone proves the estimate is correct.',false,'Both may have errors. Agreement is evidence, not proof.'],
 ['Probability','A fair coin is tossed four times. The sequence HHTT is just as likely as HHHH.',true,'Each specified four-toss sequence has probability (1/2)^4 = 1/16.'],
 ['Numerical estimation','A 6-person team working 7 hours each contributes more total hours than an 8-person team working 5 hours each.',true,'6 × 7 = 42 hours; 8 × 5 = 40 hours.'],
 ['Reasoning','A survey in which 70 of 100 respondents prefer an option establishes that exactly 70% of the entire population prefers it.',false,'The sample proportion is 70%; it does not establish the exact population proportion.'],
 ['Probability','A bag contains three red and seven blue balls. Two are drawn without replacement. The chance that both are red is 9%.',false,'The chance is 3/10 × 2/9 = 1/15, about 6.7%.'],
 ['Numerical estimation','The average of 12, 18, 21 and 29 is 20.',true,'Their sum is 80; divide by four to get 20.'],
 ['Reasoning','If a deadline is missed whenever a dependency fails, an on-time delivery implies that the dependency did not fail.',true,'This follows by contraposition: if failure implies lateness, no lateness implies no failure.'],
 ['Probability','For two independent events with probabilities of 30% and 40%, the probability that both occur is 12%.',true,'For independent events, multiply: 0.30 × 0.40 = 0.12.'],
 ['Numerical estimation','A process with a 2% failure rate has an expected 8 failures in 500 trials.',false,'500 × 0.02 = 10 expected failures. This is not a guarantee of ten actual failures.'],
 ['Reasoning','If a decision is followed by a favorable outcome, the decision was necessarily sound given the information available beforehand.',false,'Outcome quality is not proof of decision quality. A risky or poorly supported choice can turn out well.'],
 ['Probability','A fair coin is flipped twice. Given that the first flip is heads, the probability that both flips are heads is 50%.',true,'Only the second independent flip remains uncertain; it has a 50% chance of heads.'],
 ['Numerical estimation','If a task takes 8 hours and speed increases by 25%, the same task takes exactly 6 hours.',false,'At 1.25 times the speed, duration is 8/1.25 = 6.4 hours.']
];
export const BANK=items.map(([domain,text,isTrue,explanation],i)=>({id:`bank-${i+1}`,domain,text,isTrue,explanation,verified:true}));
export function builtInRound(count=10, random=Math.random) {
  const shuffled=[...BANK];
  for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
  return shuffled.slice(0,count);
}
export function numericalRound(count=10,random=Math.random) {
  // Different products, both sides of thresholds, and gradually closer thresholds.
  return Array.from({length:count},(_,i)=>{
    const a=13+i*7+Math.floor(random()*9),b=17+i*11+Math.floor(random()*8),product=a*b;
    const trueAnswer=random()<.5;
    const delta=Math.max(1,Math.ceil(product*(.14-(i/Math.max(1,count-1))*.12)*(0.8+random()*.4)));
    const threshold=trueAnswer?product-delta:product+delta;
    return {id:`numerical-${i+1}`,domain:'Numerical estimation',text:`Suppose ${a} teams each complete ${b} tasks. Is their combined total at least ${threshold.toLocaleString('en-US')} tasks?`,isTrue:product>=threshold,verified:true,explanation:`${a} × ${b} = ${product.toLocaleString('en-US')}; compare that with ${threshold.toLocaleString('en-US')}.`};
  });
}
export function validAIQuestions(value) {
  return Array.isArray(value)&&value.length===10&&value.every(q=>q&&typeof q.text==='string'&&q.text.trim().length>0&&q.text.length<=350&&typeof q.isTrue==='boolean'&&typeof q.aiReasoning==='string'&&q.aiReasoning.trim().length>0&&q.aiReasoning.length<=500)&&new Set(value.map(q=>q.text.trim().toLowerCase())).size===10;
}
export function examplePracticeRound() {
  const probabilities=[20,20,20,20,20,80,80,80,80,80];
  const outcomes=[true,false,false,false,false,true,true,true,false,false];
  const pool=[...BANK];
  return probabilities.map((confidence,i)=>{
    const idx=pool.findIndex(q=>q.isTrue===outcomes[i]);
    const q=pool.splice(idx,1)[0];
    return {question:q, probability:confidence};
  });
}

export function exampleRound() {
  return examplePracticeRound().map(({question:q,probability:confidence})=>({id:q.id,domain:q.domain,text:q.text,confidence,reasoning:'',actual:q.isTrue,origin:'built-in',suggested:q.isTrue,source:'Built-in answer key',explanation:q.explanation}));
}
