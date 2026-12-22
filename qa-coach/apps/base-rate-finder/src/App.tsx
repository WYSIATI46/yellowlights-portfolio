import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Brain, AlertTriangle, CheckCircle, Loader2, ChevronDown } from "lucide-react";
import { generateReferenceClasses, ReferenceClass } from "./lib/ai";

export default function App() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // State
  const [plan, setPlan] = useState("");
  const [intuitiveEstimate, setIntuitiveEstimate] = useState(80);
  
  const [referenceClasses, setReferenceClasses] = useState<ReferenceClass[]>([]);
  const [selectedClass, setSelectedClass] = useState<ReferenceClass | null>(null);
  
  const [baseRate, setBaseRate] = useState<number | null>(null);
  const [baseRateExplanation, setBaseRateExplanation] = useState("");
  const [aiError,setAiError] = useState("");
  const [manualClass,setManualClass] = useState("");
  const [successes,setSuccesses] = useState("");
  const [sampleSize,setSampleSize] = useState("");
  const [dataSource,setDataSource] = useState("");
  const [noData,setNoData] = useState(false);
  const [outsideWeight,setOutsideWeight] = useState(75);
  const validSample = successes.trim()!=='' && sampleSize.trim()!=='' && Number.isSafeInteger(Number(successes)) && Number.isSafeInteger(Number(sampleSize)) && Number(sampleSize)>0 && Number(successes)>=0 && Number(successes)<=Number(sampleSize) && dataSource.trim().length>0;
  const observedRate = validSample ? (100*Number(successes)/Number(sampleSize)) : null;
  
  const [reasonsBetter, setReasonsBetter] = useState("");
  const [reasonsWorse, setReasonsWorse] = useState("");
  
  const [adjustedForecast, setAdjustedForecast] = useState<number | null>(null);
  const [finalConfidence, setFinalConfidence] = useState<number | null>(null);
  const [showScience, setShowScience] = useState(false);

  // Handlers
  const handleStep1Submit = async () => {
    if (!plan.trim() || loading) return;
    setAiError('');
    setLoading(true);
    try {
      const classes = await generateReferenceClasses(plan);
      setReferenceClasses(classes);
      setStep(2);
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "AI class suggestions unavailable. Enter your own reference class.");
      setReferenceClasses([]); setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const handleClassSelect = (refClass: ReferenceClass) => {
    setSelectedClass(refClass); setBaseRate(null); setBaseRateExplanation(''); setSuccesses(''); setSampleSize(''); setDataSource(''); setNoData(false); setStep(3);
  };

  const handleCalibrate = () => {
    if (observedRate===null) return;
    setBaseRate(observedRate);
    setBaseRateExplanation(`${successes} successful cases out of ${sampleSize}. User-supplied data source: ${dataSource}.`);
    setStep(4);
  };

  const calculateAdjustedForecast = () => {
    if (baseRate === null) return;
    const adjusted = Math.round(intuitiveEstimate*(1-outsideWeight/100)+baseRate*outsideWeight/100);
    setAdjustedForecast(adjusted); setStep(5);
  };

  const reset = () => {
    setStep(0);
    setPlan("");
    setIntuitiveEstimate(80);
    setReferenceClasses([]);
    setSelectedClass(null);
    setBaseRate(null);
    setBaseRateExplanation("");
    setAiError("");setManualClass("");setSuccesses("");setSampleSize("");setDataSource("");setNoData(false);setOutsideWeight(75);
    setReasonsBetter("");
    setReasonsWorse("");
    setAdjustedForecast(null);
    setFinalConfidence(null);
    setShowScience(false);
  };

  // UI Components
  const NumberLine = ({ intuitive, base, adjusted }: { intuitive: number, base: number | null, adjusted?: number | null }) => (
    <div className="w-full flex flex-col items-center mt-8 mb-12">
      <div className="relative w-full h-32 px-4">
        {/* Track */}
        <div className="absolute top-1/2 left-4 right-4 h-2 bg-accent-gray -translate-y-1/2 rounded-full"></div>
        
        {/* 0 and 100 markers */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 text-xs font-accent text-ink/40 font-bold">0%</div>
        <div className="absolute top-1/2 right-0 -translate-y-1/2 text-xs font-accent text-ink/40 font-bold">100%</div>

        {/* Connection Line (if adjusted exists) */}
        {base !== null && adjusted !== null && adjusted !== undefined && (
          <div 
            className="absolute top-1/2 h-2 bg-emerald-200 -translate-y-1/2 z-0 transition-all duration-1000 ease-out"
            style={{ 
              left: `calc(1rem + ${Math.min(intuitive, adjusted)}% * calc(100% - 2rem) / 100)`,
              width: `calc(${Math.abs(intuitive - adjusted)}% * calc(100% - 2rem) / 100)`
            }}
          ></div>
        )}

        {/* Intuitive Marker (Blue) */}
        <div className="absolute top-0 h-full w-0.5 bg-blue-300 transition-all duration-1000 ease-out z-10" style={{ left: `calc(1rem + ${intuitive}% * calc(100% - 2rem) / 100)` }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 pb-2 whitespace-nowrap flex flex-col items-center">
            <span className="text-[10px] font-accent uppercase tracking-wider text-blue-600 font-bold mb-1">Your Estimate</span>
            <span className="text-sm font-display text-blue-700 bg-blue-50 px-2 py-0.5 border border-blue-200 rounded shadow-sm">{intuitive}%</span>
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm"></div>
        </div>

        {/* Base Rate Marker (Red) */}
        {base !== null && (
          <div className="absolute top-0 h-full w-0.5 bg-red-300 transition-all duration-1000 ease-out z-20" style={{ left: `calc(1rem + ${base.toFixed(1)}% * calc(100% - 2rem) / 100)` }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 pt-2 whitespace-nowrap flex flex-col items-center">
              <span className="text-sm font-display text-red-700 bg-red-50 px-2 py-0.5 border border-red-200 rounded shadow-sm mb-1">{base.toFixed(1)}%</span>
              <span className="text-[10px] font-accent uppercase tracking-wider text-red-600 font-bold">Base Rate</span>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-sm"></div>
          </div>
        )}

        {/* Adjusted Marker (Emerald) */}
        {adjusted !== null && adjusted !== undefined && (
          <div className="absolute top-0 h-full w-0.5 bg-emerald-400 transition-all duration-1000 ease-out z-30" style={{ left: `calc(1rem + ${adjusted}% * calc(100% - 2rem) / 100)` }}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full pb-4 whitespace-nowrap flex flex-col items-center">
              <span className="text-xs font-accent uppercase tracking-wider text-emerald-700 font-bold mb-1">Adjusted</span>
              <span className="text-lg font-display text-emerald-800 bg-emerald-100 px-3 py-1 border-2 border-emerald-500 rounded-md shadow-md">{adjusted}%</span>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-emerald-500 border-4 border-white shadow-md"></div>
          </div>
        )}
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span className="text-xs font-accent uppercase tracking-widest text-ink/70">Inside View</span>
        </div>
        {base !== null && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-xs font-accent uppercase tracking-widest text-ink/70">Outside View</span>
          </div>
        )}
        {adjusted !== null && adjusted !== undefined && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs font-accent uppercase tracking-widest text-ink/70">Synthesis</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">      <header className="w-full max-w-3xl mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-display tracking-tight mb-4">Base Rate Finder</h1>
        <p className="text-lg font-sans text-ink/70 max-w-xl mx-auto text-balance">
          Operationalize reference class forecasting. Compare your intuitive estimate against what typically happens in similar situations.
        </p>
      </header>

      <main className="w-full max-w-2xl relative">
        <AnimatePresence mode="wait">
          
          {/* STEP 0: INTRO */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="mb-6">
                <h2 className="text-3xl font-display mb-2">Welcome to Base Rate Finder</h2>
              </div>

              <div className="space-y-6 font-sans text-ink/80 text-sm leading-relaxed">
                <p>
                  <strong className="text-ink font-bold">What is this?</strong> People systematically underweight base rates (what typically happens) and overweight their specific narrative (the inside view). This tool helps you operationalize reference class forecasting for everyday decisions.
                </p>
                <p>
                  <strong className="text-ink font-bold">How it works:</strong> Click <strong>Start Forecasting</strong> to enter a plan. We'll help you identify comparable situations, then calculate an observed rate from data you provide. The AI does not retrieve or verify historical statistics. You'll then compare your intuitive estimate against what typically happens.
                </p>
                <p>
                  <strong className="text-ink font-bold">The Goal:</strong> Reduce optimism bias and the planning fallacy. Start from relevant observed outcomes, then consider how your situation differs.
                </p>
              </div>

              <button
                onClick={() => setStep(1)}
                className="w-full mt-8 bg-ink text-warm py-4 font-accent uppercase tracking-widest text-sm hover:bg-ink/90 transition-colors flex items-center justify-center gap-2"
              >
                Start Forecasting <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 1: INTAKE */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-display mb-2">1. The Inside View</h2>
                <p className="font-sans text-ink/70 text-sm">Describe what you are predicting or planning.</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block font-accent font-medium mb-2 text-sm uppercase tracking-wide">Your Plan</label>
                  <textarea
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    placeholder="e.g., I'm launching a new product in 6 months..."
                    className="w-full p-4 border-2 border-accent-gray focus:border-ink outline-none font-sans resize-none h-32 transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-accent font-medium mb-2 text-sm uppercase tracking-wide">
                    Intuitive Estimate of Success: <span className="text-xl ml-2">{intuitiveEstimate}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={intuitiveEstimate}
                    onChange={(e) => setIntuitiveEstimate(Number(e.target.value))}
                    className="w-full h-2 bg-accent-gray rounded-lg appearance-none cursor-pointer accent-ink"
                  />
                  <div className="flex justify-between text-xs font-accent text-ink/50 mt-2">
                    <span>0% (Impossible)</span>
                    <span>100% (Certain)</span>
                  </div>
                </div>

                <p className="text-sm text-ink/70">AI suggestions send your plan to our AI provider. Avoid confidential details, or define your own reference class below.</p>
                <button
                  onClick={handleStep1Submit}
                  disabled={!plan.trim() || loading}
                  className="w-full bg-ink text-warm py-4 font-accent uppercase tracking-widest text-sm hover:bg-ink/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin w-5 h-5" /> : "Suggest Reference Classes with AI"}
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
                <button disabled={!plan.trim()||loading} onClick={()=>{setReferenceClasses([]);setAiError('');setStep(2);}} className="underline text-sm disabled:opacity-50">Define my own reference class</button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: REFERENCE CLASSES */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]">
                <div className="mb-6">
                  <h2 className="text-2xl font-display mb-2">2. The Reference Class</h2>
                  <p className="font-sans text-ink/70 text-sm">
                    Choose a comparable group. AI-suggested classes are starting points, not verified datasets.
                  </p>
                </div>

                {aiError && <p role="alert" className="mb-4 text-sm text-red-700">{aiError}</p>}
                <div className="space-y-4">
                  {referenceClasses.map((rc, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleClassSelect(rc)}
                      disabled={loading}
                      className="w-full text-left p-5 border-2 border-accent-gray hover:border-ink transition-colors group relative overflow-hidden bg-warm/30"
                    >
                      <h3 className="font-accent font-bold text-lg mb-1 group-hover:text-ink">{rc.title}</h3>
                      <p className="font-sans text-sm text-ink/70">{rc.description}</p>
                      {loading && selectedClass?.title === rc.title && (
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center backdrop-blur-sm">
                          <Loader2 className="animate-spin text-ink w-6 h-6" />
                        </div>
                      )}
                    </button>
                  ))}
                  <div className="border-t border-accent-gray pt-4 space-y-3">
                    <label className="block text-sm font-accent">Your own reference class</label>
                    <input value={manualClass} onChange={e=>setManualClass(e.target.value)} maxLength={160} className="w-full p-3 border-2 border-accent-gray" placeholder="Comparable cases"/>
                    <button disabled={!manualClass.trim()} onClick={()=>handleClassSelect({title:manualClass,description:'User-defined reference class.'})} className="underline text-sm disabled:opacity-50">Use this class</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: BASE RATE REVEAL */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-display mb-2">3. The Outside View</h2>
                <p className="font-sans text-ink/70 text-sm">Find an actual observed rate for your chosen reference class. Without data, a historical rate is unknown.</p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="bg-warm/50 border border-accent-gray p-4">
                  <h3 className="font-accent font-bold">{selectedClass?.title}</h3>
                  <p className="text-sm text-ink/70 mt-2">{selectedClass?.description}</p>
                </div>
                <p className="text-sm">Define success consistently across a relevant set of observed cases. Use counts from a credible source, not a guess.</p>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-sm font-accent">Successful cases<input type="number" min="0" step="1" value={successes} onChange={e=>setSuccesses(e.target.value)} className="w-full mt-2 p-3 border border-accent-gray"/></label>
                  <label className="text-sm font-accent">Total cases<input type="number" min="1" step="1" value={sampleSize} onChange={e=>setSampleSize(e.target.value)} className="w-full mt-2 p-3 border border-accent-gray"/></label>
                </div>
                <label className="block text-sm font-accent">Source and definition of success<textarea value={dataSource} onChange={e=>setDataSource(e.target.value)} maxLength={800} placeholder="Dataset, source, period, and what counted as success" className="w-full mt-2 p-3 border border-accent-gray h-24"/></label>
                {observedRate!==null && <div className="bg-red-50 border border-red-200 p-4 text-center"><p className="text-sm text-red-700">Observed rate from your supplied data (not independently verified)</p><p className="font-display text-4xl text-red-700">{observedRate.toFixed(1)}%</p></div>}
                <button disabled={!validSample} onClick={handleCalibrate} className="w-full bg-ink text-warm py-4 font-accent uppercase tracking-widest text-sm disabled:opacity-50">Calibrate Your Forecast</button>
                <button onClick={()=>setNoData(true)} className="underline text-sm">I don't have comparable data yet</button>
                {noData && <div role="status" className="bg-warm/50 border border-accent-gray p-4 text-sm">Base rate unknown. Keep your initial estimate separate; find a source with comparable cases, a consistent outcome definition and sample size. No adjusted forecast has been calculated.</div>}
                <button className="underline text-sm block" onClick={()=>setStep(2)}>Back to reference classes</button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: CALIBRATION */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-display mb-2">4. The Calibration</h2>
                <p className="font-sans text-ink/70 text-sm">
                  To adjust the forecast, you must justify the variance. Why is your situation different from the historical average?
                </p>
              </div>

              <div className="space-y-6 mb-8">
                <div>
                  <label className="flex items-center gap-2 font-accent font-medium mb-2 text-sm uppercase tracking-wide text-emerald-700">
                    <CheckCircle className="w-4 h-4" /> Reasons it might perform BETTER
                  </label>
                  <textarea
                    value={reasonsBetter}
                    onChange={(e) => setReasonsBetter(e.target.value)}
                    placeholder="e.g., We have secured 50% more funding than typical projects..."
                    className="w-full p-4 border-2 border-emerald-200 focus:border-emerald-600 outline-none font-sans resize-none h-24 bg-emerald-50/30"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 font-accent font-medium mb-2 text-sm uppercase tracking-wide text-red-700">
                    <AlertTriangle className="w-4 h-4" /> Reasons it might perform WORSE
                  </label>
                  <textarea
                    value={reasonsWorse}
                    onChange={(e) => setReasonsWorse(e.target.value)}
                    placeholder="e.g., Our team has never worked together before..."
                    className="w-full p-4 border-2 border-red-200 focus:border-red-600 outline-none font-sans resize-none h-24 bg-red-50/30"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-accent">Outside-view weight: {outsideWeight}% (inside view: {100-outsideWeight}%)</label>
                <input type="range" min="0" max="100" value={outsideWeight} onChange={e=>setOutsideWeight(Number(e.target.value))} className="w-full mt-3 accent-ink"/>
                <p className="text-sm text-ink/70">Choose a weight that reflects the relevance and quality of your observed data. This is an illustrative blend, not a statistically calibrated model.</p>
              </div>
              <button
                onClick={calculateAdjustedForecast}
                className="w-full bg-ink text-warm py-4 font-accent uppercase tracking-widest text-sm hover:bg-ink/90 transition-colors flex items-center justify-center gap-2"
              >
                Generate Adjusted Forecast <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 5: ADJUSTED FORECAST */}
          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-display mb-2">5. The Synthesis</h2>
                <p className="font-sans text-ink/70 text-sm">Your illustrative adjusted forecast.</p>
              </div>

              <div className="bg-emerald-50 border-2 border-emerald-200 p-6 mb-8 text-center relative overflow-hidden">
                <h3 className="font-accent text-sm uppercase tracking-widest text-emerald-700 font-bold mb-2">Adjusted Forecast</h3>
                <div className="text-6xl font-display text-emerald-700 mb-2">{adjustedForecast}%</div>
                <p className="font-sans text-sm text-emerald-900/80 max-w-md mx-auto">
                  Weighted blend of your initial estimate and the rate calculated from your supplied data.
                </p>
              </div>

              <div className="mb-12">
                <NumberLine intuitive={intuitiveEstimate} base={baseRate} adjusted={adjustedForecast} />
              </div>

              <div className="bg-warm/50 p-4 border border-accent-gray mb-8">
                <h4 className="font-accent text-xs uppercase tracking-widest text-ink/60 mb-2">How this was calculated</h4>
                <p className="font-sans text-sm text-ink/80">
                  Outside view {outsideWeight}% × {baseRate?.toFixed(1)}%; inside view {100-outsideWeight}% × {intuitiveEstimate}%. {baseRateExplanation}
                </p>
              </div>

              <button
                onClick={() => setStep(6)}
                className="w-full bg-ink text-warm py-4 font-accent uppercase tracking-widest text-sm hover:bg-ink/90 transition-colors flex items-center justify-center gap-2"
              >
                Rate Your Confidence <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* STEP 6: CONFIDENCE RATING */}
          {step === 6 && (
            <motion.div
              key="step6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white border-2 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(26,26,26,1)]"
            >
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-display mb-2">6. Final Calibration</h2>
                <p className="font-sans text-ink/70 text-sm">
                  How confident are you in this adjusted forecast of <span className="font-bold text-emerald-700">{adjustedForecast}%</span>?
                </p>
              </div>

              <div className="flex justify-between gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setFinalConfidence(rating)}
                    className={`flex-1 py-4 border-2 font-accent text-lg font-bold transition-colors ${
                      finalConfidence === rating
                        ? "bg-ink text-warm border-ink"
                        : "bg-warm/50 text-ink border-accent-gray hover:border-ink"
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
              <div className="flex justify-between text-xs font-accent text-ink/50 mb-8 px-2 uppercase tracking-widest">
                <span>1 - Highly Skeptical</span>
                <span>5 - Fully Accept</span>
              </div>

              {finalConfidence !== null && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mb-8 p-4 border border-accent-gray bg-warm/30"
                >
                  <h4 className="font-accent text-xs uppercase tracking-widest text-ink/60 mb-2">Calibration Note</h4>
                  <p className="font-sans text-sm text-ink/80">
                    {finalConfidence <= 2
                      ? "It's natural to resist the outside view when it conflicts with our inside view. Keep this forecast saved and see how reality unfolds—you might be the exception, but the relevance and quality of the historical data matter."
                      : finalConfidence === 3
                      ? "A healthy balance of skepticism and realism. You acknowledge the historical data while maintaining some belief in your unique circumstances."
                      : "You've integrated an outside view. Check that your data and the chosen reference class are relevant before relying on the forecast."}
                  </p>
                </motion.div>
              )}

              <div className="mb-8 border-t border-accent-gray pt-6">
                <button
                  onClick={() => setShowScience(!showScience)}
                  className="flex items-center justify-between w-full text-left font-accent text-sm uppercase tracking-widest text-ink/70 hover:text-ink transition-colors"
                >
                  <span>The Science: Combating Optimism Bias</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showScience ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {showScience && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4 font-sans text-sm text-ink/80 space-y-3">
                        <p>
                          Humans naturally suffer from <strong>optimism bias</strong> and the <strong>planning fallacy</strong>—we consistently underestimate the time, costs, and risks of future actions while overestimating the benefits. We focus too much on our specific plan (the <em>inside view</em>).
                        </p>
                        <p>
                          <strong>Reference class forecasting</strong> forces us to look at the <em>outside view</em>—what actually happened in similar past situations. By anchoring our estimates to historical reality before adjusting for our unique circumstances, we create significantly more accurate and resilient plans.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={reset}
                className="w-full bg-transparent border-2 border-ink text-ink py-4 font-accent uppercase tracking-widest text-sm hover:bg-ink hover:text-warm transition-colors"
              >
                Start New Forecast
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}

