import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, BrainCircuit, User, AlertTriangle, 
  CheckCircle2, Download, Plus, X, Settings2
} from 'lucide-react';
import { scanWorkflow, makePilotPlan, formatPilotPlaybook } from './pilotPlan.mjs';

// --- Types ---
type Domain = 'human' | 'ai' | 'unassigned';
type Capability = { id: string; text: string; domain: Domain };
type WorkflowNode = { id: string; type: 'human' | 'ai' | 'hybrid'; action: string };
type Risk = { id: string; nodeId: string; type: string; description: string; defaultMitigation: string; mitigationOptions: string[] };


// --- Initial Data ---
const INITIAL_CAPABILITIES: Capability[] = [
  { id: 'c1', text: 'Statistical Pattern Recognition', domain: 'unassigned' },
  { id: 'c2', text: 'Ethical Tradeoff Judgment', domain: 'unassigned' },
  { id: 'c3', text: 'Large-scale Data Search', domain: 'unassigned' },
  { id: 'c4', text: 'Tacit Knowledge Application', domain: 'unassigned' },
  { id: 'c5', text: 'Consistency at Scale', domain: 'unassigned' },
  { id: 'c6', text: 'Contextual Nuance', domain: 'unassigned' },
];

const TEMPLATES = {
  challenger: [
    { id: 'n1', type: 'human', action: 'Draft Initial Decision' },
    { id: 'n2', type: 'ai', action: 'Critique & Find Blindspots' },
    { id: 'n3', type: 'human', action: 'Finalize Decision' }
  ] as WorkflowNode[],
  supervisor: [
    { id: 'n1', type: 'ai', action: 'Generate Options/Scores' },
    { id: 'n2', type: 'human', action: 'Review & Select' }
  ] as WorkflowNode[],
  referee: [
    { id: 'n1', type: 'ai', action: 'Independent Assessment (blind to the other assessment)' },
    { id: 'n2', type: 'human', action: 'Independent Assessment (blind to the other assessment)' },
    { id: 'n3', type: 'hybrid', action: 'Resolve Discrepancies' }
  ] as WorkflowNode[]
};

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [step, setStep] = useState(0);
  
  // State: Briefing Room
  const [taskName, setTaskName] = useState('');
  const [stakes, setStakes] = useState(50);
  const [reversibility, setReversibility] = useState(50);
  const [frequency, setFrequency] = useState(50);

  // State: Sorting Hat
  const [capabilities, setCapabilities] = useState<Capability[]>(INITIAL_CAPABILITIES);

  // State: Canvas
  const [workflow, setWorkflow] = useState<WorkflowNode[]>(TEMPLATES.supervisor);

  // State: Risk Scan
  const [scanActive, setScanActive] = useState(false);
  const [appliedMitigations, setAppliedMitigations] = useState<Record<string, string>>({});

  const [success, setSuccess] = useState('');
  const [stop, setStop] = useState('');
  const risks: Risk[] = scanActive ? scanWorkflow(workflow) : [];
  const plan = makePilotPlan({ taskName, stakes, reversibility, frequency, capabilities, workflow, risks, appliedMitigations, success, stop });
  const updateWorkflow = (nodes: WorkflowNode[]) => {
    setWorkflow(nodes);
    setScanActive(false);
    setAppliedMitigations({});
  };
  const STEPS = ["Task Definition", "Capability Mapping", "Workflow Composition", "Risk & Bias Scan", "Pilot Validation Plan", "Playbook Export"];
  const canAdvance = step === 0 ? Boolean(taskName.trim()) : step === 2 ? workflow.length > 0 && workflow.every(n => n.action.trim()) : step === 3 ? scanActive : step === 4 ? Boolean(success.trim() && stop.trim()) : step < STEPS.length - 1;

  // --- Render Helpers ---
  const nextStep = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  if (!hasStarted) {
    return <LandingPage onStart={() => setHasStarted(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">      {/* Header */}
      <header className="border-b-2 border-ink bg-warm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="font-display text-2xl tracking-wide">Centaur Decision Composer</h1>
          <div className="font-accent text-xs tracking-widest uppercase flex items-center gap-2">
            <span>Phase {step + 1}</span>
            <span className="w-8 h-[2px] bg-ink inline-block"></span>
            <span className="font-bold">{STEPS[step]}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-6xl mx-auto w-full px-6 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {step === 0 && (
              <BriefingRoom 
                taskName={taskName} setTaskName={setTaskName}
                stakes={stakes} setStakes={setStakes}
                reversibility={reversibility} setReversibility={setReversibility}
                frequency={frequency} setFrequency={setFrequency}
              />
            )}
            {step === 1 && (
              <SortingHat 
                capabilities={capabilities} 
                setCapabilities={setCapabilities} 
              />
            )}
            {step === 2 && (
              <CentaurCanvas 
                workflow={workflow} 
                setWorkflow={updateWorkflow} 
              />
            )}
            {step === 3 && (
              <RiskScan 
                workflow={workflow} 
                risks={risks} 
                scanActive={scanActive} 
                setScanActive={setScanActive} 
                appliedMitigations={appliedMitigations}
                setAppliedMitigations={setAppliedMitigations}
              />
            )}
            {step === 4 && (
              <ProvingGround 
                plan={plan} success={success} setSuccess={setSuccess} stop={stop} setStop={setStop}
              />
            )}
            {step === 5 && (
              <Playbook 
                plan={plan}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Navigation */}
      <footer className="border-t-2 border-ink bg-warm py-6">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <button 
            onClick={prevStep}
            disabled={step === 0}
            className="px-6 py-3 font-accent text-sm uppercase tracking-widest border-2 border-transparent hover:border-ink disabled:opacity-30 transition-colors"
          >
            Previous
          </button>
          
          <div className="flex gap-2">
            {STEPS.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full border border-ink ${i === step ? 'bg-ink' : 'bg-transparent'}`} />
            ))}
          </div>

          <button 
            onClick={nextStep}
            disabled={!canAdvance}
            className="px-8 py-3 bg-ink text-warm font-accent text-sm uppercase tracking-widest hover:bg-opacity-90 disabled:opacity-30 flex items-center gap-2 transition-colors"
          >
            {step === STEPS.length - 2 ? 'Generate Playbook' : 'Next Phase'}
            <ArrowRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
}

// --- Step Components ---

function BriefingRoom({ taskName, setTaskName, stakes, setStakes, reversibility, setReversibility, frequency, setFrequency }: any) {
  return (
    <div className="max-w-2xl mx-auto space-y-12">
      <div className="space-y-4">
        <h2 className="font-display text-5xl leading-tight">Define the Judgment Task</h2>
        <p className="text-lg opacity-80 text-balance">
          Before we divide labor between human and machine, describe the nature of the decision. These ratings express your judgment, not measured probabilities.
        </p>
      </div>

      <div className="space-y-8">
        <div className="space-y-2">
          <label className="font-accent text-xs uppercase tracking-widest font-bold">Decision task</label>
          <input 
            type="text" 
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="e.g., Q3 Strategic Budget Allocation"
            className="w-full bg-transparent border-b-2 border-ink py-4 text-2xl font-display focus:outline-none placeholder:opacity-30"
          />
        </div>

        <div className="space-y-10 pt-8">
          <Slider label="Stakes" leftLabel="Low / Routine" rightLabel="Existential" value={stakes} onChange={setStakes} />
          <Slider label="Difficulty of reversal" leftLabel="Easily Undone" rightLabel="Permanent" value={reversibility} onChange={setReversibility} />
          <Slider label="Frequency" leftLabel="Once a Year" rightLabel="Thousands per Day" value={frequency} onChange={setFrequency} />
        </div>
      </div>
    </div>
  );
}

function Slider({ label, leftLabel, rightLabel, value, onChange }: any) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 justify-between items-end">
        <label className="font-accent text-xs uppercase tracking-widest font-bold">{label}</label>
        <span className="font-mono text-xs opacity-50">{value}/100</span>
      </div>
      <input 
        type="range" min="0" max="100" value={value} 
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-1 bg-ink appearance-none cursor-pointer"
      />
      <div className="flex justify-between font-accent text-[10px] uppercase tracking-wider opacity-60">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}

function SortingHat({ capabilities, setCapabilities }: any) {
  const move = (id: string, domain: Domain) => {
    setCapabilities(capabilities.map((c: any) => c.id === id ? { ...c, domain } : c));
  };

  return (
    <div className="h-full flex flex-col space-y-8">
      <div className="space-y-2 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-4xl">Capability Mapping</h2>
        <p className="opacity-80">Deconstruct the task. What requires statistical scale, and what requires human values?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-grow">
        {/* Human Domain */}
        <div className="border-2 border-ink p-6 flex flex-col bg-warm/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-6 border-b-2 border-ink pb-4">
            <User className="text-ink" />
            <h3 className="font-accent uppercase tracking-widest font-bold">Human Domain</h3>
          </div>
          <div className="space-y-3 flex-grow">
            {capabilities.filter((c: any) => c.domain === 'human').map((c: any) => (
              <CapabilityCard key={c.id} capability={c} onClick={() => move(c.id, 'unassigned')} />
            ))}
          </div>
        </div>

        {/* Unassigned */}
        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-ink/30">
          <h3 className="font-accent text-xs uppercase tracking-widest mb-8 opacity-50">Unassigned Sub-tasks</h3>
          <div className="space-y-3 w-full">
            {capabilities.filter((c: any) => c.domain === 'unassigned').map((c: any) => (
              <div key={c.id} className="flex items-center gap-2">
                <button onClick={() => move(c.id, 'human')} aria-label={`Assign ${c.text} to human`} className="p-2 hover:bg-ink hover:text-warm border border-ink transition-colors"><ArrowRight className="rotate-180" size={14}/></button>
                <div className="flex-grow"><CapabilityCard capability={c} /></div>
                <button onClick={() => move(c.id, 'ai')} aria-label={`Assign ${c.text} to AI`} className="p-2 hover:bg-ink hover:text-warm border border-ink transition-colors"><ArrowRight size={14}/></button>
              </div>
            ))}
          </div>
        </div>

        {/* AI Domain */}
        <div className="border-2 border-ink p-6 flex flex-col bg-ink text-warm">
          <div className="flex items-center gap-3 mb-6 border-b-2 border-warm/30 pb-4">
            <BrainCircuit className="text-warm" />
            <h3 className="font-accent uppercase tracking-widest font-bold">Machine Domain</h3>
          </div>
          <div className="space-y-3 flex-grow">
            {capabilities.filter((c: any) => c.domain === 'ai').map((c: any) => (
              <CapabilityCard key={c.id} capability={c} onClick={() => move(c.id, 'unassigned')} inverted />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CapabilityCard({ capability, onClick, inverted = false }: any) {
  return (
    <button type="button" disabled={!onClick}
      onClick={onClick}
      className={`w-full text-left p-4 border-2 cursor-pointer transition-transform hover:-translate-y-1 ${
        inverted ? 'border-warm/30 hover:border-warm' : 'border-ink bg-white'
      }`}
    >
      <span className="font-sans text-sm font-medium">{capability.text}</span>
    </button>
  );
}

function CentaurCanvas({ workflow, setWorkflow }: any) {
  const addNode = (type: 'human' | 'ai' | 'hybrid') => {
    setWorkflow([...workflow, { id: crypto.randomUUID(), type, action: '' }]);
  };

  const removeNode = (id: string) => {
    setWorkflow(workflow.filter((n: any) => n.id !== id));
  };

  const updateAction = (id: string, action: string) => {
    setWorkflow(workflow.map((n: any) => n.id === id ? { ...n, action } : n));
  };

  const loadTemplate = (key: keyof typeof TEMPLATES) => {
    setWorkflow(TEMPLATES[key]);
  };

  return (
    <div className="h-full flex flex-col space-y-8">
      <div className="flex flex-wrap gap-4 justify-between items-end">
        <div className="space-y-2">
          <h2 className="font-display text-4xl">Workflow Composition</h2>
          <p className="opacity-80">Design the division of labor. Who acts, and when?</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="font-accent text-xs uppercase tracking-widest mr-4 self-center opacity-50">Templates:</span>
          <button onClick={() => loadTemplate('supervisor')} className="px-3 py-1 border border-ink text-xs font-accent uppercase hover:bg-ink hover:text-warm">Supervisor</button>
          <button onClick={() => loadTemplate('challenger')} className="px-3 py-1 border border-ink text-xs font-accent uppercase hover:bg-ink hover:text-warm">Challenger</button>
          <button onClick={() => loadTemplate('referee')} className="px-3 py-1 border border-ink text-xs font-accent uppercase hover:bg-ink hover:text-warm">Referee</button>
        </div>
      </div>

      <p className="text-sm opacity-75"><strong>Supervisor:</strong> AI proposes, human decides. <strong>Challenger:</strong> human drafts, AI critiques, human decides. <strong>Referee:</strong> independent assessments, then joint review. Assign an accountable human before deployment.</p>
      <div className="flex-grow border-2 border-ink bg-white relative overflow-x-auto p-8 flex items-center">
        {/* Swimlane Backgrounds */}
        <div className="absolute inset-0 flex flex-col pointer-events-none">
          <div className="flex-1 border-b-2 border-dashed border-ink/20 flex items-center px-4">
            <span className="font-accent text-[10px] uppercase tracking-widest opacity-30 flex items-center gap-2"><User size={12}/> Human Lane</span>
          </div>
          <div className="flex-1 flex items-center px-4 bg-ink/5">
            <span className="font-accent text-[10px] uppercase tracking-widest opacity-30 flex items-center gap-2"><BrainCircuit size={12}/> AI Lane</span>
          </div>
        </div>

        {/* Nodes */}
        <div className="relative z-10 flex items-center gap-8 min-w-max px-12">
          {workflow.map((node: any, index: number) => (
            <React.Fragment key={node.id}>
              <div className={`flex flex-col gap-4 w-64 ${node.type === 'ai' ? 'mt-48' : 'mb-48'}`}>
                <div className={`relative p-4 border-2 border-ink shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] bg-white group`}>
                  <button onClick={() => removeNode(node.id)} aria-label={`Remove step ${index + 1}`} className="absolute -top-3 -right-3 bg-warm border-2 border-ink rounded-full p-1 transition-opacity hover:bg-red-100">
                    <X size={12} />
                  </button>
                  <div className="flex items-center gap-2 mb-3">
                    {node.type === 'human' ? <User size={16} /> : <BrainCircuit size={16} />}
                    <span className="font-accent text-[10px] uppercase tracking-widest font-bold">
                      {node.type === 'human' ? 'Human Action' : node.type === 'hybrid' ? 'Joint Review' : 'AI Action'}
                    </span>
                  </div>
                  <textarea 
                    value={node.action}
                    aria-label={`Step ${index + 1} action`}
                    onChange={(e) => updateAction(node.id, e.target.value)}
                    placeholder="Describe action"
                    className="w-full font-sans font-medium focus:outline-none bg-transparent min-h-20 resize-y"
                  />
                </div>
              </div>
              {index < workflow.length - 1 && (
                <div className="flex-shrink-0 text-ink/30">
                  <ArrowRight size={24} />
                </div>
              )}
            </React.Fragment>
          ))}
          
          <div className="flex flex-col gap-4 ml-8">
            <button onClick={() => addNode('human')} aria-label="Add human step" className="w-12 h-12 border-2 border-dashed border-ink flex items-center justify-center hover:bg-ink hover:text-warm transition-colors mb-48">
              <Plus size={20} />
            </button>
            <button onClick={() => addNode('ai')} aria-label="Add AI step" className="w-12 h-12 border-2 border-dashed border-ink flex items-center justify-center hover:bg-ink hover:text-warm transition-colors mt-48">
              <Plus size={20} />
            </button>
            <button onClick={() => addNode('hybrid')} className="px-3 py-2 border-2 border-dashed border-ink text-xs hover:bg-ink hover:text-warm">Add joint review</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RiskScan({ workflow, risks, scanActive, setScanActive, appliedMitigations, setAppliedMitigations }: any) {
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [customMitigation, setCustomMitigation] = useState('');

  const openModal = (risk: Risk) => {
    setSelectedRisk(risk);
    const current = appliedMitigations[risk.id] || risk.defaultMitigation;
    if (risk.mitigationOptions.includes(current)) {
      setSelectedOption(current);
      setCustomMitigation('');
    } else {
      setSelectedOption('custom');
      setCustomMitigation(current);
    }
  };

  const applyMitigation = () => {
    if (!selectedRisk) return;
    const value = selectedOption === 'custom' ? customMitigation : selectedOption;
    setAppliedMitigations({ ...appliedMitigations, [selectedRisk.id]: value });
    setSelectedRisk(null);
  };

  return (
    <div className="h-full flex flex-col space-y-8">
      <div className="flex flex-wrap gap-4 justify-between items-end">
        <div className="space-y-2">
          <h2 className="font-display text-4xl">Risk & Bias Scan</h2>
          <p className="opacity-80">Review possible cognitive vulnerabilities using a limited rule set. Selecting a safeguard does not establish that it works.</p>
        </div>
        <button 
          onClick={() => setScanActive(!scanActive)}
          className={`px-6 py-3 font-accent text-sm uppercase tracking-widest border-2 flex items-center gap-2 transition-colors ${
            scanActive ? 'bg-ink text-warm border-ink' : 'bg-transparent border-ink hover:bg-ink/5'
          }`}
        >
          <Settings2 size={16} />
          {scanActive ? 'Scan Complete' : 'Run Diagnostics'}
        </button>
      </div>

      <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 border-2 border-ink bg-white p-8 relative overflow-hidden">
          
          {/* Mini Canvas View */}
          <div className="relative z-10 flex flex-col gap-6">
            {workflow.map((node: any, index: number) => {
              const nodeRisks = risks.filter((r: any) => r.nodeId === node.id);
              return (
                <div key={node.id} className="flex flex-wrap items-start gap-4">
                  <div className="w-8 h-8 rounded-full border-2 border-ink flex items-center justify-center font-accent text-xs font-bold bg-warm shrink-0">
                    {index + 1}
                  </div>
                  <div className={`flex-grow p-4 border-2 border-ink ${node.type === 'ai' ? 'bg-ink/5' : 'bg-white'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      {node.type === 'human' ? <User size={14} /> : <BrainCircuit size={14} />}
                      <span className="font-accent text-[10px] uppercase tracking-widest font-bold">
                        {node.type}
                      </span>
                    </div>
                    <p className="font-medium">{node.action}</p>
                  </div>
                  
                  {/* Inline Risk Flags */}
                  <div className="w-full lg:w-48 shrink-0">
                    <AnimatePresence>
                      {scanActive && nodeRisks.map((risk: any, i: number) => {
                        const isResolved = !!appliedMitigations[risk.id];
                        return (
                          <motion.div 
                            key={i}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.2 }}
                            onClick={() => openModal(risk)}
                            className={`p-3 border-l-4 cursor-pointer transition-transform hover:-translate-y-1 ${isResolved ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'} text-sm mb-2`}
                          >
                            <div className={`flex items-center gap-2 font-bold mb-1 ${isResolved ? 'text-green-700' : 'text-red-700'}`}>
                              {isResolved ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                              <span className="font-accent text-[10px] uppercase tracking-widest">{risk.type}</span>
                            </div>
                            <p className={`${isResolved ? 'text-green-900/80' : 'text-red-900/80'} text-xs`}>
                              {isResolved ? appliedMitigations[risk.id] : risk.defaultMitigation}
                            </p>
                            <div className="mt-2 text-[10px] font-accent uppercase tracking-widest opacity-50 flex items-center gap-1">
                              Click to {isResolved ? 'edit safeguard' : 'plan safeguard'} <ArrowRight size={10} />
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-2 border-ink p-6 bg-warm flex flex-col">
          <h3 className="font-accent uppercase tracking-widest font-bold mb-6 border-b-2 border-ink pb-4">Diagnostic Report</h3>
          {!scanActive ? (
            <div className="flex-grow flex items-center justify-center opacity-50 text-center text-sm font-accent uppercase tracking-widest">
              Run diagnostics to reveal vulnerabilities
            </div>
          ) : risks.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center space-y-4">
              <AlertTriangle size={36} className="text-ink/50" />
              <div>
                <p className="font-bold">No rule-based flags</p>
                <p className="text-sm opacity-70">This limited scan cannot establish safety or effectiveness.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 overflow-y-auto">
              {risks.map((risk: any, i: number) => {
                const isResolved = !!appliedMitigations[risk.id];
                return (
                  <button type="button" onClick={() => openModal(risk)} key={i} className={`w-full text-left space-y-2 p-3 border-2 ${isResolved ? 'border-green-500/30 bg-green-50/50' : 'border-red-500/30 bg-red-50/50'}`}>
                    <div className={`flex items-center gap-2 ${isResolved ? 'text-green-700' : 'text-red-600'}`}>
                      {isResolved ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                      <span className="font-bold text-sm">{risk.type}</span>
                    </div>
                    <p className="text-sm opacity-80">{risk.description}</p>
                    {isResolved && (
                      <div className="mt-2 pt-2 border-t border-green-500/20 text-xs text-green-800">
                        <span className="font-bold">Planned safeguard:</span> {appliedMitigations[risk.id]}
                      </div>
                    )}
                    <p className="text-xs underline">{isResolved ? 'Edit safeguard' : 'Plan safeguard'}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mitigation Modal */}
      <AnimatePresence>
        {selectedRisk && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/20 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-warm border-4 border-ink p-8 max-w-2xl w-full shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-accent text-xs uppercase tracking-widest opacity-50 mb-1">Plan a safeguard</h3>
                  <h2 className="font-display text-3xl flex items-center gap-3">
                    <AlertTriangle className="text-red-600" size={28} />
                    {selectedRisk.type}
                  </h2>
                </div>
                <button onClick={() => setSelectedRisk(null)} className="p-2 hover:bg-ink hover:text-warm transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <p className="text-lg mb-8 opacity-80">{selectedRisk.description}</p>

              <div className="space-y-6">
                <h4 className="font-accent text-sm uppercase tracking-widest font-bold border-b-2 border-ink/10 pb-2">Select Mitigation Strategy</h4>
                
                <div className="space-y-3">
                  {selectedRisk.mitigationOptions.map((opt: string, i: number) => (
                    <label key={i} className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${selectedOption === opt ? 'border-ink bg-white' : 'border-ink/20 hover:border-ink/50'}`}>
                      <input 
                        type="radio" 
                        name="mitigation" 
                        value={opt}
                        checked={selectedOption === opt}
                        onChange={(e) => setSelectedOption(e.target.value)}
                        className="mt-1 w-4 h-4 text-ink focus:ring-ink"
                      />
                      <span className="font-medium text-sm">{opt}</span>
                    </label>
                  ))}
                  
                  <label className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${selectedOption === 'custom' ? 'border-ink bg-white' : 'border-ink/20 hover:border-ink/50'}`}>
                    <input 
                      type="radio" 
                      name="mitigation" 
                      value="custom"
                      checked={selectedOption === 'custom'}
                      onChange={(e) => setSelectedOption(e.target.value)}
                      className="mt-1 w-4 h-4 text-ink focus:ring-ink"
                    />
                    <div className="flex-grow">
                      <span className="font-medium text-sm block mb-2">Custom Mitigation</span>
                      {selectedOption === 'custom' && (
                        <textarea 
                          value={customMitigation}
                          onChange={(e) => setCustomMitigation(e.target.value)}
                          placeholder="Describe your custom mitigation strategy..."
                          className="w-full bg-warm border-2 border-ink p-3 text-sm focus:outline-none min-h-[80px]"
                        />
                      )}
                    </div>
                  </label>
                </div>
              </div>

              <div className="mt-10 flex justify-end gap-4">
                <button onClick={() => setSelectedRisk(null)} className="px-6 py-3 font-accent text-sm uppercase tracking-widest border-2 border-transparent hover:border-ink transition-colors">
                  Cancel
                </button>
                <button 
                  onClick={applyMitigation}
                  disabled={selectedOption === 'custom' && !customMitigation.trim()}
                  className="px-8 py-3 bg-ink text-warm font-accent text-sm uppercase tracking-widest hover:bg-opacity-90 disabled:opacity-30 transition-colors"
                >
                  Save planned safeguard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProvingGround({ plan, success, setSuccess, stop, setStop }: any) {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-3">
        <h2 className="font-display text-5xl">Pilot Validation Plan</h2>
        <p className="opacity-80 text-lg">Test whether your proposed workflow improves decisions. No cases have been run and no performance has been measured.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[['Human steps',plan.counts.human],['AI steps',plan.counts.ai],['Joint steps',plan.counts.hybrid],['Safeguards planned',`${plan.counts.planned} / ${plan.counts.flagged}`]].map(([label,value]) => (
          <div key={label} className="border border-ink/20 bg-white p-4"><div className="font-accent text-xs uppercase opacity-70">{label}</div><div className="font-display text-3xl mt-2">{value}</div></div>
        ))}
      </div>
      {plan.counts.unassigned > 0 && <p className="text-sm"><strong>Capability mapping:</strong> {plan.counts.unassigned} unassigned. Confirm who handles these before the pilot.</p>}
      <section className="bg-white border-2 border-ink p-6 space-y-5">
        <h3 className="font-display text-2xl">Compare three approaches</h3>
        {!(plan.counts.hybrid || (plan.counts.human && plan.counts.ai)) && <p className="text-sm">Your proposed workflow uses only one type of actor. Modify it if your goal is to test a hybrid workflow.</p>}
        <div className="grid sm:grid-cols-3 gap-3">
          {['Human only','AI only','Proposed workflow'].map(label=><div key={label} className="border border-ink/20 p-4"><strong>{label}</strong><p className="text-sm mt-2 opacity-70">Not yet tested</p></div>)}
        </div>
        <ol className="list-decimal pl-6 space-y-3 text-sm leading-relaxed">
          {plan.approach.map((item: string)=><li key={item}>{item}</li>)}
        </ol>
      </section>
      <section className="space-y-4">
        <h3 className="font-display text-2xl">Agree criteria before the pilot</h3>
        <label className="block font-medium">What would count as success?
          <textarea value={success} onChange={e=>setSuccess(e.target.value)} className="block w-full mt-2 p-4 bg-white border border-ink/30 min-h-24" placeholder="e.g., Match or improve blinded quality ratings, reduce median review time by 20%, no increase in critical errors." />
        </label>
        <label className="block font-medium">When should the pilot stop or escalate?
          <textarea value={stop} onChange={e=>setStop(e.target.value)} className="block w-full mt-2 p-4 bg-white border border-ink/30 min-h-24" placeholder="e.g., Stop on any unauthorized data exposure or uncorrected critical error; route disagreements to a named reviewer." />
        </label>
      </section>
    </div>
  );
}

function Playbook({ plan }: any) {
  const download = () => {
    const url = URL.createObjectURL(new Blob([formatPilotPlaybook(plan)], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url; link.download = 'centaur-pilot-playbook.txt';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="max-w-3xl mx-auto bg-white border-2 border-ink p-6 sm:p-10 space-y-8">
      <div className="border-b-2 border-ink pb-6 flex flex-wrap justify-between items-start gap-4">
        <div><h4 className="font-accent text-xs uppercase tracking-widest opacity-60 mb-2">Proposed pilot playbook</h4>
          <h2 className="font-display text-4xl break-words">{plan.taskName}</h2></div>
        <button onClick={download} className="p-3 border border-ink flex gap-2 items-center hover:bg-ink hover:text-warm"><Download size={18}/> Download playbook</button>
      </div>
      <p className="text-sm opacity-80">Planning document only. No performance data or validation results yet.</p>
      <div className="space-y-3"><h3 className="font-display text-2xl">Task context</h3><p className="text-sm">Subjective ratings: stakes {plan.stakes}/100 · difficulty of reversal {plan.reversibility}/100 · frequency {plan.frequency}/100.</p>
        <ul className="text-sm space-y-1">{plan.capabilities.map((c:any)=><li key={c.id}>{c.text}: <strong>{c.domain}</strong></li>)}</ul></div>
      <div className="space-y-4"><h3 className="font-display text-2xl">Workflow</h3>
        {plan.workflow.map((node:any, i:number)=><div key={node.id} className="flex items-start gap-3"><span className="rounded-full bg-ink text-warm w-7 h-7 shrink-0 flex items-center justify-center">{i+1}</span><div><span className="font-accent text-xs uppercase opacity-60">{node.type}</span><p className="font-medium">{node.action}</p></div></div>)}
      </div>
      <section className="space-y-3"><h3 className="font-display text-2xl">Risk review and safeguards</h3>
        {plan.risks.length ? plan.risks.map((risk:any,i:number)=><div key={i} className="border border-ink/20 p-4"><strong>{risk.type}</strong><p className="text-sm mt-1">{risk.description}</p><p className="text-sm mt-2"><strong>{risk.planned ? 'Planned safeguard: ' : 'Suggested safeguard (not yet selected): '}</strong>{risk.mitigation}</p></div>) : <p className="text-sm">No flags from the limited rule set. Further review required.</p>}
      </section>
      <section className="border-t border-ink/20 pt-6 space-y-4">
        <h3 className="font-display text-2xl">Pilot validation</h3>
        <ol className="list-decimal pl-6 space-y-2 text-sm">{plan.approach.map((s:string)=><li key={s}>{s}</li>)}</ol>
        <div className="bg-warm p-4 space-y-3 text-sm"><p><strong>Success:</strong> {plan.success}</p><p><strong>Stop or escalate:</strong> {plan.stop}</p></div>
        <p className="text-sm">Assign a pilot owner and reviewer, confirm data permissions, and document observed results before rollout.</p>
      </section>
    </div>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-warm flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-3xl w-full">
        <div className="flex items-center gap-3 mb-8">
          <BrainCircuit size={32} className="text-ink" />
          <h1 className="font-display text-3xl tracking-wide">Centaur Decision Composer</h1>
        </div>
        
        <div className="bg-white rounded-[2rem] p-10 md:p-14 shadow-sm border border-ink/10">
          <h2 className="font-display text-4xl md:text-5xl mb-8">Welcome to Centaur Decision Composer</h2>
          
          <div className="space-y-6 text-lg text-ink/80 leading-relaxed">
            <p>
              <strong className="text-ink font-semibold">What is this?</strong> Organizations and individuals are improvising their AI use, leading to brittle and biased patterns. This tool turns Kahneman-inspired decision hygiene and centaur research into a concrete, reusable collaboration design and a plan to test it.
            </p>
            <p>
              <strong className="text-ink font-semibold">How it works:</strong> Click <strong className="text-ink font-semibold">Begin</strong> to define a recurring judgment task. You'll map its capabilities to human or machine strengths, visually compose a workflow, and scan it for cognitive risks like automation bias.
            </p>
            <p>
              <strong className="text-ink font-semibold">The Goal:</strong> Preserve human control and value setting while leveraging AI strengths. A well-designed collaboration may improve outcomes, but that advantage must be tested against human-only and AI-only baselines.
            </p>
          </div>

          <div className="mt-12 pt-8 border-t border-ink/10 flex justify-start">
            <button 
              onClick={onStart}
              className="px-8 py-4 bg-ink text-warm font-accent text-sm uppercase tracking-widest hover:bg-opacity-90 transition-colors flex items-center gap-3"
            >
              Begin <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

