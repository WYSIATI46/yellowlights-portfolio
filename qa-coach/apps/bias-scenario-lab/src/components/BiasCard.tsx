import { Bias } from '../data/biases';

export function BiasCard({ bias }: { bias: Bias }) {
  return (
    <div className="w-80 h-[420px] bg-white border-2 border-text-ink rounded-xl p-6 flex flex-col shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_rgba(26,26,26,1)] transition-all duration-300">
      <div className="flex justify-between items-start mb-6 border-b-2 border-text-ink pb-4">
        <div className="font-display text-5xl">{bias.symbol}</div>
        <div className="font-accent text-xs font-bold uppercase tracking-widest text-right max-w-[100px]">
          Cognitive Bias
        </div>
      </div>
      
      <h3 className="font-display text-2xl mb-3 leading-tight">{bias.name}</h3>
      <p className="font-sans text-sm text-text-ink/80 mb-6 flex-grow">
        {bias.definition}
      </p>
      
      <div className="mt-auto">
        <div className="font-accent text-xs font-bold uppercase tracking-widest mb-2 text-text-ink/50">Countermeasures</div>
        <ul className="space-y-2">
          {bias.countermeasures.map((measure, idx) => (
            <li key={idx} className="font-sans text-xs flex items-start gap-2">
              <span className="text-text-ink/40 mt-0.5">→</span>
              <span>{measure}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
