import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

type Step = 'setup' | 'estimate' | 'result' | 'mechanism';

export const AnchoringExperiment: React.FC<{
  onNextQuestion?: () => void;
  isLoadingNext?: boolean;
}> = ({ onNextQuestion, isLoadingNext }) => {
  const [step, setStep] = useState<Step>('setup');
  const [condition] = useState<'low' | 'high'>(Math.random() > 0.5 ? 'low' : 'high');
  const [estimate, setEstimate] = useState<string>('');
  const [userEstimate, setUserEstimate] = useState<number | null>(null);

  const anchor = condition === 'low' ? 9 : 140;

  const handleEstimateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(estimate);
    if (!isNaN(val)) {
      setUserEstimate(val);
      setStep('result');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-3xl mx-auto w-full">
      {step === 'setup' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-8"
        >
          <h2 className="font-display text-4xl md:text-5xl">Question 1</h2>
          <p className="text-xl md:text-2xl font-medium">
            Did Mahatma Gandhi die before or after the age of {anchor}?
          </p>
          <div className="flex justify-center gap-4">
            <button onClick={() => setStep('estimate')} className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors">Before</button>
            <button onClick={() => setStep('estimate')} className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors">After</button>
          </div>
        </motion.div>
      )}

      {step === 'estimate' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-8 w-full max-w-md"
        >
          <h2 className="font-display text-4xl md:text-5xl">Question 2</h2>
          <p className="text-xl md:text-2xl font-medium">
            How old was Mahatma Gandhi when he died?
          </p>
          <form onSubmit={handleEstimateSubmit} className="flex flex-col gap-4">
            <input 
              type="number" 
              value={estimate}
              onChange={(e) => setEstimate(e.target.value)}
              className="text-center text-4xl p-4 border-b-2 border-text-ink bg-transparent focus:outline-none font-display"
              placeholder="Age"
              autoFocus
            />
            <button type="submit" className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors mt-4">
              Submit Estimate
            </button>
          </form>
        </motion.div>
      )}

      {step === 'result' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-12"
        >
          <div className="text-center space-y-4">
            <h2 className="font-display text-4xl md:text-5xl">The Reveal</h2>
            <p className="text-xl">You were shown an anchor of <strong>{anchor}</strong>.</p>
            <p className="text-2xl">Your estimate: <strong>{userEstimate}</strong></p>
            <p className="text-2xl">Actual age: <strong>78</strong></p>
          </div>

          <div className="bg-white p-8 border border-text-ink/10 rounded-2xl shadow-sm">
            <h3 className="font-accent uppercase tracking-wider text-sm mb-6 text-center">Research Averages</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2 font-medium">
                  <span>Low Anchor (9) Group</span>
                  <span>Avg: 50</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-text-ink/40 w-[50%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2 font-medium">
                  <span>High Anchor (140) Group</span>
                  <span>Avg: 67</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-text-ink/80 w-[67%]" />
                </div>
              </div>
              <div className="pt-4 border-t border-text-ink/10">
                <div className="flex justify-between mb-2 font-bold text-blue-600">
                  <span>Your Estimate</span>
                  <span>{userEstimate}</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden relative">
                  <div 
                    className="absolute top-0 bottom-0 w-1 bg-blue-600" 
                    style={{ left: `${Math.min(100, Math.max(0, (userEstimate || 0)))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button onClick={() => setStep('mechanism')} className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors">
              Why did this happen?
            </button>
          </div>
        </motion.div>
      )}

      {step === 'mechanism' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl space-y-8 bg-white p-8 md:p-12 border border-text-ink/10 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
        >
          <div>
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Mechanism</h3>
            <h2 className="font-display text-3xl mb-4">Anchoring & Adjustment</h2>
            <p className="text-lg leading-relaxed mb-4">
              When making an estimate, we start with an initial value (the anchor) and adjust away from it. However, these adjustments are usually insufficient.
            </p>
            <p className="text-lg leading-relaxed">
              Even when the anchor is obviously arbitrary or extreme (like 140 years old), it primes our memory to search for information consistent with that number, pulling our final estimate toward it.
            </p>
          </div>

          <div className="pt-8 border-t border-text-ink/10">
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Countermeasure</h3>
            <h2 className="font-display text-2xl mb-4">Consider the Opposite</h2>
            <p className="text-lg leading-relaxed">
              To break an anchor, actively think of reasons why the anchor might be wrong. By forcing your brain to retrieve counter-evidence, you weaken the anchor's gravitational pull.
            </p>
          </div>
          
          {onNextQuestion && (
            <div className="pt-8 border-t border-text-ink/10 flex justify-end">
              <button 
                onClick={onNextQuestion}
                disabled={isLoadingNext}
                className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isLoadingNext ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Next Question'
                )}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
