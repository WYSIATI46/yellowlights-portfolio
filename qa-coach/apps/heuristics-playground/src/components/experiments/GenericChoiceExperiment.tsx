import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GenericChoiceConfig } from '../../types';
import { Loader2 } from 'lucide-react';

export const GenericChoiceExperiment: React.FC<{ 
  config: GenericChoiceConfig;
  onNextQuestion?: () => void;
  isLoadingNext?: boolean;
}> = ({ config, onNextQuestion, isLoadingNext }) => {
  const [step, setStep] = useState<'setup' | 'result' | 'mechanism'>('setup');
  const [choice, setChoice] = useState<string | null>(null);

  const handleChoice = (id: string) => {
    setChoice(id);
    setStep('result');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-3xl mx-auto w-full">
      {step === 'setup' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-8 text-center">
          <p className="text-sm text-text-ink/70">{config.source==='ai-illustration' ? 'AI-generated fictional example' : 'Illustrative scenario'}</p>
          <h2 className="font-display text-4xl md:text-5xl mb-6">{config.setupTitle}</h2>
          <p className="text-xl md:text-2xl font-medium leading-relaxed mb-8">{config.setupText}</p>
          <div className="flex flex-col gap-4 max-w-md mx-auto">
            {config.options.map(opt => (
              <button 
                key={opt.id}
                onClick={() => handleChoice(opt.id)}
                className="p-4 bg-white border border-text-ink/20 hover:border-text-ink hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] transition-all text-lg font-medium"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {step === 'result' && choice && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-12">
          <div className="text-center space-y-4">
            <h2 className="font-display text-4xl md:text-5xl">{config.resultTitle}</h2>
            <p className="text-xl font-medium">{config.resultText(choice)}</p>
          </div>

          <div className="bg-white p-6 border border-text-ink/10 rounded-2xl">
            <p className="font-medium">Your response: {config.options.find(o=>o.id===choice)?.label}</p>
            <p className="text-sm mt-3 text-text-ink/70">This exercise does not measure your bias or compare you with a research sample.</p>
          </div>

          <div className="text-center">
            <button onClick={() => setStep('mechanism')} className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors">
              Explore the mechanism
            </button>
          </div>
        </motion.div>
      )}

      {step === 'mechanism' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl space-y-8 bg-white p-8 md:p-12 border border-text-ink/10 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]">
          <div>
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Mechanism</h3>
            <h2 className="font-display text-3xl mb-4">{config.mechanismTitle}</h2>
            <p className="text-lg leading-relaxed">{config.mechanismText}</p>
            {config.reference && <a href={config.reference.url} target="_blank" rel="noreferrer" className="text-sm underline mt-3 inline-block">{config.reference.label}</a>}
          </div>
          <div className="pt-8 border-t border-text-ink/10">
            <h3 className="font-accent uppercase tracking-wider text-sm text-text-ink/50 mb-2">The Countermeasure</h3>
            <h2 className="font-display text-2xl mb-4">{config.countermeasureTitle}</h2>
            <p className="text-lg leading-relaxed">{config.countermeasureText}</p>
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
                  'Next AI Example'
                )}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

