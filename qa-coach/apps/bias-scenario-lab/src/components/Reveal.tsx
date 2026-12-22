import { motion } from 'motion/react';
import { Scenario } from '../data/scenarios';
import { biases } from '../data/biases';
import { RotateCcw, Home as HomeIcon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BiasCard } from './BiasCard';

interface RevealProps {
  key?: string;
  scenario: Scenario;
  userChoices: Record<string, string>;
  onReplay: () => void;
  onHome: () => void;
}

export function Reveal({ scenario, userChoices, onReplay, onHome }: RevealProps) {
  const embeddedBiases = scenario.embeddedBiases.map(id => biases[id]).filter(Boolean);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-6xl px-6 py-12 md:py-24 flex flex-col items-center"
    >
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
        className="text-center max-w-3xl mb-16"
      >
        <div className="font-accent text-sm uppercase tracking-widest text-text-ink/50 mb-4">Simulation Complete</div>
        <h1 className="font-display text-5xl md:text-7xl mb-8">The Reveal</h1>
        <p className="font-sans text-xl md:text-2xl leading-relaxed text-text-ink/80 text-balance bg-white p-8 rounded-2xl border border-text-ink/10 shadow-sm">
          {scenario.revealText}
        </p>
      </motion.div>

      {/* Decision Path Review */}
      <div className="w-full max-w-4xl mb-24">
        <h3 className="font-accent text-2xl uppercase tracking-widest text-center mb-12">Your Decision Path</h3>
        <div className="space-y-8">
          {scenario.steps.map((step, index) => {
            const selectedOptionId = userChoices[step.id];
            const selectedOption = step.options.find(o => o.id === selectedOptionId);
            const triggeredBiasId = selectedOption?.biasTriggered;
            const bias = triggeredBiasId ? biases[triggeredBiasId] : null;
            const isBiasTriggered = !!triggeredBiasId;

            return (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="bg-white border-2 border-text-ink rounded-xl p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(26,26,26,1)]"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-text-ink text-white flex items-center justify-center font-display text-xl mt-1">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-display text-2xl md:text-3xl mb-2">{step.title}</h4>
                    <p className="font-sans text-text-ink/70 text-sm md:text-base">{step.context}</p>
                  </div>
                </div>

                <div className="mb-6 md:pl-14">
                  <div className="font-accent text-xs font-bold uppercase tracking-widest text-text-ink/50 mb-2">Your Choice</div>
                  <div className="font-sans text-lg font-medium p-4 bg-bg-warm rounded-lg border border-text-ink/20">
                    {selectedOption?.text}
                  </div>
                </div>

                <div className="md:pl-14 mb-6">
                  {isBiasTriggered ? (
                    <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                      <div className="font-accent text-xs font-bold uppercase tracking-widest text-red-600 mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> Bias Triggered: {bias ? bias.name : triggeredBiasId}
                      </div>
                      <p className="font-sans text-sm text-red-900">{bias ? bias.definition : "You fell for a cognitive trap."}</p>
                    </div>
                  ) : (
                    <div className="p-4 bg-emerald-50 border-2 border-emerald-200 rounded-lg">
                      <div className="font-accent text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Bias Avoided
                      </div>
                      <p className="font-sans text-sm text-emerald-900">You successfully navigated this decision without falling for the primary cognitive trap.</p>
                    </div>
                  )}
                </div>

                <div className="md:pl-14 pt-6 border-t-2 border-text-ink/10">
                  <div className="font-accent text-xs font-bold uppercase tracking-widest text-text-ink/50 mb-2">The Takeaway</div>
                  <p className="font-sans text-base font-medium">{step.debiasingIntervention}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="w-full mb-16">
        <h3 className="font-accent text-2xl uppercase tracking-widest text-center mb-12">Bias Reference Library</h3>
        <div className="flex flex-wrap justify-center gap-8">
          {embeddedBiases.map((bias, idx) => (
            <motion.div
              key={bias.id}
              initial={{ opacity: 0, rotateY: 90 }}
              animate={{ opacity: 1, rotateY: 0 }}
              transition={{ delay: 0.6 + (idx * 0.2), duration: 0.6, type: "spring" }}
              className="perspective-1000"
            >
              <BiasCard bias={bias} />
            </motion.div>
          ))}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <button 
          onClick={onReplay}
          className="flex items-center justify-center gap-2 bg-text-ink text-white px-8 py-4 rounded-full font-accent font-medium hover:bg-text-ink/90 transition-colors shadow-lg"
        >
          <RotateCcw className="w-5 h-5" />
          Replay with Debiasing
        </button>
        <button 
          onClick={onHome}
          className="flex items-center justify-center gap-2 bg-white border border-text-ink/20 text-text-ink px-8 py-4 rounded-full font-accent font-medium hover:bg-text-ink/5 transition-colors"
        >
          <HomeIcon className="w-5 h-5" />
          Back to Lab
        </button>
      </motion.div>
    </motion.div>
  );
}
