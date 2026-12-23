import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ArrowRight, Brain, Target, Activity, RefreshCw, ChevronRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { callAI } from './aiClient';
import { summarizeCalibration } from './calibrationSummary.mjs';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Data Models ---

type Domain = string;

interface Question {
  id: string;
  domain: Domain;
  text: string;
  isTrue: boolean;
  verified?: boolean;
  aiReasoning: string;
  difficulty?: string;
}

interface Answer {
  questionId: string;
  domain: string;
  confidence: number;
  actual: boolean;
  brierScore: number;
  source?: string;
}

const STANDARD_DOMAINS = [
  'All Domains',
  'World Events',
  'Science & Technology',
  'History & Geography',
  'Arts & Culture',
  'Sports & Entertainment',
  'Business & Economics',
  'Nature & Environment',
    'Numerical Estimation'
];

const DOMAIN_DESCRIPTIONS: Record<string, string> = {
  'All Domains': 'A mix of questions from every category.',
  'World Events': 'Geopolitics, elections, and global news.',
  'Science & Technology': 'Discoveries, tech timelines, and space.',
  'History & Geography': 'Historical events, places, and geography.',
  'Arts & Culture': 'Literature, art, music, and cultural milestones.',
  'Sports & Entertainment': 'Athletics, movies, games, and pop culture.',
  'Business & Economics': 'Markets, companies, and economic history.',
  'Nature & Environment': 'Biology, climate, and the natural world.',
  'Personal Life Forecasts': 'Predict your own habits and outcomes.',
  'Numerical Estimation': 'Arithmetic-based estimation practice with verifiable answers.'
};

// --- Utilities ---

function calculateBrierScore(forecast: number, actual: boolean): number {
  const f = forecast / 100;
  const a = actual ? 1 : 0;
  return Math.pow(f - a, 2);
}

function getBrierGrade(score: number): string {
  if (score <= 0.05) return 'A+';
  if (score <= 0.10) return 'A';
  if (score <= 0.15) return 'B+';
  if (score <= 0.20) return 'B';
  if (score <= 0.25) return 'C';
  if (score <= 0.30) return 'D';
  return 'F';
}

// --- Components ---

