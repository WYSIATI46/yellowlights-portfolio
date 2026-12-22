import { motion } from 'motion/react';
import { scenarios } from '../data/scenarios';
import { ArrowRight, BrainCircuit, Award, RotateCcw, Sparkles } from 'lucide-react';

interface HomeProps {
  key?: string;
  onStart: (id: string) => void;
  encounteredCount: number;
  totalBiases: number;
  onReset: () => void;
}

export function Home({ onStart, encounteredCount, totalBiases, onReset }: HomeProps) {
  const progressPercentage = Math.min(100, (encounteredCount / totalBiases) * 100);
  const isComplete = encounteredCount >= totalBiases;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-6xl px-6 py-12 md:py-24"
    >
      <header className="mb-16 text-center md:text-left flex flex-col md:flex-row justify-between items-center md:items-end gap-12">
        <div className="max-w-2xl">
          <h1 className="font-display text-6xl md:text-8xl mb-6 tracking-tight leading-none">Bias Scenario Lab</h1>
          <p className="font-sans text-xl md:text-2xl text-text-ink/80 text-balance leading-relaxed">
            Experience cognitive biases firsthand in micro-simulations. Learn by doing, not by reading.
          </p>
        </div>
        
        {/* Enhanced Progress Indicator */}
        <div className={`border-2 border-text-ink p-6 rounded-xl shadow-[6px_6px_0px_0px_rgba(26,26,26,1)] w-full md:w-auto md:min-w-[320px] transition-colors duration-500 ${isComplete ? 'bg-text-ink text-white' : 'bg-white text-text-ink'}`}>
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className={`font-accent text-xs font-bold uppercase tracking-widest mb-2 ${isComplete ? 'text-white/70' : 'text-text-ink/50'}`}>
                {isComplete ? 'Lab Completed' : 'Biases Discovered'}
              </div>
              <div className="font-display text-6xl leading-none">
                {encounteredCount} <span className={`text-3xl ${isComplete ? 'text-white/50' : 'text-text-ink/40'}`}>/ {totalBiases}</span>
              </div>
            </div>
            <div className={`p-3 rounded-full border-2 ${isComplete ? 'bg-white text-text-ink border-white' : 'bg-bg-warm text-text-ink border-text-ink'}`}>
              {isComplete ? <Award className="w-8 h-8" /> : <BrainCircuit className="w-8 h-8" />}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className={`w-full h-3 rounded-full overflow-hidden relative border-2 ${isComplete ? 'bg-text-ink border-white/30' : 'bg-bg-warm border-text-ink'}`}>
            <motion.div 
              className={`absolute top-0 left-0 h-full ${isComplete ? 'bg-white' : 'bg-text-ink'}`}
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
            />
          </div>
          <div className={`mt-3 flex justify-between items-center font-accent text-xs font-bold uppercase tracking-widest ${isComplete ? 'text-white/70' : 'text-text-ink/50'}`}>
            <span>{isComplete ? 'Mastery Achieved' : 'Progress'}</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>

          {encounteredCount > 0 && (
            <motion.button 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              onClick={onReset}
              className={`mt-6 w-full py-3 flex items-center justify-center gap-2 text-xs font-accent font-bold uppercase tracking-widest border rounded-lg transition-colors ${
                isComplete 
                  ? 'border-white/30 hover:bg-white hover:text-text-ink' 
                  : 'border-text-ink/30 hover:bg-text-ink hover:text-white'
              }`}
            >
              <RotateCcw className="w-4 h-4" /> Reset Progress
            </motion.button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {scenarios.map((scenario, idx) => {
          const isCustom = scenario.id === 'custom-scenario';
          return (
          <motion.div 
            key={scenario.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`group border-2 border-text-ink rounded-xl p-8 hover:-translate-y-2 hover:shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] transition-all duration-300 cursor-pointer flex flex-col h-full relative overflow-hidden ${isCustom ? 'bg-text-ink text-white' : 'bg-white text-text-ink'}`}
            onClick={() => onStart(scenario.id)}
          >
            {/* Decorative Number or Icon */}
            {isCustom ? (
              <div className="absolute -right-4 -top-6 text-[120px] leading-none font-display text-white/[0.03] pointer-events-none group-hover:text-white/[0.06] transition-colors duration-300">
                <Sparkles className="w-48 h-48 opacity-10" />
              </div>
            ) : (
              <div className="absolute -right-4 -top-6 text-[120px] leading-none font-display text-text-ink/[0.03] pointer-events-none group-hover:text-text-ink/[0.06] transition-colors duration-300">
                {String(idx + 1).padStart(2, '0')}
              </div>
            )}

            <div className="relative z-10 flex flex-col h-full">
              <div className={`font-accent text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2 ${isCustom ? 'text-white/50' : 'text-text-ink/50'}`}>
                <span className={`w-2 h-2 rounded-full transition-colors ${isCustom ? 'bg-white/20 group-hover:bg-white' : 'bg-text-ink/20 group-hover:bg-text-ink'}`}></span>
                {scenario.domain}
              </div>
              
              <h2 className="font-display text-3xl mb-4 leading-tight group-hover:underline decoration-2 underline-offset-4">{scenario.title}</h2>
              
              <p className={`font-sans mb-8 flex-grow leading-relaxed ${isCustom ? 'text-white/70' : 'text-text-ink/70'}`}>
                {scenario.description}
              </p>
              
              <div className={`flex items-center justify-between mt-auto pt-6 border-t-2 transition-colors ${isCustom ? 'border-white/10 group-hover:border-white/30' : 'border-text-ink/10 group-hover:border-text-ink/30'}`}>
                <span className="font-accent text-sm font-bold uppercase tracking-widest">{isCustom ? 'Create Scenario' : 'Start Scenario'}</span>
                <div className={`p-2 rounded-full border transition-all ${isCustom ? 'bg-white/10 border-white/20 group-hover:border-white group-hover:bg-white group-hover:text-text-ink' : 'bg-bg-warm border-text-ink/20 group-hover:border-text-ink group-hover:bg-text-ink group-hover:text-white'}`}>
                  {isCustom ? <Sparkles className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                </div>
              </div>
            </div>
          </motion.div>
        )})}
      </div>
    </motion.div>
  );
}
