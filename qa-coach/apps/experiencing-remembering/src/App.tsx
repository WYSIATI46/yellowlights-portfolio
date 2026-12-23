import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Plus, Trash2, Sparkles, Activity, Brain, ChevronRight, ChevronLeft, Info, CheckCircle2 } from 'lucide-react';
import { callAI } from './aiClient';
import { scoreTimeline } from './timelineScore.mjs';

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
  const validTimeline = moments.every(m => m.title.trim().length > 0);

  const addMoment = () => {
    if (moments.length >= 24) return;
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

  const adjustedMoments = moments;
  const { peakIndex, peak: adjPeak, end: adjEnd, memoryScore, experienceScore } = scoreTimeline(moments);

  const generateNarrative = async (currentMoments: Moment[]) => {
    if (isGenerating) return;
    setIsGenerating(true); setNarrativeError(''); setNarrative('');
    try {
      const result=await callAI<{narrative:string}>('experience.narrative',{experienceType,moments:currentMoments.map(({title,intensity})=>({title,intensity}))});
      if (typeof result.narrative!=='string'||!result.narrative.trim()) throw new Error('Incomplete narrative');
      setNarrative(result.narrative);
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
                  <strong className="text-text-ink font-semibold">What is this?</strong> We live in the moment, but we make choices based on memory. Research by Daniel Kahneman and colleagues suggests that intense moments and endings can disproportionately influence retrospective evaluations. Duration and context can matter too. This tool helps you design experiences that respect the tension between the "experiencing self" and the "remembering self".
                </p>
                <p>
                  <strong className="text-text-ink font-semibold">How it works:</strong> Click <strong>Begin</strong> to select an experience type. You'll sketch a timeline of moments, specifying their emotional intensity. The app compares the average of your ratings with an illustrative peak-end score. Neither is a validated prediction of anyone’s experience or memory.
                </p>
                <p>
                  <strong className="text-text-ink font-semibold">The Goal:</strong> Explore how alternative designs could improve both the experience itself and how it might be remembered.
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
                Research suggests <strong>intense moments</strong> and <strong>endings</strong> can influence retrospective judgments. This is an illustration, not a universal rule.
              </p>
              
              <div className="space-y-6 pt-8 border-t border-text-ink/10">
                <label className="font-accent text-sm uppercase tracking-widest text-gray-500">What experience are you designing?</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['Vacation', 'Onboarding Journey', 'Workshop', 'Health Program', 'Celebration', 'Learning Sprint', 'Customer Journey', 'Service Interaction', 'Conference Event', 'Product Launch', 'Dinner Party', 'Fitness Challenge'].map(type => (
                    <button 
                      key={type}
                      onClick={() => { setExperienceType(type); setMoments(DEFAULT_MOMENTS.map(m => ({...m}))); setNarrative(''); setNarrativeError(''); setStep('timeline'); }}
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
                onClick={handleAnalyze} disabled={!validTimeline}
                className="bg-text-ink text-bg-warm px-6 py-3 rounded-full font-accent text-sm uppercase tracking-wider hover:bg-text-ink/80 transition-colors flex items-center gap-2"
              >
                Analyze Memory <ArrowRight size={16} />
              </button>
            </header>

            <div className="flex-1 relative">
              <p className="text-sm text-gray-600 mb-3">Edit the sample moments and ratings on a −10 to +10 scale. Name each moment; use roughly equal-duration segments if comparing lived experience.</p>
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
                      <button onClick={() => removeMoment(m.id)} disabled={moments.length <= 2} aria-label={`Remove moment ${i+1}`} className="text-gray-300 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <input 
                      type="text" 
                      value={m.title} maxLength={250} aria-label={`Name moment ${i+1}`}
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
                        value={m.intensity} aria-label={`Intensity of moment ${i+1}`} 
                        onChange={(e) => updateMoment(m.id, { intensity: parseInt(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  </motion.div>
                ))}
                
                <button 
                  onClick={addMoment} disabled={moments.length >= 24} 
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
                  onClick={() => setStep('timeline')} disabled={isGenerating}
                  className="border border-text-ink/20 text-text-ink px-6 py-3 rounded-full font-accent text-sm uppercase tracking-wider hover:bg-white transition-colors flex items-center gap-2"
                >
                  <ChevronLeft size={16} /> Adjust Timeline
                </button>
                <button 
                  onClick={() => setStep('blueprint')} disabled={isGenerating}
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
                    <svg viewBox="-70 -30 1120 460" className="w-full h-full" role="img" aria-label="Rated intensity by moment, minus ten to plus ten" preserveAspectRatio="none">
                      {[10,5,0,-5,-10].map(tick => <g key={tick}>
                        <line x1="0" y1={200-tick*18} x2="1000" y2={200-tick*18} stroke="currentColor" strokeOpacity={tick===0?.25:.1} strokeDasharray={tick===0?"4 4":undefined}/>
                        <text x="-15" y={200-tick*18+6} textAnchor="end" fontSize="22" fill="currentColor">{tick>0?'+':''}{tick}</text>
                      </g>)}
                      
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
                        const isPeak = i === peakIndex;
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
                            <text x={0} y={targetY > 200 ? -24 : 32} textAnchor="middle" fontSize="23" className="font-accent fill-current">
                              {i+1}
                            </text>
                            
                          </motion.g>
                        )
                      })}
                    </svg>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-text-ink/10 shadow-sm">
                  <h3 className="font-accent text-sm uppercase tracking-widest text-gray-500 mb-4">Your rated moments (−10 to +10)</h3>
                  <ol className="space-y-2 text-sm">{moments.map((m,i)=><li key={m.id} className="flex gap-3 justify-between"><span>{i+1}. {m.title}{i===peakIndex?' · peak':''}{i===moments.length-1?' · end':''}</span><strong className="tabular-nums">{m.intensity}</strong></li>)}</ol>
                  <p className="text-sm text-gray-600 mt-4">Adjust the timeline to test a different design. The app does not invent changes in intensity. <a className="underline" href="https://www.sciencedirect.com/science/article/pii/S0749597822000334" target="_blank" rel="noreferrer">Research context: peak-end meta-analysis.</a></p>
                </div>

                {/* AI Narrative */}
                <div className="bg-white p-8 rounded-3xl border border-text-ink/10 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-text-ink"></div>
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="font-display text-2xl flex items-center gap-3">
                      <Sparkles className="text-gray-400" /> A Memory from the Future
                    </h3>
                    {!isGenerating && (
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
                    Equal-weight mean of the proposed moment ratings, not a measured or duration-weighted experience.
                  </p>
                </div>
                
                <div className="p-8 bg-text-ink text-bg-warm rounded-3xl shadow-lg">
                  <div className="flex items-center gap-3 text-gray-400 mb-6">
                    <Brain size={20} />
                    <h3 className="font-accent text-sm uppercase tracking-wider">Remembering Self</h3>
                  </div>
                  <div className="text-7xl font-display mb-4">{memoryScore.toFixed(1)}</div>
                  <p className="text-sm text-gray-400 leading-relaxed mb-6">
                    Illustrative average of the most intense signed rating ({adjPeak.toFixed(1)}) and final rating ({adjEnd.toFixed(1)}). Ties use the earliest most intense moment. This is not a memory prediction.
                  </p>
                  
                  <div className="pt-6 border-t border-white/10">
                    <div className="font-accent text-xs uppercase tracking-widest text-gray-500 mb-2">Model comparison</div>
                    <div className="font-sans text-sm">
                      The peak-end model differs from the equal-weight mean by {(memoryScore-experienceScore).toFixed(1)} points. Similar scores do not establish that memory will match experience.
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
                          <strong>Review the intense moment:</strong> "{moments[peakIndex].title}" ({adjPeak.toFixed(1)}). {adjPeak < 0 ? "Reduce the source of discomfort where feasible." : "Preserve what works here without compromising other moments."}
                        </span>
                      </li>
                      <li className="flex gap-4">
                        <CheckCircle2 className="text-text-ink shrink-0" />
                        <span className="font-sans text-gray-700">
                          <strong>Review the ending:</strong> The current ending ("{adjustedMoments[adjustedMoments.length - 1].title}") has an intensity of {adjEnd.toFixed(1)}. {adjEnd < 5 ? "Consider a more satisfying transition or closure; test whether it improves the experience." : "Consider preserving this positive ending."}
                        </span>
                      </li>
                      <li className="flex gap-4">
                        <CheckCircle2 className="text-text-ink shrink-0" />
                        <span className="font-sans text-gray-700">
                          <strong>Improve the whole experience:</strong> Reduce negative moments, especially when their duration or impact is large. Do not add discomfort to manipulate remembered satisfaction.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-8 border-t border-text-ink/10 space-y-3">
                    <button onClick={() => setStep("timeline")} className="w-full border border-text-ink/20 px-6 py-3 rounded-2xl">Revise this experience</button>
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