export default function App() {
  const [view, setView] = useState<'intro' | 'dashboard' | 'domain-selection' | 'training' | 'feedback'>('intro');
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [customDomain, setCustomDomain] = useState('');
  const [history, setHistory] = useState<Answer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentConfidence, setCurrentConfidence] = useState(50);
  const [reasoning, setReasoning] = useState('');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [verifiedAnswer,setVerifiedAnswer]=useState<boolean|null>(null);
  const [source,setSource]=useState('');
  const [error,setError]=useState('');
  const [microLesson, setMicroLesson] = useState<string | null>(null);
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);

  const currentQuestion = activeQuestions[currentQuestionIndex];

  const handleStart = () => {
    setView('domain-selection');
  };

  const handleDomainSelect = async (domain: Domain) => {
    if(isGenerating)return;
    setError('');setSelectedDomain(domain);setIsGenerating(true);
    try {
      let newQuestions:Question[];
      if(domain==='Numerical Estimation'){
        newQuestions=Array.from({length:10},(_,i)=>{
          const a=12+i*7+Math.floor(Math.random()*9), b=18+i*11, product=a*b, trueAnswer=Math.random()<.5;
          const threshold=trueAnswer?Math.floor(product*.8):Math.ceil(product*1.2);
          return {id:`local-${Date.now()}-${i}`,domain,text:`Suppose ${a} teams each complete ${b} tasks. Is their combined total at least ${threshold} tasks?`,isTrue:trueAnswer,verified:true,aiReasoning:`${a} × ${b} = ${product}; compare with ${threshold}.`,difficulty:i<3?'Easy':i<6?'Medium':'Hard'};
        });
      } else {
        const r=await callAI<{questions:{text:string;isTrue:boolean;aiReasoning:string;difficulty:string}[]}>('judgment.practice',{domain});
        newQuestions=r.questions.map((q,i)=>({...q,id:`practice-${Date.now()}-${i}`,domain,verified:false}));
      }
      setActiveQuestions(newQuestions);setCurrentQuestionIndex(0);setCurrentConfidence(50);setVerifiedAnswer(null);setSource('');setReasoning('');setView('training');
    }catch(err){setError(err instanceof Error?err.message:'Question generation unavailable. Try Numerical Estimation for offline practice.');}
    finally{setIsGenerating(false);}
  };
  const handleSubmit=()=>{if(!currentQuestion)return;setVerifiedAnswer(null);setSource('');setView('feedback');};
  const generateMicroLesson=async(records:Answer[])=>{
    if(!records.length)return;
    setIsGeneratingLesson(true);setMicroLesson(null);
    try{
      const focus=records.every(r=>r.confidence===records[0].confidence)?'confidence_variation':'evidence_calibration';
      const r=await callAI<{lesson:string}>('judgment.lesson',{domain:records[records.length-1].domain,focus});
      setMicroLesson(r.lesson);
    }catch(err){setMicroLesson(err instanceof Error?err.message:'AI lesson unavailable. Your score is retained.');}
    finally{setIsGeneratingLesson(false);}
  };
  const handleNext = () => {
    const actual=currentQuestion.verified?currentQuestion.isTrue:source.trim()&&verifiedAnswer!==null?verifiedAnswer:null;
    const updated=actual===null?history:[...history,{questionId:currentQuestion.id,domain:currentQuestion.domain,confidence:currentConfidence,actual,brierScore:calculateBrierScore(currentConfidence,actual),source:currentQuestion.verified?'Arithmetic from scenario':source}];
    setHistory(updated);
    if(currentQuestionIndex<activeQuestions.length-1){setCurrentQuestionIndex(prev=>prev+1);setCurrentConfidence(50);setReasoning('');setVerifiedAnswer(null);setSource('');setView('training');}
    else {setView('dashboard');setMicroLesson(null);}
  };

  const overallBrier = useMemo(() => {
    if (history.length === 0) return 0;
    return history.reduce((sum, ans) => sum + ans.brierScore, 0) / history.length;
  }, [history]);

  const summary = useMemo(() => summarizeCalibration(history), [history]);

  const calibrationData = useMemo(() => {
    if (history.length === 0) return [];
    
    // Group by 10% buckets
    const buckets = Array.from({ length: 10 }, (_, i) => ({
      range: `${i * 10}-${(i + 1) * 10}`,
      min: i * 10,
      max: (i + 1) * 10,
      count: 0,
      sumConfidence: 0,
      trueCount: 0,
    }));

    history.forEach(ans => {
      // 0-100 mapped to 0-9 index
      let bucketIndex = Math.floor(ans.confidence / 10);
      if (bucketIndex === 10) bucketIndex = 9; // handle 100%
      buckets[bucketIndex].count++;
      buckets[bucketIndex].sumConfidence += ans.confidence;
      if (ans.actual) buckets[bucketIndex].trueCount++;
    });

    return buckets
      .filter(b => b.count > 0)
      .map(b => ({
        name: b.range,
        confidence: b.sumConfidence / b.count,
        accuracy: (b.trueCount / b.count) * 100,
      }));
  }, [history]);

  return (
    <div className="min-h-screen bg-bg-warm text-text-ink p-4 md:p-8 flex flex-col items-center">      <header className="w-full max-w-4xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6" />
          <h1 className="font-display text-2xl tracking-tight">The Judgment Calibrator</h1>
        </div>
        {view !== 'dashboard' && view !== 'intro' && history.length > 0 && (
          <button 
            onClick={() => setView('dashboard')}
            className="text-sm font-accent font-medium uppercase tracking-widest hover:opacity-70 transition-opacity"
          >
            Dashboard
          </button>
        )}
      </header>

      <main className="w-full max-w-4xl flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {view === 'intro' && (
            <motion.div 
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-2xl mx-auto"
            >
              <div className="bg-white/80 backdrop-blur-sm p-10 md:p-14 rounded-[2rem] border border-black/5 shadow-xl text-center">
                <Brain className="w-16 h-16 mx-auto mb-8 opacity-80" />
                <h2 className="font-display text-4xl md:text-5xl mb-8 leading-tight">Welcome to<br/>The Judgment Calibrator</h2>
                <div className="font-sans text-black/80 space-y-6 leading-relaxed text-lg text-left mb-12">
                  <p>
                    <strong>What is this?</strong> Most people are systematically overconfident—when they say they are "90% sure," they are right far less than 90% of the time. This tool helps you practice expressing uncertainty accurately.
                  </p>
                  <p>
                    <strong>How it works:</strong> You'll select a topic and be presented with factual statements. Your goal is to estimate the probability (0–100%) that the statement is true. 
                  </p>
                  <p>
                    <strong>The Goal:</strong> Over time, your predictions will build a calibration curve. With enough independently resolved forecasts, good calibration approximates the diagonal. Aim for a Brier score as close to 0 as possible!
                  </p>
                </div>
                <button 
                  onClick={() => setView('domain-selection')}
                  className="group bg-text-ink text-white hover:bg-black transition-colors duration-300 px-10 py-5 rounded-full font-display text-2xl flex items-center justify-center gap-3 mx-auto shadow-md hover:shadow-lg"
                >
                  <span>Begin</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {view === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {history.length > 0 && (
                  <div className="col-span-1 md:col-span-3 bg-white/80 backdrop-blur-sm p-8 rounded-3xl border border-black/5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <Brain className="w-6 h-6 opacity-50" />
                      <h3 className="font-display text-2xl">Practice feedback</h3>
                    </div>
                    {summary && <div className="mb-4 text-sm leading-relaxed text-black/75">
                      <p><strong>Resolved statements:</strong> {summary.count} · <strong>True outcomes:</strong> {summary.trueCount} of {summary.count} ({summary.trueFrequency.toFixed(1)}%) · <strong>Mean stated probability:</strong> {summary.meanConfidence.toFixed(1)}%</p>
                      <p className="mt-2">These are descriptive statistics, not a diagnosis. Small samples are noisy. {summary.identicalConfidence?'With identical probabilities, these records cannot assess whether you discriminate between true and false statements. Practice varying probabilities according to the evidence.':'Compare the observed true frequency for each probability range with the mean probability in that range. Use more independently resolved questions.'}</p>
                    </div>}
                    {isGeneratingLesson ? (
                      <div className="flex items-center gap-3 opacity-50 py-2">
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <p className="font-sans text-sm">Preparing a practice exercise...</p>
                      </div>
                    ) : (
                      <p className="font-sans text-lg leading-relaxed text-black/80">
                        {microLesson || "Request an optional AI coaching exercise tailored to your topic and practice focus."}
                      </p>
                    )}
                    <button onClick={()=>generateMicroLesson(history)} disabled={isGeneratingLesson} className="underline text-sm mt-3 disabled:opacity-50">Generate AI practice exercise (sends topic and practice focus only)</button>
                  </div>
                )}

                <div className="col-span-1 md:col-span-2 bg-white/80 backdrop-blur-sm p-8 rounded-3xl border border-black/5 shadow-sm">
                  <h2 className="font-display text-4xl mb-2">Your Calibration</h2>
                  <p className="font-sans text-black/60 mb-8 max-w-md">
                    With sufficient resolved questions, observed true frequencies should approximate the predicted probabilities. Points below the diagonal mean probabilities were too high; points above mean too low. Small samples are noisy.
                  </p>
                  
                  <div className="h-64 w-full">
                    {calibrationData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={calibrationData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                          <XAxis 
                            dataKey="confidence" 
                            type="number" 
                            domain={[0, 100]} 
                            tickFormatter={(val) => `${val}%`}
                            className="font-accent text-xs"
                          />
                          <YAxis 
                            type="number" 
                            domain={[0, 100]} 
                            tickFormatter={(val) => `${val}%`}
                            className="font-accent text-xs"
                          />
                          <Tooltip 
                            contentStyle={{ fontFamily: 'Inter', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)' }}
                            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Observed true frequency']}
                            labelFormatter={(label: number) => `Confidence: ${label.toFixed(1)}%`}
                          />
                          <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 100, y: 100 }]} stroke="rgba(0,0,0,0.2)" strokeDasharray="3 3" />
                          <Line 
                            type="monotone" 
                            dataKey="accuracy" 
                            stroke="#1a1a1a" 
                            strokeWidth={3}
                            dot={{ r: 6, fill: '#1a1a1a' }}
                            activeDot={{ r: 8 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-black/10 rounded-2xl">
                        <p className="font-accent text-black/40 uppercase tracking-widest text-sm">Not enough data</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-span-1 flex flex-col gap-6">
                  <div className="bg-white/80 backdrop-blur-sm border border-black/5 p-8 rounded-3xl shadow-sm flex flex-col justify-between flex-1">
                    <div>
                      <h2 className="font-display text-4xl mb-2">Brier Score</h2>
                      <p className="font-sans text-black/60 mb-6">
                        Lower is better. 0 is perfect.
                      </p>
                      <div className="font-display text-6xl text-text-ink">
                        {history.length > 0 ? overallBrier.toFixed(3) : '---'}
                      </div>
                    </div>
                    <div className="mt-8">
                      <h3 className="font-display text-2xl mb-2">Scored questions</h3>
                      <div className="font-display text-5xl text-text-ink">
                        {history.length}
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleStart}
                    className="group bg-white hover:bg-black hover:text-white transition-colors duration-300 p-6 rounded-3xl border border-black/5 shadow-sm flex items-center justify-between"
                  >
                    <span className="font-display text-2xl">Start Training</span>
                    <div className="w-10 h-10 rounded-full bg-bg-warm group-hover:bg-white/20 flex items-center justify-center transition-colors">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'domain-selection' && (
            <motion.div 
              key="domain-selection"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full max-w-4xl"
            >
              <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-black/5">
                <h2 className="font-display text-3xl md:text-4xl text-balance leading-tight mb-8 text-center">
                  Choose Your Domain
                </h2>
                <p className="text-sm text-black/60 mb-4">Numerical Estimation runs offline with calculable answers. Other domains generate unverified practice questions; independently resolve them before they count. AI receives the topic only. Personal forecasts require a later resolution, so are not scored here.</p>
                {error&&<p role="alert" className="text-sm text-red-700 mb-4">{error}</p>}
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <RefreshCw className="w-12 h-12 animate-spin mb-4 opacity-20" />
                    <p className="font-accent uppercase tracking-widest text-sm font-medium animate-pulse">
                      Generating 10 Questions...
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {STANDARD_DOMAINS.map((domain) => (
                      <button
                        key={domain}
                        onClick={() => handleDomainSelect(domain)}
                        className="p-6 rounded-2xl border-2 border-black/5 hover:border-text-ink hover:bg-bg-warm transition-all text-left group"
                      >
                        <h3 className="font-accent font-bold text-lg mb-2 group-hover:text-black">{domain}</h3>
                        <p className="font-sans text-sm text-black/60">
                          {DOMAIN_DESCRIPTIONS[domain]}
                        </p>
                      </button>
                    ))}
                    
                    <div className="p-6 rounded-2xl border-2 border-black/5 focus-within:border-text-ink focus-within:bg-bg-warm transition-all text-left flex flex-col justify-center lg:col-span-2">
                      <h3 className="font-accent font-bold text-lg mb-2">Custom Domain</h3>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={customDomain}
                          onChange={(e) => setCustomDomain(e.target.value)}
                          placeholder="Enter your own..." 
                          className="flex-1 bg-bg-warm border-none rounded-xl p-3 font-sans text-sm focus:ring-2 focus:ring-text-ink outline-none"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && customDomain.trim()) {
                              handleDomainSelect(customDomain.trim());
                            }
                          }}
                        />
                        <button 
                          onClick={() => customDomain.trim() && handleDomainSelect(customDomain.trim())}
                          disabled={!customDomain.trim()}
                          className="bg-text-ink text-white p-3 rounded-xl hover:bg-black/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                      <p className="font-sans text-sm text-black/60 mt-2">
                        Type any topic and press Enter.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'training' && currentQuestion && (
            <motion.div 
              key="training"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full max-w-2xl"
            >
              <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-black/5">
                <div className="flex items-center flex-wrap gap-3 mb-8">
                  <span className="px-3 py-1 bg-bg-warm rounded-full font-accent text-xs uppercase tracking-widest font-medium">
                    {currentQuestion.domain}
                  </span>
                  {currentQuestion.difficulty && (
                    <span className={cn(
                      "px-3 py-1 rounded-full font-accent text-xs uppercase tracking-widest font-medium",
                      currentQuestion.difficulty.toLowerCase() === 'easy' ? "bg-green-100 text-green-800" :
                      currentQuestion.difficulty.toLowerCase() === 'medium' ? "bg-yellow-100 text-yellow-800" :
                      "bg-red-100 text-red-800"
                    )}>
                      {currentQuestion.difficulty}
                    </span>
                  )}
                  <span className="font-sans text-sm text-black/40">
                    Question {currentQuestionIndex + 1} of {activeQuestions.length}
                  </span>
                </div>

                <h2 className="font-display text-3xl md:text-4xl text-balance leading-tight mb-12">
                  {currentQuestion.text}
                </h2>

                <div className="mb-12">
                  <div className="flex justify-between items-end mb-4">
                    <label className="font-accent uppercase tracking-widest text-sm font-medium">
                      Confidence (True)
                    </label>
                    <div className="font-display text-5xl">
                      {currentConfidence}%
                    </div>
                  </div>
                  
                  <div className="relative h-16 flex items-center">
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={currentConfidence}
                      onChange={(e) => setCurrentConfidence(parseInt(e.target.value))}
                      className="w-full h-2 bg-bg-warm rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-8 [&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:bg-text-ink [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md"
                    />
                  </div>
                  <div className="flex justify-between font-sans text-xs text-black/40 mt-2">
                    <span>0% (Impossible)</span>
                    <span>50% (Unsure)</span>
                    <span>100% (Certain)</span>
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block font-accent uppercase tracking-widest text-xs font-medium mb-3 opacity-70">
                    Reasoning (Optional)
                  </label>
                  <textarea 
                    value={reasoning}
                    onChange={(e) => setReasoning(e.target.value)}
                    placeholder="Why do you think this?"
                    className="w-full bg-bg-warm border-none rounded-2xl p-4 font-sans text-sm focus:ring-2 focus:ring-text-ink resize-none h-24"
                  />
                </div>

                <button 
                  onClick={handleSubmit}
                  className="w-full bg-text-ink text-white font-display text-xl py-5 rounded-2xl hover:bg-black/80 transition-colors"
                >
                  Lock in Prediction
                </button>
              </div>
            </motion.div>
          )}

          {view === 'feedback' && currentQuestion && (
            <motion.div 
              key="feedback"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-2xl"
            >
              <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-black/5">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="font-display text-3xl">Resolution</h2>
                  <div className={cn(
                    "px-4 py-2 rounded-full font-accent text-sm uppercase tracking-widest font-bold",
                    currentQuestion.isTrue ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                  )}>
                    {currentQuestion.verified?'Calculated answer:':'AI proposes:'} {currentQuestion.isTrue ? 'True' : 'False'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-bg-warm p-6 rounded-2xl">
                    <p className="font-accent uppercase tracking-widest text-xs opacity-70 mb-2">Your Confidence</p>
                    <div className="font-display text-4xl">{currentConfidence}%</div>
                  </div>
                  <div className="bg-bg-warm p-6 rounded-2xl">
                    <p className="font-accent uppercase tracking-widest text-xs opacity-70 mb-2">Brier Score</p>
                    <div className="font-display text-4xl">
                      {currentQuestion.verified?calculateBrierScore(currentConfidence,currentQuestion.isTrue).toFixed(3):verifiedAnswer!==null&&source.trim()?calculateBrierScore(currentConfidence,verifiedAnswer).toFixed(3):'Unscored'}
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/10 pt-8 mb-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 opacity-50" />
                    <h3 className="font-display text-xl">{currentQuestion.verified?"Calculation":"AI explanation (unverified)"}</h3>
                  </div>
                  <div className="bg-text-ink text-white p-6 rounded-2xl">
                    <p className="font-sans text-sm opacity-90 leading-relaxed">
                      "{currentQuestion.aiReasoning}"
                    </p>
                  </div>
                </div>

                {!currentQuestion.verified&&<div className="space-y-3 mb-6 border border-black/10 rounded-xl p-4">
                  <p className="text-sm">Check an independent reliable source. Select the actual answer and record the source to include this question in your calibration results. Otherwise continue without scoring.</p>
                  <div className="flex gap-2">{[true,false].map(v=><button key={String(v)} onClick={()=>setVerifiedAnswer(v)} aria-pressed={verifiedAnswer===v} className={cn('px-4 py-2 rounded-lg border',verifiedAnswer===v?'bg-text-ink text-white':'bg-white')}>{v?'True':'False'}</button>)}</div>
                  <input className="w-full p-3 rounded-lg border" value={source} maxLength={500} onChange={e=>setSource(e.target.value)} placeholder="Source / evidence you checked"/>
                </div>}
                <button 
                  onClick={handleNext}
                  className="w-full bg-bg-warm text-text-ink font-display text-xl py-5 rounded-2xl hover:bg-black/5 transition-colors flex items-center justify-center gap-2"
                >
                  {currentQuestionIndex < activeQuestions.length - 1 ? 'Next Question' : 'Finish Training'}
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

