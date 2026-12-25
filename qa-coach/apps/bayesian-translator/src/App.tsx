/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {callAI} from './aiClient';
import {formatPosterior, formatExpectedCount, allocateIconCounts} from './bayesDisplay.mjs';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, ArrowRight, Sparkles, MessageSquare, X, ChevronRight, Copy, Check, Brain } from 'lucide-react';

// --- Constants & Presets ---
const PRESETS = [
  {
    id: 'mammogram',
    name: 'The Mammogram Paradox',
    prior: 1, // 1%
    sensitivity: 90, // 90%
    fpr: 9, // 9%
  },
  {
    id: 'dna',
    name: 'DNA Evidence (Cold Hit)',
    prior: 0.001, // 1 in 100,000
    sensitivity: 99.9,
    fpr: 0.01, // 1 in 10,000
  },
  {
    id: 'covid',
    name: 'Rapid Test (Low Prevalence)',
    prior: 2,
    sensitivity: 85,
    fpr: 2,
  },
];

// --- Helper Math ---
function calculateBayes(priorPct: number, sensPct: number, fprPct: number) {
  const prior = priorPct / 100;
  const sens = sensPct / 100;
  const fpr = fprPct / 100;
  
  const probEvidenceGivenTrue = sens;
  const probEvidenceGivenFalse = fpr;
  
  const marginalLikelihood = (probEvidenceGivenTrue * prior) + (probEvidenceGivenFalse * (1 - prior));
  const posterior = marginalLikelihood === 0 ? NaN : (probEvidenceGivenTrue * prior) / marginalLikelihood;
  
  // Natural Frequencies (out of 1000)
  const N = 1000;
  const haveCondition = N * prior;
  const dontHaveCondition = N * (1 - prior);
  
  const truePositives = haveCondition * sens;
  const falseNegatives = haveCondition * (1 - sens);
  const falsePositives = dontHaveCondition * fpr;
  const trueNegatives = dontHaveCondition * (1 - fpr);

  return {
    posteriorPct: posterior * 100,
    marginalLikelihood,
    frequencies: {
      N,
      haveCondition,
      dontHaveCondition,
      truePositives,
      falseNegatives,
      falsePositives,
      trueNegatives,
      totalPositives: truePositives + falsePositives
    }
  };
}

