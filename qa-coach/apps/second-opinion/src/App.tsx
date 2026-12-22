import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePerspectives, generateSynthesis } from './lib/ai';
import { ArrowRight, Check, ChevronRight, Loader2, RefreshCw, ShieldAlert, Mic } from 'lucide-react';

const LENSES = [
  { id: 'devil', name: "The Devil's Advocate", desc: "Strongest possible opposing argument" },
  { id: 'scientist', name: "The Skeptical Scientist", desc: "Demands evidence, questions base rates" },
  { id: 'outsider', name: "The Affected Outsider", desc: "Impacted by decision, no stake in you being right" },
  { id: 'strategist', name: "The Long-View Strategist", desc: "What does this look like in 5/20 years?" },
  { id: 'contrarian', name: "The Contrarian Expert", desc: "Deep domain knowledge who disagrees" },
  { id: 'ethical', name: "The Ethical Auditor", desc: "Examines values alignment and unintended consequences" },
  { id: 'first_principles', name: "The First-Principles Thinker", desc: "Breaks down to basic components" }
];

export default function App() {
  const [step, setStep] = useState(0);
  const [stance, setStance] = useState('');
  const [selectedLenses, setSelectedLenses] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError,setAiError] = useState('');
  
  const [perspectives, setPerspectives] = useState<any[]>([]);
  const [userResponses, setUserResponses] = useState<Record<string, string>>({});
  
  const [synthesis, setSynthesis] = useState<any>(null);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        
        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setStance(prev => {
              const space = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
              return prev + space + finalTranscript;
            });
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const wordCount = stance.trim().split(/\s+/).filter(w => w.length > 0).length;

  const handleLensToggle = (id: string) => {
    setSelectedLenses(prev => 
      prev.includes(id) 
        ? prev.filter(l => l !== id)
        : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const handleGeneratePerspectives = async () => {
    if (isGenerating) return;
    setAiError('');
    setIsGenerating(true);
    try {
      const lensNames = selectedLenses.map(id => LENSES.find(l => l.id === id)?.name || id);
      const results = await generatePerspectives(stance, lensNames);
      setPerspectives(results);
      setStep(3);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'AI perspectives unavailable. Your stance is preserved.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSynthesis = async () => {
    if (isGenerating) return;
    setAiError('');
    setIsGenerating(true);
    try {
      const payload = perspectives.map(p => ({
        ...p,
        userResponse: userResponses[p.lens] || "No response provided."
      }));
      const result = await generateSynthesis(stance, payload);
      setSynthesis(result);
      setStep(4);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'AI synthesis unavailable. Your work is preserved.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">      <div className="max-w-4xl mx-auto">
        
        <header className="mb-16 text-center">
          <h1 className="font-display text-5xl md:text-6xl tracking-tight mb-4">Second Opinion</h1>
          <p className="font-accent text-lg uppercase tracking-widest opacity-70">Decision Simulator</p>
        </header>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-bg-warm border-2 border-text-ink p-8 shadow-[8px_8px_0px_0px_#1a1a1a]">
                <h2 className="font-display text-4xl mb-6">Welcome to Second Opinion Simulator</h2>
                
                <div className="space-y-6 font-sans text-lg opacity-90">
                  <p>
                    <strong className="font-semibold">What is this?</strong> A structured perspective-taking tool that generates rigorous, personalized "second opinions" on any decision or belief. It simulates how a variety of expert perspectives, adversarial critics, and stakeholder viewpoints would assess your reasoning.
                  </p>
                  <p>
                    <strong className="font-semibold">How it works:</strong> Click <strong>Start Simulation</strong> to state your current best thinking on a decision or plan. You'll select 2â4 analytical "lenses" to apply. The app will generate specific objections and pivot questions for each lens. You can then respond to these challenges.
                  </p>
                  <p>
                    <strong className="font-semibold">The Goal:</strong> Confirmation bias causes us to seek confirming evidence and avoid opposing views. By explicitly generating reasons why a belief might be wrong, you can significantly reduce overconfidence and build a more robust, battle-tested decision.
                  </p>
                </div>
                
                <div className="flex justify-end mt-8">
                  <button 
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 border-2 border-text-ink px-6 py-3 font-accent uppercase tracking-widest hover:bg-text-ink hover:text-bg-warm transition-colors"
                  >
                    Start Simulation <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-bg-warm border-2 border-text-ink p-8 shadow-[8px_8px_0px_0px_#1a1a1a]">
                <h2 className="font-display text-3xl mb-2">The Confessional</h2>
                <p className="font-sans text-lg opacity-80 mb-6">State your current best thinking on a decision, belief, or plan. Be as specific as possible.</p>
                
                <div className="relative">
                  <textarea 
                    value={stance}
                    onChange={(e) => setStance(e.target.value)}
                    placeholder="I believe we should pivot our product strategy to focus entirely on enterprise clients because..."
                    className="w-full h-64 bg-transparent border-2 border-text-ink/20 p-4 pb-16 font-sans text-lg focus:outline-none focus:border-text-ink resize-none"
                  />
                  <button
                    onClick={toggleListening}
                    title={isListening ? "Stop listening" : "Start voice input"}
                    className={`absolute bottom-4 right-4 p-3 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
                      isListening 
                        ? 'bg-red-500 border-red-500 text-white animate-pulse shadow-[4px_4px_0px_0px_#1a1a1a]' 
                        : 'bg-bg-warm border-text-ink text-text-ink hover:bg-text-ink hover:text-bg-warm shadow-[4px_4px_0px_0px_#1a1a1a]'
                    }`}
                  >
                    <Mic size={20} />
                  </button>
                </div>
                
                <div className="flex justify-between items-center mt-4">
                  <span className={`font-accent text-sm ${wordCount < 50 ? 'text-red-600' : 'text-text-ink/60'}`}>
                    {wordCount} words (Aim for at least 50)
                  </span>
                  
                  <button 
                    onClick={() => setStep(2)}
                    disabled={wordCount < 10}
                    className="flex items-center gap-2 border-2 border-text-ink px-6 py-3 font-accent uppercase tracking-widest hover:bg-text-ink hover:text-bg-warm transition-colors disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-text-ink"
                  >
                    Proceed <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center mb-12">
                <h2 className="font-display text-4xl mb-4">Assemble Your Board</h2>
                <p className="font-sans text-lg opacity-80 max-w-2xl mx-auto">Select 2 to 4 lenses to scrutinize your stance. Choose perspectives that make you the most uncomfortable.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LENSES.map((lens) => {
                  const isSelected = selectedLenses.includes(lens.id);
                  const isDisabled = !isSelected && selectedLenses.length >= 4;
                  
                  return (
                    <button
                      key={lens.id}
                      onClick={() => handleLensToggle(lens.id)}
                      disabled={isDisabled}
                      className={`text-left p-6 border-2 transition-all duration-200 ${
                        isSelected 
                          ? 'border-text-ink bg-text-ink text-bg-warm shadow-[4px_4px_0px_0px_#e5e5e1]' 
                          : 'border-text-ink/20 hover:border-text-ink bg-bg-warm disabled:opacity-40 disabled:hover:border-text-ink/20'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-display text-xl">{lens.name}</h3>
                        {isSelected && <Check size={20} />}
                      </div>
                      <p className={`font-sans text-sm ${isSelected ? 'opacity-90' : 'opacity-70'}`}>{lens.desc}</p>
                    </button>
                  );
                })}
              </div>

              <p className="text-sm opacity-70 mt-8">Simulating perspectives sends your stance to our AI provider. Avoid confidential or identifying information.</p>
              {aiError && <p role="alert" className="text-sm text-red-700 mt-3">{aiError}</p>}
              <div className="flex justify-between items-center mt-12 border-t-2 border-text-ink/10 pt-8">
                <button 
                  onClick={() => setStep(1)}
                  className="font-accent uppercase tracking-widest text-sm opacity-60 hover:opacity-100 transition-opacity"
                >
                  Back to Confessional
                </button>
                
                <button 
                  onClick={handleGeneratePerspectives}
                  disabled={selectedLenses.length < 2 || isGenerating}
                  className="flex items-center gap-2 border-2 border-text-ink px-8 py-4 font-accent uppercase tracking-widest bg-text-ink text-bg-warm hover:bg-transparent hover:text-text-ink transition-colors disabled:opacity-50"
                >
                  {isGenerating ? (
                    <><Loader2 size={18} className="animate-spin" /> Simulating...</>
                  ) : (
                    <><RefreshCw size={18} /> Enter The Crucible</>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="text-center mb-12">
                <h2 className="font-display text-4xl mb-4">The Crucible</h2>
                <p className="font-sans text-lg opacity-80 max-w-2xl mx-auto">Your board has reviewed your stance. Address their challenges below.</p>
              </div>

              <div className="space-y-16">
                {perspectives.map((p, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-bg-warm border-2 border-text-ink shadow-[8px_8px_0px_0px_#1a1a1a] overflow-hidden"
                  >
                    <div className="bg-text-ink text-bg-warm p-4 border-b-2 border-text-ink flex items-center justify-between">
                      <h3 className="font-display text-2xl">{p.lens}</h3>
                      <ShieldAlert size={24} className="opacity-50" />
                    </div>
                    
                    <div className="p-6 md:p-8 space-y-8">
                      <div>
                        <h4 className="font-accent uppercase tracking-widest text-xs opacity-50 mb-2">The Objection</h4>
                        <p className="font-sans text-lg leading-relaxed">{p.objection}</p>
                      </div>
                      
                      <div className="bg-accent-gray/30 p-6 border-l-4 border-text-ink">
                        <h4 className="font-accent uppercase tracking-widest text-xs opacity-50 mb-2">The Pivot Question</h4>
                        <p className="font-display text-2xl leading-tight">{p.question}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-accent uppercase tracking-widest text-xs opacity-50 mb-2">Falsification Condition</h4>
                        <p className="font-sans text-sm italic opacity-80">{p.falsification}</p>
                      </div>
                    </div>

                    <div className="bg-accent-gray/10 p-6 md:p-8 border-t-2 border-text-ink/10">
                      <label className="block font-accent uppercase tracking-widest text-xs opacity-70 mb-3">Your Rebuttal (Optional)</label>
                      <textarea 
                        value={userResponses[p.lens] || ''}
                        onChange={(e) => setUserResponses(prev => ({ ...prev, [p.lens]: e.target.value }))}
                        placeholder="Address the pivot question directly..."
                        className="w-full h-32 bg-transparent border-2 border-text-ink/20 p-4 font-sans focus:outline-none focus:border-text-ink resize-none transition-colors"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <p className="text-sm opacity-70 mt-8">Generating the memo sends your stance, critiques, and rebuttals to our AI provider.</p>
              {aiError && <p role="alert" className="text-sm text-red-700 mt-3">{aiError}</p>}
              <div className="flex justify-center mt-16 pt-8 border-t-2 border-text-ink/10">
                <button 
                  onClick={handleGenerateSynthesis}
                  disabled={isGenerating}
                  className="flex items-center gap-2 border-2 border-text-ink px-10 py-5 font-accent text-lg uppercase tracking-widest bg-text-ink text-bg-warm hover:bg-transparent hover:text-text-ink transition-colors disabled:opacity-50"
                >
                  {isGenerating ? (
                    <><Loader2 size={20} className="animate-spin" /> Synthesizing...</>
                  ) : (
                    <>Generate Decision Memo <ChevronRight size={20} /></>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && synthesis && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-bg-warm border-4 border-text-ink p-8 md:p-12 shadow-[16px_16px_0px_0px_#1a1a1a]"
            >
              <div className="border-b-4 border-text-ink pb-8 mb-8 text-center">
                <h2 className="font-accent uppercase tracking-widest text-sm opacity-60 mb-4">Official Record</h2>
                <h1 className="font-display text-5xl md:text-6xl">Decision Memo</h1>
              </div>

              <div className="space-y-12">
                <section>
                  <h3 className="font-accent uppercase tracking-widest text-sm opacity-50 mb-4 border-b-2 border-text-ink/10 pb-2">Refined Stance</h3>
                  <p className="font-display text-2xl md:text-3xl leading-relaxed text-balance">
                    {synthesis.refinedStance}
                  </p>
                </section>

                <section>
                  <h3 className="font-accent uppercase tracking-widest text-sm opacity-50 mb-4 border-b-2 border-text-ink/10 pb-2">Outstanding Vulnerabilities</h3>
                  <ul className="space-y-4">
                    {synthesis.vulnerabilities.map((vuln: string, i: number) => (
                      <li key={i} className="flex gap-4 items-start">
                        <span className="font-display text-2xl opacity-30 mt-1">0{i+1}</span>
                        <p className="font-sans text-lg leading-relaxed">{vuln}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              <div className="mt-16 pt-8 border-t-4 border-text-ink flex justify-center">
                <button 
                  onClick={() => {
                    setStep(0);
                    setStance('');
                    setSelectedLenses([]);
                    setPerspectives([]);
                    setUserResponses({});
                    setSynthesis(null);
                  }}
                  className="font-accent uppercase tracking-widest text-sm opacity-60 hover:opacity-100 transition-opacity flex items-center gap-2"
                >
                  <RefreshCw size={16} /> Start New Session
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </div>
  );
}

