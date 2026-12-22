import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scenario } from '../data/scenarios';
import { X, ShieldAlert } from 'lucide-react';

interface ScenarioPlayerProps {
  key?: string;
  scenario: Scenario;
  isReplay: boolean;
  onComplete: (choices: Record<string, string>) => void;
  onExit: () => void;
}

export function ScenarioPlayer({ scenario, isReplay, onComplete, onExit }: ScenarioPlayerProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);

  const availableStrategies = useMemo(() => {
    return Array.from(new Set(
      scenario.steps
        .map(s => s.debiasingIntervention?.split(':')[0])
        .filter(Boolean)
    )) as string[];
  }, [scenario]);

  if (isReplay && !selectedStrategy) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-bg-warm z-50 flex flex-col"
      >
        <header className="flex items-center justify-between p-6 border-b border-text-ink/10 bg-white/50 backdrop-blur-sm">
          <div className="font-accent text-sm uppercase tracking-widest font-medium">
            {scenario.title} <span className="text-text-ink/40 mx-2">/</span> Strategy Selection
          </div>
          <button onClick={onExit} className="p-2 hover:bg-text-ink/5 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </header>
        <div className="flex-grow flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-5xl"
          >
            <div className="mb-12 text-center">
              <h2 className="font-display text-5xl md:text-6xl mb-6 leading-tight">Choose Your Countermeasure</h2>
              <p className="font-sans text-xl text-text-ink/80 max-w-2xl mx-auto text-balance">
                Select a debiasing strategy to apply during this replay. We will inject a prompt at the exact moment this strategy is most effective.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableStrategies.map((strategy, idx) => (
                <motion.button
                  key={strategy}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedStrategy(strategy)}
                  className="p-6 bg-white border-2 border-text-ink rounded-xl shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] transition-all text-left flex flex-col h-full"
                >
                  <ShieldAlert className="w-8 h-8 text-text-ink mb-4" />
                  <span className="font-accent font-bold uppercase tracking-widest text-sm mb-2">{strategy}</span>
                  <span className="font-sans text-sm text-text-ink/70">Apply this cognitive countermeasure during the scenario.</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  const step = scenario.steps[currentStepIndex];
  const isActiveStrategy = isReplay && selectedStrategy && step.debiasingIntervention?.startsWith(selectedStrategy);
  const interventionText = step.debiasingIntervention?.replace(`${selectedStrategy}:`, '').trim();

  const handleOptionSelect = (optionId: string) => {
    const newChoices = { ...choices, [step.id]: optionId };
    setChoices(newChoices);

    if (currentStepIndex < scenario.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      onComplete(newChoices);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-bg-warm z-50 flex flex-col"
    >
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-text-ink/10 bg-white/50 backdrop-blur-sm">
        <div className="font-accent text-sm uppercase tracking-widest font-medium">
          {scenario.title} <span className="text-text-ink/40 mx-2">/</span> Step {currentStepIndex + 1} of {scenario.steps.length}
          {isReplay && <span className="ml-4 bg-text-ink text-white px-2 py-1 rounded text-xs">REPLAY: {selectedStrategy}</span>}
        </div>
        <button onClick={onExit} className="p-2 hover:bg-text-ink/5 rounded-full transition-colors">
          <X className="w-6 h-6" />
        </button>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-text-ink/10">
        <motion.div 
          className="h-full bg-text-ink"
          initial={{ width: `${(currentStepIndex / scenario.steps.length) * 100}%` }}
          animate={{ width: `${((currentStepIndex + 1) / scenario.steps.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="flex-grow flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div 
            key={step.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-3xl"
          >
            {/* Debiasing Intervention in Replay Mode */}
            {isActiveStrategy && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-8 bg-white border-2 border-text-ink p-6 rounded-xl shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]"
              >
                <div className="font-accent text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> {selectedStrategy} Active
                </div>
                <p className="font-sans text-lg font-medium">{interventionText}</p>
              </motion.div>
            )}

            <h2 className="font-display text-4xl md:text-5xl mb-6 leading-tight">{step.title}</h2>
            <p className="font-sans text-xl md:text-2xl leading-relaxed text-text-ink/80 mb-12 text-balance">
              {step.context}
            </p>

            {/* Options */}
            <div className="flex flex-col gap-4">
              {step.options.map((option, idx) => (
                <motion.button
                  key={option.id}
                  whileHover={{ scale: 1.01, x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleOptionSelect(option.id)}
                  className="text-left w-full p-6 md:p-8 bg-white border border-text-ink/20 rounded-2xl hover:border-text-ink hover:shadow-md transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="font-accent text-sm text-text-ink/40 mt-1">{String.fromCharCode(65 + idx)}</div>
                    <div className="font-sans text-lg md:text-xl font-medium group-hover:text-text-ink transition-colors">{option.text}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
