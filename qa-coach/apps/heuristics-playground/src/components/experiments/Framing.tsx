import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

type Step = 'setup' | 'result' | 'mechanism';

export const FramingExperiment: React.FC<{
  onNextQuestion?: () => void;
  isLoadingNext?: boolean;
}> = ({ onNextQuestion, isLoadingNext }) => {
  const [step, setStep] = useState<Step>('setup');
  const [condition] = useState<'gain' | 'loss'>(Math.random() > 0.5 ? 'gain' : 'loss');
  const [choice, setChoice] = useState<'certain' | 'risky' | null>(null);

  const handleChoice = (selected: 'certain' | 'risky') => {
    setChoice(selected);
    setStep('result');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-3xl mx-auto w-full">
      {step === 'setup' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-8"
        >
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl mb-6">A Public Health Crisis</h2>
            <p className="text-xl md:text-2xl font-medium leading-relaxed">
              Imagine that your country is preparing for the outbreak of an unusual disease, which is expected to kill 600 people. Two alternative programs to combat the disease have been proposed.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <button 
              onClick={() => handleChoice('certain')}
              className="p-8 bg-white border border-text-ink/20 hover:border-text-ink hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] transition-all text-left group"
            >
              <h3 className="font-accent uppercase tracking-wider text-sm mb-4 text-text-ink/50 group-hover:text-text-ink">Program A</h3>
              <p className="text-xl font-medium">
                {condition === 'gain' 
                  ? "200 people will be saved." 
                  : "400 people will die."}
              </p>
            </button>

            <button 
              onClick={() => handleChoice('risky')}
              className="p-8 bg-white border border-text-ink/20 hover:border-text-ink hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] transition-all text-left group"
            >
              <h3 className="font-accent uppercase tracking-wider text-sm mb-4 text-text-ink/50 group-hover:text-text-ink">Program B</h3>
              <p className="text-xl font-medium">
                {condition === 'gain'
                  ? "1/3 probability that 600 people will be saved, and 2/3 probability that no people will be saved."
                  : "1/3 probability that nobody will die, and 2/3 probability that 600 people will die."}
              </p>
            </button>
          </div>
        </motion.div>
      )}

      {step === 'result' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full space-y-12"
        >
          <div className="text-center space-y-4">
            <h2 className="font-display text-4xl md:text-5xl">The Illusion</h2>
            <p className="text-xl">You were given the <strong>{condition === 'gain' ? 'Gain' : 'Loss'} Frame</strong>.</p>
            <p className="text-xl">You chose the <strong>{choice === 'certain' ? 'Certain' : 'Risky'}</strong> option.</p>
          </div>

          <div className="bg-white p-8 border border-text-ink/10 rounded-2xl shadow-sm space-y-8">
            <p className="text-lg text-center font-medium">
              Each option has identical outcomes across the two frames. The certain option guarantees 200 survivors; the other offers a one-in-three chance of 600 survivors and otherwise none. Both have an expected value of 200 survivors.
            </p>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2 font-medium">
                  <span>Gain frame · Chose certainty (n=152)</span>
                  <span>72%</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-text-ink/80 w-[72%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2 font-medium">
                  <span>Loss frame · Chose certainty (n=155)</span>
                  <span>22%</span>
                </div>
                <div className="h-4 bg-accent-gray rounded-full overflow-hidden">
                  <div className="h-full bg-text-ink/40 w-[22%]" />
                </div>
              </div>
            </div>
            <p className="text-sm text-text-ink/70">Tversky &amp; Kahneman (1981), Problems 1 and 2, separate student samples. These are percentages from that study, not universal rates. Your single choice does not demonstrate a framing effect.</p>
            <a className="text-sm underline" href="https://doi.org/10.1126/science.7455683" target="_blank" rel="noreferrer">Read the original study</a>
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
            <h2 className="font-display text-3xl mb-4">Risk Aversion vs. Risk Seeking</h2>
            <p className="text-lg leading-relaxed mb-4">
              In this study, more people preferred certainty when the outcomes were described as <strong>gains</strong> (lives saved).
            </p>
            <p className="text-lg leading-relaxed">
              More participants chose the gamble when equivalent options were described as <strong>losses</strong> (deaths). Risk preferences can depend on the task, probabilities and reference point.
            </p>
          </div>

          <div className="pt-8 border-t border-text-ink/10">
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Countermeasure</h3>
            <h2 className="font-display text-2xl mb-4">Reframe the Problem</h2>
            <p className="text-lg leading-relaxed">
              Whenever you face a major decision, try translating it into the opposite frame. If it's presented as a gain, ask yourself what the equivalent loss is. If your choice changes despite identical consequences and probabilities, pause and examine what the wording changed in your interpretation.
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
