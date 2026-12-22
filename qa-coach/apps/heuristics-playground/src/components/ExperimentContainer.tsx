import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { BiasId, GenericChoiceConfig } from '../types';
import { biases } from '../data/biases';
import { experimentConfigs } from '../data/experimentConfigs';
import { AnchoringExperiment } from './experiments/Anchoring';
import { FramingExperiment } from './experiments/Framing';
import { LossAversionExperiment } from './experiments/LossAversion';
import { GenericChoiceExperiment } from './experiments/GenericChoiceExperiment';
import { generateNextQuestion } from '../services/aiService';

interface Props {
  biasId: BiasId;
  onBack: () => void;
}

export const ExperimentContainer: React.FC<Props> = ({ biasId, onBack }) => {
  const [key, setKey] = useState(0);
  const [dynamicConfig, setDynamicConfig] = useState<GenericChoiceConfig | null>(null);
  const [isLoadingNext, setIsLoadingNext] = useState(false);
  const [aiError,setAiError] = useState('');

  const biasInfo = biases.find(b => b.id === biasId);

  const handleRestart = () => {
    setDynamicConfig(null);
    setAiError('');
    setKey(k => k + 1);
  };

  const handleNextQuestion = async () => {
    if (!biasInfo || isLoadingNext) return;
    setAiError('');
    setIsLoadingNext(true);
    try {
      const newConfig = await generateNextQuestion(biasInfo.name, biasInfo.shortDesc);
      setDynamicConfig(newConfig);
      setKey(k => k + 1);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI example unavailable. You can restart the built-in experiment.');
    } finally {
      setIsLoadingNext(false);
    }
  };

  const renderExperiment = () => {
    if (dynamicConfig) {
      return (
        <GenericChoiceExperiment 
          key={key} 
          config={dynamicConfig} 
          onNextQuestion={handleNextQuestion}
          isLoadingNext={isLoadingNext}
        />
      );
    }

    switch (biasId) {
      case 'anchoring': return <AnchoringExperiment key={key} onNextQuestion={handleNextQuestion} isLoadingNext={isLoadingNext} />;
      case 'framing': return <FramingExperiment key={key} onNextQuestion={handleNextQuestion} isLoadingNext={isLoadingNext} />;
      case 'loss-aversion': return <LossAversionExperiment key={key} onNextQuestion={handleNextQuestion} isLoadingNext={isLoadingNext} />;
      default: {
        const config = experimentConfigs[biasId];
        if (config) {
          return <GenericChoiceExperiment key={key} config={config} onNextQuestion={handleNextQuestion} isLoadingNext={isLoadingNext} />;
        }
        
        // Fallback just in case
        return (
          <div className="flex-1 flex items-center justify-center p-4 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl w-full space-y-6 bg-white p-8 md:p-12 border border-text-ink/10 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="flex justify-center mb-2">
                <span className="font-display text-6xl text-text-ink/20">{biasInfo?.symbol}</span>
              </div>
              <h2 className="font-display text-4xl">{biasInfo?.name}</h2>
              <p className="font-accent uppercase tracking-wider text-sm text-text-ink/50">{biasInfo?.category}</p>
              
              <div className="h-px bg-text-ink/10 w-full my-6" />
              
              <p className="text-xl leading-relaxed font-medium">
                {biasInfo?.shortDesc}
              </p>
              
              <div className="bg-bg-warm p-6 mt-8 border border-text-ink/10 text-left">
                <p className="text-xs font-accent text-text-ink/50 uppercase tracking-wider mb-2">
                  Status
                </p>
                <p className="text-sm text-text-ink/80">
                  🚧 The interactive experiment for this heuristic is currently under construction. Check back later to experience it firsthand!
                </p>
              </div>
              
              <div className="pt-4">
                <button 
                  onClick={onBack}
                  className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors"
                >
                  Return to Table
                </button>
              </div>
            </motion.div>
          </div>
        );
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="p-4 flex justify-between items-center border-b border-text-ink/10 bg-bg-warm/80 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 font-accent text-sm uppercase tracking-wider hover:opacity-70 transition-opacity"
        >
          <ArrowLeft size={16} /> Back to Table
        </button>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right">
            <h1 className="font-display text-xl leading-none">{biasInfo?.name}</h1>
            <p className="font-accent text-xs text-text-ink/50 uppercase tracking-wider">{biasInfo?.category}</p>
          </div>
          <button 
            onClick={handleRestart}
            className="flex items-center gap-2 font-accent text-sm uppercase tracking-wider hover:opacity-70 transition-opacity"
            title="Restart Experiment"
          >
            <RefreshCw size={16} /> Restart
          </button>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {aiError && <p role="alert" className="px-4 py-3 text-sm text-red-700 text-center">{aiError}</p>}
        <AnimatePresence mode="wait">
          {renderExperiment()}
        </AnimatePresence>
      </main>
    </div>
  );
};

