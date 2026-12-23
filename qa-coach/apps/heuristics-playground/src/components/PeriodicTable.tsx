import React from 'react';
import { motion } from 'motion/react';
import { biases } from '../data/biases';
import { BiasId } from '../types';
import { Brain } from 'lucide-react';

interface Props {
  onSelect: (id: BiasId) => void;
}

const getCategoryStyles = (category: string) => {
  switch (category) {
    case 'Information Processing': return 'bg-blue-50/50 border-l-blue-300 hover:bg-blue-100/50';
    case 'Decision Making': return 'bg-rose-50/50 border-l-rose-300 hover:bg-rose-100/50';
    case 'Social': return 'bg-purple-50/50 border-l-purple-300 hover:bg-purple-100/50';
    case 'Memory': return 'bg-orange-50/50 border-l-orange-300 hover:bg-orange-100/50';
    case 'Risk & Probability': return 'bg-red-50/50 border-l-red-300 hover:bg-red-100/50';
    case 'Self-Belief': return 'bg-emerald-50/50 border-l-emerald-300 hover:bg-emerald-100/50';
    default: return 'bg-slate-50/50 border-l-slate-300 hover:bg-slate-100/50';
  }
};

export const PeriodicTable: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <div className="mb-12 text-center">
        <h1 className="font-display text-5xl md:text-7xl mb-4 text-balance">Heuristics Playground</h1>
        <p className="font-accent text-lg md:text-xl text-text-ink/70 max-w-2xl mx-auto">
          An interactive sandbox for exploring judgment and decision-making.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {biases.map((bias, i) => (
          <motion.button
            key={bias.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(bias.id)}
            className={`group relative aspect-square border border-text-ink/10 border-l-4 rounded-xl p-4 flex flex-col items-start justify-between hover:border-text-ink hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] transition-all duration-200 text-left ${getCategoryStyles(bias.category)}`}
          >
            <div className="w-full flex justify-between items-start">
              <span className="font-display text-3xl">{bias.symbol}</span>
              <span className="font-accent text-[10px] uppercase tracking-wider text-text-ink/50 text-right max-w-[50%] leading-tight">{bias.category}</span>
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base mb-1 leading-tight">{bias.name}</h3>
              <p className="text-[10px] md:text-xs text-text-ink/70 line-clamp-2 md:line-clamp-3 leading-tight">{bias.shortDesc}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
