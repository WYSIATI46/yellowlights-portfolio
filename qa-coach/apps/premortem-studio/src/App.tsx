import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { callAI } from './aiClient';
import { ArrowRight, ArrowLeft, Plus, Trash2, Printer, AlertTriangle, CheckCircle2, BrainCircuit, ShieldAlert, Target, Calendar, Tag } from 'lucide-react';
import { cn } from './lib/utils';

type Step = 'intro' | 'setup' | 'success' | 'failure' | 'causal' | 'redteam' | 'tripwires' | 'report';

interface DecisionData {
  name: string;
  goal: string;
  timeline: string;
  category: string;
  successStory: string;
  failureStory: string;
  successDrivers: string[];
  failureDrivers: string[];
  redTeamChallenges: { challenge: string; response: string }[];
  tripwires: { condition: string; date: string }[];
}

const CATEGORIES = ['Career', 'Financial', 'Project', 'Product', 'Relationship', 'Other'];

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>('intro');
  const [isGenerating, setIsGenerating] = useState(false);
  const [redTeamSource, setRedTeamSource] = useState<'ai' | 'manual' | 'fallback'>('manual');
  const [data, setData] = useState<DecisionData>({
    name: '',
    goal: '',
    timeline: '',
    category: '',
    successStory: '',
    failureStory: '',
    successDrivers: [''],
    failureDrivers: [''],
    redTeamChallenges: [],
    tripwires: [{ condition: '', date: '' }],
  });

  const updateData = (updates: Partial<DecisionData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const handleNext = () => {
    const steps: Step[] = ['setup', 'success', 'failure', 'causal', 'redteam', 'tripwires', 'report'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      if (steps[currentIndex + 1] === 'redteam' && data.redTeamChallenges.length === 0) {
        useManualChallenges('manual');
      }
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const steps: Step[] = ['setup', 'success', 'failure', 'causal', 'redteam', 'tripwires', 'report'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const useManualChallenges = (source: 'manual' | 'fallback') => {
    setRedTeamSource(source);
    updateData({ redTeamChallenges: [
      { challenge: 'Which external dependency could delay your plan, and how would you respond?', response: '' },
      { challenge: 'What assumption about stakeholders or the environment may be wrong?', response: '' },
      { challenge: 'What evidence would make you stop or revise this plan?', response: '' },
    ] });
  };

  const generateRedTeamChallenges = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setCurrentStep('redteam');
    try {
      const {name, goal, timeline, category, failureStory, failureDrivers} = data;
      const result = await callAI<{challenges:string[]}>('premortem.redteam', {name, goal, timeline, category, failureStory, failureDrivers});
      if (!Array.isArray(result.challenges) || result.challenges.length !== 3 || !result.challenges.every(q => typeof q === 'string' && q.trim())) throw new Error('Invalid response');
      updateData({redTeamChallenges: result.challenges.map(challenge => ({challenge,response:''}))});
      setRedTeamSource('ai');
    } catch {
      useManualChallenges('fallback');
    } finally { setIsGenerating(false); }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'intro':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >            <div className="bg-white border border-ink/20 rounded-3xl p-8 md:p-12 shadow-sm space-y-8">
              <h1 className="font-display text-4xl md:text-5xl text-ink">Welcome to Pre-Mortem & Red-Team Studio</h1>
              
              <div className="space-y-6">
                <p className="font-sans text-ink/80 leading-relaxed text-lg">
                  <strong className="font-semibold text-ink">What is this?</strong> Human beings are wired for optimism. When planning a project, making a career move, or launching a product, we systematically underestimate costs, timelines, and failure risks—a cognitive blind spot known as the planning fallacy. This studio is designed to stress-test your decisions before they become irreversible.
                </p>
                
                <p className="font-sans text-ink/80 leading-relaxed text-lg">
                  <strong className="font-semibold text-ink">How it works:</strong> Click <strong>Begin</strong> to set up your decision. You'll imagine it was a massive success, and then imagine it failed completely (a pre-mortem). You'll map the causal drivers for both, and then an AI Red Team will actively challenge your assumptions. Finally, you'll set observable tripwires to catch failures early.
                </p>
                
                <p className="font-sans text-ink/80 leading-relaxed text-lg">
                  <strong className="font-semibold text-ink">The Goal:</strong> To bypass our natural optimism bias, build robust mitigations against failure, and generate a concrete, shareable report that stabilizes your decision cycle.
                </p>
              </div>

              <div className="pt-8">
                <button
                  onClick={() => setCurrentStep('setup')}
                  className="flex items-center gap-2 px-8 py-4 bg-ink text-warm rounded-full font-accent text-sm uppercase tracking-wider hover:bg-ink/80 transition-colors"
                >
                  Begin <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        );

      case 'setup':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h2 className="font-display text-4xl text-ink">Decision Setup</h2>
              <p className="text-ink/70 font-sans">Define the parameters of your project or decision.</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="font-accent font-medium text-sm uppercase tracking-wider text-ink/80 flex items-center gap-2">
                  <Target className="w-4 h-4" /> Project / Decision Name
                </label>
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => updateData({ name: e.target.value })}
                  className="w-full bg-white border border-ink/20 rounded-xl p-4 font-sans text-lg focus:outline-none focus:ring-2 focus:ring-ink/50 transition-shadow"
                  placeholder="e.g., Q3 Product Launch, Moving to Seattle"
                />
              </div>

              <div className="space-y-2">
                <label className="font-accent font-medium text-sm uppercase tracking-wider text-ink/80 flex items-center gap-2">
                  <Target className="w-4 h-4" /> The Goal
                </label>
                <textarea
                  value={data.goal}
                  onChange={(e) => updateData({ goal: e.target.value })}
                  className="w-full bg-white border border-ink/20 rounded-xl p-4 font-sans focus:outline-none focus:ring-2 focus:ring-ink/50 transition-shadow min-h-[100px]"
                  placeholder="What does a successful outcome look like?"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="font-accent font-medium text-sm uppercase tracking-wider text-ink/80 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Rough Timeline
                  </label>
                  <input
                    type="text"
                    value={data.timeline}
                    onChange={(e) => updateData({ timeline: e.target.value })}
                    className="w-full bg-white border border-ink/20 rounded-xl p-4 font-sans focus:outline-none focus:ring-2 focus:ring-ink/50 transition-shadow"
                    placeholder="e.g., 6 months, By end of year"
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-accent font-medium text-sm uppercase tracking-wider text-ink/80 flex items-center gap-2">
                    <Tag className="w-4 h-4" /> Category
                  </label>
                  <select
                    value={data.category}
                    onChange={(e) => updateData({ category: e.target.value })}
                    className="w-full bg-white border border-ink/20 rounded-xl p-4 font-sans focus:outline-none focus:ring-2 focus:ring-ink/50 transition-shadow appearance-none"
                  >
                    <option value="" disabled>Select a category...</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'success':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-accent text-xs font-semibold tracking-wide uppercase mb-2">
                <CheckCircle2 className="w-3 h-3" /> Prospective Hindsight
              </div>
              <h2 className="font-display text-4xl text-ink">The Success Story</h2>
              <p className="text-ink/70 font-sans text-balance">
                Imagine reaching the end of your planned timeline{data.timeline.trim() ? ` (${data.timeline.trim()})` : ""}. The decision was a massive success. Describe what happened and how you feel.
              </p>
            </div>

            <textarea
              value={data.successStory}
              onChange={(e) => updateData({ successStory: e.target.value })}
              className="w-full bg-white border border-ink/20 rounded-2xl p-6 font-sans text-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-shadow min-h-[300px] resize-y"
              placeholder="At the end of the planned timeline..."
            />
          </motion.div>
        );

      case 'failure':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-800 font-accent text-xs font-semibold tracking-wide uppercase mb-2">
                <AlertTriangle className="w-3 h-3" /> The Pre-Mortem
              </div>
              <h2 className="font-display text-4xl text-ink">The Failure Story</h2>
              <p className="text-ink/70 font-sans text-balance">
                Imagine reaching the end of your planned timeline{data.timeline.trim() ? ` (${data.timeline.trim()})` : ""}. The project failed completely. Describe what went wrong.
              </p>
            </div>

            <div className="bg-white/50 border border-ink/10 rounded-xl p-4 text-sm font-sans text-ink/70">
              <strong className="font-accent uppercase tracking-wider text-xs text-ink block mb-1">Stuck? Consider:</strong>
              Execution risks, external market factors, relationship dynamics, resource constraints, or personal burnout.
            </div>

            <textarea
              value={data.failureStory}
              onChange={(e) => updateData({ failureStory: e.target.value })}
              className="w-full bg-white border border-ink/20 rounded-2xl p-6 font-sans text-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-shadow min-h-[300px] resize-y"
              placeholder="At the end of the planned timeline, everything fell apart because..."
            />
          </motion.div>
        );

      case 'causal':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h2 className="font-display text-4xl text-ink">Causal Mapping</h2>
              <p className="text-ink/70 font-sans">Identify the 3-5 key drivers for both scenarios.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Success Drivers */}
              <div className="space-y-4">
                <h3 className="font-accent font-semibold text-emerald-800 uppercase tracking-wider text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Success Drivers
                </h3>
                <div className="space-y-3">
                  {data.successDrivers.map((driver, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={driver}
                        onChange={(e) => {
                          const newDrivers = [...data.successDrivers];
                          newDrivers[idx] = e.target.value;
                          updateData({ successDrivers: newDrivers });
                        }}
                        className="flex-1 bg-white border border-ink/20 rounded-lg p-3 font-sans focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        placeholder={`Key driver ${idx + 1}`}
                      />
                      {data.successDrivers.length > 1 && (
                        <button
                          onClick={() => {
                            const newDrivers = data.successDrivers.filter((_, i) => i !== idx);
                            updateData({ successDrivers: newDrivers });
                          }}
                          className="p-3 text-ink/40 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => updateData({ successDrivers: [...data.successDrivers, ''] })}
                    className="text-sm font-accent font-medium text-ink/60 hover:text-ink flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Driver
                  </button>
                </div>
              </div>

              {/* Failure Drivers */}
              <div className="space-y-4">
                <h3 className="font-accent font-semibold text-red-800 uppercase tracking-wider text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Failure Drivers
                </h3>
                <div className="space-y-3">
                  {data.failureDrivers.map((driver, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={driver}
                        onChange={(e) => {
                          const newDrivers = [...data.failureDrivers];
                          newDrivers[idx] = e.target.value;
                          updateData({ failureDrivers: newDrivers });
                        }}
                        className="flex-1 bg-white border border-ink/20 rounded-lg p-3 font-sans focus:outline-none focus:ring-2 focus:ring-red-500/50"
                        placeholder={`Failure mode ${idx + 1}`}
                      />
                      {data.failureDrivers.length > 1 && (
                        <button
                          onClick={() => {
                            const newDrivers = data.failureDrivers.filter((_, i) => i !== idx);
                            updateData({ failureDrivers: newDrivers });
                          }}
                          className="p-3 text-ink/40 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => updateData({ failureDrivers: [...data.failureDrivers, ''] })}
                    className="text-sm font-accent font-medium text-ink/60 hover:text-ink flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Driver
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'redteam':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ink text-warm font-accent text-xs font-semibold tracking-wide uppercase mb-2">
                <BrainCircuit className="w-3 h-3" /> {redTeamSource === 'ai' ? 'AI Red-Team' : 'Red-Team'}
              </div>
              <h2 className="font-display text-4xl text-ink">The Skeptic Speaks</h2>
              <p className="text-ink/70 font-sans text-balance">
                {redTeamSource === 'ai' ? 'Our AI skeptic reviewed your plan. How will you respond?' : redTeamSource === 'fallback' ? 'AI is unavailable. These are general reflection prompts, not a personalized AI review.' : 'Use these general reflection prompts, or request tailored AI challenges.'}
              </p>
            </div>

            {!isGenerating && redTeamSource !== 'ai' && (
              <div className="space-y-3">
                <p className="text-sm text-ink/70">AI review sends your plan and failure drivers to our AI provider. Avoid confidential or identifying information. Generating replaces the general prompts and any responses entered below.</p>
                <button type="button" onClick={generateRedTeamChallenges} className="px-5 py-3 rounded-full bg-ink text-warm font-accent text-sm">Generate AI Challenges</button>
              </div>
            )}
            {isGenerating ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-8 h-8 border-4 border-ink/20 border-t-ink rounded-full animate-spin" />
                <p className="font-accent text-sm uppercase tracking-widest text-ink/60 animate-pulse">Analyzing vulnerabilities...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {data.redTeamChallenges.map((item, idx) => (
                  <div key={idx} className="bg-white border border-ink/20 rounded-2xl overflow-hidden shadow-sm">
                    <div className="bg-ink text-warm p-4 font-sans leading-relaxed">
                      <div className="font-accent text-xs uppercase tracking-wider text-warm/60 mb-2 flex items-center gap-2">
                        <ShieldAlert className="w-3 h-3" /> Challenge {idx + 1}
                      </div>
                      <p>{item.challenge}</p>
                    </div>
                    <div className="p-4 bg-warm/30">
                      <textarea
                        value={item.response}
                        onChange={(e) => {
                          const newChallenges = [...data.redTeamChallenges];
                          newChallenges[idx].response = e.target.value;
                          updateData({ redTeamChallenges: newChallenges });
                        }}
                        className="w-full bg-white border border-ink/10 rounded-xl p-4 font-sans focus:outline-none focus:ring-2 focus:ring-ink/50 transition-shadow min-h-[100px]"
                        placeholder="Your mitigation strategy..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        );

      case 'tripwires':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2">
              <h2 className="font-display text-4xl text-ink">Safeguards & Tripwires</h2>
              <p className="text-ink/70 font-sans text-balance">
                Set specific, observable conditions that would signal the decision is going wrong and trigger a mandatory review.
              </p>
            </div>

            <div className="space-y-4">
              {data.tripwires.map((tripwire, idx) => (
                <div key={idx} className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-2xl border border-ink/20 shadow-sm">
                  <div className="flex-1 space-y-2">
                    <label className="font-accent text-xs uppercase tracking-wider text-ink/60">Condition</label>
                    <input
                      type="text"
                      value={tripwire.condition}
                      onChange={(e) => {
                        const newTripwires = [...data.tripwires];
                        newTripwires[idx].condition = e.target.value;
                        updateData({ tripwires: newTripwires });
                      }}
                      className="w-full bg-warm/50 border border-ink/10 rounded-lg p-3 font-sans focus:outline-none focus:ring-2 focus:ring-ink/50"
                      placeholder="e.g., If we haven't hit 1,000 users by..."
                    />
                  </div>
                  <div className="w-full md:w-48 space-y-2">
                    <label className="font-accent text-xs uppercase tracking-wider text-ink/60">Review Date</label>
                    <input
                      type="date"
                      value={tripwire.date}
                      onChange={(e) => {
                        const newTripwires = [...data.tripwires];
                        newTripwires[idx].date = e.target.value;
                        updateData({ tripwires: newTripwires });
                      }}
                      className="w-full bg-warm/50 border border-ink/10 rounded-lg p-3 font-sans focus:outline-none focus:ring-2 focus:ring-ink/50"
                    />
                  </div>
                  {data.tripwires.length > 1 && (
                    <div className="flex items-end pb-1">
                      <button
                        onClick={() => {
                          const newTripwires = data.tripwires.filter((_, i) => i !== idx);
                          updateData({ tripwires: newTripwires });
                        }}
                        className="p-3 text-ink/40 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
              <button
                onClick={() => updateData({ tripwires: [...data.tripwires, { condition: '', date: '' }] })}
                className="text-sm font-accent font-medium text-ink/60 hover:text-ink flex items-center gap-1 transition-colors pt-2"
              >
                <Plus className="w-4 h-4" /> Add Tripwire
              </button>
            </div>
          </motion.div>
        );

      case 'report':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 pb-20"
          >
            <div className="flex justify-between items-end no-print">
              <div className="space-y-2">
                <h2 className="font-display text-4xl text-ink">Pre-Mortem Report</h2>
                <p className="text-ink/70 font-sans">Your decision has been stress-tested.</p>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 bg-ink text-warm rounded-full font-accent text-sm uppercase tracking-wider hover:bg-ink/80 transition-colors"
              >
                <Printer className="w-4 h-4" /> Print / Save
              </button>
            </div>

            <div className="bg-white border border-ink/20 rounded-3xl p-8 md:p-12 shadow-sm space-y-12 print:border-none print:shadow-none print:p-0">
              {/* Header */}
              <div className="border-b border-ink/10 pb-8">
                <div className="font-accent text-sm uppercase tracking-widest text-ink/50 mb-4">{data.category} Decision</div>
                <h1 className="font-display text-5xl text-ink mb-6">{data.name || 'Untitled Decision'}</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-accent text-xs uppercase tracking-wider text-ink/50 mb-2">The Goal</h3>
                    <p className="font-sans text-ink leading-relaxed">{data.goal || 'Not specified'}</p>
                  </div>
                  <div>
                    <h3 className="font-accent text-xs uppercase tracking-wider text-ink/50 mb-2">Timeline</h3>
                    <p className="font-sans text-ink leading-relaxed">{data.timeline || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              {/* Stories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <h3 className="font-display text-2xl text-ink flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" /> Success Story
                  </h3>
                  <p className="font-sans text-ink/80 leading-relaxed italic border-l-2 border-emerald-200 pl-4">
                    "{data.successStory || 'No story provided.'}"
                  </p>
                  <div>
                    <h4 className="font-accent text-xs uppercase tracking-wider text-ink/50 mb-3">Key Drivers</h4>
                    <ul className="space-y-2">
                      {data.successDrivers.filter(Boolean).map((d, i) => (
                        <li key={i} className="font-sans text-sm flex items-start gap-2">
                          <span className="text-emerald-500 mt-0.5">•</span> {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="font-display text-2xl text-ink flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6 text-red-600" /> Failure Story
                  </h3>
                  <p className="font-sans text-ink/80 leading-relaxed italic border-l-2 border-red-200 pl-4">
                    "{data.failureStory || 'No story provided.'}"
                  </p>
                  <div>
                    <h4 className="font-accent text-xs uppercase tracking-wider text-ink/50 mb-3">Failure Modes</h4>
                    <ul className="space-y-2">
                      {data.failureDrivers.filter(Boolean).map((d, i) => (
                        <li key={i} className="font-sans text-sm flex items-start gap-2">
                          <span className="text-red-500 mt-0.5">•</span> {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Red Team */}
              {data.redTeamChallenges.length > 0 && (
                <div className="border-t border-ink/10 pt-8 space-y-6">
                  <h3 className="font-display text-2xl text-ink flex items-center gap-2">
                    <BrainCircuit className="w-6 h-6" /> Red-Team Analysis
                  </h3>
                  <div className="grid grid-cols-1 gap-6">
                    {data.redTeamChallenges.map((item, idx) => (
                      <div key={idx} className="bg-warm/30 rounded-2xl p-6 border border-ink/10">
                        <div className="font-accent text-xs uppercase tracking-wider text-ink/50 mb-2">Challenge {idx + 1}</div>
                        <p className="font-sans font-medium text-ink mb-4">{item.challenge}</p>
                        <div className="border-l-2 border-ink/20 pl-4">
                          <div className="font-accent text-[10px] uppercase tracking-wider text-ink/40 mb-1">Mitigation</div>
                          <p className="font-sans text-sm text-ink/80">{item.response || 'No mitigation provided.'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tripwires */}
              {data.tripwires.filter(t => t.condition).length > 0 && (
                <div className="border-t border-ink/10 pt-8 space-y-6">
                  <h3 className="font-display text-2xl text-ink">Safeguards & Tripwires</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.tripwires.filter(t => t.condition).map((t, idx) => (
                      <div key={idx} className="bg-ink text-warm rounded-xl p-5">
                        <div className="font-accent text-xs uppercase tracking-wider text-warm/50 mb-2">
                          Review Date: {t.date || 'TBD'}
                        </div>
                        <p className="font-sans text-sm leading-relaxed">{t.condition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        );
    }
  };

  const steps: Step[] = ['setup', 'success', 'failure', 'causal', 'redteam', 'tripwires', 'report'];
  const currentIndex = steps.indexOf(currentStep);
  const progress = currentStep === 'intro' ? 0 : ((currentIndex + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen editorial-grid flex flex-col">
      {/* Header */}
      <header className="no-print bg-warm/80 backdrop-blur-md border-b border-ink/10 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-display text-xl tracking-wide">Yellowlights<span className="text-ink/40">.ai</span></div>
          <div className="font-accent text-xs uppercase tracking-widest text-ink/60">Pre-Mortem Studio</div>
        </div>
        {/* Progress Bar */}
        <div className="h-1 bg-ink/5 w-full">
          <motion.div 
            className="h-full bg-ink"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-12 md:py-20">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </main>

      {/* Footer Navigation */}
      {currentStep !== 'report' && currentStep !== 'intro' && (
        <footer className="no-print bg-white border-t border-ink/10 fixed bottom-0 left-0 right-0 z-50">
          <div className="max-w-3xl mx-auto px-6 h-20 flex items-center justify-between">
            <button
              onClick={handleBack}
              disabled={currentIndex === 0 || isGenerating}
              className="flex items-center gap-2 px-4 py-2 font-accent text-sm uppercase tracking-wider text-ink/60 hover:text-ink disabled:opacity-30 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            
            <div className="flex gap-1">
              {steps.map((s, i) => (
                <div 
                  key={s} 
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    i === currentIndex ? "bg-ink" : i < currentIndex ? "bg-ink/30" : "bg-ink/10"
                  )} 
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={isGenerating}
              className="flex items-center gap-2 px-6 py-3 bg-ink text-warm rounded-full font-accent text-sm uppercase tracking-wider hover:bg-ink/80 disabled:opacity-50 transition-colors"
            >
              {currentIndex === steps.length - 2 ? 'Generate Report' : 'Continue'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

