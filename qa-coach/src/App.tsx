import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { requestReview } from './aiClient';
import { ChevronRight, ChevronLeft, Lightbulb, AlertCircle, CheckCircle2, Download, Plus, X } from 'lucide-react';
import clsx from 'clsx';

// --- Types ---
type DecisionContext = { decision: string; type: string; stakes: string };
type Forecast = { best: string; base: string; worst: string };
type ReasoningData = {
  goal: string;
  options: string[];
  assumptions: string;
  evidence: string;
  forecast: Forecast;
  biases: string[];
  commit: string;
};

// --- Constants ---
const DECISION_TYPES = [
  'Career / Professional',
  'Financial / Investment',
  'Relationship / Interpersonal',
  'Product / Design',
  'Business Strategy',
  'Health / Wellness',
  'Education / Learning',
  'Personal Development',
  'Creative Projects',
  'Ethical Dilemmas',
  'Team Management',
  'Public Speaking',
  'Other'
];
const STAKES_LEVELS = ['Low', 'Medium', 'High'];

const BIASES = [
  { id: 'confirmation', name: 'Confirmation Bias', desc: 'Seeking info that confirms existing beliefs' },
  { id: 'sunk_cost', name: 'Sunk Cost Fallacy', desc: 'Continuing because of past investment' },
  { id: 'anchoring', name: 'Anchoring', desc: 'Relying too heavily on the first piece of info' },
  { id: 'availability', name: 'Availability Heuristic', desc: 'Overestimating importance of recent/memorable info' },
  { id: 'status_quo', name: 'Status Quo Bias', desc: 'Preferring things to stay the same' },
  { id: 'overconfidence', name: 'Overconfidence Effect', desc: 'Overestimating one\'s own abilities or judgment' },
];

const STAGES = [
  {
    id: 'goal',
    title: 'Clarify the goal',
    description: 'What outcome are you really optimizing for?',
    socraticPrompt: 'If you achieved this, what would change about your day-to-day?',
    type: 'textarea'
  },
  {
    id: 'options',
    title: 'Map your options',
    description: 'List at least 3 alternatives.',
    socraticPrompt: 'What would you do if your top choice was suddenly impossible?',
    type: 'list'
  },
  {
    id: 'assumptions',
    title: 'Surface assumptions',
    description: 'What would have to be true for your top option to be correct?',
    socraticPrompt: 'What is the one thing you are assuming that, if false, ruins the plan?',
    type: 'textarea'
  },
  {
    id: 'evidence',
    title: 'Weigh evidence',
    description: 'What evidence supports your top option? What contradicts it?',
    socraticPrompt: 'What would a smart person who disagrees with you say?',
    type: 'textarea'
  },
  {
    id: 'forecast',
    title: 'Forecast outcomes',
    description: 'What happens in the best, base, and worst case?',
    socraticPrompt: 'Imagine it is one year later and this failed completely. What happened?',
    type: 'forecast'
  },
  {
    id: 'biases',
    title: 'Check for bias',
    description: 'Which cognitive biases are most likely active right now?',
    socraticPrompt: 'If you were advising a friend in this exact situation, what would you warn them about?',
    type: 'bias'
  },
  {
    id: 'commit',
    title: 'Commit and plan',
    description: 'What is the decision, and what is the first concrete action?',
    socraticPrompt: 'What is the smallest possible step you could take today to test this?',
    type: 'textarea'
  }
];

// --- Animation Variants ---
const pageVariants = {
  initial: { opacity: 0, x: 20, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, x: -20, scale: 0.98, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }
};

