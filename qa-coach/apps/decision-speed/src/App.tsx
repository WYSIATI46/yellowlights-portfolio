import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowLeft, Activity, Brain, Clock, AlertTriangle, Info, Shield, RefreshCw } from 'lucide-react';
import { callAI } from './aiClient';

type Step = 'intro' | 'input' | 'q0' | 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'calculating' | 'result' | 'override';

type Question = {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  type: 'scale' | 'choice';
  options?: { label: string; value: number; description?: string }[];
  minLabel?: string;
  maxLabel?: string;
};

const questions: Question[] = [
  {
    id: 'reversibility',
    title: 'Reversibility',
    description: 'How easy is it to undo or adjust this decision later?',
    icon: RefreshCw,
    type: 'scale',
    minLabel: 'Very Easy',
    maxLabel: 'Nearly Impossible',
  },
  {
    id: 'stakes',
    title: 'Stakes',
    description: 'What is the magnitude of consequences if this goes wrong?',
    icon: AlertTriangle,
    type: 'scale',
    minLabel: 'Negligible',
    maxLabel: 'Catastrophic',
  },
  {
    id: 'time',
    title: 'Time Pressure',
    description: 'How much time is genuinely available for deliberation?',
    icon: Clock,
    type: 'scale',
    minLabel: 'Minutes/Hours',
    maxLabel: 'Weeks/Months',
  },
  {
    id: 'info',
    title: 'Information Availability',
    description: 'Do you have the key information you need, or is more available?',
    icon: Info,
    type: 'choice',
    options: [
      { label: 'Yes', value: 1, description: 'I have what I need' },
      { label: 'Somewhat', value: 3, description: 'Missing some pieces' },
      { label: 'No', value: 5, description: 'Significant gaps exist' },
    ]
  },
  {
    id: 'expertise',
    title: 'Domain Expertise',
    description: 'How experienced are you with this type of decision?',
    icon: Shield,
    type: 'choice',
    options: [
      { label: 'Expert', value: 1, description: 'I do this all the time' },
      { label: 'Intermediate', value: 3, description: 'I have some experience' },
      { label: 'Novice', value: 5, description: 'This is new territory' },
    ]
  },
  {
    id: 'emotion',
    title: 'Emotional Loading',
    description: 'How emotionally activated are you about this decision right now?',
    icon: Activity,
    type: 'choice',
    options: [
      { label: 'Low', value: 1, description: 'Calm and detached' },
      { label: 'Medium', value: 3, description: 'Invested but clear' },
      { label: 'High', value: 5, description: 'Anxious, triggered, or rushed' },
    ]
  }
];

const calculateProfile = (answers: Record<string, number>) => {
  if (answers.emotion === 5) {
    return {
      score: 100,
      title: 'Notice emotional activation — delay until clearer',
      description: 'High emotional loading detected. If it is safe to wait, pause and reassess when calmer. Do not delay urgent safety-critical decisions.',
      tool: 'Emotion De-escalator',
      warning: null
    };
  }

  const score = (answers.reversibility || 1) + (answers.stakes || 1) + (answers.info || 1) + (answers.expertise || 1);
  const normalized = Math.max(0, Math.min(100, ((score - 4) / 16) * 100));
  
  let warning = null;
  if ((answers.time || 5) <= 2 && score > 12) {
    warning = "Warning: You are facing a high-stakes decision with very little time. You may need to negotiate for more time, or use a rapid risk-mitigation framework.";
  }

  if (score <= 8) {
    return {
      score: normalized,
      title: 'Decide now',
      description: 'This decision is reversible, low stakes, and you have enough information. Trust your intuition and move forward.',
      tool: 'Commitment Designer',
      warning
    };
  } else if (score <= 12) {
    return {
      score: normalized,
      title: 'Decide today with a structured 30-minute process',
      description: 'Moderate stakes and reversibility. Don\'t overthink it, but don\'t shoot from the hip either. Timebox your deliberation.',
      tool: 'Rapid Frame Shifter',
      warning
    };
  } else if (score <= 16) {
    return {
      score: normalized,
      title: 'Take 48 hours and use structured analysis',
      description: 'High stakes and moderate reversibility. This requires System 2 thinking. Sleep on it and use a structured framework.',
      tool: 'Reasoning Coach',
      warning
    };
  } else {
    return {
      score: normalized,
      title: 'Slow down significantly — this warrants full deliberation',
      description: 'High stakes and low reversibility. This is a critical juncture. Gather more information, consult experts, and deliberate carefully.',
      tool: 'Pre-Mortem Studio',
      warning
    };
  }
};