// --- Main Application ---
export default function App() {
  const [hasStarted, setHasStarted] = useState(false);

  return (
    <AnimatePresence mode="wait">      {!hasStarted ? (
        <LandingPage key="landing" onStart={() => setHasStarted(true)} />
      ) : (
        <motion.div 
          key="app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen w-full"
        >
          <TranslatorApp />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TranslatorApp() {
  // State
  const [prior, setPrior] = useState<number>(PRESETS[0].prior);
  const [sensitivity, setSensitivity] = useState<number>(PRESETS[0].sensitivity);
  const [fpr, setFpr] = useState<number>(PRESETS[0].fpr);
  const [activePreset, setActivePreset] = useState<string>(PRESETS[0].id);
  
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // AI Parser State
  const [pasteInput, setPasteInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // Derived Math
  const { posteriorPct, frequencies } = calculateBayes(prior, sensitivity, fpr);
  const posteriorLabel = formatPosterior(posteriorPct);
  const iconCounts = allocateIconCounts(frequencies);
  const rareRoundedAway = Object.keys(iconCounts).some(k => frequencies[k as keyof typeof iconCounts] > 0 && iconCounts[k as keyof typeof iconCounts] === 0);

  // Handlers
  const handlePresetChange = (id: string) => {
    const preset = PRESETS.find(p => p.id === id);
    if (preset) {
      setPrior(preset.prior);
      setSensitivity(preset.sensitivity);
      setFpr(preset.fpr);
      setActivePreset(preset.id);
    }
  };

  const handleSliderChange = (setter: React.Dispatch<React.SetStateAction<number>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setActivePreset('custom');
    const next=parseFloat(e.target.value);
    if (Number.isFinite(next) && next>=0 && next<=100) setter(next);
  };

  const handleCopy = () => {
    const text = `Bayesian Translation:\nBase Rate: ${prior}%\nTrue Positive Rate: ${sensitivity}%\nFalse Positive Rate: ${fpr}%\n\nResult: ${Number.isFinite(posteriorPct) ? `Conditional probability after a positive result: ${posteriorLabel}` : 'A positive result has probability zero under these assumptions, so the conditional probability is undefined.'}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleParseClaim = async () => {
    if (!pasteInput.trim() || isParsing) return;
    setIsParsing(true);
    try {
      const data = await callAI<{baseRate:number|null;sensitivity:number|null;falsePositiveRate:number|null}>('bayes.extract',{claim:pasteInput});
      const values=[data.baseRate,data.sensitivity,data.falsePositiveRate];
      if (!values.every(v=>typeof v==='number' && Number.isFinite(v) && v>=0 && v<=100)) {
        alert('The claim does not specify all three required rates. Enter the missing rates manually; the existing values were not changed.'); return;
      }
      if (!window.confirm(`Review these extracted values: base rate ${data.baseRate}%, sensitivity ${data.sensitivity}%, false positive rate ${data.falsePositiveRate}%. Apply them?`)) return;
      setPrior(data.baseRate!);setSensitivity(data.sensitivity!);setFpr(data.falsePositiveRate!);
      setActivePreset('custom');
      setPasteInput('');
    } catch (error) {
      console.error("Failed to parse claim:", error);
      alert(error instanceof Error ? error.message : 'Could not extract the rates. Enter them manually.');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      
      {/* Left Sidebar: Controls */}
      <div className="w-full md:w-80 bg-bg-warm border-r border-ink/10 flex flex-col md:h-screen md:overflow-y-auto shrink-0 z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        <div className="p-6 border-b border-ink/10">
          <h1 className="font-display text-3xl leading-tight mb-2">The Bayesian<br/>Translator</h1>
          <p className="text-sm text-ink/60 font-accent">Stabilizing the decision cycle.</p>
        </div>

        <div className="p-6 flex-1 flex flex-col gap-8">
          
          {/* Entry Mode 1: Paste Claim */}
          <div className="space-y-3">
            <label htmlFor="bayes-claim" className="font-accent text-xs uppercase tracking-widest font-semibold">1. Paste a Claim</label>
            <div className="space-y-2">
              <textarea
                id="bayes-claim"
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="e.g., 'Prior 1%, sensitivity 95%, false positive rate 5%'"
                className="w-full bg-white/50 border border-ink/20 rounded-lg p-3 text-sm resize-none focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink transition-all"
                rows={3}
              />
              <button 
                onClick={handleParseClaim}
                disabled={isParsing || !pasteInput.trim()}
                aria-busy={isParsing}
                className="inline-flex items-center gap-2 bg-text-ink text-bg-warm px-3 py-2 rounded-md text-xs hover:bg-text-ink/80 disabled:opacity-50 transition-colors"
              >
                {isParsing ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Sparkles size={14}/></motion.div> : <ArrowRight size={14} />}
                {isParsing ? 'Extracting rates…' : 'Extract rates with AI'}
              </button>
            </div>
          </div>

          <hr className="border-ink/10" />

          <p className="text-xs text-ink/60">AI extraction is optional. Review the extracted rates; avoid sharing sensitive details. Presets are illustrative, not medical or legal guidance.</p>
          {/* Entry Mode 2: Templates */}
          <div className="space-y-3">
            <label className="font-accent text-xs uppercase tracking-widest font-semibold">2. Or Choose a Scenario</label>
            <div className="flex flex-col gap-2">
              {PRESETS.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => handlePresetChange(preset.id)}
                  aria-pressed={activePreset === preset.id}
                  className={`text-left px-3 py-2 rounded-md text-sm transition-colors ${activePreset === preset.id ? 'bg-text-ink text-bg-warm' : 'hover:bg-ink/5'}`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-ink/10" />

          {/* Entry Mode 3: Manual Sliders */}
          <div className="space-y-6 pb-8">
            <label className="font-accent text-xs uppercase tracking-widest font-semibold">3. Fine-Tune Parameters</label>
            
            <SliderControl 
              label="Base Rate (Prior)" 
              value={prior} 
              onChange={handleSliderChange(setPrior)} 
              min={0} max={100} step="any" 
              desc="How common is it overall?"
            />
            <SliderControl 
              label="True Positive Rate" 
              value={sensitivity} 
              onChange={handleSliderChange(setSensitivity)} 
              min={0} max={100} step="any" 
              desc="If they have it, will it test positive?"
            />
            <SliderControl 
              label="False Positive Rate" 
              value={fpr} 
              onChange={handleSliderChange(setFpr)} 
              min={0} max={100} step="any" 
              desc="If they don't, will it falsely test positive?"
            />
          </div>
        </div>
      </div>

      {/* Main Content: The Translation Engine */}
      <div className="flex-1 min-w-0 md:h-screen md:overflow-y-auto relative">
        
        {/* Top Bar */}
        <div className="sticky top-0 bg-bg-warm/80 backdrop-blur-md border-b border-ink/10 p-4 flex flex-wrap gap-2 justify-between items-center z-20">
          <div className="font-accent text-sm font-medium">Translation Engine</div>
          <div className="flex gap-2">
            <button onClick={handleCopy} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-ink/20 text-xs font-accent hover:bg-ink/5 transition-colors">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button onClick={() => setIsAiPanelOpen(true)} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-text-ink text-bg-warm text-xs font-accent hover:bg-text-ink/90 transition-colors">
              <MessageSquare size={14} />
              AI Explainer
            </button>
          </div>
        </div>

        <div className="p-6 md:p-12 max-w-6xl mx-auto space-y-12">
          
          {/* The Three Pillars */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Pillar A: Formula */}
            <div className="space-y-6">
              <h2 className="font-accent text-xs uppercase tracking-widest font-semibold border-b border-ink/20 pb-2">A. The Formal Logic</h2>
              <div className="bg-white/40 p-6 rounded-xl border border-ink/10 space-y-4">
                <div className="text-center space-y-2">
                  <div className="text-sm text-ink/60">Posterior Probability</div>
                  <div className="font-display text-5xl">{posteriorLabel}</div>
                </div>
                <hr className="border-ink/10" />
                <div className="space-y-3 font-mono text-xs text-ink/80">
                  <div className="flex justify-between">
                    <span>P(H) Prior:</span>
                    <span>{prior}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>P(E|H) Sensitivity:</span>
                    <span>{sensitivity}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>P(E|¬H) False Alarm:</span>
                    <span>{fpr}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pillar B: Natural Frequencies */}
            <div className="space-y-6">
              <h2 className="font-accent text-xs uppercase tracking-widest font-semibold border-b border-ink/20 pb-2">B. Natural Frequencies</h2>
              <div className="bg-white/40 p-6 rounded-xl border border-ink/10">
                <TreeDiagram frequencies={frequencies} />
              </div>
            </div>

            {/* Pillar C: Icon Array */}
            <div className="space-y-6">
              <h2 className="font-accent text-xs uppercase tracking-widest font-semibold border-b border-ink/20 pb-2">C. Visceral Reality</h2>
              <div className="bg-white/40 p-6 rounded-xl border border-ink/10 flex flex-col items-center">
                <IconArray iconCounts={iconCounts} />
                <div className="mt-6 w-full grid grid-cols-2 gap-y-2 gap-x-4 text-[10px] font-accent uppercase tracking-wider">
                  <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-viz-tp"></div> True Pos ({iconCounts.truePositives})</div>
                  <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-viz-fp"></div> False Pos ({iconCounts.falsePositives})</div>
                  <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-viz-fn"></div> False Neg ({iconCounts.falseNegatives})</div>
                  <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full border border-ink/30"></div> True Neg ({iconCounts.trueNegatives})</div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink/60">1,000 dots; whole-dot counts are rounded to sum to 1,000. {rareRoundedAway?'A rare nonzero outcome may have no visible dots. See the expected counts in the frequency tree.':''}</p>
              </div>
            </div>

          </div>

          {/* The Aha Moment Card */}
          <motion.div 
            layout
            className="bg-text-ink text-bg-warm p-8 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-viz-fp via-viz-tp to-accent-gray opacity-50"></div>
            <h3 className="font-accent text-sm uppercase tracking-widest text-bg-warm/60 mb-4">The Synthesis</h3>
            <p className="font-display text-2xl md:text-4xl leading-snug text-balance">
              {Number.isFinite(posteriorPct) ? <>With sensitivity <span className="text-accent-gray">{sensitivity}%</span>, the conditional probability given a positive result is <span className="text-viz-fp">{posteriorLabel}</span> under these assumptions.</> : <>A positive result has zero probability under the supplied assumptions, so the conditional probability is undefined.</>}
            </p>
            <p className="mt-6 text-bg-warm/80 font-accent max-w-2xl leading-relaxed">
              The result depends on the base rate ({prior}%), sensitivity and false positive rate together. Expected true positives: {formatExpectedCount(frequencies.truePositives)}; expected false positives: {formatExpectedCount(frequencies.falsePositives)} per 1,000. Rounded icons are illustrative.
            </p>
          </motion.div>

        </div>
      </div>

      {/* Right Sidebar: AI Explainer */}
      <AnimatePresence>
        {isAiPanelOpen && (
          <AiSidebar 
            onClose={() => setIsAiPanelOpen(false)} 
            context={{ prior, sensitivity, fpr, posteriorPct, frequencies }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

// --- Subcomponents ---

function SliderControl({ label, value, onChange, min, max, step, desc }: any) {
  const [draft,setDraft] = useState(String(value));
  const editing = useRef(false);
  useEffect(()=>{if(!editing.current) setDraft(String(value));},[value]);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <label className="text-sm font-medium">{label}</label>
        <div className="flex items-center gap-1"><input type="number" aria-label={label+' percentage'} min={min} max={max} step="any" value={draft}
          onFocus={()=>{editing.current=true;}}
          onChange={e=>{setDraft(e.target.value);if(e.target.value.trim() && e.target.validity.valid) onChange(e);}}
          onBlur={()=>{editing.current=false;setDraft(String(value));}}
          onKeyDown={e=>{if(e.key==='Enter') e.currentTarget.blur();}}
          className="w-24 text-right font-mono text-xs bg-white/50 px-2 py-1 rounded border border-ink/10" /><span className="font-mono text-xs">%</span></div>
      </div>
      <input 
        type="range" aria-label={label+' slider'} 
        min={min} 
        max={max} 
        step={step} 
        value={value} 
        onChange={onChange}
      />
      <p className="text-[10px] text-ink/50 font-accent uppercase tracking-wide">{desc}</p>
    </div>
  );
}

function TreeDiagram({ frequencies }: { frequencies: any }) {
  const { N, haveCondition, dontHaveCondition, truePositives, falseNegatives, falsePositives, trueNegatives } = frequencies;
  
  return (
    <div className="flex flex-col items-center text-sm font-accent w-full">
      <div className="bg-ink/5 px-4 py-2 rounded-lg border border-ink/10 mb-4">
        Expected counts per <strong>{N.toLocaleString()}</strong> people
      </div>
      
      <div className="flex w-full justify-between relative before:absolute before:content-[''] before:w-[50%] before:h-4 before:border-t before:border-ink/20 before:top-[-16px] before:left-[25%]">
        <div className="flex flex-col items-center w-1/2 relative before:absolute before:content-[''] before:w-px before:h-4 before:bg-ink/20 before:top-[-16px]">
          <div className="text-center mb-4">
            <div className="font-bold">{formatExpectedCount(haveCondition)}</div>
            <div className="text-xs text-ink/60">Have it</div>
          </div>
          
          <div className="flex w-full justify-between text-xs relative before:absolute before:content-[''] before:w-[80%] before:h-4 before:border-t before:border-ink/20 before:top-[-16px] before:left-[10%]">
            <div className="flex flex-col items-center w-1/2 relative before:absolute before:content-[''] before:w-px before:h-4 before:bg-ink/20 before:top-[-16px]">
              <div className="font-bold text-viz-tp">{formatExpectedCount(truePositives)}</div>
              <div className="text-[10px] text-ink/50 text-center">Test +<br/>(True Pos)</div>
            </div>
            <div className="flex flex-col items-center w-1/2 relative before:absolute before:content-[''] before:w-px before:h-4 before:bg-ink/20 before:top-[-16px]">
              <div className="font-bold text-viz-fn">{formatExpectedCount(falseNegatives)}</div>
              <div className="text-[10px] text-ink/50 text-center">Test -<br/>(False Neg)</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center w-1/2 relative before:absolute before:content-[''] before:w-px before:h-4 before:bg-ink/20 before:top-[-16px]">
          <div className="text-center mb-4">
            <div className="font-bold">{formatExpectedCount(dontHaveCondition)}</div>
            <div className="text-xs text-ink/60">Don't have it</div>
          </div>
          
          <div className="flex w-full justify-between text-xs relative before:absolute before:content-[''] before:w-[80%] before:h-4 before:border-t before:border-ink/20 before:top-[-16px] before:left-[10%]">
            <div className="flex flex-col items-center w-1/2 relative before:absolute before:content-[''] before:w-px before:h-4 before:bg-ink/20 before:top-[-16px]">
              <div className="font-bold text-viz-fp">{formatExpectedCount(falsePositives)}</div>
              <div className="text-[10px] text-ink/50 text-center">Test +<br/>(False Pos)</div>
            </div>
            <div className="flex flex-col items-center w-1/2 relative before:absolute before:content-[''] before:w-px before:h-4 before:bg-ink/20 before:top-[-16px]">
              <div className="font-bold">{formatExpectedCount(trueNegatives)}</div>
              <div className="text-[10px] text-ink/50 text-center">Test -<br/>(True Neg)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IconArray({ iconCounts }: { iconCounts: ReturnType<typeof allocateIconCounts> }) {
  const dots = 1000;
  const cols = 25;
  
  const tp = iconCounts.truePositives;
  const fp = iconCounts.falsePositives;
  const fn = iconCounts.falseNegatives;
  
  const types = new Array(dots).fill('tn');
  for (let i = 0; i < tp; i++) types[i] = 'tp';
  for (let i = tp; i < tp + fp; i++) types[i] = 'fp';
  for (let i = tp + fp; i < tp + fp + fn; i++) types[i] = 'fn';

  return (
    <svg viewBox="0 0 250 400" className="w-full max-w-[200px] h-auto drop-shadow-sm">
      {types.map((type, i) => {
        const x = (i % cols) * 10 + 5;
        const y = Math.floor(i / cols) * 10 + 5;
        
        let fill = 'transparent';
        let stroke = 'rgba(26, 26, 26, 0.15)';
        
        if (type === 'tp') { fill = '#1a1a1a'; stroke = '#1a1a1a'; }
        if (type === 'fp') { fill = '#c84b31'; stroke = '#c84b31'; }
        if (type === 'fn') { fill = '#8a8a8a'; stroke = '#8a8a8a'; }

        return (
          <circle 
            key={i} 
            cx={x} 
            cy={y} 
            r={3.5} 
            fill={fill} 
            stroke={stroke}
            strokeWidth={1}
            className="transition-all duration-300 ease-in-out"
          />
        );
      })}
    </svg>
  );
}

function AiSidebar({ onClose, context }: { onClose: () => void, context: any }) {
  const [messages, setMessages] = useState<{role: 'user'|'ai', text: string}[]>([
    { role: 'ai', text: "I can explain the current illustrative numbers. Each question is sent to AI; avoid sensitive information. What would you like to know?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "Why is the result so surprising?",
    "What happens if the base rate doubles?",
    "Explain this like I'm 5 years old."
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, text }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const result=await callAI<{answer:string}>('bayes.explain',{prior:context.prior,sensitivity:context.sensitivity,fpr:context.fpr,question:text});
      setMessages([...newMessages,{role:'ai',text:result.answer}]);
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: 'ai', text: error instanceof Error ? error.message : 'AI explanation unavailable. The calculator still works.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      role="complementary"
      aria-label="AI Explainer"
      className="fixed inset-0 h-dvh w-full xl:relative xl:inset-auto xl:h-screen xl:w-96 xl:shrink-0 bg-white border-l border-ink/10 shadow-2xl z-50 flex flex-col"
    >
      <div className="p-4 border-b border-ink/10 flex justify-between items-center bg-bg-warm">
        <div className="flex items-center gap-2 font-accent font-medium">
          <Sparkles size={16} className="text-viz-fp" />
          AI Explainer
        </div>
        <button onClick={onClose} aria-label="Close AI Explainer" className="p-2 hover:bg-ink/5 rounded-full transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-text-ink text-bg-warm rounded-tr-sm' : 'bg-bg-warm border border-ink/10 rounded-tl-sm'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-bg-warm border border-ink/10 p-3 rounded-xl rounded-tl-sm text-sm flex gap-1">
              <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-ink/40 rounded-full" />
              <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-ink/40 rounded-full" />
              <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-ink/40 rounded-full" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-ink/10 bg-bg-warm/50">
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {suggestedQuestions.map((q, i) => (
              <button 
                key={i}
                onClick={() => handleSend(q)}
                className="text-[11px] font-accent bg-white border border-ink/10 px-2 py-1 rounded-full hover:border-ink/30 transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
            aria-label="Ask the AI Explainer a question"
            placeholder="Ask a question..."
            className="flex-1 bg-white border border-ink/20 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-ink transition-colors"
          />
          <button 
            onClick={() => handleSend(input)}
            aria-label="Send question to AI"
            disabled={isLoading || !input.trim()}
            className="bg-text-ink text-bg-warm p-2 rounded-full hover:bg-text-ink/80 disabled:opacity-50 transition-colors shrink-0"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
    >
      <div className="max-w-3xl w-full mb-6 flex items-center gap-2 text-ink">
        <Brain size={28} />
        <span className="font-display text-2xl tracking-wide">The Bayesian Translator</span>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-3xl border border-ink/10 max-w-3xl w-full shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <h1 className="font-display text-4xl md:text-5xl mb-8">Welcome to The Bayesian Translator</h1>
        
        <div className="space-y-6 text-ink/80 leading-relaxed">
          <p>
            <strong className="text-ink font-semibold">What is this?</strong> Conditional probabilities can be unintuitive. If a test is described as "90% accurate," that alone does not tell us the probability of having a condition given a positive result. That depends on the prior, sensitivity, and false-positive rate. This tool translates confusing probability claims into formats that human brains can actually understand.
          </p>
          
          <p>
            <strong className="text-ink font-semibold">How it works:</strong> Click <strong>Begin Translation</strong> to enter the laboratory. You can paste a real-world claim, choose a classic scenario (like the Mammogram Paradox), or adjust the sliders manually. The engine will instantly translate the abstract percentages into a step-by-step formula, a natural frequency tree, and a visual icon array.
          </p>
          
          <p>
            <strong className="text-ink font-semibold">The Goal:</strong> To help you overcome "base rate neglect"—a common cognitive bias where we ignore the underlying rarity of an event. By seeing the math translated into physical dots and whole people, you will build a stronger, more accurate intuition for decision-making under uncertainty.
          </p>
        </div>

        <div className="mt-12 flex justify-start">
          <button 
            onClick={onStart}
            className="bg-text-ink text-bg-warm px-8 py-4 rounded-full font-accent uppercase tracking-widest text-sm hover:bg-text-ink/80 transition-colors flex items-center gap-3"
          >
            Begin Translation <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