// --- Main App Component ---
export default function App() {
  const [step, setStep] = useState(0); // 0: Welcome, 1: Intake, 2–8: Stages, 9: Checkpoint, 10: Snapshot
  const [context, setContext] = useState<DecisionContext>({ decision: '', type: '', stakes: '' });
  const [data, setData] = useState<ReasoningData>({
    goal: '',
    options: [''],
    assumptions: '',
    evidence: '',
    forecast: { best: '', base: '', worst: '' },
    biases: [],
    commit: ''
  });
  const [aiQuestions, setAiQuestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSkipped, setAiSkipped] = useState(false);
  const inFlight = useRef(false);

  const handleNext = () => setStep(s => Math.min(s + 1, 9));
  const handlePrev = () => setStep(s => Math.max(s - 1, 0));

  const skipAI = () => {
    if (inFlight.current) return;
    setAiQuestions([]);
    setAiError(null);
    setAiSkipped(true);
    setStep(10);
  };

  const generateAnalysis = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setIsGenerating(true);
    setAiQuestions([]);
    setAiError(null);
    setAiSkipped(false);
    setStep(10);
    try {
      const questions = await requestReview(context, data);
      setAiQuestions(questions);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'AI review is temporarily unavailable.');
    } finally {
      inFlight.current = false;
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">      <div className="w-full max-w-3xl">
        {/* App Title */}
        <header className="mb-8 md:mb-12 text-center">
          <h1 className="font-display text-3xl md:text-4xl text-gray-900 tracking-wide">Guided Reasoning Coach</h1>
          <div className="w-12 h-1 bg-black mx-auto mt-4"></div>
        </header>

        {/* Progress Indicator */}
        {step >= 2 && step <= 8 && (
          <div className="mb-8 flex items-center justify-between text-sm font-accent text-gray-500">
            <span>Stage {step - 1} of 7</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map(i => (
                <div key={i} className={clsx("h-1 w-8 rounded-full transition-colors", i <= step - 1 ? "bg-text-ink" : "bg-accent-gray")} />
              ))}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 0 && (
            <WelcomeStep key="welcome" onNext={handleNext} />
          )}
          {step === 1 && (
            <IntakeStep key="intake" context={context} setContext={setContext} onNext={handleNext} />
          )}
          {step > 1 && step <= 8 && (
            <ReasoningStep 
              key={`stage-${step}`} 
              stageIndex={step - 2} 
              data={data} 
              context={context}
              setData={setData} 
              onNext={handleNext} 
              onPrev={handlePrev} 
            />
          )}
          {step === 9 && (
            <CheckpointStep key="checkpoint" data={data} context={context} onNext={generateAnalysis} onPrev={handlePrev} onSkip={skipAI} />
          )}
          {step === 10 && (
            <SnapshotStep key="snapshot" data={data} context={context} aiQuestions={aiQuestions} isGenerating={isGenerating} aiError={aiError} aiSkipped={aiSkipped} onRetry={generateAnalysis} onBack={() => setStep(9)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --- Step Components ---

function WelcomeStep({ onNext }: any) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-black/5">
      <h2 className="font-display text-3xl md:text-4xl mb-6">Welcome to Guided Reasoning Coach</h2>
      <div className="space-y-4 text-gray-700 leading-relaxed mb-8">
        <p>
          <strong className="text-gray-900 font-semibold">What is this?</strong> Most people make decisions based on gut feelings and unexamined assumptions. This tool helps you practice structured thinking to make better, more rational choices.
        </p>
        <p>
          <strong className="text-gray-900 font-semibold">How it works:</strong> Click <strong>Begin</strong> to start. You'll be guided through a 7-stage process to clarify your goals, map your options, surface assumptions, and evaluate risks.
        </p>
        <p>
          <strong className="text-gray-900 font-semibold">The Goal:</strong> By the end, you'll have a comprehensive "Reasoning Snapshot" that exposes blind spots and gives you confidence in your final choice.
        </p>
      </div>
      <div className="flex justify-end">
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
        >
          Begin <ChevronRight size={20} />
        </button>
      </div>
    </motion.div>
  );
}

function IntakeStep({ context, setContext, onNext }: any) {
  const isValid = context.decision.trim().length > 5 && context.type && context.stakes;

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-black/5">
      <h2 className="font-display text-4xl md:text-5xl mb-6 text-balance">What decision are you facing?</h2>
      <p className="text-gray-600 mb-8 text-lg">Let's slow down and think this through together.</p>

      <div className="space-y-8">
          <div>
          <label className="block text-base font-accent font-medium text-gray-900 mb-3">The Decision</label>
          <textarea
            value={context.decision}
            onChange={e => setContext({ ...context, decision: e.target.value })}
            placeholder="e.g., Should I take the new job offer at Startup X?"
            className="w-full p-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all resize-none h-32 text-lg"
          />
        </div>

        <div className="space-y-8">
          <div>
            <label className="block text-base font-accent font-medium text-gray-900 mb-3">Category</label>
            <div className="flex flex-wrap gap-2.5">
              {DECISION_TYPES.map(t => (
                <button
                  key={t}
                  onClick={() => setContext({ ...context, type: t })}
                  className={clsx("px-4 py-2 rounded-full text-sm transition-all border", context.type === t ? "bg-black text-white border-black shadow-md" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50")}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-base font-accent font-medium text-gray-900 mb-3">Stakes</label>
            <div className="flex flex-wrap gap-3">
              {STAKES_LEVELS.map(s => (
                <button
                  key={s}
                  onClick={() => setContext({ ...context, stakes: s })}
                  className={clsx("px-6 py-2.5 rounded-full text-sm font-medium transition-all border", context.stakes === s ? "bg-black text-white border-black shadow-md" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50")}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 flex justify-end">
          <button
            onClick={onNext}
            disabled={!isValid}
            className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors"
          >
            Begin Reasoning <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ReasoningStep({ stageIndex, data, context, setData, onNext, onPrev }: any) {
  const stage = STAGES[stageIndex];
  const [showPrompt, setShowPrompt] = useState(false);

  // Validation logic
  let isValid = false;
  let validationMsg = '';
  
  if (stage.type === 'textarea') {
    const text = data[stage.id] as string;
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    isValid = words >= 5;
    validationMsg = isValid ? '' : 'Say at least a bit more...';
  } else if (stage.type === 'list') {
    const validOptions = data.options.filter((o: string) => o.trim().length > 0);
    isValid = validOptions.length >= 3;
    validationMsg = isValid ? '' : `List at least ${3 - validOptions.length} more option(s)`;
  } else if (stage.type === 'forecast') {
    isValid = data.forecast.best.trim() && data.forecast.base.trim() && data.forecast.worst.trim();
    validationMsg = isValid ? '' : 'Fill out all three scenarios';
  } else if (stage.type === 'bias') {
    isValid = data.biases.length > 0;
    validationMsg = isValid ? '' : 'Select at least one potential bias';
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-black/5">
      <h2 className="font-display text-3xl md:text-4xl mb-2">{stage.title}</h2>
      <p className="text-gray-600 mb-8 text-lg">{stage.description}</p>

      {/* Context Panel */}
      <div className="mb-8 p-5 bg-gray-50 rounded-xl border border-gray-100 space-y-4">
        {context?.decision && (
          <div>
            <h3 className="text-xs font-accent font-medium uppercase tracking-wider text-gray-500 mb-1">The Decision</h3>
            <p className="text-sm text-gray-800">{context.decision}</p>
          </div>
        )}
        {stageIndex >= 1 && data.goal.trim() && (
          <div>
            <h3 className="text-xs font-accent font-medium uppercase tracking-wider text-gray-500 mb-1">Your Goal</h3>
            <p className="text-sm text-gray-800">{data.goal}</p>
          </div>
        )}
        {stageIndex >= 2 && data.options.some((o: string) => o.trim()) && (
          <div>
            <h3 className="text-xs font-accent font-medium uppercase tracking-wider text-gray-500 mb-1">Your Options</h3>
            <ul className="list-disc pl-5 text-sm text-gray-800 space-y-0.5">
              {data.options.filter((o: string) => o.trim()).map((opt: string, i: number) => (
                <li key={i}>{opt}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mb-8 min-h-[200px]">
        {stage.type === 'textarea' && (
          <textarea
            value={data[stage.id] as string}
            onChange={e => setData({ ...data, [stage.id]: e.target.value })}
            placeholder="Start typing your thoughts..."
            className="w-full p-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all resize-none h-48 text-lg leading-relaxed"
          />
        )}

        {stage.type === 'list' && (
          <div className="space-y-3">
            {data.options.map((opt: string, i: number) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={e => {
                    const newOpts = [...data.options];
                    newOpts[i] = e.target.value;
                    setData({ ...data, options: newOpts });
                  }}
                  placeholder={`Option ${i + 1}`}
                  className="flex-1 p-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all text-lg"
                />
                {data.options.length > 1 && (
                  <button onClick={() => setData({ ...data, options: data.options.filter((_: any, idx: number) => idx !== i) })} className="p-4 text-gray-400 hover:text-red-500">
                    <X size={20} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => setData({ ...data, options: [...data.options, ''] })}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black py-2"
            >
              <Plus size={16} /> Add another option
            </button>
          </div>
        )}

        {stage.type === 'forecast' && (
          <div className="space-y-4">
            {(['best', 'base', 'worst'] as const).map(scenario => (
              <div key={scenario}>
                <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{scenario} Case</label>
                <input
                  type="text"
                  value={data.forecast[scenario]}
                  onChange={e => setData({ ...data, forecast: { ...data.forecast, [scenario]: e.target.value } })}
                  className="w-full p-4 rounded-xl border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-all"
                />
              </div>
            ))}
          </div>
        )}

        {stage.type === 'bias' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BIASES.map(bias => {
              const isSelected = data.biases.includes(bias.name);
              return (
                <button
                  key={bias.id}
                  onClick={() => {
                    const newBiases = isSelected 
                      ? data.biases.filter((b: string) => b !== bias.name)
                      : [...data.biases, bias.name];
                    setData({ ...data, biases: newBiases });
                  }}
                  className={clsx("p-4 rounded-xl border text-left transition-all", isSelected ? "border-black bg-black text-white" : "border-gray-200 hover:border-gray-300 bg-white text-gray-800")}
                >
                  <div className="font-medium mb-1">{bias.name}</div>
                  <div className={clsx("text-sm", isSelected ? "text-gray-300" : "text-gray-500")}>{bias.desc}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-100">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button onClick={onPrev} className="p-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors">
            <ChevronLeft size={20} />
          </button>
          
          <button 
            onClick={() => setShowPrompt(!showPrompt)}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-black transition-colors"
          >
            <Lightbulb size={16} /> I'm stuck
          </button>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
          {!isValid && <span className="text-sm text-gray-400 italic">{validationMsg}</span>}
          <button
            onClick={onNext}
            disabled={!isValid}
            className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors"
          >
            Next <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-accent-gray/30 p-4 rounded-xl border border-gray-200 flex gap-3 text-gray-800">
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <p className="text-sm font-medium leading-relaxed">{stage.socraticPrompt}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CheckpointStep({ context, onNext, onPrev, onSkip }: any) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-black/5">
      <div className="flex items-center gap-3 mb-6 text-green-600">
        <CheckCircle2 size={32} />
        <h2 className="font-display text-3xl">Reasoning Complete</h2>
      </div>
      
      <p className="text-gray-600 mb-8 text-lg leading-relaxed">
        You've mapped out the architecture of your decision. Before you commit, let's have the AI review your logic. It won't tell you what to do. It will only look for gaps, inconsistencies, or untested assumptions in what you just wrote.
      </p>

      <div className="bg-accent-gray/20 p-6 rounded-xl border border-gray-200 mb-8">
        <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-4">Your Decision</h3>
        <p className="text-xl font-medium text-gray-900">{context.decision}</p>
      </div>

      <p className="text-sm text-gray-600 mb-5">
        AI review sends the decision and reasoning you entered to our AI provider. Avoid including confidential or identifying information. You may also view your snapshot without AI.
      </p>
      <div className="flex justify-between items-center pt-6 border-t border-gray-100">
        <button onClick={onPrev} className="p-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors">
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={onNext}
          className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
        >
          Generate AI Analysis <ChevronRight size={20} />
        </button>
      </div>
      <button onClick={onSkip} className="mt-4 w-full text-sm underline text-gray-700 hover:text-black">
        View snapshot without AI
      </button>
    </motion.div>
  );
}

function SnapshotStep({ data, context, aiQuestions, isGenerating, aiError, aiSkipped, onRetry, onBack }: any) {
  if (isGenerating) {
    return (
      <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="bg-white p-12 rounded-2xl shadow-sm border border-black/5 flex flex-col items-center justify-center min-h-[400px]" role="status" aria-live="polite">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mb-6"></div>
        <h2 className="font-display text-2xl mb-2">Analyzing your logic...</h2>
        <p className="text-gray-500">Looking for gaps and untested assumptions.</p>
      </motion.div>
    );
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-black/5">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h2 className="font-display text-4xl mb-2">Reasoning Snapshot</h2>
          <p className="text-gray-500 font-accent">{new Date().toLocaleDateString()}</p>
        </div>
        <button className="p-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors print:hidden" onClick={() => window.print()} aria-label="Print reasoning snapshot">
          <Download size={20} />
        </button>
      </div>

      <div className="space-y-10">
        <section>
          <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-2">The Decision</h3>
          <p className="text-2xl font-medium text-gray-900">{context.decision}</p>
          <div className="flex gap-2 mt-3">
            <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">{context.type}</span>
            <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">{context.stakes} Stakes</span>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section>
            <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-2">Goal</h3>
            <p className="text-gray-800 leading-relaxed">{data.goal}</p>
          </section>
          <section>
            <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-2">Options</h3>
            <ul className="list-disc pl-5 text-gray-800 space-y-1">
              {data.options.filter((o: string) => o.trim()).map((opt: string, i: number) => <li key={i}>{opt}</li>)}
            </ul>
          </section>
        </div>

        <section>
          <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-2">Assumptions & Evidence</h3>
          <div className="bg-gray-50 p-6 rounded-xl space-y-4">
            <div>
              <span className="font-medium text-gray-900 block mb-1">Core Assumption:</span>
              <p className="text-gray-700">{data.assumptions}</p>
            </div>
            <div>
              <span className="font-medium text-gray-900 block mb-1">Evidence:</span>
              <p className="text-gray-700">{data.evidence}</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-2">Forecast</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
              <span className="text-xs font-bold text-green-800 uppercase block mb-1">Best</span>
              <p className="text-sm text-green-900">{data.forecast.best}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
              <span className="text-xs font-bold text-blue-800 uppercase block mb-1">Base</span>
              <p className="text-sm text-blue-900">{data.forecast.base}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-xl border border-red-100">
              <span className="text-xs font-bold text-red-800 uppercase block mb-1">Worst</span>
              <p className="text-sm text-red-900">{data.forecast.worst}</p>
            </div>
          </div>
        </section>

        <section>
          <h3 className="font-accent font-medium text-sm uppercase tracking-wider text-gray-500 mb-2">Commitment</h3>
          <p className="text-xl font-medium text-gray-900 border-l-4 border-black pl-4 py-1">{data.commit}</p>
        </section>

        {/* AI Analysis Section */}
        <section className="mt-12 pt-10 border-t-2 border-dashed border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <Lightbulb className="text-amber-500" size={28} />
            <h2 className="font-display text-3xl">Questions worth sitting with</h2>
          </div>
          {aiError && (
            <div className="p-4 rounded-xl border border-gray-300 bg-gray-50 mb-4" role="alert">
              <p className="font-medium">AI review unavailable</p>
              <p className="text-sm text-gray-600 mt-2">{aiError} Your reasoning snapshot is available above.</p>
              <button onClick={onRetry} className="mt-3 px-4 py-2 bg-black text-white rounded-lg print:hidden">Retry AI review</button>
            </div>
          )}
          {aiSkipped && (
            <div className="p-4 rounded-xl border border-gray-300 bg-gray-50 mb-4">
              <p className="text-gray-700">You chose to view this snapshot without AI review.</p>
              <button onClick={onRetry} className="mt-3 px-4 py-2 bg-black text-white rounded-lg print:hidden">Generate AI questions</button>
            </div>
          )}
          <div className="space-y-4">
            {aiQuestions.map((q: string, i: number) => (
              <div key={i} className="bg-amber-50/50 p-6 rounded-xl border border-amber-100/50">
                <p className="text-lg text-amber-900 font-medium leading-relaxed">{q}</p>
              </div>
            ))}
          </div>
        </section>
        <button onClick={onBack} className="text-sm underline text-gray-700 print:hidden">Back to review your decision</button>
      </div>
    </motion.div>
  );
}

