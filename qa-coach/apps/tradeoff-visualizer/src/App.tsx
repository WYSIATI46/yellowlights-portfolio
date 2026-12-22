import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Plus,
  X,
  BarChart2,
  ChevronLeft,
  Info,
  Check,
  Sparkles,
  Loader2,
} from "lucide-react";
import { callAI } from './aiClient';

type Option = { id: string; name: string };
type Criterion = { id: string; name: string; weight: number };
type Scores = Record<string, Record<string, number>>;

export default function App() {
  const [step, setStep] = useState(0);
  const [decisionName, setDecisionName] = useState("");

  const [options, setOptions] = useState<Option[]>([
    { id: "o1", name: "" },
    { id: "o2", name: "" },
  ]);

  const [criteria, setCriteria] = useState<Criterion[]>([
    { id: "c1", name: "", weight: 100 },
  ]);

  const [scores, setScores] = useState<Scores>({});

  // --- AI Modal State ---
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [activeCell, setActiveCell] = useState<{optId: string, critId: string} | null>(null);
  const [aiQuestions, setAiQuestions] = useState<string[]>([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [suggestedScore, setSuggestedScore] = useState<number | null>(null);
  const [aiError,setAiError] = useState('');

  // --- Handlers ---

  const addOption = () => {
    if (options.length >= 6) return;
    setOptions([...options, { id: `o${Date.now()}`, name: "" }]);
  };

  const removeOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions(options.filter((o) => o.id !== id));
  };

  const updateOption = (id: string, name: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, name } : o)));
  };

  const addCriterion = () => {
    if (criteria.length >= 6) return;
    setCriteria([...criteria, { id: `c${Date.now()}`, name: "", weight: 0 }]);
  };

  const removeCriterion = (id: string) => {
    if (criteria.length <= 1) return;
    setCriteria(criteria.filter((c) => c.id !== id));
  };

  const updateCriterion = (id: string, name: string) => {
    setCriteria(criteria.map((c) => (c.id === id ? { ...c, name } : c)));
  };

  const initializeWeights = () => {
    const equalWeight = 100 / criteria.length;
    setCriteria(criteria.map((c) => ({ ...c, weight: equalWeight })));
  };

  const handleWeightChange = (id: string, newWeight: number) => {
    setCriteria((prev) => {
      const target = prev.find((c) => c.id === id);
      if (!target) return prev;

      const oldWeight = target.weight;
      const delta = newWeight - oldWeight;
      const others = prev.filter((c) => c.id !== id);
      const sumOthers = others.reduce((sum, c) => sum + c.weight, 0);

      if (delta > 0 && sumOthers === 0) return prev;

      let next = prev.map((c) => {
        if (c.id === id) return { ...c, weight: newWeight };
        if (sumOthers === 0) {
          return {
            ...c,
            weight: Math.max(0, c.weight - delta / others.length),
          };
        }
        return {
          ...c,
          weight: Math.max(0, c.weight - delta * (c.weight / sumOthers)),
        };
      });

      const total = next.reduce((sum, c) => sum + c.weight, 0);
      if (Math.abs(total - 100) > 0.01) {
        const largestOther = [...next]
          .filter((c) => c.id !== id)
          .sort((a, b) => b.weight - a.weight)[0];
        if (largestOther) {
          largestOther.weight += 100 - total;
        }
      }

      return next;
    });
  };

  const updateScore = (
    optionId: string,
    criterionId: string,
    value: number,
  ) => {
    setScores((prev) => ({
      ...prev,
      [optionId]: {
        ...(prev[optionId] || {}),
        [criterionId]: value,
      },
    }));
  };

  const openAiModal = async (optId: string, critId: string) => {
    if (isAiLoading) return;
    setAiError('');
    setActiveCell({ optId, critId });
    setAiModalOpen(true);
    setAiQuestions([]);
    setUserAnswer("");
    setSuggestedScore(null);
    setIsAiLoading(true);

    const opt = options.find((o) => o.id === optId)?.name || "this option";
    const crit = criteria.find((c) => c.id === critId)?.name || "this criterion";
    const otherOpts = options.filter((o) => o.id !== optId).map((o) => o.name).filter(Boolean);

    try {
      const result=await callAI<{questions:string[]}>('tradeoff.questions',{decision:decisionName,option:opt,criterion:crit,otherOptions:otherOpts});
      if (!Array.isArray(result.questions)||result.questions.length<2||result.questions.length>3||!result.questions.every(x=>typeof x==='string')) throw new Error('Incomplete questions');
      setAiQuestions(result.questions);
    } catch {
      setAiError('Tailored AI questions are unavailable. These are built-in general prompts; you can always set the score manually.');
      setAiQuestions(['How does this option perform on this criterion?','What are the pros and cons compared to the alternatives?']);
    } finally {
      setIsAiLoading(false);
    }
  };

  const getAiScore = async () => {
    if (!activeCell || isAiLoading) return;
    setAiError('');
    setIsAiLoading(true);
    const opt = options.find((o) => o.id === activeCell.optId)?.name || "this option";
    const crit = criteria.find((c) => c.id === activeCell.critId)?.name || "this criterion";

    try {
      const result=await callAI<{score:number|null}>('tradeoff.score',{option:opt,criterion:crit,questions:aiQuestions,answer:userAnswer});
      if (result.score===null) { setAiError('Not enough evidence for a meaningful suggestion. Add context or choose your own score.'); setSuggestedScore(null); }
      else if (Number.isInteger(result.score)&&result.score>=1&&result.score<=10) setSuggestedScore(result.score);
      else throw new Error('Invalid score');
    } catch { setAiError('AI scoring is unavailable. Choose your own score in the matrix.'); setSuggestedScore(null); }
    } finally {
      setIsAiLoading(false);
    }
  };

  const applyAiScore = () => {
    if (activeCell && suggestedScore !== null) {
      updateScore(activeCell.optId, activeCell.critId, suggestedScore);
      setAiModalOpen(false);
    }
  };

  // --- Calculations ---

  const results = useMemo(() => {
    return options
      .map((opt) => {
        let total = 0;
        const breakdown: Record<string, number> = {};

        criteria.forEach((crit) => {
          const score = scores[opt.id]?.[crit.id] || 0;
          const weightedScore = score * (crit.weight / 100);
          total += weightedScore;
          breakdown[crit.id] = weightedScore;
        });

        return { ...opt, total, breakdown };
      })
      .sort((a, b) => b.total - a.total);
  }, [options, criteria, scores]);

  const tradeoffStatement = useMemo(() => {
    if (results.length < 2) return null;
    const winner = results[0];
    const runnerUp = results[1];

    if (winner.total === 0 && runnerUp.total === 0) return null;

    const gains: string[] = [];
    const sacrifices: string[] = [];

    criteria.forEach((crit) => {
      const wScore = scores[winner.id]?.[crit.id] || 0;
      const rScore = scores[runnerUp.id]?.[crit.id] || 0;
      const diff = wScore - rScore;

      if (diff > 1) gains.push(crit.name);
      else if (diff < -1) sacrifices.push(crit.name);
    });

    if (gains.length === 0 && sacrifices.length === 0) {
      return `Both options are remarkably similar based on your current weights.`;
    }

    const formatList = (list: string[]) => {
      if (list.length === 0) return "";
      if (list.length === 1) return list[0];
      if (list.length === 2) return `${list[0]} and ${list[1]}`;
      return `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
    };

    if (sacrifices.length > 0 && gains.length > 0) {
      return `To choose ${winner.name || "Option 1"} over ${runnerUp.name || "Option 2"}, you are accepting a lower score in ${formatList(sacrifices)} to maximize ${formatList(gains)}.`;
    } else if (gains.length > 0) {
      return `${winner.name || "Option 1"} strictly dominates ${runnerUp.name || "Option 2"} in ${formatList(gains)}.`;
    } else {
      return `${winner.name || "Option 1"} wins marginally across the board.`;
    }
  }, [results, criteria, scores]);

  // --- Views ---

  const renderStep0 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-3xl mx-auto space-y-16"
    >
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-ink/5">
        <h1 className="font-display text-4xl mb-6 text-balance">
          Welcome to Tradeoff Visualizer
        </h1>
        <div className="space-y-4 text-ink/80 leading-relaxed">
          <p>
            <strong className="text-ink font-semibold">What is this?</strong> Most decisions involve genuine tradeoffs between competing values (e.g., salary vs. autonomy). People typically make these tradeoffs implicitly and inconsistently. This tool makes those implicit tradeoffs explicit and visual.
          </p>
          <p>
            <strong className="text-ink font-semibold">How it works:</strong> You will define a decision, list your options, and establish the criteria that matter. After assigning weights and scoring each option, a dynamic visualization will reveal what your preferences actually imply.
          </p>
          <p>
            <strong className="text-ink font-semibold">The Goal:</strong> By externalizing the decision structure and forcing explicit weighting, this tool helps you avoid bias and reveals the actual tradeoffs you are makingâoften prompting surprising insights.
          </p>
        </div>
      </div>

      <div className="flex justify-center mt-8">
        <button
          onClick={() => setStep(1)}
          className="bg-ink text-paper px-10 py-4 rounded-full font-medium flex items-center gap-2 hover:bg-ink/90 transition-all text-lg"
        >
          Begin <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto"
    >
      <button
        onClick={() => setStep(0)}
        className="mb-8 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
      >
        <ChevronLeft size={16} /> Back
      </button>

      <div>
        <h1 className="font-display text-5xl mb-4 text-balance">
          What are you deciding?
        </h1>
        <p className="text-ink/70 mb-12 text-lg">
          Name your decision and list your options.
        </p>

        <div className="space-y-8">
          <div>
            <label className="block text-sm font-semibold uppercase tracking-wider mb-2">
            The Decision
          </label>
          <input
            type="text"
            placeholder="e.g., Which job offer to accept?"
            className="w-full bg-transparent border-b-2 border-ink/20 focus:border-ink py-3 text-2xl outline-none transition-colors"
            value={decisionName}
            onChange={(e) => setDecisionName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold uppercase tracking-wider mb-4">
            The Options
          </label>
          <div className="space-y-3">
            {options.map((opt, i) => (
              <div key={opt.id} className="flex items-center gap-3">
                <span className="text-ink/40 font-mono w-6">{i + 1}.</span>
                <input
                  type="text"
                  placeholder={`Option ${i + 1}`}
                  className="flex-1 bg-white/50 border border-ink/10 rounded-lg px-4 py-3 outline-none focus:border-ink/50 focus:bg-white transition-all"
                  value={opt.name}
                  onChange={(e) => updateOption(opt.id, e.target.value)}
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(opt.id)}
                    className="p-2 text-ink/40 hover:text-ink transition-colors"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {options.length < 6 && (
            <button
              onClick={addOption}
              className="mt-4 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
            >
              <Plus size={16} /> Add another option
            </button>
          )}
        </div>
      </div>
      </div>

      <div className="mt-16 flex justify-end">
        <button
          onClick={() => setStep(2)}
          disabled={!decisionName || options.some((o) => !o.name)}
          className="bg-ink text-paper px-8 py-4 rounded-full font-medium flex items-center gap-2 hover:bg-ink/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Define Criteria <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto"
    >
      <button
        onClick={() => setStep(1)}
        className="mb-8 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
      >
        <ChevronLeft size={16} /> Back
      </button>

      <h1 className="font-display text-5xl mb-4 text-balance">
        What matters to you?
      </h1>
      <p className="text-ink/70 mb-12 text-lg">
        List the attributes you'll use to evaluate the options.
      </p>

      <div className="space-y-3">
        {criteria.map((crit, i) => (
          <div key={crit.id} className="flex items-center gap-3">
            <span className="text-ink/40 font-mono w-6">{i + 1}.</span>
            <input
              type="text"
              placeholder={`Criterion ${i + 1} (e.g., Salary, Commute)`}
              className="flex-1 bg-white/50 border border-ink/10 rounded-lg px-4 py-3 outline-none focus:border-ink/50 focus:bg-white transition-all"
              value={crit.name}
              onChange={(e) => updateCriterion(crit.id, e.target.value)}
            />
            {criteria.length > 1 && (
              <button
                onClick={() => removeCriterion(crit.id)}
                className="p-2 text-ink/40 hover:text-ink transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
        ))}
      </div>

      {criteria.length < 6 && (
        <button
          onClick={addCriterion}
          className="mt-4 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
        >
          <Plus size={16} /> Add another criterion
        </button>
      )}

      <div className="mt-16 flex justify-end">
        <button
          onClick={() => {
            initializeWeights();
            setStep(3);
          }}
          disabled={criteria.some((c) => !c.name)}
          className="bg-ink text-paper px-8 py-4 rounded-full font-medium flex items-center gap-2 hover:bg-ink/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Assign Weights <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto"
    >
      <button
        onClick={() => setStep(2)}
        className="mb-8 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
      >
        <ChevronLeft size={16} /> Back
      </button>

      <h1 className="font-display text-5xl mb-4 text-balance">
        The Zero-Sum Game
      </h1>
      <p className="text-ink/70 mb-8 text-lg">
        You have 100% to distribute. If you prioritize one thing, something else
        must give.
      </p>

      <div className="mb-12 bg-white/60 p-6 rounded-xl border border-ink/10 flex gap-4 items-start">
        <div className="bg-paper p-2 rounded-full text-ink shrink-0 mt-1">
          <Info size={20} />
        </div>
        <div>
          <h3 className="font-semibold text-sm uppercase tracking-wider text-ink/80 mb-2">Why explicit weighting?</h3>
          <p className="text-ink/70 leading-relaxed text-sm">
            Most decisions involve genuine tradeoffs. We typically make these implicitly, under the influence of whichever attribute is most salient in the moment. By forcing weights to sum to exactly 100%, we prevent "attribute substitution" and reveal the true cost of your priorities.
          </p>
        </div>
      </div>

      <div className="space-y-8 bg-white/40 p-8 rounded-2xl border border-ink/5">
        {criteria.map((crit) => (
          <div key={crit.id}>
            <div className="flex justify-between items-end mb-3">
              <label className="font-medium text-lg">{crit.name}</label>
              <span className="font-mono text-ink/60">
                {Math.round(crit.weight)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={crit.weight}
              onChange={(e) =>
                handleWeightChange(crit.id, parseFloat(e.target.value))
              }
              className="w-full"
            />
          </div>
        ))}
      </div>

      <div className="mt-16 flex justify-end">
        <button
          onClick={() => setStep(4)}
          className="bg-ink text-paper px-8 py-4 rounded-full font-medium flex items-center gap-2 hover:bg-ink/90 transition-all"
        >
          Score Options <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );

  const renderStep4 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto"
    >
      <button
        onClick={() => setStep(3)}
        className="mb-8 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
      >
        <ChevronLeft size={16} /> Back
      </button>

      <h1 className="font-display text-5xl mb-4 text-balance">
        The Objective Matrix
      </h1>
      <p className="text-ink/70 mb-12 text-lg">
        Score each option on each criterion from 1 (Poor) to 10 (Excellent).
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="p-4 border-b border-ink/10 font-semibold uppercase tracking-wider text-sm text-ink/60">
                Options
              </th>
              {criteria.map((crit) => (
                <th
                  key={crit.id}
                  className="p-4 border-b border-ink/10 font-semibold uppercase tracking-wider text-sm text-ink/60 w-32"
                >
                  {crit.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {options.map((opt) => (
              <tr
                key={opt.id}
                className="border-b border-ink/5 hover:bg-white/30 transition-colors"
              >
                <td className="p-4 font-medium text-lg">{opt.name}</td>
                {criteria.map((crit) => (
                  <td key={crit.id} className="p-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        placeholder="-"
                        className="w-16 bg-white/50 border border-ink/10 rounded-lg px-3 py-2 text-center font-mono outline-none focus:border-ink/50 focus:bg-white transition-all"
                        value={scores[opt.id]?.[crit.id] || ""}
                        onChange={(e) =>
                          updateScore(
                            opt.id,
                            crit.id,
                            parseInt(e.target.value) || 0,
                          )
                        }
                      />
                      <button
                        onClick={() => { if (window.confirm('AI evaluation sends the decision, selected option, criterion, and alternative names to our AI provider. Avoid confidential or identifying details. Continue?')) void openAiModal(opt.id, crit.id); }}
                        className="p-2 text-ink/40 hover:text-ink hover:bg-white/50 rounded-lg transition-all"
                        title="Help me score this"
                      >
                        <Sparkles size={16} />
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-16 flex justify-end">
        <button
          onClick={() => setStep(5)}
          className="bg-ink text-paper px-8 py-4 rounded-full font-medium flex items-center gap-2 hover:bg-ink/90 transition-all"
        >
          Reveal Results <BarChart2 size={20} />
        </button>
      </div>
    </motion.div>
  );

  const renderStep5 = () => {
    const maxScore = 10; // since weights sum to 100% (1.0) and max score is 10
    const colors = [
      "#1a1a1a",
      "#5A5A40",
      "#8c8c82",
      "#b5b5b0",
      "#d1d1cf",
      "#e5e5e1",
    ];

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="max-w-6xl mx-auto"
      >        <button
          onClick={() => setStep(4)}
          className="mb-8 flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-ink transition-colors"
        >
          <ChevronLeft size={16} /> Back to Scoring
        </button>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Chart & Insight */}
          <div className="lg:col-span-8 space-y-12">
            <div>
              <h1 className="font-display text-5xl mb-4 text-balance">
                {decisionName || "Your Decision"}
              </h1>
              <p className="text-ink/70 text-lg">
                Watch how the winner changes as you adjust your priorities.
              </p>
            </div>

            {/* Insight Card */}
            {tradeoffStatement && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-ink/5 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-ink"></div>
                <div className="flex gap-4 items-start">
                  <div className="bg-paper p-3 rounded-full text-ink shrink-0">
                    <Info size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold uppercase tracking-wider text-sm text-ink/60 mb-2">
                      Implicit Tradeoff Reveal
                    </h3>
                    <p className="text-xl leading-relaxed font-medium">
                      {tradeoffStatement}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Chart */}
            <div className="space-y-8">
              {results.map((opt, index) => (
                <div key={opt.id} className="relative">
                  <div className="flex justify-between items-end mb-2">
                    <div className="flex items-center gap-3">
                      {index === 0 && <Check size={20} className="text-ink" />}
                      <span
                        className={`font-medium text-xl ${index === 0 ? "text-ink" : "text-ink/60"}`}
                      >
                        {opt.name}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-lg">
                      {opt.total.toFixed(1)}{" "}
                      <span className="text-sm text-ink/40 font-normal">
                        / 10
                      </span>
                    </span>
                  </div>

                  <div className="h-12 bg-white/50 rounded-lg overflow-hidden flex w-full border border-ink/5">
                    <AnimatePresence>
                      {criteria.map((crit, i) => {
                        const widthPct =
                          ((opt.breakdown[crit.id] || 0) / maxScore) * 100;
                        if (widthPct === 0) return null;
                        return (
                          <motion.div
                            key={crit.id}
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPct}%` }}
                            transition={{
                              type: "spring",
                              bounce: 0,
                              duration: 0.5,
                            }}
                            className="h-full border-r border-white/20 last:border-r-0 relative group"
                            style={{
                              backgroundColor: colors[i % colors.length],
                            }}
                          >
                            {/* Tooltip */}
                            <div className="absolute opacity-0 group-hover:opacity-100 bottom-full left-1/2 -translate-x-1/2 mb-2 bg-ink text-paper text-xs py-1 px-2 rounded whitespace-nowrap pointer-events-none transition-opacity z-10">
                              {crit.name}:{" "}
                              {(opt.breakdown[crit.id] || 0).toFixed(1)}
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 pt-4">
              {criteria.map((crit, i) => (
                <div key={crit.id} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: colors[i % colors.length] }}
                  ></div>
                  <span className="text-sm text-ink/70">{crit.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Sensitivity Controls */}
          <div className="lg:col-span-4">
            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-ink/5 sticky top-8">
              <h3 className="font-semibold uppercase tracking-wider text-sm text-ink/60 mb-6">
                Sensitivity Analysis
              </h3>
              <p className="text-sm text-ink/60 mb-8">
                Drag the weights below to see how robust your decision is.
              </p>

              <div className="space-y-6">
                {criteria.map((crit, i) => (
                  <div key={crit.id}>
                    <div className="flex justify-between items-end mb-2">
                      <label className="font-medium text-sm flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: colors[i % colors.length] }}
                        ></div>
                        {crit.name}
                      </label>
                      <span className="font-mono text-xs text-ink/60">
                        {Math.round(crit.weight)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={crit.weight}
                      onChange={(e) =>
                        handleWeightChange(crit.id, parseFloat(e.target.value))
                      }
                      className="w-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen py-12 px-6 md:px-12 relative">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <React.Fragment key="step0">{renderStep0()}</React.Fragment>
        )}
        {step === 1 && (
          <React.Fragment key="step1">{renderStep1()}</React.Fragment>
        )}
        {step === 2 && (
          <React.Fragment key="step2">{renderStep2()}</React.Fragment>
        )}
        {step === 3 && (
          <React.Fragment key="step3">{renderStep3()}</React.Fragment>
        )}
        {step === 4 && (
          <React.Fragment key="step4">{renderStep4()}</React.Fragment>
        )}
        {step === 5 && (
          <React.Fragment key="step5">{renderStep5()}</React.Fragment>
        )}
      </AnimatePresence>

      {/* AI Scoring Modal */}
      <AnimatePresence>
        {aiModalOpen && activeCell && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/20 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-paper w-full max-w-lg rounded-2xl shadow-xl border border-ink/10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-ink/10 flex justify-between items-center">
                <h3 className="font-display text-2xl">
                  Evaluate {options.find((o) => o.id === activeCell.optId)?.name || "Option"}
                </h3>
                <button
                  onClick={() => setAiModalOpen(false)}
                  className="text-ink/40 hover:text-ink"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                {isAiLoading && !aiQuestions.length ? (
                  <div className="flex flex-col items-center justify-center py-12 text-ink/40">
                    <Loader2 className="animate-spin mb-4" size={32} />
                    <p>Analyzing context...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {aiError && <p role="alert" className="text-sm text-red-700">{aiError}</p>}
                    <div className="space-y-3">
                      <p className="font-semibold text-sm uppercase tracking-wider text-ink/60">
                        Consider these questions:
                      </p>
                      <ul className="space-y-2">
                        {aiQuestions.map((q, i) => (
                          <li key={i} className="flex gap-3 text-lg">
                            <span className="text-ink/40 font-mono">{i + 1}.</span>{" "}
                            <span className="text-balance">{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {suggestedScore === null ? (
                      <div className="space-y-3">
                        <p className="font-semibold text-sm uppercase tracking-wider text-ink/60">
                          Your thoughts:
                        </p>
                        <textarea
                          className="w-full bg-white/50 border border-ink/10 rounded-xl p-4 outline-none focus:border-ink/50 focus:bg-white transition-all min-h-[120px] resize-none"
                          placeholder="Type your thoughts here..."
                          value={userAnswer}
                          onChange={(e) => setUserAnswer(e.target.value)}
                        />
                        <p className="text-sm text-ink/60">Your response will be sent to our AI provider for an optional illustrative score.</p>
                        <button
                          onClick={getAiScore}
                          disabled={!userAnswer.trim() || isAiLoading}
                          className="w-full bg-ink text-paper py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-ink/90 disabled:opacity-50 transition-all"
                        >
                          {isAiLoading ? (
                            <Loader2 className="animate-spin" size={20} />
                          ) : (
                            <Sparkles size={20} />
                          )}
                          Suggest Score
                        </button>
                      </div>
                    ) : (
                      <div className="bg-white/60 p-6 rounded-xl border border-ink/10 text-center space-y-4">
                        <p className="text-ink/60 uppercase tracking-wider text-sm font-semibold">
                          Suggested Score (not an objective measurement)
                        </p>
                        <div className="font-display text-6xl">{suggestedScore}</div>
                        <button
                          onClick={applyAiScore}
                          className="w-full bg-ink text-paper py-3 rounded-xl font-medium hover:bg-ink/90 transition-all"
                        >
                          Apply Score
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

