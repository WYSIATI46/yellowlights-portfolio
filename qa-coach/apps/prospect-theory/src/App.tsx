import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { illustrativeValue, plotPoint } from './valueCurve.mjs';
import { ArrowRight, ArrowLeft, Info, Target, TrendingUp, TrendingDown, Save, Briefcase, GraduationCap, Activity, PiggyBank, Home, CheckSquare } from 'lucide-react';

const PTCurve = ({ outcome, referencePoint, oldReferencePoint = null, showDiminishing = false, savedPoints = [] }: { outcome: number, referencePoint: number, oldReferencePoint?: number | null, showDiminishing?: boolean, savedPoints?: number[] }) => {


  const generatePath = () => {
    let path = "";
    for (let x = -160; x <= 160; x += 2) {
      const {x: svgX, y: svgY} = plotPoint(x);
      if (x === -160) path += `M ${svgX} ${svgY} `;
      else path += `L ${svgX} ${svgY} `;
    }
    return path;
  };

  const currentX = outcome - referencePoint;
  const additionalX = currentX + (currentX >= 0 ? 20 : -20);
  const {x: additionalDotX, y: additionalY} = plotPoint(additionalX);
  const {x: dotX, y: dotY} = plotPoint(currentX);

  let oldDotX = 0, oldDotY = 0;
  if (oldReferencePoint !== null) {
    const oldX = outcome - oldReferencePoint;
    const old = plotPoint(oldX);
    oldDotX = old.x; oldDotY = old.y;
  }

  return (
    <div className="relative w-full max-w-md mx-auto aspect-square">      <svg viewBox="0 0 400 400" className="w-full h-full" role="img" aria-label="Illustrative subjective value curve relative to a reference point">
        {/* Axes */}
        <line x1="0" y1="200" x2="400" y2="200" stroke="#d1d1cf" strokeWidth="2" />
        <line x1="200" y1="0" x2="200" y2="400" stroke="#d1d1cf" strokeWidth="2" />
        
        {/* Labels */}
        <text x="390" y="190" fontSize="12" textAnchor="end" fill="#888" className="font-accent">Gains →</text>
        <text x="10" y="190" fontSize="12" textAnchor="start" fill="#888" className="font-accent">← Losses</text>
        <text x="210" y="20" fontSize="12" textAnchor="start" fill="#888" className="font-accent">Positive Value</text>
        <text x="210" y="390" fontSize="12" textAnchor="start" fill="#888" className="font-accent">Negative Value</text>

        {/* Origin / Reference Point */}
        <circle cx="200" cy="200" r="4" fill="#1a1a1a" />
        <text x="210" y="215" fontSize="10" fill="#1a1a1a" className="font-accent">Reference Point</text>

        {/* Curve */}
        <path d={generatePath()} fill="none" stroke="#1a1a1a" strokeWidth="3" />

        {/* Old Dot (if exists) */}
        {oldReferencePoint !== null && (
          <motion.circle 
            cx={oldDotX} cy={oldDotY} r="6" fill="#888" opacity="0.5"
            initial={{ scale: 0 }} animate={{ scale: 1 }}
          />
        )}

        {/* Saved Points */}
        {savedPoints.map((pt, i) => {
          const ptX = pt - referencePoint;
          const {x: sDotX, y: sDotY} = plotPoint(ptX);
          return (
            <motion.circle 
              key={i} 
              cx={sDotX} cy={sDotY} r="5" fill="#888" opacity="0.6" 
              initial={{ scale: 0 }} animate={{ scale: 1 }}
            />
          );
        })}

        {/* Current Dot */}
        <motion.circle 
          cx={dotX} cy={dotY} r="8" fill={currentX >= 0 ? "#10b981" : "#ef4444"}
          animate={{ cx: dotX, cy: dotY, fill: currentX >= 0 ? "#10b981" : "#ef4444" }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />
        
        {showDiminishing && (
          <g>
            <line x1={dotX} x2={dotX} y1={dotY} y2={additionalY} stroke="#2563eb" strokeWidth="4" />
            <circle cx={additionalDotX} cy={additionalY} r="5" fill="#2563eb" />
          </g>
        )}
        {/* Lines to axes for current dot */}
        <motion.line 
          x1={dotX} y1="200" x2={dotX} y2={dotY} 
          stroke={currentX >= 0 ? "#10b981" : "#ef4444"} strokeDasharray="4 4" 
          animate={{ x1: dotX, x2: dotX, y2: dotY }}
        />
        <motion.line 
          x1="200" y1={dotY} x2={dotX} y2={dotY} 
          stroke={currentX >= 0 ? "#10b981" : "#ef4444"} strokeDasharray="4 4" 
          animate={{ y1: dotY, x2: dotX, y2: dotY }}
        />
      </svg>
    </div>
  );
};

function readSlider(key: string, fallback: number) {
  try { const raw = localStorage.getItem(key); const val = raw === null ? fallback : Number(raw); return Number.isFinite(val) ? Math.min(80, Math.max(-80, val)) : fallback; } catch { return fallback; }
}

const Step1 = ({ onNext }: { onNext: () => void }) => {
  const [demoMode, setDemoMode] = useState<'loss' | 'diminishing'>('loss');
  const [showTooltip, setShowTooltip] = useState(true);
  
  // Initialize state from localStorage if available, otherwise use defaults
  const [outcome, setOutcome] = useState(() => readSlider('ptLab_outcome', 20));
  
  const [reference, setReference] = useState(() => readSlider('ptLab_reference', 0));

  const [savedPoints, setSavedPoints] = useState<number[]>(() => {
    try { const saved = JSON.parse(localStorage.getItem('ptLab_savedPoints') || '[]'); return Array.isArray(saved) ? saved.filter(v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 80) : []; } catch { return []; }
  });

  // Save to localStorage whenever values change
  React.useEffect(() => {
    try { localStorage.setItem('ptLab_outcome', outcome.toString()); } catch {}
  }, [outcome]);

  React.useEffect(() => {
    try { localStorage.setItem('ptLab_reference', reference.toString()); } catch {}
  }, [reference]);

  React.useEffect(() => {
    try { localStorage.setItem('ptLab_savedPoints', JSON.stringify(savedPoints)); } catch {}
  }, [savedPoints]);

  const handleAddPoint = () => {
    if (!savedPoints.includes(outcome)) {
      setSavedPoints([...savedPoints, outcome]);
    }
  };

  const handleClearPoints = () => {
    setSavedPoints([]);
  };

  const subjective = outcome - reference;
  const isLoss = subjective < 0;


  
  const delta = outcome >= reference ? 20 : -20;
  const subj1 = illustrativeValue(outcome - reference);
  const subj2 = illustrativeValue(outcome + delta - reference);
  const subjDiff = Math.abs(subj2 - subj1).toFixed(1);

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-display">The Anatomy of a Decision</h2>
        
        <div className="flex justify-center gap-2 mt-4">
          <button 
            onClick={() => { setDemoMode('loss'); setShowTooltip(true); }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${demoMode === 'loss' ? 'bg-ink text-bg-warm' : 'bg-white/50 hover:bg-white'}`}
          >
            1. Loss Aversion
          </button>
          <button 
            onClick={() => { setDemoMode('diminishing'); setReference(0); setOutcome(10); setShowTooltip(true); }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${demoMode === 'diminishing' ? 'bg-ink text-bg-warm' : 'bg-white/50 hover:bg-white'}`}
          >
            2. Diminishing Sensitivity
          </button>
        </div>

        <div className="text-lg text-balance max-w-2xl mx-auto opacity-80 h-20 flex items-center justify-center">
          {demoMode === 'loss' 
            ? <p>Notice how the curve is steeper for losses than for gains. This is <strong>Loss Aversion</strong>. Move the reference point to see how the exact same objective outcome can feel like a win or a painful loss.</p>
            : <p>Notice how the curve flattens out. In this model, a change of 20 has a larger effect near the reference point than far from it. This is <strong>Diminishing Sensitivity</strong>.</p>}
        </div>
      </div>

      <div className="bg-white/50 backdrop-blur-sm p-8 rounded-3xl border border-black/5 shadow-sm relative">
        <AnimatePresence>
          {showTooltip && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="absolute -top-4 right-8 bg-ink text-bg-warm p-4 rounded-xl shadow-lg max-w-xs z-10"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-accent font-bold text-sm uppercase tracking-wider">
                  {demoMode === 'loss' ? 'Try this:' : 'Try this:'}
                </h4>
                <button onClick={() => setShowTooltip(false)} className="opacity-50 hover:opacity-100">×</button>
              </div>
              <p className="text-sm opacity-90">
                {demoMode === 'loss' 
                  ? "Set the outcome to +20. Then, move your reference point to +40. Notice how the dot drops into the red zone? You still gained 20, but relative to an expectation of 40, the outcome is 20 below that reference."
                  : "Drag the slider far to the right. Notice how the blue line (the modeled change in value for another 20) gets smaller farther from the reference point."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <PTCurve outcome={outcome} referencePoint={reference} showDiminishing={demoMode === 'diminishing'} savedPoints={savedPoints} />
        <p className="text-xs text-center text-ink/70 mt-2">Illustrative value function with fixed parameters, not an estimate of your feelings or a complete model of risky choice.</p>
        
        <div className="mt-8 space-y-6 max-w-md mx-auto">
          {demoMode === 'loss' ? (
            <>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="font-accent uppercase tracking-wider text-xs">Objective Outcome: {outcome > 0 ? `+${outcome}` : outcome}</span>
                </div>
                <input 
                  aria-label="Outcome" type="range" min="-80" max="80" value={outcome} 
                  onChange={(e) => { setOutcome(Number(e.target.value)); setShowTooltip(false); }}
                  className="w-full accent-ink"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="font-accent uppercase tracking-wider text-xs">Your Reference Point: {reference > 0 ? `+${reference}` : reference}</span>
                </div>
                <input 
                  aria-label="Reference point" type="range" min="-80" max="80" value={reference} 
                  onChange={(e) => { setReference(Number(e.target.value)); setShowTooltip(false); }}
                  className="w-full accent-ink"
                />
              </div>

              <div className={`p-4 rounded-xl border transition-colors ${isLoss ? 'bg-red-50 border-red-100 text-red-900' : 'bg-emerald-50 border-emerald-100 text-emerald-900'}`}>
                <p className="text-center font-medium font-accent">
                  {subjective === 0 ? "At the reference point" : `${Math.abs(subjective)} units ${isLoss ? "below" : "above"} the reference point`}
                </p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={handleAddPoint}
                  className="flex-1 py-2 rounded-xl border border-ink/20 text-sm font-medium hover:bg-black/5 transition-colors"
                >
                  Plot Current Point
                </button>
                {savedPoints.length > 0 && (
                  <button 
                    onClick={handleClearPoints}
                    className="py-2 px-4 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="font-accent uppercase tracking-wider text-xs">Base Outcome: {outcome > 0 ? `+${outcome}` : outcome}</span>
                </div>
                <input 
                  aria-label="Outcome" type="range" min="-80" max="80" value={outcome} 
                  onChange={(e) => { setOutcome(Number(e.target.value)); setShowTooltip(false); }}
                  className="w-full accent-ink"
                />
              </div>
              
              <div className="p-4 rounded-xl border bg-blue-50 border-blue-100 text-blue-900 transition-colors">
                <p className="text-center font-medium font-accent text-sm">
                  Moving {Math.abs(delta)} units farther from the reference changes modeled value by <strong className="text-lg">{subjDiff}</strong>.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={onNext} className="bg-ink text-bg-warm px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:opacity-90 transition-opacity">
          Map Your Reference Points <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

const DOMAINS = [
  { id: 'investing', label: 'Investment Portfolio', icon: TrendingUp },
  { id: 'salary', label: 'Income & Salary', icon: Target },
  { id: 'health', label: 'Health Habits', icon: TrendingDown },
  { id: 'social', label: 'Social Media Metrics', icon: Info },
  { id: 'business', label: 'Business Revenue / Sales', icon: Briefcase },
  { id: 'academic', label: 'Academic Grades / Test Scores', icon: GraduationCap },
  { id: 'athletic', label: 'Athletic Performance', icon: Activity },
  { id: 'savings', label: 'Savings Account Balance', icon: PiggyBank },
  { id: 'realestate', label: 'House / Real Estate Value', icon: Home },
  { id: 'productivity', label: 'Productivity / Tasks Completed', icon: CheckSquare },
];

const IMPLICIT_REFS: Record<string, string[]> = {
  investing: ['All-time high value', 'Initial principal invested', 'What my friend made'],
  salary: ['My previous salary', 'What I "should" be making by now', 'Highest offer I saw'],
  health: ['My most consistent week', 'A past routine', 'Someone else’s routine'],
  social: ['My most viral post', 'My competitor\'s engagement', '10k followers milestone'],
  business: ['Last month\'s revenue', 'Competitor\'s launch numbers', 'My most successful month'],
  academic: ['Straight As', 'My smartest friend\'s grade', 'My previous test score'],
  athletic: ['My personal best', 'The winner\'s time', 'My performance 5 years ago'],
  savings: ['The highest balance I ever had', 'What I "should" have saved by my age', 'My parents\' financial status'],
  realestate: ['Zestimate peak value', 'What my neighbor sold for', 'Purchase price'],
  productivity: ['My most productive day ever', 'Inbox zero', 'Everything on the to-do list'],
};

const Step2 = ({ onNext, onPrev, data, updateData }: any) => {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-display">Your Reference Point Map</h2>
        <p className="text-lg text-balance max-w-2xl mx-auto opacity-80">
          Where do you experience the most emotional volatility? Select a domain and identify the implicit reference points currently driving your reactions.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {DOMAINS.map(d => {
          const Icon = d.icon;
          const isSelected = data.domain === d.id;
          return (
            <button 
              key={d.id}
              onClick={() => updateData({ domain: d.id, implicitRef: '', newRef: '', checkFrequency: '', meaningfulLoss: '' })}
              className={`p-6 rounded-2xl border text-left transition-all ${isSelected ? 'bg-ink text-bg-warm border-ink' : 'bg-white/50 border-black/10 hover:border-black/30'}`}
            >
              <Icon className="mb-4" size={24} />
              <h3 className="font-accent font-semibold text-lg">{d.label}</h3>
            </button>
          )
        })}
      </div>

      {data.domain && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 mt-8">
          <h3 className="font-accent font-semibold text-xl">What are you implicitly comparing against?</h3>
          <div className="space-y-3">
            {IMPLICIT_REFS[data.domain].map(ref => (
              <label key={ref} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${data.implicitRef === ref ? 'bg-white border-ink shadow-sm' : 'bg-white/30 border-black/5 hover:bg-white/50'}`}>
                <input 
                  type="radio" 
                  name="implicitRef" 
                  value={ref} 
                  checked={data.implicitRef === ref}
                  onChange={(e) => updateData({ implicitRef: e.target.value, newRef: '' })}
                  className="w-4 h-4 text-ink focus:ring-ink"
                />
                <span className="font-medium">{ref}</span>
              </label>
            ))}
          </div>
        </motion.div>
      )}

      <div className="flex flex-wrap gap-3 justify-between pt-8">
        <button onClick={onPrev} className="px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:bg-black/5 transition-colors">
          <ArrowLeft size={18} /> Back
        </button>
        <button 
          onClick={onNext} 
          disabled={!data.domain || !data.implicitRef}
          className="bg-ink text-bg-warm px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          Re-Architect <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

const NEW_REFS: Record<string, string[]> = {
  investing: ['Value 1 year ago', 'Inflation-adjusted principal', 'Market average'],
  salary: ['My salary 3 years ago', 'Industry median', 'Cost of living baseline'],
  health: ['My own recent habits', 'How I feel daily', 'A sustainable routine'],
  social: ['My average over 6 months', 'Quality of interactions', 'Zero (everything is a bonus)'],
  business: ['Sustainable baseline', 'Year-over-year average', 'Enough to cover expenses'],
  academic: ['Passing grade', 'Personal improvement', 'Effort put into studying'],
  athletic: ['Showing up to train', 'Average over last 3 months', 'Enjoyment of the activity'],
  savings: ['Emergency fund minimum', 'Steady monthly contribution', 'Zero debt baseline'],
  realestate: ['Utility value of living here', 'Long-term historical average', 'Affordability of payments'],
  productivity: ['3 most important tasks', 'Consistent daily effort', 'Progress on one big goal'],
};

const Step3 = ({ onNext, onPrev, data, updateData }: any) => {
  const [outcome, setOutcome] = useState(0);
  
  const [oldRefPos, setOldRefPos] = useState(40);
  const [newRefPos, setNewRefPos] = useState(-20);

  const oldSubjective = outcome - oldRefPos;
  const newSubjective = outcome - newRefPos;

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-display">Reference Point Re-Architecture</h2>
        <p className="text-lg text-balance max-w-2xl mx-auto opacity-80">
          Your current comparison ("{data.implicitRef}") may affect how you interpret a result. Consider whether an alternative better supports the decision; a less demanding baseline is not necessarily better.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-accent font-semibold text-xl">Choose an alternative reference point:</h3>
        <div className="grid md:grid-cols-3 gap-3">
          {NEW_REFS[data.domain].map(ref => (
            <button 
              key={ref}
              onClick={() => updateData({ newRef: ref })}
              className={`p-4 rounded-xl border text-sm font-medium transition-all ${data.newRef === ref ? 'bg-ink text-bg-warm border-ink' : 'bg-white/50 border-black/10 hover:border-black/30'}`}
            >
              {ref}
            </button>
          ))}
        </div>
      </div>

      {data.newRef && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/50 backdrop-blur-sm p-8 rounded-3xl border border-black/5 shadow-sm mt-8">
          <h3 className="font-accent font-semibold text-xl mb-6 text-center">Compare hypothetical reference points</h3>
          
          <p className="text-sm text-center text-ink/70 mb-4">The numbers are adjustable examples, not values inferred from your selections. The gray marker shows the outcome relative to the current reference.</p>
          <PTCurve outcome={outcome} referencePoint={newRefPos} oldReferencePoint={oldRefPos} />
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <label className="text-sm font-medium">Current reference: {oldRefPos}<input aria-label="Current reference" type="range" min="-50" max="50" value={oldRefPos} onChange={e => setOldRefPos(Number(e.target.value))} className="block w-full accent-ink" /></label>
            <label className="text-sm font-medium">Alternative reference: {newRefPos}<input aria-label="Alternative reference" type="range" min="-50" max="50" value={newRefPos} onChange={e => setNewRefPos(Number(e.target.value))} className="block w-full accent-ink" /></label>
          </div>
          
          <div className="mt-8 space-y-6 max-w-md mx-auto">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="font-accent uppercase tracking-wider text-xs">Hypothetical Outcome: {outcome}</span>
              </div>
              <input 
                aria-label="Hypothetical outcome" type="range" min="-50" max="50" value={outcome} 
                onChange={(e) => setOutcome(Number(e.target.value))}
                className="w-full accent-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className={`p-4 rounded-xl border transition-colors ${oldSubjective < 0 ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                <div className="text-xs opacity-60 mb-1 font-accent uppercase tracking-widest">Old Frame</div>
                <div className="font-medium text-sm">"{data.implicitRef}"</div>
                <div className="mt-2 font-accent text-lg">{oldSubjective === 0 ? 'At reference' : `${Math.abs(oldSubjective)} units ${oldSubjective < 0 ? 'below' : 'above'} reference`}</div>
              </div>
              <div className={`p-4 rounded-xl border transition-colors ${newSubjective < 0 ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                <div className="text-xs opacity-60 mb-1 font-accent uppercase tracking-widest">New Frame</div>
                <div className="font-medium text-sm">"{data.newRef}"</div>
                <div className="mt-2 font-accent text-lg">{newSubjective === 0 ? 'At reference' : `${Math.abs(newSubjective)} units ${newSubjective < 0 ? 'below' : 'above'} reference`}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="flex flex-wrap gap-3 justify-between pt-8">
        <button onClick={onPrev} className="px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:bg-black/5 transition-colors">
          <ArrowLeft size={18} /> Back
        </button>
        <button 
          onClick={onNext} 
          disabled={!data.newRef}
          className="bg-ink text-bg-warm px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          Draft Contract <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

const Step4 = ({ onPrev, data, updateData }: any) => {
  const [copied, setCopied] = useState('');
  const canExport = !!data.checkFrequency && !!data.meaningfulLoss.trim();
  const contractText = [
    'Reference Point Contract',
    'Domain: ' + DOMAINS.find(d => d.id === data.domain)?.label,
    'Current comparison: ' + data.implicitRef,
    'Proposed primary baseline: ' + data.newRef,
    'Review frequency: ' + data.checkFrequency,
    'Meaningful loss: ' + data.meaningfulLoss,
    'Review whether the baseline supports the decision; retain useful secondary comparisons.'
  ].join('\n');
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-display">Your Reference Point Contract</h2>
        <p className="text-lg text-balance max-w-2xl mx-auto opacity-80">
          Solidify your new architecture. This contract helps you pre-commit to how you will frame future outcomes.
        </p>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-3xl border border-black/10 shadow-xl max-w-2xl mx-auto relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-ink"></div>
        <div className="absolute -top-4 -right-4 text-black/5">
          <Target size={160} />
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h3 className="font-accent text-xs uppercase tracking-widest opacity-50 mb-1">Domain</h3>
            <p className="text-xl font-medium">{DOMAINS.find(d => d.id === data.domain)?.label}</p>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-accent text-xs uppercase tracking-widest opacity-50 mb-2">Current comparison to reconsider:</h3>
              <p className="text-lg opacity-80">{data.implicitRef}</p>
            </div>
            
            <div>
              <h3 className="font-accent text-xs uppercase tracking-widest opacity-50 mb-2">My proposed primary baseline is:</h3>
              <p className="text-2xl font-display">{data.newRef}</p>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-black/10">
            <div>
              <label className="block font-accent text-xs uppercase tracking-widest opacity-50 mb-2">I will check this metric:</label>
              <select 
                value={data.checkFrequency || ''} 
                onChange={(e) => updateData({ checkFrequency: e.target.value })}
                className="w-full p-3 rounded-xl border border-black/10 bg-transparent focus:border-ink focus:ring-1 focus:ring-ink outline-none font-medium"
              >
                <option value="" disabled>Select frequency...</option>
                <option value="Annually">Annually</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Monthly">Monthly</option>
                <option value="Event-triggered">Event-triggered</option>
              </select>
            </div>

            <div>
              <label className="block font-accent text-xs uppercase tracking-widest opacity-50 mb-2">A meaningful loss is defined as:</label>
              <input 
                type="text"
                placeholder="e.g., A drop of more than 10% sustained for a month"
                value={data.meaningfulLoss || ''} 
                onChange={(e) => updateData({ meaningfulLoss: e.target.value })}
                className="w-full p-3 rounded-xl border border-black/10 bg-transparent focus:border-ink focus:ring-1 focus:ring-ink outline-none font-medium"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-between pt-8">
        <button onClick={onPrev} className="px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:bg-black/5 transition-colors">
          <ArrowLeft size={18} /> Back
        </button>
        <button 
          onClick={() => window.print()}
          disabled={!data.checkFrequency || !data.meaningfulLoss.trim()} 
          className="bg-ink text-bg-warm px-6 py-3 rounded-full font-medium flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Save size={18} /> Print / Save as PDF
        </button>
        <button disabled={!canExport} onClick={async () => { try { await navigator.clipboard.writeText(contractText); setCopied('Contract copied.'); } catch { setCopied('Copy unavailable. Use Print / Save as PDF.'); } }} className="px-6 py-3 rounded-full border border-ink/20 font-medium disabled:opacity-50">Copy contract</button>
      </div>
      {copied && <p role="status" className="text-center text-sm">{copied}</p>}
    </div>
  );
};

export default function App() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    domain: '',
    implicitRef: '',
    newRef: '',
    checkFrequency: '',
    meaningfulLoss: ''
  });

  const updateData = (newData: any) => setData(prev => ({ ...prev, ...newData }));

  const nextStep = () => setStep(s => Math.min(4, s + 1));
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-display mb-4">Prospect Theory Lab</h1>
          <p className="font-accent tracking-widest uppercase text-sm opacity-60">Reference Point Architect</p>
        </header>

        {/* Progress */}
        <div className="flex justify-center gap-2 mb-12">
          {[1, 2, 3, 4].map(i => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'w-12 bg-ink' : 'w-4 bg-black/10'}`}
            />
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {step === 1 && <Step1 onNext={nextStep} />}
            {step === 2 && <Step2 onNext={nextStep} onPrev={prevStep} data={data} updateData={updateData} />}
            {step === 3 && <Step3 onNext={nextStep} onPrev={prevStep} data={data} updateData={updateData} />}
            {step === 4 && <Step4 onPrev={prevStep} data={data} updateData={updateData} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
