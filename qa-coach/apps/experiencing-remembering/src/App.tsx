import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Plus, Trash2, Sparkles, Activity, Brain, ChevronRight, ChevronLeft, Info, CheckCircle2 } from 'lucide-react';
import { callAI } from './aiClient';

type Step = 'landing' | 'intro' | 'timeline' | 'analysis' | 'blueprint';

interface Moment {
  id: string;
  title: string;
  intensity: number; // -10 to 10
}

const DEFAULT_MOMENTS: Moment[] = [
  { id: '1', title: 'Arrival & Setup', intensity: 2 },
  { id: '2', title: 'First Impressions', intensity: 5 },
  { id: '3', title: 'The Main Event', intensity: 8 },
  { id: '4', title: 'Winding Down', intensity: 4 },
  { id: '5', title: 'Departure', intensity: -1 },
];

export default function App() {
  const [step, setStep] = useState<Step>('landing');
  const [experienceType, setExperienceType] = useState('Vacation');
  const [moments, setMoments] = useState<Moment[]>(DEFAULT_MOMENTS);
  const [narrative, setNarrative] = useState('');
  const [narrativeError,setNarrativeError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [tradeoff, setTradeoff] = useState(50);
  const [lastGeneratedTradeoff, setLastGeneratedTradeoff] = useState(50);

  const addMoment = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setMoments([...moments, { id: newId, title: 'New Moment', intensity: 0 }]);
  };

  const updateMoment = (id: string, updates: Partial<Moment>) => {
    setMoments(moments.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const removeMoment = (id: string) => {
    if (moments.length <= 2) return; // Keep at least 2 moments
    setMoments(moments.filter(m => m.id !== id));
  };

  const peak = Math.max(...moments.map(m => m.intensity));
  
  const adjustedMoments = moments.map((m, i) => {
    const isPeak = m.intensity === peak;
    const isEnd = i === moments.length - 1;
    const t = (tradeoff - 50) / 50; // -1 to 1
    
    let newIntensity = m.intensity;
    if (t < 0) {
      // Flatten towards 4
      newIntensity = m.intensity + (4 - m.intensity) * Math.abs(t) * 0.8;
    } else if (t > 0) {
      // Boost peak/end, lower others
      if (isPeak || isEnd) {
        newIntensity = m.intensity + (10 - m.intensity) * t * 0.8;
      } else {
        newIntensity = m.intensity - (m.intensity + 5) * t * 0.5;
      }
    }
    return { ...m, intensity: Math.max(-10, Math.min(10, newIntensity)) };
  });

  const adjPeak = Math.max(...adjustedMoments.map(m => m.intensity));
  const adjEnd = adjustedMoments[adjustedMoments.length - 1].intensity;
  const memoryScore = (adjPeak + adjEnd) / 2;
  const experienceScore = adjustedMoments.reduce((sum, m) => sum + m.intensity, 0) / adjustedMoments.length;

  const generateNarrative = async (currentMoments: Moment[]) => {
    if (isGenerating) return;
    setIsGenerating(true); setNarrativeError(''); setNarrative('');
    try {
      const result=await callAI<{narrative:string}>('experience.narrative',{experienceType,moments:currentMoments.map(({title,intensity})=>({title,intensity}))});
      if (typeof result.narrative!=='string'||!result.narrative.trim()) throw new Error('Incomplete narrative');
      setNarrative(result.narrative); setLastGeneratedTradeoff(tradeoff);
    } catch (error) { setNarrativeError(error instanceof Error ? error.message : 'AI narrative unavailable.'); }
    finally { setIsGenerating(false); }
  };

  const handleAnalyze = () => { setNarrative(''); setNarrativeError(''); setStep('analysis'); };

  return (
    <div className="min-h-screen flex flex-col font-sans text-text-ink overflow-x-hidden">      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col p-6 md:p-12 max-w-4xl mx-auto w-full justify-center"
          >
            <header className="mb-8 flex items-center gap-3">
              <Brain size={28} className="text-text-ink" />
              <h1 className="font-display text-2xl md:text-3xl text-text-ink font-bold">Decision Architecture</h1>
            </header>

            <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-sm border border-text-ink/5 space-y-8">
              <h2 className="font-display text-2xl md:text-4xl text-text-ink font-bold leading-tight">Welcome to the Experiencing vs. Remembering Self Designer</h2>
              
              <div className="space-y-6 font-sans text-base md:text-lg text-gray-700 leading-relaxed">
                <p>
                  <strong className="text-text-ink font-semibold">What is this?</strong> We live in the moment, but we make choices based on memory. Nobel laureate Daniel Kahneman discovered that our memories ignore duration—they are defined by peaks and endings. This tool helps you design experiences that respect the tension between the "experiencing self" and the "remembering self".
                </p>
                <p>
                  <strong className="text-text-ink font-semibold">How it works:</strong> Click <strong>Begin</strong> to select an experience type. You'll sketch a timeline of moments, specifying their emotional intensity. The app will simulate the experience curve and calculate a memory score based on the peak-end rule.
                </p>
                <p>
                  <strong className="text-text-ink font-semibold">The Goal:</strong> Reveal the gap between lived experience and remembered satisfaction. By understanding this mismatch, you can intentionally design events, routines, and life choices that are both lived well in the moment and remembered well later.
                </p>
              </div>

              <div className="pt-4">
                <button 
                  onClick={() => setStep('intro')}
                  className="bg-text-ink text-bg-warm px-8 py-4 rounded-full font-accent text-sm uppercase tracking-wider hover:bg-text-ink/80 transition-colors flex items-center gap-2"
                >
                  Begin <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
        {step === 'intro' && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col items-center justify-center p-6"
          >
            <div className="max-w-3xl w-full space-y-10">
              <div className="space-y-4">
                <h2 className="font-accent text-sm uppercase tracking-widest text-gray-500">Decision Architecture</h2>
                <h1 className="font-display text-6xl md:text-8xl leading-[0.9] tracking-tight text-text-ink">
                  Design for the <br/>
                  <span className="italic text-gray-400 font-light">Remembering</span> Self.
                </h1>
              </div>
              
              <p className="font-sans text-xl md:text-2xl text-gray-600 leading-relaxed text-balance max-w-2xl">
                We live in the moment, but we make choices based on memory. 
                Daniel Kahneman discovered that our memories ignore duration—they are defined by <strong>peaks</strong> and <strong>endings</strong>.
              </p>
              
              <div className="space-y-6 pt-8 border-t border-text-ink/10">
                <label className="font-accent text-sm uppercase tracking-widest text-gray-500">What experience are you designing?</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['Vacation', 'Onboarding Journey', 'Workshop', 'Health Program', 'Celebration', 'Learning Sprint', 'Customer Journey', 'Service Interaction', 'Conference Event', 'Product Launch', 'Dinner Party', 'Fitness Challenge'].map(type => (
                    <button 
                      key={type}
                      onClick={() => { setExperienceType(type); setStep('timeline'); }}
                      className="p-6 border border-text-ink/20 rounded-2xl hover:bg-text-ink hover:text-bg-warm transition-all duration-300 font-accent text-left text-lg flex justify-between items-center group"
                    >
                      {type}
                      <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity" size={20} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'timeline' && (
          <motion.div 
            key="timeline"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col p-6 md:p-12 max-w-7xl mx-auto w-full"
          >
            <header className="flex justify-between items-end mb-12">
              <div>
                <h2 className="font-accent text-sm uppercase tracking-widest text-gray-500 mb-2">Phase 1: Storyboard</h2>
                <h1 className="font-display text-4xl md:text-5xl">{experienceType} Timeline</h1>
              </div>
              <button 
                onClick={handleAnalyze}
                className="bg-text-ink text-bg-warm px-6 py-3 rounded-full font-accent text-sm uppercase tracking-wider hover:bg-text-ink/80 transition-colors flex items-center gap-2"
              >
                Analyze Memory <ArrowRight size={16} />
              </button>
            </header>

            <div className="flex-1 relative">
              <div className="flex gap-6 overflow-x-auto pb-12 pt-4 snap-x px-4 -mx-4">
                {moments.map((m, i) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    key={m.id} 
                    className="snap-center shrink-0 w-72 bg-white border border-text-ink/10 p-6 rounded-3xl shadow-sm flex flex-col gap-6 relative group"
                  >
                    <div className="flex justify-between items-center">
                      <div className="font-accent text-xs text-gray-400 uppercase tracking-wider bg-bg-warm px-3 py-1 rounded-full">
                        Moment {i + 1} {i === moments.length - 1 && '(End)'}
                      </div>
                      <button onClick={() => removeMoment(m.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <input 
                      type="text" 
                      value={m.title}
                      onChange={(e) => updateMoment(m.id, { title: e.target.value })}
                      className="font-display text-2xl bg-transparent border-b border-transparent hover:border-text-ink/20 focus:border-text-ink outline-none transition-colors w-full"
                      placeholder="Name this moment..."
                    />
                    
                    <div className="flex-1 flex flex-col justify-end mt-4 bg-bg-warm/50 p-4 rounded-2xl">
                      <div className="flex justify-between text-xs font-accent text-gray-500 mb-4 uppercase tracking-wider">
                        <span>Pain</span>
                        <span className="font-mono text-text-ink font-bold text-sm">
                          {m.intensity > 0 ? '+' : ''}{m.intensity}
                        </span>
                        <span>Joy</span>
                      </div>
                      <input 
                        type="range" 
                        min="-10" max="10" 
                        value={m.intensity} 
                        onChange={(e) => updateMoment(m.id, { intensity: parseInt(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  </motion.div>
                ))}
                
                <button 
                  onClick={addMoment} 
                  className="shrink-0 w-72 border-2 border-dashed border-text-ink/20 rounded-3xl flex flex-col items-center justify-center text-gray-400 hover:text-text-ink hover:border-text-ink/50 transition-colors hover:bg-white/50"
                >
                  <Plus size={32} className="mb-4" />
                  <span className="font-accent text-sm uppercase tracking-wider">Add Moment</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'analysis' && (
          <motion.div 
            key="analysis"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col p-6 md:p-12 max-w-7xl mx-auto w-full"
          >
            <header className="flex justify-between items-end mb-12">
              <div>
                <h2 className="font-accent text-sm uppercase tracking-widest text-gray-500 mb-2">Phase 2: Peak-End Analysis</h2>
                <h1 className="font-display text-4xl md:text-5xl">The Memory Gap</h1>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setStep('timeline')}
                  className="border border-text-ink/20 text-text-ink px-6 py-3 rounded-full font-accent text-sm uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-2"
                >
                  <ChevronLeft size={16} /> Adjust Timeline
                </button>
                <button 
                  onClick={() => setStep('blueprint')}
                  className="bg-text-ink text-bg-warm px-6 py-3 rounded-full font-accent text-sm uppercase tracking-wider hover:bg-text-ink/80 transition-colors flex items-center gap-2"
                >
                  View Blueprint <ArrowRight size={16} />
                </button>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {/* Chart */}
                <div className="bg-white p-8 rounded-3xl border border-text-ink/10 shadow-sm relative">
                  <h3 className="font-accent text-sm uppercase tracking-widest text-gray-500 mb-8">Experience Curve</h3>
                  <div className="w-full h-64 relative">
                    <svg viewBox="0 0 1000 400" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                      {/* Zero Line */}
                      <line x1="0" y1="200" x2="1000" y2="200" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
                      
                      {/* Curve */}
                      <motion.polyline 
                        animate={{ points: adjustedMoments.map((m, i) => `${(i / (adjustedMoments.length - 1)) * 1000},${200 - (m.intensity / 10) * 180}`).join(' ') }}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinejoin="round"
                        transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
                      />
                      
                      {/* Points */}
                      {adjustedMoments.map((m, i) => {
                        const x = (i / (adjustedMoments.length - 1)) * 1000;
                        const targetY = 200 - (m.intensity / 10) * 180;
                        const isPeak = m.intensity === adjPeak;
                        const isEnd = i === adjustedMoments.length - 1;
                        return (
                          <motion.g 
                            key={m.id}
                            animate={{ x, y: targetY }}
                            transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
                          >
                            <circle cx={0} cy={0} r="6" fill="currentColor" />
                            {(isPeak || isEnd) && (
                              <circle cx={0} cy={0} r="20" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" className="animate-[spin_10s_linear_infinite]" />
                            )}
                            <text x={0} y={targetY > 200 ? -24 : 32} textAnchor="middle" className="font-accent text-xs fill-current uppercase tracking-wider">
                              {m.title}
                            </text>
                            {isPeak && <text x={0} y={targetY > 200 ? -40 : 48} textAnchor="middle" className="font-sans text-[10px] fill-gray-500 font-bold">PEAK</text>}
                            {isEnd && <text x={0} y={targetY > 200 ? -40 : 48} textAnchor="middle" className="font-sans text-[10px] fill-gray-500 font-bold">END</text>}
                          </motion.g>
                        )
                      })}
                    </svg>
                  </div>
                </div>

                {/* Tradeoff Slider */}
                <div className="bg-white p-8 rounded-3xl border border-text-ink/10 shadow-sm mt-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-accent text-sm uppercase tracking-widest text-gray-500">Design Tradeoff</h3>
                    <span className="font-sans text-sm font-medium text-text-ink bg-bg-warm px-3 py-1 rounded-full">
                      {tradeoff < 40 ? 'Optimizing for Experience' : tradeoff > 60 ? 'Optimizing for Memory' : 'Balanced'}
                    </span>
                  </div>
                  
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={tradeoff} 
                    onChange={(e) => setTradeoff(parseInt(e.target.value))}
                    className="w-full mb-6"
                  />
                  
                  <div className="flex justify-between text-xs font-accent uppercase tracking-wider text-gray-400">
                    <div className="w-1/3">
                      <strong className="text-text-ink block mb-1">Experiencing Self</strong>
                      Smooth comfort, fewer extremes
                    </div>
                    <div className="w-1/3 text-right">
                      <strong className="text-text-ink block mb-1">Remembering Self</strong>
                      Memorable peaks, powerful ending
                    </div>
                  </div>
                </div>

                {/* AI Narrative */}
                <div className="bg-white p-8 rounded-3xl border border-text-ink/10 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-text-ink"></div>
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="font-display text-2xl flex items-center gap-3">
                      <Sparkles className="text-gray-400" /> A Memory from the Future
                    </h3>
                    {(!narrative || tradeoff !== lastGeneratedTradeoff) && !isGenerating && (
                      <button 
                        onClick={() => generateNarrative(adjustedMoments)}
                        className="text-xs font-accent uppercase tracking-wider bg-text-ink text-bg-warm px-3 py-1.5 rounded-full hover:bg-text-ink/80 transition-colors"
                      >
                        {narrative ? 'Regenerate' : 'Generate AI Memory'}
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Optional fictional AI illustration, not a prediction. Generating sends your timeline and ratings to our AI provider. Avoid confidential details.</p>
                  {narrativeError && <p role="alert" className="text-sm text-red-700 mb-4">{narrativeError}</p>}
                  {isGenerating ? (
                    <div className="flex items-center gap-3 text-gray-500 py-4">
                      <div className="w-5 h-5 border-2 border-text-ink border-t-transparent rounded-full animate-spin"></div>
                      <span className="font-accent text-sm uppercase tracking-wider">Generating fictional reflection...</span>
                    </div>
                  ) : (
                    <p className="font-sans text-xl leading-relaxed italic text-gray-700 text-balance">
                      {narrative ? `“${narrative}”` : 'Your timeline scores are available without an AI narrative.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Scores Sidebar */}
              <div className="space-y-6">
                <div className="p-8 bg-white rounded-3xl border border-text-ink/10 shadow-sm">
                  <div className="flex items-center gap-3 text-gray-500 mb-6">
                    <Activity size={20} />
                    <h3 className="font-accent text-sm uppercase tracking-wider">Experiencing Self</h3>
                  </div>
                  <div className="text-7xl font-display mb-4">{experienceScore.toFixed(1)}</div>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    The average of all moments. This is how the experience feels in real-time, moment to moment.
                  </p>
                </div>
                
                <div className="p-8 bg-text-ink text-bg-warm rounded-3xl shadow-lg">
                  <div className="flex items-center gap-3 text-gray-400 mb-6">
                    <Brain size={20} />
                    <h3 className="font-accent text-sm uppercase tracking-wider">Remembering Self</h3>
                  </div>
                  <div className="text-7xl font-display mb-4">{memoryScore.toFixed(1)}</div>
                  <p className="text-sm text-gray-400 leading-relaxed mb-6">
                    Calculated from the Peak ({adjPeak.toFixed(1)}) and the End ({adjEnd.toFixed(1)}). This is the story you will tell yourself later.
                  </p>
                  
                  <div className="pt-6 border-t border-white/10">
                    <div className="font-accent text-xs uppercase tracking-widest text-gray-500 mb-2">The Verdict</div>
                    <div className="font-sans text-sm">
                      {memoryScore > experienceScore + 2 ? 
                        "You are designing a highly memorable experience, even if parts of it are difficult." :
                       memoryScore < experienceScore - 2 ?
                        "Warning: High comfort, but poor memory. The ending or lack of peaks will taint the memory." :
                        "Balanced. The memory will accurately reflect the lived experience."
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'blueprint' && (
          <motion.div 
            key="blueprint"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex-1 flex flex-col items-center justify-center p-6"
          >
            <div className="max-w-2xl w-full bg-white p-10 md:p-16 rounded-[3rem] shadow-xl border border-text-ink/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-gray rounded-full blur-3xl opacity-50 -mr-32 -mt-32 pointer-events-none"></div>
              
              <div className="relative z-10">
                <h2 className="font-accent text-sm uppercase tracking-widest text-gray-500 mb-4">Final Output</h2>
                <h1 className="font-display text-5xl mb-8">Experience Blueprint</h1>
                
                <div className="space-y-8">
                  <div>
                    <h3 className="font-accent text-sm uppercase tracking-wider text-gray-400 mb-4">Design Interventions</h3>
                    <ul className="space-y-4">
                      <li className="flex gap-4">
                        <CheckCircle2 className="text-text-ink shrink-0" />
                        <span className="font-sans text-gray-700">
                          <strong>Protect the Peak:</strong> Ensure "{adjustedMoments.find(m => m.intensity === adjPeak)?.title}" is fully resourced and uninterrupted. This is what they will remember most.
                        </span>
                      </li>
                      <li className="flex gap-4">
                        <CheckCircle2 className="text-text-ink shrink-0" />
                        <span className="font-sans text-gray-700">
                          <strong>Engineer the End:</strong> The current ending ("{adjustedMoments[adjustedMoments.length - 1].title}") has an intensity of {adjEnd.toFixed(1)}. {adjEnd < 5 ? "Consider adding a small surprise or moment of closure here to boost the final memory." : "Great job ending on a high note."}
                        </span>
                      </li>
                      <li className="flex gap-4">
                        <CheckCircle2 className="text-text-ink shrink-0" />
                        <span className="font-sans text-gray-700">
                          <strong>Cluster the Pain:</strong> If any moments are negative, group them together rather than spreading them out, to minimize the duration of suffering in memory.
                        </span>
                      </li>
                      {tradeoff < 40 && (
                        <li className="flex gap-4">
                          <CheckCircle2 className="text-text-ink shrink-0" />
                          <span className="font-sans text-gray-700">
                            <strong>Optimize for Comfort:</strong> You've chosen to prioritize the experiencing self. Focus on eliminating friction and maintaining a smooth, consistent baseline rather than chasing extreme highs.
                          </span>
                        </li>
                      )}
                      {tradeoff > 60 && (
                        <li className="flex gap-4">
                          <CheckCircle2 className="text-text-ink shrink-0" />
                          <span className="font-sans text-gray-700">
                            <strong>Sacrifice for the Highlight:</strong> You've chosen to prioritize the remembering self. It's acceptable to introduce friction or reduce resources in the middle segments to ensure the peak and end are unforgettable.
                          </span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="pt-8 border-t border-text-ink/10">
                    <button 
                      onClick={() => setStep('intro')}
                      className="w-full bg-bg-warm text-text-ink border border-text-ink/20 px-6 py-4 rounded-2xl font-accent text-sm uppercase tracking-wider hover:bg-text-ink hover:text-bg-warm transition-colors"
                    >
                      Design Another Experience
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

