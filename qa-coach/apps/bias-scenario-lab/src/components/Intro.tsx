import { motion } from 'motion/react';
import { BrainCircuit, ArrowRight } from 'lucide-react';

interface IntroProps {
  key?: string;
  onBegin: () => void;
}

export function Intro({ onBegin }: IntroProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-3xl px-6 py-12 md:py-24 mx-auto"
    >
      <div className="flex items-center gap-3 mb-12">
        <BrainCircuit className="w-8 h-8 text-text-ink" />
        <h1 className="font-display text-3xl tracking-tight">Bias Scenario Lab</h1>
      </div>

      <div className="bg-white border-2 border-text-ink rounded-xl p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] mb-12">
        <h2 className="font-display text-4xl mb-8">Welcome to Bias Scenario Lab</h2>
        
        <div className="space-y-6 font-sans text-lg text-text-ink/80 leading-relaxed">
          <div>
            <strong className="text-text-ink font-semibold">What is this?</strong> Experience cognitive biases firsthand in micro-simulations. This tool helps you practice recognizing and avoiding common mental traps in various domains like hiring, finance, and product design.
          </div>
          
          <div>
            <strong className="text-text-ink font-semibold">How it works:</strong> Click <strong>Begin</strong> to view the available scenarios. Select a topic, and you'll be presented with a situation where you must make decisions. Your choices will reveal which cognitive biases you might be susceptible to.
          </div>
          
          <div>
            <strong className="text-text-ink font-semibold">The Goal:</strong> Discover your cognitive blind spots and learn actionable strategies to mitigate them. Over time, you'll build a mental toolkit for better, more rational decision-making.
          </div>
        </div>
      </div>

      <div className="flex justify-start">
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onBegin}
          className="bg-text-ink text-white px-8 py-4 rounded-lg font-accent font-bold uppercase tracking-widest flex items-center gap-3 hover:bg-text-ink/90 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
        >
          Begin <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.div>
  );
}
