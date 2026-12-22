import { useState } from 'react';
import { motion } from 'motion/react';
import { callAI } from '../aiClient';
import { biases } from '../data/biases';
import { Scenario } from '../data/scenarios';
import { Loader2, ArrowLeft, Sparkles } from 'lucide-react';

interface CustomScenarioBuilderProps {
  key?: string;
  onGenerated: (scenario: Scenario) => void;
  onCancel: () => void;
}

export function CustomScenarioBuilder({ onGenerated, onCancel }: CustomScenarioBuilderProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    
    setIsGenerating(true);
    setError(null);

    try {
      const result = await callAI<{title:string;domain:string;description:string;revealText:string;steps:{title:string;context:string;debiasingIntervention:string;options:{text:string;bias:string}[]}[]}>('bias-lab.scenario',{situation:prompt});
      if (!Array.isArray(result.steps)||result.steps.length!==3||!result.steps.every(step=>Array.isArray(step.options)&&step.options.length===4&&step.options.every(o=>typeof o.text==='string'&&(o.bias==='none'||Object.hasOwn(biases,o.bias))))) throw new Error('AI returned an incomplete scenario.');
      const steps=result.steps.map((step,i)=>({id:'step-'+(i+1),title:step.title,context:step.context,debiasingIntervention:step.debiasingIntervention,options:step.options.map((o,j)=>({id:'opt-'+(j+1),text:o.text,...(o.bias==='none'?{}:{biasTriggered:o.bias})}))}));
      const embeddedBiases=Array.from(new Set(steps.flatMap(step=>step.options.flatMap(o=>o.biasTriggered?[o.biasTriggered]:[]))));
      const scenarioData: Scenario={id:'custom-scenario',title:result.title,domain:result.domain,description:result.description,steps,embeddedBiases,revealText:'AI-generated fictional exercise; choices suggest possible mechanisms, not a diagnosis. '+result.revealText};

      onGenerated(scenarioData);
    } catch (err: any) {
      setError(err.message || "Failed to generate scenario. Please try again.");
    } finally { setIsGenerating(false); }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-2xl px-6 py-12 md:py-24"
    >
      <button 
        onClick={onCancel}
        className="mb-8 flex items-center gap-2 text-sm font-accent font-bold uppercase tracking-widest text-text-ink/60 hover:text-text-ink transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Lab
      </button>

      <div className="bg-white border-2 border-text-ink rounded-xl p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-text-ink text-white rounded-lg">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="font-display text-3xl">Design Your Scenario</h2>
        </div>
        
        <p className="font-sans text-text-ink/80 mb-8 leading-relaxed">
          Describe a situation, dilemma, or decision you want to explore. The AI will generate a fictional cognitive bias simulation, not an assessment of you. Your prompt is sent to our AI provider; avoid confidential or identifying details. Built-in scenarios do not require AI.
        </p>

        <div className="space-y-6">
          <div>
            <label htmlFor="prompt" className="block font-accent text-xs font-bold uppercase tracking-widest text-text-ink/70 mb-2">
              Scenario Prompt
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., I'm buying a used car from a pushy salesperson..."
              className="w-full h-32 p-4 border-2 border-text-ink/20 rounded-lg font-sans text-text-ink focus:border-text-ink focus:ring-0 transition-colors resize-none"
              maxLength={2000}
              disabled={isGenerating}
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-sans">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full py-4 bg-text-ink text-white rounded-lg font-accent font-bold uppercase tracking-widest hover:bg-text-ink/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Generating...
              </>
            ) : (
              'Generate Simulation'
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

