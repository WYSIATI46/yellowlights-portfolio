import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { isCandidate } from './triage.mjs';
import { ArrowRight, Plus, X, Target, AlertTriangle, CheckCircle2 } from 'lucide-react';

type Rating = 1 | 2 | 3;

interface DecisionNode {
  id: string;
  text: string;
  predictiveValidity: Rating | null;
  actionability: Rating | null;
  availabilityBias: Rating | null;
  isSignal?: boolean;
}

export default function App() {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [decisionTopic, setDecisionTopic] = useState('');
  const [items, setItems] = useState<DecisionNode[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [gap, setGap] = useState('');
  const [trigger, setTrigger] = useState('');

  // Subjective triage, not measured predictive performance. Never discard constraints solely on this basis.
  const scoredItems = useMemo(() => items.map(item => ({
    ...item,
    isSignal: isCandidate(item)
  })), [items]);

  const handleAddItem = () => {
    if (!inputValue.trim()) return;
    setItems([...items, {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      predictiveValidity: null,
      actionability: null,
      availabilityBias: null
    }]);
    setInputValue('');
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const updateCurrentItem = (field: keyof DecisionNode, value: Rating) => {
    const newItems = [...items];
    newItems[currentIndex] = { ...newItems[currentIndex], [field]: value };
    setItems(newItems);
  };

  const currentItem = items[currentIndex];
  const isCurrentComplete = currentItem?.predictiveValidity && currentItem?.actionability && currentItem?.availabilityBias;

  const handleNextItem = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      setStep(3);
    }
  };

  const resetApp = () => {
    setStep(0);
    setDecisionTopic('');
    setItems([]);
    setInputValue('');
    setCurrentIndex(0);
    setGap('');
    setTrigger('');
  };

  return (
    <div className="min-h-screen bg-warm text-ink font-sans p-6 md:p-12 flex flex-col overflow-x-hidden">      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4">
        <h1 className="font-display text-3xl md:text-4xl tracking-tight">Signal vs. Noise</h1>
        {step > 0 && (
          <div className="font-accent text-sm uppercase tracking-widest opacity-50">
            Phase {step} of 4
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col max-w-5xl mx-auto w-full">
        
        {/* STEP 0: INTRO LANDING PAGE */}
        {step === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto w-full">
            <div className="bg-white border border-ink/10 p-8 md:p-10 shadow-sm rounded-3xl mb-8">
              <h2 className="font-display text-3xl md:text-4xl mb-6">Welcome to Signal vs. Noise</h2>
              <div className="space-y-5 font-sans text-ink/80 leading-relaxed">
                <p>
                  <strong className="text-ink font-semibold">What is this?</strong> A decision simplification tool that helps you cut through information overload by organizing potentially useful evidence and less relevant information.
                </p>
                <p>
                  <strong className="text-ink font-semibold">How it works:</strong> Describe your decision and list all the factors you're considering. You'll then rate each input on estimated predictive relevance, actionability, and potential availability bias.
                </p>
                <p>
                  <strong className="text-ink font-semibold">The Goal:</strong> Identify which inputs merit attention and which need more evidence. Your ratings are judgments, not a statistical test. Retain mandatory constraints and serious risks even if they score poorly.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setStep(1)}
                className="bg-ink text-warm px-10 py-4 font-accent uppercase tracking-widest hover:bg-ink/90 transition-all shadow-lg hover:-translate-y-1 flex items-center gap-2"
              >
                Begin <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 1: BRAIN DUMP */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto w-full">
            <h2 className="font-display text-4xl md:text-5xl mb-8 text-balance">What decision are you making?</h2>
            <input
              type="text"
              value={decisionTopic}
              onChange={e => setDecisionTopic(e.target.value)}
              placeholder="e.g., Should I take the new job offer?"
              className="w-full text-xl md:text-2xl bg-transparent border-b-2 border-ink/20 focus:border-ink outline-none py-4 mb-16 font-sans transition-colors"
            />

            <h3 className="font-accent text-lg uppercase tracking-widest mb-6 opacity-50">List your inputs (factors, data, anxieties)</h3>
            
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <input
                type="text"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddItem()}
                placeholder="Add an input, factor, or anxiety..."
                className="flex-grow bg-white border border-ink/20 px-6 py-4 font-sans focus:border-ink outline-none shadow-sm"
              />
              <button
                onClick={handleAddItem}
                className="bg-ink text-warm px-8 py-4 font-accent uppercase tracking-widest hover:bg-ink/80 transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={20} /> Add
              </button>
            </div>

            <div className="space-y-3 mb-12">
              <AnimatePresence>
                {items.map(item => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex justify-between items-center bg-white border border-ink/10 p-4 shadow-sm"
                  >
                    <span className="font-sans text-lg">{item.text}</span>
                    <button onClick={() => handleRemoveItem(item.id)} className="opacity-40 hover:opacity-100 transition-opacity">
                      <X size={20} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setStep(2)}
                disabled={items.length < 3 || !decisionTopic.trim()}
                className={`px-8 py-4 font-accent uppercase tracking-widest transition-all flex items-center gap-2
                  ${items.length >= 3 && decisionTopic.trim() 
                    ? 'bg-ink text-warm hover:bg-ink/90 shadow-lg hover:-translate-y-1' 
                    : 'bg-ink/10 text-ink/40 cursor-not-allowed'}`}
              >
                Next: Interrogation <ArrowRight size={20} />
              </button>
            </div>
            {items.length > 0 && items.length < 3 && (
              <p className="text-right mt-4 font-accent text-sm opacity-50">Add at least {3 - items.length} more inputs to continue.</p>
            )}
          </motion.div>
        )}

        {/* STEP 2: INTERROGATION */}
        {step === 2 && currentItem && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-2xl mx-auto w-full">
            <div className="flex justify-between items-center mb-12">
              <div className="font-accent text-sm uppercase tracking-widest opacity-50">
                Input {currentIndex + 1} of {items.length}
              </div>
              <div className="flex gap-1">
                {items.map((_, i) => (
                  <div key={i} className={`h-1 w-6 md:w-8 transition-colors ${i <= currentIndex ? 'bg-ink' : 'bg-ink/10'}`} />
                ))}
              </div>
            </div>

            <h2 className="font-display text-3xl md:text-5xl mb-12 text-center text-balance leading-tight">
              "{currentItem.text}"
            </h2>

            <div className="space-y-8 mb-12">
              <RatingRow
                title="Predictive relevance"
                description="How strong is the evidence that this predicts the outcome that matters?"
                value={currentItem.predictiveValidity}
                onChange={(val: Rating) => updateCurrentItem('predictiveValidity', val)}
                tooltips={{
                  1: "Weak evidence, or not yet established.",
                  2: "Somewhat predicts the outcome, but with uncertainty.",
                  3: "Strong supporting evidence for predicting the outcome."
                }}
              />
              <RatingRow
                title="Actionability"
                description="Does this change what you would do, or just add complexity?"
                value={currentItem.actionability}
                onChange={(val: Rating) => updateCurrentItem('actionability', val)}
                tooltips={{
                  1: "Unlikely to change the decision.",
                  2: "Could change the decision in some circumstances.",
                  3: "Likely to change the choice or next action if it changes."
                }}
              />
              <RatingRow
                title="Availability Bias"
                description="Are you weighting this because it's prominent/recent/emotional?"
                value={currentItem.availabilityBias}
                onChange={(val: Rating) => updateCurrentItem('availabilityBias', val)}
                tooltips={{
                  1: "Based on objective data or long-term trends, not recent events.",
                  2: "Somewhat influenced by recent news or prominent examples.",
                  3: "Highly emotional, recent, or vivid, but maybe not statistically significant."
                }}
              />
            </div>

            <div className="flex justify-between gap-4">
              <button onClick={() => currentIndex > 0 ? setCurrentIndex(i => i - 1) : setStep(1)} className="px-5 py-3 border border-ink/20 hover:bg-white">Back</button>
              <button
                onClick={handleNextItem}
                disabled={!isCurrentComplete}
                className={`px-8 py-4 font-accent uppercase tracking-widest transition-all flex items-center gap-2
                  ${isCurrentComplete 
                    ? 'bg-ink text-warm hover:bg-ink/90 shadow-lg hover:-translate-y-1' 
                    : 'bg-ink/10 text-ink/40 cursor-not-allowed'}`}
              >
                {currentIndex < items.length - 1 ? 'Next Input' : 'Generate Map'} <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3 & 4: SIGNAL MAP & REVEAL */}
        {(step === 3 || step === 4) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col w-full">
            <div className="text-center mb-8">
              <h2 className="font-display text-3xl md:text-4xl mb-2">{decisionTopic}</h2>
              <p className="font-accent text-sm uppercase tracking-widest opacity-50">
                {step === 3 ? 'The Signal Map' : 'Decision Input Shortlist'}
              </p>
            </div>

            <p className="text-center text-sm text-ink/80 max-w-2xl mx-auto mb-6">
              Your ratings organize the inputs, not establish statistical signal. Candidates have both predictive relevance and actionability rated medium or high. Vividness is a separate caution, not proof of noise.
            </p>
            <div className="overflow-x-auto pb-2">
              <table className="w-full min-w-[540px] table-fixed border-collapse text-left">
                <caption className="text-center text-sm font-accent mb-2">Actionability (could change the decision) →</caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-28 p-2 text-xs font-medium">Predictive relevance</th>
                    {['Low','Medium','High'].map(label => <th scope="col" key={label} className="p-2 text-center text-sm font-medium">{label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {([3,2,1] as Rating[]).map(pv => (
                    <tr key={pv}>
                      <th scope="row" className="p-2 text-xs font-medium align-top">{pv === 3 ? 'High' : pv === 2 ? 'Medium' : 'Low'}</th>
                      {([1,2,3] as Rating[]).map(act => (
                        <td key={act} className="p-2 border border-ink/15 bg-white/60 align-top h-28">
                          <div className="space-y-2">
                            {scoredItems.filter(item => item.predictiveValidity === pv && item.actionability === act).map(item => (
                              <div key={item.id} className={`break-words rounded-lg p-3 text-sm border ${item.isSignal && step === 4 ? 'bg-ink text-warm border-ink' : 'bg-warm text-ink border-ink/20'} ${item.availabilityBias === 3 ? 'border-2 border-dashed' : ''}`}>
                                <div className="font-medium">{item.text}</div>
                                {item.availabilityBias === 3 && <div className="mt-1 text-xs">Check vividness / recency</div>}
                                {step === 4 && <div className="mt-1 text-xs">{item.isSignal ? 'Candidate' : 'Review relevance or evidence'}</div>}
                              </div>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {step === 4 && <div className="rounded-xl border border-ink/10 bg-white px-5 py-4 mt-4">
              <h3 className="font-medium">Review before acting</h3>
              <p className="text-sm mt-1">{scoredItems.filter(item => item.isSignal).length} of {scoredItems.length} inputs meet this illustrative rule. Verify evidence and retain mandatory constraints or serious risks; low-rated inputs may still matter.</p>
            </div>}

            {/* Step 3 Action */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mt-8">
                <button
                  onClick={() => setStep(4)}
                  className="bg-ink text-warm px-10 py-5 font-display text-2xl tracking-wide hover:bg-ink/90 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 flex items-center gap-3"
                >
                  <Target size={28} />
                  Review candidate inputs
                </button>
              </motion.div>
            )}

            {/* Step 4 Reveal Panel */}
            <AnimatePresence>
              {step === 4 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full relative z-30 mt-8"
                >
                  <div className="bg-white border border-ink/10 p-8 shadow-xl flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                      <AlertTriangle size={20} className="opacity-50" />
                      <h4 className="font-accent text-sm uppercase tracking-widest opacity-50">Gap Check</h4>
                    </div>
                    <p className="font-sans font-medium mb-6 text-lg">
                      What missing evidence, constraints or risks could change your decision? Is it worth obtaining that information?
                    </p>
                    <textarea 
                      className="w-full bg-transparent border-b-2 border-ink/20 focus:border-ink outline-none resize-none py-2 mt-auto font-sans" 
                      rows={2} 
                      value={gap} onChange={e => setGap(e.target.value)} aria-label="Missing evidence" placeholder="e.g., I need to confirm the Q3 budget..." 
                    />
                  </div>

                  <div className="bg-ink text-warm p-8 shadow-xl flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                      <CheckCircle2 size={20} className="text-warm/50" />
                      <h4 className="font-accent text-sm uppercase tracking-widest text-warm/50">Decision Trigger</h4>
                    </div>
                    <p className="font-sans font-medium mb-6 text-lg">
                      After checking evidence and constraints, my next step is:
                    </p>
                    <textarea 
                      className="w-full bg-transparent border-b-2 border-warm/20 focus:border-warm outline-none resize-none py-2 mt-auto text-warm placeholder:text-warm/30 font-sans" 
                      rows={2} 
                      value={trigger} onChange={e => setTrigger(e.target.value)} aria-label="Next step" placeholder="I will commit to..." 
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {(step === 3 || step === 4) && (
              <div className="flex justify-center gap-6 mt-16 mb-8">
                <button onClick={() => { setCurrentIndex(0); setStep(2); }} className="text-sm font-accent uppercase tracking-widest text-ink/80 hover:underline">Edit ratings</button>
                <button onClick={resetApp} className="text-sm font-accent uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">
                  Start Over
                </button>
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}

// Helper Component for Interrogation Step
interface RatingRowProps {
  title: string;
  description: string;
  value: Rating | null;
  onChange: (val: Rating) => void;
  tooltips: {
    1: string;
    2: string;
    3: string;
  };
}

const RatingRow = ({ title, description, value, onChange, tooltips }: RatingRowProps) => (
  <div className="border-t border-ink/10 pt-6">
    <div className="mb-4">
      <h3 className="font-accent text-lg font-medium">{title}</h3>
      <p className="text-sm opacity-60 font-sans">{description}</p>
    </div>
    <div className="grid grid-cols-3 gap-3 md:gap-4">
      {([1, 2, 3] as Rating[]).map(level => (
        <div key={level} className="relative group">
          <button
            onClick={() => onChange(level)}
            className={`w-full py-4 border transition-all font-accent text-xs md:text-sm uppercase tracking-wider
              ${value === level 
                ? 'bg-ink text-warm border-ink shadow-md scale-[1.02]' 
                : 'border-ink/20 hover:border-ink/50 bg-white/50 hover:bg-white'}
            `}
          >
            {level === 1 ? 'Low' : level === 2 ? 'Medium' : 'High'}
          </button>
          
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-ink text-warm text-xs font-sans rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 pointer-events-none text-center shadow-lg">
            {tooltips[level as Rating]}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-ink"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
