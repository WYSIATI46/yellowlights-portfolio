import React from 'react';
import { Brain } from 'lucide-react';

interface Props {
  onBegin: () => void;
}

export const LandingPage: React.FC<Props> = ({ onBegin }) => {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 min-h-screen flex flex-col justify-center">
      <div className="mb-8 flex items-center gap-3">
        <Brain className="w-8 h-8" />
        <h1 className="font-display text-3xl font-bold">Heuristics Playground</h1>
      </div>

      <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-text-ink/5">
        <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">Welcome to Heuristics Playground</h2>
        
        <div className="space-y-6 text-text-ink/80 leading-relaxed mb-10">
          <p>
            <strong className="text-text-ink font-bold">What is this?</strong> An interactive sandbox for exploring judgment and decision-making. Heuristics can be useful shortcuts; cognitive biases describe systematic judgment patterns that may be misleading in some contexts.
          </p>
          
          <p>
            <strong className="text-text-ink font-bold">How it works:</strong> Click on any of the heuristic cards to start an interactive experiment. You'll be presented with a scenario and asked to make a choice.
          </p>
          
          <p>
            <strong className="text-text-ink font-bold">The Goal:</strong> Explore common mechanisms and ways to check your reasoning. These exercises are educational illustrations, not diagnostic tests.
          </p>
        </div>

        <button 
          onClick={onBegin}
          className="px-8 py-3 bg-text-ink text-bg-warm rounded-full font-accent uppercase tracking-wider hover:bg-text-ink/80 transition-colors"
        >
          Begin
        </button>
      </div>
    </div>
  );
};