const ScaleInput = ({ value, onChange, minLabel, maxLabel }: { value?: number, onChange: (v: number) => void, minLabel?: string, maxLabel?: string }) => {
  return (
    <div className="w-full space-y-4">      <div className="flex justify-between w-full gap-2">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            onClick={() => onChange(num)}
            className={`flex-1 aspect-square max-h-16 rounded-xl flex items-center justify-center text-xl font-accent transition-all ${
              value === num 
                ? 'bg-text-ink text-bg-warm scale-105 shadow-md' 
                : 'bg-white border border-accent-gray text-text-ink hover:bg-accent-gray/50'
            }`}
          >
            {num}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs font-accent uppercase tracking-wider text-text-ink/60">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};

const SpeedGauge = ({ score }: { score: number }) => {
  return (
    <div className="w-full py-8">
      <div className="relative h-4 bg-accent-gray rounded-full overflow-hidden">
        <div className="absolute top-0 left-0 h-full w-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 opacity-30"></div>
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-600"
        ></motion.div>
      </div>
      <div className="flex justify-between mt-4 text-xs font-accent uppercase tracking-widest text-text-ink/60">
        <span>Fast (System 1)</span>
        <span>Slow (System 2)</span>
      </div>
    </div>
  );
};

export default function App() {
  const [step, setStep] = useState<Step>('intro');
  const [decision, setDecision] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [contexts, setContexts] = useState<Record<string, string>>({});
  const [overrideReason, setOverrideReason] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [profileSource,setProfileSource] = useState('local');

  const fetchProfile = async () => {
    setStep('calculating');
    try {
      const payload = {decision, answers:Object.fromEntries(questions.map(q=>[q.id,answers[q.id]])), contexts:Object.fromEntries(questions.map(q=>[q.id,contexts[q.id]||'']))};
      const result=await callAI<{score:number;title:string;description:string;tool:string;warning:string}>('decision-speed.profile',payload);
      if (!Number.isFinite(result.score)||result.score<0||result.score>100||typeof result.title!=='string'||typeof result.description!=='string'||typeof result.tool!=='string') throw new Error('Invalid profile');
      setProfile({...result,warning:result.warning||null});
      setProfileSource('ai');
    } catch { setProfile(calculateProfile(answers)); setProfileSource('fallback'); }
    finally { setStep('result'); }
  };

  const handleAnswer = (id: string, value: number) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleContext = (id: string, value: string) => {
    setContexts(prev => ({ ...prev, [id]: value }));
  };

  const renderStep = () => {
    switch (step) {
      case 'intro':
        return (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-accent-gray"
          >
            <h1 className="font-display text-4xl sm:text-5xl mb-8 text-balance leading-tight">
              Welcome to Decision Speed Calibrator
            </h1>
            
            <div className="space-y-6 font-sans text-lg text-text-ink/80 mb-10 leading-relaxed">
              <p>
                <strong className="text-text-ink font-semibold">What is this?</strong> Most people struggle to match their decision-making process to the stakes of the decision. This tool helps you determine whether a choice calls for fast, intuitive processing or slow, deliberate analysis.
              </p>
              <p>
                <strong className="text-text-ink font-semibold">How it works:</strong> Click <strong className="text-text-ink font-semibold">Start Calibration</strong> to describe your decision. You'll answer a brief 6-question diagnostic assessing reversibility, stakes, time pressure, and emotional loading.
              </p>
              <p>
                <strong className="text-text-ink font-semibold">The Goal:</strong> To prevent both analysis paralysis on simple choices and impulsivity on high-stakes ones. You'll receive a customized speed profile and a recommended framework for your decision.
              </p>
            </div>

            <button 
              onClick={() => setStep('input')}
              className="bg-text-ink text-bg-warm font-accent px-8 py-4 rounded-full text-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              Start Calibration <ArrowRight size={20} />
            </button>
          </motion.div>
        );
      
      case 'input':
        return (
          <motion.div 
            key="input"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-accent-gray"
          >
            <h2 className="font-display text-3xl mb-4">What decision are you facing?</h2>
            <p className="font-sans text-text-ink/70 mb-8">Briefly describe the choice you need to make.</p>
            <textarea 
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              placeholder="e.g., Should I accept the new job offer in Chicago or stay in my current role?"
              className="w-full h-40 bg-bg-warm border border-accent-gray rounded-2xl p-6 font-sans text-lg focus:outline-none focus:border-text-ink resize-none mb-8"
            />
            <div className="flex justify-between">
              <button onClick={() => setStep('intro')} className="p-4 text-text-ink/60 hover:text-text-ink transition-colors">
                <ArrowLeft size={24} />
              </button>
              <button 
                disabled={!decision.trim()}
                onClick={() => setStep('q0')}
                className="bg-text-ink text-bg-warm font-accent px-8 py-4 rounded-full disabled:opacity-50 transition-opacity flex items-center gap-2"
              >
                Continue <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        );

      case 'calculating':
        return (
          <motion.div 
            key="calculating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-3xl p-12 shadow-sm border border-accent-gray flex flex-col items-center justify-center py-20 text-center"
          >
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 border-4 border-accent-gray border-t-text-ink rounded-full mb-8"
            />
            <h2 className="font-display text-2xl mb-2">Analyzing Decision Profile...</h2>
            <p className="font-sans text-text-ink/60">Calibrating reversibility and stakes</p>
          </motion.div>
        );

      case 'result':
        if (!profile) return null;
        return (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-accent-gray"
          >
            <div className="font-accent text-sm tracking-widest uppercase text-text-ink/60 mb-8">
              Decision Profile
            </div>
            <p className="text-sm text-text-ink/70 mb-4">{profileSource === 'ai' ? 'AI-assisted profile (illustrative, not a validated assessment).' : profileSource === 'fallback' ? 'AI unavailable. This is the built-in scoring heuristic.' : 'Built-in scoring heuristic (no AI).'}</p>
            
            <h2 className="font-display text-4xl mb-6 text-balance">{profile.title}</h2>
            
            <SpeedGauge score={profile.score} />

            <div className="bg-bg-warm rounded-2xl p-6 my-8 border border-accent-gray">
              <p className="font-sans text-lg leading-relaxed mb-6">
                {profile.description}
              </p>
              {profile.warning && (
                <div className="flex gap-3 items-start bg-rose-500/10 text-rose-700 p-4 rounded-xl mb-6">
                  <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                  <p className="font-sans text-sm leading-relaxed">{profile.warning}</p>
                </div>
              )}
              <div className="border-t border-accent-gray pt-6">
                <div className="font-accent text-xs tracking-widest uppercase text-text-ink/60 mb-3">
                  Recommended Tool
                </div>
                <button className="w-full bg-white border border-accent-gray p-4 rounded-xl flex items-center justify-between hover:border-text-ink transition-colors group">
                  <span className="font-accent text-lg">{profile.tool}</span>
                  <ArrowRight size={20} className="text-text-ink/40 group-hover:text-text-ink transition-colors" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pt-4">
              <button 
                onClick={() => setStep('override')}
                className="text-text-ink/60 hover:text-text-ink font-sans text-sm underline underline-offset-4"
              >
                I disagree with this speed
              </button>
              <button 
                onClick={() => {
                  setStep('intro');
                  setAnswers({});
                  setContexts({});
                  setDecision('');
                  setProfile(null);
                }}
                className="font-accent px-6 py-3 rounded-full border border-accent-gray hover:bg-bg-warm transition-colors"
              >
                Start Over
              </button>
            </div>
          </motion.div>
        );

      case 'override':
        return (
          <motion.div 
            key="override"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-accent-gray"
          >
            <div className="w-12 h-12 bg-bg-warm rounded-xl flex items-center justify-center text-text-ink mb-8">
              <Info size={24} />
            </div>
            <h2 className="font-display text-3xl mb-4">Override Awareness</h2>
            <p className="font-sans text-lg text-text-ink/80 mb-8">
              It's completely fine to override the recommendation. But before you do, what makes you think a different speed is appropriate?
            </p>
            <textarea 
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="e.g., I know the stakes are high, but I've already been thinking about this for months..."
              className="w-full h-40 bg-bg-warm border border-accent-gray rounded-2xl p-6 font-sans text-lg focus:outline-none focus:border-text-ink resize-none mb-8"
            />
            <div className="flex justify-between">
              <button onClick={() => setStep('result')} className="p-4 text-text-ink/60 hover:text-text-ink transition-colors">
                <ArrowLeft size={24} />
              </button>
              <button 
                disabled={!overrideReason.trim()}
                onClick={() => {
                  alert("Awareness logged. Proceed with your chosen speed.");
                  setStep('result');
                }}
                className="bg-text-ink text-bg-warm font-accent px-8 py-4 rounded-full disabled:opacity-50 transition-opacity flex items-center gap-2"
              >
                Acknowledge <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        );

      default:
        if (step.startsWith('q')) {
          const currentQIndex = parseInt(step.replace('q', ''));
          const q = questions[currentQIndex];
          if (!q) return null;

          return (
            <motion.div 
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-accent-gray"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-bg-warm rounded-xl flex items-center justify-center text-text-ink">
                  <q.icon size={24} />
                </div>
                <div className="font-accent text-sm tracking-widest uppercase text-text-ink/60">
                  Dimension {currentQIndex + 1} of {questions.length}
                </div>
              </div>
              
              <h2 className="font-display text-3xl mb-4">{q.title}</h2>
              <p className="font-sans text-lg text-text-ink/80 mb-10">{q.description}</p>

              {q.type === 'scale' ? (
                <ScaleInput 
                  value={answers[q.id]} 
                  onChange={(v) => handleAnswer(q.id, v)} 
                  minLabel={q.minLabel} 
                  maxLabel={q.maxLabel} 
                />
              ) : (
                <div className="space-y-3">
                  {q.options?.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleAnswer(q.id, opt.value)}
                      className={`w-full text-left p-5 rounded-2xl border transition-all flex flex-col gap-1 ${
                        answers[q.id] === opt.value
                          ? 'bg-text-ink text-bg-warm border-text-ink'
                          : 'bg-white border-accent-gray text-text-ink hover:bg-bg-warm'
                      }`}
                    >
                      <span className="font-accent text-lg">{opt.label}</span>
                      <span className={`font-sans text-sm ${answers[q.id] === opt.value ? 'text-bg-warm/80' : 'text-text-ink/60'}`}>
                        {opt.description}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-8">
                <label className="block font-sans text-sm text-text-ink/70 mb-3">
                  Additional context (optional)
                </label>
                <textarea
                  value={contexts[q.id] || ''}
                  onChange={(e) => handleContext(q.id, e.target.value)}
                  placeholder="Any specific details about this dimension?"
                  className="w-full h-24 bg-bg-warm border border-accent-gray rounded-xl p-4 font-sans text-base focus:outline-none focus:border-text-ink resize-none"
                />
              </div>

              {currentQIndex === questions.length - 1 && <div className="mt-6 space-y-2"><p className="text-sm text-text-ink/70">AI analysis sends your decision, ratings, and context to our AI provider. Avoid confidential or identifying information.</p><button type="button" disabled={!answers[q.id]} onClick={()=>{setProfile(calculateProfile(answers));setProfileSource('local');setStep('result');}} className="underline text-sm disabled:opacity-50">Use built-in scoring instead</button></div>}
              <div className="flex justify-between mt-12">
                <button 
                  onClick={() => setStep(currentQIndex === 0 ? 'input' : `q${currentQIndex - 1}` as Step)} 
                  className="p-4 text-text-ink/60 hover:text-text-ink transition-colors"
                >
                  <ArrowLeft size={24} />
                </button>
                <button 
                  disabled={!answers[q.id]}
                  onClick={() => {
                    if (currentQIndex === questions.length - 1) {
                      void fetchProfile();
                    } else {
                      setStep(`q${currentQIndex + 1}` as Step);
                    }
                  }}
                  className="bg-text-ink text-bg-warm font-accent px-8 py-4 rounded-full disabled:opacity-50 transition-opacity flex items-center gap-2"
                >
                  {currentQIndex === questions.length - 1 ? 'AI Analysis' : 'Next'} <ArrowRight size={20} />
                </button>
              </div>
            </motion.div>
          );
        }
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-3 mb-6 text-text-ink px-2">
          <Brain size={28} />
          <span className="font-display text-2xl tracking-wide">Decision Speed Calibrator</span>
        </div>
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  );
}

