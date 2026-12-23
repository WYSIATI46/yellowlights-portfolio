import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

type Step = 'setup' | 'result' | 'mechanism';

export const LossAversionExperiment: React.FC<{
  onNextQuestion?: () => void;
  isLoadingNext?: boolean;
}> = ({ onNextQuestion, isLoadingNext }) => {
  const [step, setStep] = useState<Step>('setup');
  const [winAmount, setWinAmount] = useState(50);
  const [declined, setDeclined] = useState(false);
  const loseAmount = 50;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-3xl mx-auto w-full">
      {step === 'setup' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-12 text-center"
        >
          <div className="space-y-4">
            <h2 className="font-display text-4xl md:text-5xl">The Coin Flip</h2>
            <p className="text-xl md:text-2xl font-medium">
              Imagine a hypothetical fair coin gamble. No real money is involved.
            </p>
          </div>

          <div className="bg-white p-8 border border-text-ink/20 rounded-2xl shadow-sm max-w-md mx-auto space-y-6">
            <div className="flex justify-between items-center text-2xl">
              <span className="font-accent text-red-600">If Tails:</span>
              <span className="font-display">You lose ${loseAmount}</span>
            </div>
            <div className="h-px bg-text-ink/10 w-full" />
            <div className="flex justify-between items-center text-2xl">
              <span className="font-accent text-green-600">If Heads:</span>
              <span className="font-display">You win ${winAmount}</span>
            </div>
          </div>

          <div className="space-y-6 max-w-md mx-auto">
            <p className="text-lg font-medium">
              Adjust the potential gain to the smallest amount at which you would accept this hypothetical gamble.
            </p>
            <input 
              type="range" 
              min="0" aria-label="Minimum acceptable gain in dollars" 
              max="200" 
              step="5"
              value={winAmount}
              onChange={(e) => setWinAmount(parseInt(e.target.value))}
              className="w-full accent-text-ink"
            />
            <div className="flex justify-between text-sm font-accent text-text-ink/50">
              <span>$0</span>
              <span>$200</span>
            </div>
          </div>

          <button 
            onClick={() => {setDeclined(false);setStep('result');}}
            className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors"
          >
            Lock in my choice
          </button>
          <button onClick={()=>{setDeclined(true);setStep("result");}} className="block mx-auto underline text-sm">I would not accept at any shown amount</button>
        </motion.div>
      )}

      {step === 'result' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-12"
        >
          <div className="text-center space-y-4">
            <h2 className="font-display text-4xl md:text-5xl">The Tradeoff</h2>
            {declined ? <p className="text-xl">You would not accept this gamble even for a gain of $200. We cannot estimate a threshold from that response.</p> : <>
              <p className="text-xl">You chose a possible gain of <strong>${winAmount}</strong> to risk losing <strong>${loseAmount}</strong>.</p>
              <p className="text-3xl font-display mt-4">Gain-to-loss ratio: {(winAmount / loseAmount).toFixed(1)} : 1</p>
              <p className="text-xl">Expected monetary outcome: {((winAmount-loseAmount)/2).toLocaleString('en-US',{style:'currency',currency:'USD'})}</p>
            </>}
          </div>

          <div className="bg-white p-8 border border-text-ink/10 rounded-2xl shadow-sm space-y-8">
            <p className="text-lg font-medium">A $50 gain against a $50 loss at equal probabilities has zero expected monetary value. That is a mathematical benchmark, not a requirement for a rational choice.</p>
            {!declined && <div className="space-y-3">
              <div className="flex justify-between font-medium"><span>Break-even gain</span><span>$50</span></div>
              <div className="h-4 bg-accent-gray rounded-full overflow-hidden"><div className="h-full bg-text-ink/40 w-[25%]" /></div>
              <div className="flex justify-between font-medium"><span>Your required gain</span><span>${winAmount}</span></div>
              <div className="h-4 bg-accent-gray rounded-full overflow-hidden"><div className="h-full bg-blue-600" style={{width:`${winAmount/200*100}%`}} /></div>
              <div className="flex justify-between text-xs text-text-ink/70"><span>$0</span><span>$200</span></div>
            </div>}
            <p className="text-sm text-text-ink/70">The ratio describes this hypothetical response. It is not a measured loss-aversion coefficient or a finding about your personality. Risk preference, financial circumstances and the task can all matter.</p>
          </div>

          <div className="text-center">
            <button onClick={() => setStep('mechanism')} className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors">
              Explore the mechanism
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
            <h2 className="font-display text-3xl mb-4">Losses Loom Larger Than Gains</h2>
            <p className="text-lg leading-relaxed mb-4">
              Loss aversion describes the possibility that equal-sized losses and gains have different subjective values relative to a reference point.
            </p>
            <p className="text-lg leading-relaxed">
              Empirical estimates differ across studies, tasks and models. A single hypothetical gamble cannot isolate loss aversion from other components of risk preference. <a className="underline" href="https://doi.org/10.1016/j.joep.2024.102740" target="_blank" rel="noreferrer">Research context: Walasek and colleagues (2024).</a>
            </p>
          </div>

          <div className="pt-8 border-t border-text-ink/10">
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Countermeasure</h3>
            <h2 className="font-display text-2xl mb-4">Broaden the Frame</h2>
            <p className="text-lg leading-relaxed">
              Distinguish expected monetary value from your tolerance for downside risk. Consider repeated outcomes only when the setting is genuinely repeatable, and ask whether a loss would be affordable.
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
