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
              I'm going to flip a fair coin.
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
              Adjust the winning amount until you feel the gamble is barely acceptable to you.
            </p>
            <input 
              type="range" 
              min="50" 
              max="200" 
              step="5"
              value={winAmount}
              onChange={(e) => setWinAmount(parseInt(e.target.value))}
              className="w-full accent-text-ink"
            />
            <div className="flex justify-between text-sm font-accent text-text-ink/50">
              <span>$50</span>
              <span>$200</span>
            </div>
          </div>

          <button 
            onClick={() => setStep('result')}
            className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors"
          >
            Lock in my choice
          </button>
        </motion.div>
      )}

      {step === 'result' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-12"
        >
          <div className="text-center space-y-4">
            <h2 className="font-display text-4xl md:text-5xl">The Ratio</h2>
            <p className="text-xl">To risk losing <strong>${loseAmount}</strong>, you required a potential gain of <strong>${winAmount}</strong>.</p>
            <p className="text-3xl font-display mt-4">Your Loss Aversion Ratio: {(winAmount / loseAmount).toFixed(1)}x</p>
          </div>

          <div className="bg-white p-8 border border-text-ink/10 rounded-2xl shadow-sm space-y-8">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2 font-medium">
                  <span>Rational Expected Value (1.0x)</span>
                  <span>$50</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-text-ink/20 w-[25%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2 font-medium">
                  <span>Typical Human Average (~2.0x)</span>
                  <span>$100</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-text-ink/60 w-[50%]" />
                </div>
              </div>
              <div className="pt-4 border-t border-text-ink/10">
                <div className="flex justify-between mb-2 font-bold text-blue-600">
                  <span>Your Requirement ({(winAmount / loseAmount).toFixed(1)}x)</span>
                  <span>${winAmount}</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${(winAmount / 200) * 100}%` }} />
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
            <h2 className="font-display text-3xl mb-4">Losses Loom Larger Than Gains</h2>
            <p className="text-lg leading-relaxed mb-4">
              Evolutionarily, a loss (losing your food) was much more threatening to survival than a gain (getting extra food) was beneficial.
            </p>
            <p className="text-lg leading-relaxed">
              As a result, our brains are wired to feel the pain of a loss about <strong>twice as intensely</strong> as the pleasure of an equivalent gain. This makes us reject mathematically favorable gambles.
            </p>
          </div>

          <div className="pt-8 border-t border-text-ink/10">
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Countermeasure</h3>
            <h2 className="font-display text-2xl mb-4">Broaden the Frame</h2>
            <p className="text-lg leading-relaxed">
              Instead of looking at a single gamble, ask yourself: "If I played this game 100 times, would I come out ahead?" By zooming out and looking at a portfolio of decisions, you reduce the emotional sting of a single loss.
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
