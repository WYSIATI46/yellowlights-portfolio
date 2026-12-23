import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Brain,
  Cpu,
  TrendingUp,
  Briefcase,
  Landmark,
  Users,
  ArrowRight,
  Activity,
  CheckCircle2,
  User,
  Bot,
  Globe,
  HeartPulse,
  Leaf,
  Palette,
  Rocket,
  Zap,
  PlusCircle,
  Loader2,
  BookOpen,
  Wheat,
  Car,
  Building,
  Trophy,
  Sparkles,
} from "lucide-react";
import { generateQuestionsForDomain } from "./services/aiService";

// --- Types ---
type ViewState = "dashboard" | "domain_selection" | "estimation" | "reveal" | "loading";

type SessionRecord = {
  id: string;
  questionText: string;
  domain: string;
  userEstimate: number;
  aiEstimate: number;
  timestamp: number;
};

const STORAGE_KEY = "yl-intuition-duel-history";

function loadHistory(): SessionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(r=>r && typeof r.questionText==="string" && typeof r.domain==="string" && Number.isFinite(r.userEstimate) && r.userEstimate>=0 && r.userEstimate<=100 && Number.isInteger(r.aiEstimate) && r.aiEstimate>=0 && r.aiEstimate<=100 && Number.isFinite(r.timestamp)).slice(-20) : [];
  } catch {
    return [];
  }
}

function saveHistory(records: SessionRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(-20)));
  } catch {}
}

function computeMetaInsight(records: SessionRecord[]) {
  if (!records.length) return {text:'Complete a duel to compare your estimate with an illustrative AI estimate.',avgGap:0,meanDifference:0};
  const avgGap=records.reduce((sum,r)=>sum+Math.abs(r.userEstimate-r.aiEstimate),0)/records.length;
  const meanDifference=records.reduce((sum,r)=>sum+r.userEstimate-r.aiEstimate,0)/records.length;
  return {text:`Across ${records.length} duels, your estimates differ from AI by ${avgGap.toFixed(1)} percentage points on average. Agreement is not calibration or accuracy; outcomes have not been resolved.`,avgGap,meanDifference};
}

type RationaleItem = {
  reason: string;
  weight?: number;
};

type Question = {
  id: string;
  domain: string;
  text: string;
  aiEstimate: number;
  aiReasoningType: string;
  aiRationale: string;
  aiRightRationale: RationaleItem[];
  aiWrongRationale: RationaleItem[];
  humanFactors: string[];
  aiFactors: string[];
};

// --- Mock Data ---
const DOMAINS = [
  { id: "tech", name: "Technology Timelines", icon: Cpu },
  { id: "market", name: "Market Trends", icon: TrendingUp },
  { id: "career", name: "Career Outcomes", icon: Briefcase },
  { id: "policy", name: "Policy Forecasts", icon: Landmark },
  { id: "interpersonal", name: "Interpersonal Predictions", icon: Users },
  { id: "geopolitics", name: "Geopolitics", icon: Globe },
  { id: "health", name: "Health & Medicine", icon: HeartPulse },
  { id: "climate", name: "Climate & Environment", icon: Leaf },
  { id: "culture", name: "Arts & Culture", icon: Palette },
  { id: "space", name: "Space Exploration", icon: Rocket },
  { id: "energy", name: "Energy Transitions", icon: Zap },
  { id: "education", name: "Education & Learning", icon: BookOpen },
  { id: "food", name: "Food & Agriculture", icon: Wheat },
  { id: "transportation", name: "Transportation & Mobility", icon: Car },
  { id: "urban", name: "Urban Planning", icon: Building },
  { id: "sports", name: "Sports & Athletics", icon: Trophy },
  { id: "ai", name: "Artificial Intelligence", icon: Sparkles },
];

const QUESTIONS: Question[] = [
  {
    id: "q1",
    domain: "tech",
    text: "Probability that a humanoid robot will be commercially available for home use under $10k by 2028.",
    aiEstimate: 20,
    aiReasoningType: "Base Rate Analysis",
    aiRationale:
      "Hardware manufacturing scales slower than software. Supply chain constraints and safety regulations typically delay consumer robotics.",
    aiRightRationale: [
      { reason: "Historical data consistently shows hardware scaling lags software by 3-5x due to physical supply chain constraints.", weight: 60 },
      { reason: "Safety regulations for autonomous home robots will require extensive testing periods.", weight: 25 },
      { reason: "Unit economics for precision actuators remain too high for sub-$10k retail.", weight: 15 }
    ],
    aiWrongRationale: [
      { reason: "A major breakthrough in generalized robotic learning could accelerate timelines unexpectedly.", weight: 50 },
      { reason: "A massive influx of sovereign wealth funding could subsidize early consumer models.", weight: 30 },
      { reason: "New manufacturing techniques (e.g., 3D printed actuators) could drastically lower costs.", weight: 20 }
    ],
    humanFactors: [
      "Insider knowledge of stealth startups",
      "Intuition about consumer demand accelerating investment",
      "Soft signals from recent hardware demos",
    ],
    aiFactors: [
      "Base rates of hardware delays",
      "Historical cost curves for precision actuators",
      "Absence of hype-driven optimism",
    ],
  },
  {
    id: "q2",
    domain: "interpersonal",
    text: "Probability that a remote-first company will have higher employee retention than a strict return-to-office company over the next 2 years.",
    aiEstimate: 75,
    aiReasoningType: "Large Sample Aggregation",
    aiRationale:
      "Large sample patterns indicate flexibility is a top predictor of retention, outweighing the cohesion benefits of in-person work for most demographics.",
    aiRightRationale: [
      { reason: "Extensive post-2020 labor data shows flexibility is the second highest predictor of retention after compensation.", weight: 55 },
      { reason: "Remote work expands the talent pool, allowing companies to replace churned employees faster.", weight: 25 },
      { reason: "Commute elimination significantly reduces daily employee burnout metrics.", weight: 20 }
    ],
    aiWrongRationale: [
      { reason: "A severe economic downturn could shift leverage entirely back to employers, making retention high regardless of policy.", weight: 45 },
      { reason: "Lack of in-person mentorship could lead to higher churn among junior employees.", weight: 35 },
      { reason: "New collaboration tools might fail to replicate the spontaneous innovation of physical offices.", weight: 20 }
    ],
    humanFactors: [
      "Nuanced understanding of company culture",
      "Empathy for specific team dynamics",
      "Recent anecdotal shifts in employee sentiment",
    ],
    aiFactors: [
      "Aggregated survey data across industries",
      "Historical retention metrics post-policy changes",
      "Statistical weighting of flexibility vs compensation",
    ],
  },
  {
    id: "q3",
    domain: "market",
    text: "Probability that renewable energy accounts for over 50% of global electricity generation by 2035.",
    aiEstimate: 60,
    aiReasoningType: "Trend Extrapolation & Base Rates",
    aiRationale:
      "Trend extrapolation of solar/wind deployment shows exponential growth, but base rates of infrastructure turnover and grid constraints suggest a ceiling.",
    aiRightRationale: [
      { reason: "The learning curve for solar and wind (Wright's Law) has reliably predicted cost declines and subsequent deployment for over a decade.", weight: 50 },
      { reason: "Major economies have legally binding net-zero targets that force continued investment.", weight: 30 },
      { reason: "Battery storage costs are falling fast enough to solve intermittency issues.", weight: 20 }
    ],
    aiWrongRationale: [
      { reason: "Grid interconnection queues and transmission bottlenecks could create a hard ceiling on deployment that cost declines can't solve.", weight: 60 },
      { reason: "Critical mineral shortages could reverse the trend of falling renewable costs.", weight: 25 },
      { reason: "A breakthrough in small modular nuclear reactors could divert investment away from renewables.", weight: 15 }
    ],
    humanFactors: [
      "Awareness of unannounced policy shifts",
      "Intuition about geopolitical catalysts",
      "Local market sentiment",
    ],
    aiFactors: [
      "Historical infrastructure transition speeds",
      "Global supply chain capacity models",
      "Statistical smoothing of regional variations",
    ],
  },
  {
    id: "q4",
    domain: "career",
    text: "Probability that prompt engineering becomes a distinct, high-paying career track rather than a baseline skill for all knowledge workers by 2027.",
    aiEstimate: 15,
    aiReasoningType: "Historical Analogy",
    aiRationale:
      "Historical analogies suggest that interface improvements rapidly commoditize specific interaction techniques, turning them into baseline expectations.",
    aiRightRationale: [
      { reason: "Every major interface paradigm shift (CLI to GUI, Search) eventually abstracted away the need for specialized query formulation.", weight: 65 },
      { reason: "LLM providers are actively building models that infer intent better, reducing the need for precise prompting.", weight: 25 },
      { reason: "Enterprise software will embed AI so deeply that prompt engineering becomes invisible to the end user.", weight: 10 }
    ],
    aiWrongRationale: [
      { reason: "LLMs might remain fundamentally unpredictable, requiring a persistent layer of specialized 'wranglers' to ensure enterprise reliability.", weight: 50 },
      { reason: "The complexity of multi-agent systems might create a new, highly technical discipline of 'AI orchestration'.", weight: 35 },
      { reason: "Regulatory compliance might mandate human-in-the-loop experts to validate AI inputs and outputs.", weight: 15 }
    ],
    humanFactors: [
      "Direct observation of current hiring bottlenecks",
      "Understanding of enterprise adoption friction",
      'Nuance in defining "high-paying"',
    ],
    aiFactors: [
      "Historical tech skill commoditization rates",
      "Trajectory of LLM interface abstraction",
      "Broad labor market trends",
    ],
  },
  {
    id: "q5",
    domain: "policy",
    text: "Probability that a major global economy implements a universal basic income (UBI) pilot exceeding 100,000 participants by 2030.",
    aiEstimate: 30,
    aiReasoningType: "Base Rate Analysis",
    aiRationale:
      "While political discourse around UBI is increasing, base rates of major welfare policy shifts show decade-long lag times from proposal to large-scale implementation.",
    aiRightRationale: [
      { reason: "Major entitlement programs typically require a generational shift in political consensus, which takes decades to solidify.", weight: 55 },
      { reason: "The fiscal cost of a 100,000-person UBI pilot is prohibitive for most governments without raising taxes.", weight: 30 },
      { reason: "Existing welfare bureaucracies will resist being replaced by unconditional cash transfers.", weight: 15 }
    ],
    aiWrongRationale: [
      { reason: "Unprecedented structural unemployment caused by AI could force emergency legislative action, bypassing normal policy lag times.", weight: 60 },
      { reason: "A smaller, wealthy nation (e.g., in Scandinavia or the Middle East) might fund a pilot using sovereign wealth.", weight: 25 },
      { reason: "A major political realignment could make UBI a bipartisan populist issue.", weight: 15 }
    ],
    humanFactors: [
      "Pulse on shifting political Overton windows",
      "Intuition about populist responses to AI disruption",
      "Local knowledge of specific legislative momentum",
    ],
    aiFactors: [
      "Historical timelines for entitlement reform",
      "Macroeconomic constraints on deficit spending",
      "Statistical analysis of past pilot scaling rates",
    ],
  },
];

// --- UI Components ---
const Card = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`bg-white border border-[#1a1a1a] shadow-[4px_4px_0px_0px_#1a1a1a] p-6 md:p-8 ${className}`}
  >
    {children}
  </div>
);

function Dashboard({ onStart, history, onClearHistory }: { onStart: () => void; history: SessionRecord[]; onClearHistory: () => void; key?: React.Key }) {
  const { text: insightText, avgGap, meanDifference } = computeMetaInsight(history);
  const recentHistory = history.slice(-5).reverse();
  const hasHistory = history.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-16 pt-8 pb-24"
    >      <header className="text-center space-y-6">
        <h1 className="font-display text-5xl md:text-7xl tracking-tight">
          Intuition Duel
        </h1>
        <p className="font-sans text-lg md:text-xl opacity-80 max-w-2xl mx-auto leading-relaxed">
          Compare your probability estimates with illustrative AI estimates. Explore differing assumptions; neither estimate is a verified outcome.
        </p>
      </header>

      <div className="flex justify-center">
        <button
          onClick={onStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-sans font-bold uppercase tracking-wider text-white bg-[#1a1a1a] border-2 border-[#1a1a1a] hover:bg-transparent hover:text-[#1a1a1a] transition-colors duration-200 shadow-[4px_4px_0px_0px_#1a1a1a] hover:shadow-none hover:translate-y-1 hover:translate-x-1"
        >
          <span className="mr-2 text-base">Start New Duel</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="space-y-6">
          <div className="flex items-center space-x-3 border-b border-[#1a1a1a]/20 pb-4">
            <Brain className="w-6 h-6" />
            <h2 className="font-display text-2xl">Meta-Insight Feed</h2>
          </div>
          <div className="space-y-6">
            <div className="p-5 bg-[#f5f2ed] border border-[#1a1a1a]/20 italic font-sans text-base leading-relaxed">
              "{insightText}"
            </div>
            {hasHistory && (
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between font-sans">
                  <span className="opacity-70">Mean absolute gap</span>
                  <span className="font-bold text-xl">{avgGap.toFixed(1)} pp</span>
                </div>
                <div className="flex items-center justify-between font-sans">
                  <span className="opacity-70">Mean signed difference (you − AI)</span>
                  <span className="font-bold text-xl">{meanDifference.toFixed(1)} pp</span>
                </div>
                <div className="flex items-center justify-between font-sans text-xs opacity-50 pt-1">
                  <span>Based on {history.length} duel{history.length === 1 ? "" : "s"}</span>
                  <button onClick={onClearHistory} className="underline hover:opacity-80 transition-opacity">
                    Reset history
                  </button>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card className="space-y-6">
          <div className="flex items-center space-x-3 border-b border-[#1a1a1a]/20 pb-4">
            <Activity className="w-6 h-6" />
            <h2 className="font-display text-2xl">Past Duels</h2>
          </div>
          <div className="space-y-6">
            {!hasHistory ? (
              <div className="py-8 text-center font-sans text-sm opacity-50 italic">
                Your duel history will appear here after your first question.
              </div>
            ) : (
              recentHistory.map((record) => {
                const gap = Math.abs(record.userEstimate - record.aiEstimate);
                const userHigher = record.userEstimate > record.aiEstimate;
                return (
                  <div key={record.id} className="space-y-2">
                    <p className="font-sans text-sm font-medium leading-snug line-clamp-2">
                      {record.questionText}
                    </p>
                    <div className="flex items-center space-x-4 text-xs font-sans opacity-80">
                      <span className="flex items-center">
                        <User className="w-3 h-3 mr-1" /> {record.userEstimate}%
                      </span>
                      <span className="flex items-center text-orange-600">
                        <Bot className="w-3 h-3 mr-1" /> {record.aiEstimate}%
                      </span>
                      <span className="ml-auto font-semibold">
                        {gap === 0 ? "Exact match" : `${gap}pt gap — you were ${userHigher ? "higher" : "lower"}`}
                      </span>
                    </div>
                    <div className="w-full h-1 bg-[#f5f2ed] border border-[#1a1a1a]/20 relative">
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-[#1a1a1a]"
                        style={{ width: `${record.userEstimate}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-orange-500"
                        style={{ left: `${record.aiEstimate}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

function DomainSelection({
  onSelect,
  onCustomSelect,
}: {
  onSelect: (domainId: string) => void;
  onCustomSelect: (customDomain: string) => void;
  key?: React.Key;
}) {
  const [customDomain, setCustomDomain] = useState("");

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customDomain.trim()) {
      onCustomSelect(customDomain.trim());
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="max-w-5xl mx-auto space-y-12 pt-12 pb-24"
    >
      <header className="text-center space-y-4">
        <h2 className="font-display text-4xl md:text-5xl">Select a Domain</h2>
        <p className="font-sans text-lg opacity-80">
          Choose an area to test your intuition against the AI.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DOMAINS.map((domain) => {
          const Icon = domain.icon;
          return (
            <button
              key={domain.id}
              onClick={() => onSelect(domain.id)}
              className="group bg-white border border-[#1a1a1a] p-8 text-left shadow-[4px_4px_0px_0px_#1a1a1a] hover:shadow-none hover:translate-y-1 hover:translate-x-1 transition-all duration-200 flex flex-col items-start space-y-6"
            >
              <div className="p-4 bg-[#f5f2ed] border border-[#1a1a1a] rounded-full group-hover:bg-[#1a1a1a] group-hover:text-white transition-colors">
                <Icon className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl">{domain.name}</h3><span className="text-xs opacity-70">{QUESTIONS.some(q=>q.domain===domain.id) ? "Static practice" : "AI-generated scenario"}</span>
            </button>
          );
        })}

        <form
          onSubmit={handleCustomSubmit}
          className="group bg-white border border-[#1a1a1a] p-8 text-left shadow-[4px_4px_0px_0px_#1a1a1a] hover:shadow-none hover:translate-y-1 hover:translate-x-1 transition-all duration-200 flex flex-col items-start space-y-6"
        >
          <div className="p-4 bg-[#f5f2ed] border border-[#1a1a1a] rounded-full group-hover:bg-[#1a1a1a] group-hover:text-white transition-colors">
            <PlusCircle className="w-8 h-8" />
          </div>
          <div className="w-full space-y-2">
            <h3 className="font-display text-2xl">Choose Your Own</h3>
            <input
              type="text"
              placeholder="e.g. Sports and Entertainment"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              className="w-full bg-transparent border-b border-[#1a1a1a] py-2 font-sans text-sm focus:outline-none focus:border-orange-600 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={!customDomain.trim()}
            className="w-full py-2 font-sans font-bold uppercase tracking-wider text-xs text-white bg-[#1a1a1a] disabled:opacity-50 transition-opacity"
          >
            Generate Questions
          </button>
        </form>
      </div>
    </motion.div>
  );
}

function EstimationRound({
  question,
  onComplete,
}: {
  question: Question;
  onComplete: (estimate: number, rightRationale: string, wrongRationale: string) => void;
  key?: React.Key;
}) {
  const [estimate, setEstimate] = useState<number>(50);
  const [rightRationale, setRightRationale] = useState<string>("");
  const [wrongRationale, setWrongRationale] = useState<string>("");

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto space-y-8 pt-12 pb-24"
    >
      <div className="inline-flex items-center space-x-2 px-3 py-1.5 border border-[#1a1a1a] bg-white text-xs font-sans uppercase tracking-wider font-bold shadow-[2px_2px_0px_0px_#1a1a1a]">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span>Blind Round Active</span>
      </div>

      <Card className="space-y-10">
        <h2 className="font-display text-3xl md:text-4xl leading-tight">
          {question.text}
        </h2>

        <div className="space-y-8 py-8">
          <div className="flex justify-between items-end border-b border-[#1a1a1a]/20 pb-4">
            <label className="font-sans text-sm font-bold uppercase tracking-wider opacity-70">
              Your Estimate
            </label>
            <span className="font-display text-6xl">{estimate}%</span>
          </div>

          <div className="pt-4">
            <input
              type="range"
              min="0"
              max="100"
              value={estimate}
              onChange={(e) => setEstimate(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex justify-between text-xs font-sans font-medium uppercase tracking-wider opacity-50">
            <span>0% (Impossible)</span>
            <span>50% (Uncertain)</span>
            <span>100% (Certain)</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 pt-8 border-t border-[#1a1a1a]/20">
          <div className="space-y-3">
            <label className="font-sans text-lg font-bold">Why do you think you're right? (optional)</label>
            <textarea 
              value={rightRationale}
              onChange={e => setRightRationale(e.target.value)}
              className="w-full h-32 p-4 bg-[#f5f2ed] border border-[#1a1a1a]/20 font-sans text-sm focus:outline-none focus:border-[#1a1a1a] resize-none"
              placeholder="Please explain the rationale behind your forecast."
            />
          </div>
          <div className="space-y-3">
            <label className="font-sans text-lg font-bold">Why might you be wrong? (optional)</label>
            <textarea 
              value={wrongRationale}
              onChange={e => setWrongRationale(e.target.value)}
              className="w-full h-32 p-4 bg-[#f5f2ed] border border-[#1a1a1a]/20 font-sans text-sm focus:outline-none focus:border-[#1a1a1a] resize-none"
              placeholder="If your forecast turns out to be wrong, why? What factors may have contributed to the unexpected result?"
            />
          </div>
        </div>

        <button
          onClick={() => onComplete(estimate, rightRationale, wrongRationale)}
          className="w-full py-5 text-lg font-sans font-bold uppercase tracking-wider text-white bg-[#1a1a1a] border-2 border-[#1a1a1a] hover:bg-transparent hover:text-[#1a1a1a] transition-colors shadow-[4px_4px_0px_0px_#1a1a1a] hover:shadow-none hover:translate-y-1 hover:translate-x-1"
        >
          Lock In Estimate
        </button>
      </Card>
    </motion.div>
  );
}

function RevealAndAnalysis({
  question,
  userEstimate,
  userRightRationale,
  userWrongRationale,
  onFinish,
  onNext,
}: {
  question: Question;
  userEstimate: number;
  userRightRationale: string;
  userWrongRationale: string;
  onFinish: () => void;
  onNext: () => void;
  key?: React.Key;
}) {
  const diff = Math.abs(userEstimate - question.aiEstimate);
  const isDivergent = diff > 15;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-12 pt-12 pb-24"
    >
      <header className="text-center space-y-4">
        <h2 className="font-display text-5xl">The Reveal</h2>
        <p className="font-sans text-lg opacity-80">
          Comparing Human Intuition vs. AI Synthesis
        </p>
      </header>

      <Card className="space-y-12">
        <h3 className="font-sans text-xl font-medium border-b border-[#1a1a1a]/20 pb-6 leading-relaxed">
          {question.text}
        </h3>

        {/* Number Line Visualization */}
        <div className="relative py-12">
          <div className="absolute top-1/2 left-0 w-full h-1.5 bg-[#f5f2ed] border border-[#1a1a1a]/20 -translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full flex justify-between px-1 -translate-y-1/2 text-xs font-mono opacity-40 mt-6">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>

          {/* AI Marker */}
          <motion.div
            initial={{ left: "50%", opacity: 0 }}
            animate={{ left: `${question.aiEstimate}%`, opacity: 1 }}
            transition={{ delay: 0.5, type: "spring", damping: 15 }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
          >
            <div className="mb-3 font-sans text-xs font-bold text-orange-600 uppercase tracking-wider">
              AI
            </div>
            <div className="w-8 h-8 rounded-full border-4 border-orange-600 bg-white z-10 flex items-center justify-center shadow-sm">
              <div className="w-2 h-2 rounded-full bg-orange-600" />
            </div>
            <div className="mt-3 font-display text-2xl text-orange-600">
              {question.aiEstimate}%
            </div>
          </motion.div>

          {/* User Marker */}
          <motion.div
            initial={{ left: "50%", opacity: 0 }}
            animate={{ left: `${userEstimate}%`, opacity: 1 }}
            transition={{ type: "spring", damping: 15 }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
          >
            <div className="mb-3 font-sans text-xs font-bold text-[#1a1a1a] uppercase tracking-wider">
              You
            </div>
            <div className="w-8 h-8 rounded-full bg-[#1a1a1a] border-4 border-white shadow-md z-20" />
            <div className="mt-3 font-display text-2xl text-[#1a1a1a]">
              {userEstimate}%
            </div>
          </motion.div>
        </div>

        <div className="bg-[#f5f2ed] p-6 md:p-8 border border-[#1a1a1a]/20 space-y-4">
          <div className="flex items-center space-x-2 text-orange-600 font-bold text-sm uppercase tracking-wider">
            <Bot className="w-5 h-5" />
            <span>AI Rationale</span>
            <span className="opacity-40">|</span>
            <span className="font-mono text-xs tracking-normal opacity-80">{question.aiReasoningType}</span>
          </div>
          <p className="font-sans text-base leading-relaxed">
            {question.aiRationale}
          </p>
        </div>
      </Card>

      {isDivergent && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ delay: 1.5 }}
          className="overflow-hidden"
        >
          <Card className="space-y-8 border-orange-600 shadow-[4px_4px_0px_0px_#ea580c]">
            <header className="space-y-3 border-b border-orange-600/20 pb-6">
              <h3 className="font-display text-3xl text-orange-600">
                Significant Divergence Detected
              </h3>
              <p className="font-sans text-base opacity-80">
                Your estimates differ by {diff} points. Let's analyze the
                comparative advantages.
              </p>
            </header>

            <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-5">
                <h4 className="font-sans font-bold uppercase tracking-wider text-sm flex items-center">
                  <User className="w-4 h-4 mr-2" /> Factors Favoring Human
                </h4>
                <ul className="space-y-4">
                  {[...new Set(question.humanFactors.map(factor => factor.trim()))].map((factor, i) => (
                    <li
                      key={i}
                      className="flex items-start space-x-3 text-sm font-sans leading-relaxed"
                    >
                      <CheckCircle2 className="w-5 h-5 mt-0.5 opacity-40 shrink-0" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-5">
                <h4 className="font-sans font-bold uppercase tracking-wider text-sm flex items-center text-orange-600">
                  <Bot className="w-4 h-4 mr-2" /> Factors Favoring AI
                </h4>
                <ul className="space-y-4">
                  {[...new Set(question.aiFactors.map(factor => factor.trim()))].map((factor, i) => (
                    <li
                      key={i}
                      className="flex items-start space-x-3 text-sm font-sans leading-relaxed"
                    >
                      <CheckCircle2 className="w-5 h-5 mt-0.5 text-orange-600/40 shrink-0" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
      >
        <Card className="space-y-8">
          <header className="space-y-3 border-b border-[#1a1a1a]/20 pb-6">
            <h3 className="font-display text-3xl">
              Rationale Comparison
            </h3>
            <p className="font-sans text-base opacity-80">
              Comparing possible reasons, not estimated numerical weights.
            </p>
          </header>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h4 className="font-sans font-bold uppercase tracking-wider text-sm flex items-center">
                <User className="w-4 h-4 mr-2" /> Human Rationale
              </h4>
              <div className="space-y-6">
                <div>
                  <div className="text-xs font-bold uppercase opacity-50 mb-2">Why you might be right</div>
                  <p className="font-sans text-sm italic leading-relaxed">{userRightRationale || "No rationale provided."}</p>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase opacity-50 mb-2">Why you might be wrong</div>
                  <p className="font-sans text-sm italic leading-relaxed">{userWrongRationale || "No rationale provided."}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="font-sans font-bold uppercase tracking-wider text-sm flex items-center text-orange-600">
                <Bot className="w-4 h-4 mr-2" /> AI Rationale
              </h4>
              <div className="space-y-6">
                <div>
                  <div className="text-xs font-bold uppercase opacity-50 mb-3 text-orange-600">Why AI might be right</div>
                  <ul className="space-y-3">
                    {question.aiRightRationale.map((item, i) => (
                      <li key={i} className="flex items-start space-x-3 text-sm font-sans leading-relaxed">
                        <span className="text-orange-600 mt-0.5" aria-hidden="true">•</span>
                        <span className="italic">{item.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase opacity-50 mb-3 text-orange-600">Why AI might be wrong</div>
                  <ul className="space-y-3">
                    {question.aiWrongRationale.map((item, i) => (
                      <li key={i} className="flex items-start space-x-3 text-sm font-sans leading-relaxed">
                        <span className="text-orange-600 mt-0.5" aria-hidden="true">•</span>
                        <span className="italic">{item.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="flex justify-center space-x-4 pt-8">
        <button
          onClick={onFinish}
          className="px-8 py-4 font-sans font-bold uppercase tracking-wider text-[#1a1a1a] border-2 border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white transition-colors shadow-[4px_4px_0px_0px_#1a1a1a] hover:shadow-none hover:translate-y-1 hover:translate-x-1"
        >
          Return to Dashboard
        </button>
        <button
          onClick={onNext}
          className="px-8 py-4 font-sans font-bold uppercase tracking-wider text-white bg-[#1a1a1a] border-2 border-[#1a1a1a] hover:bg-transparent hover:text-[#1a1a1a] transition-colors shadow-[4px_4px_0px_0px_#1a1a1a] hover:shadow-none hover:translate-y-1 hover:translate-x-1"
        >
          Continue
        </button>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [view, setView] = useState<ViewState>("dashboard");
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userEstimate, setUserEstimate] = useState<number>(50);
  const [userRightRationale, setUserRightRationale] = useState<string>("");
  const [userWrongRationale, setUserWrongRationale] = useState<string>("");
  const [domainQuestions, setDomainQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [history, setHistory] = useState<SessionRecord[]>(() => loadHistory());

  const [generationError,setGenerationError]=useState("");
  const getQuestions=async(domain:string):Promise<Question[]>=>{
    setGenerationError("");
    try{return await generateQuestionsForDomain(domain)}catch(error){setGenerationError(error instanceof Error?error.message:'AI unavailable. Try a built-in domain.');return []}
  };
  const handleStart = () => {setGenerationError("");setView("domain_selection");};

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleDomainSelect = async (domainId: string) => {
    setSelectedDomain(domainId);
    const questions = QUESTIONS.filter((q) => q.domain === domainId);
    
    if (questions.length > 0) {
      setDomainQuestions(questions);
      setQuestionIndex(0);
      setCurrentQuestion(questions[0]);
      setView("estimation");
    } else {
      setView("loading");
      const domainObj = DOMAINS.find(d => d.id === domainId);
      const domainName = domainObj ? domainObj.name : domainId;
      const generatedQuestions = await getQuestions(domainName);
      if (generatedQuestions.length > 0) {
        setDomainQuestions(generatedQuestions);
        setQuestionIndex(0);
        setCurrentQuestion(generatedQuestions[0]);
        setView("estimation");
      } else {
        setView("domain_selection");
        
      }
    }
  };

  const handleCustomDomainSelect = async (customDomain: string) => {
    setSelectedDomain(customDomain);
    setView("loading");
    const generatedQuestions = await getQuestions(customDomain);
    if (generatedQuestions.length > 0) {
      setDomainQuestions(generatedQuestions);
      setQuestionIndex(0);
      setCurrentQuestion(generatedQuestions[0]);
      setView("estimation");
    } else {
      setView("domain_selection");
      
    }
  };

  const handleEstimateComplete = (estimate: number, rightRationale: string, wrongRationale: string) => {
    setUserEstimate(estimate);
    setUserRightRationale(rightRationale);
    setUserWrongRationale(wrongRationale);

    // Record this duel to history
    if (currentQuestion) {
      const domainObj = DOMAINS.find(d => d.id === currentQuestion.domain);
      const record: SessionRecord = {
        id: `${Date.now()}-${Math.random()}`,
        questionText: currentQuestion.text,
        domain: domainObj?.name ?? currentQuestion.domain,
        userEstimate: estimate,
        aiEstimate: currentQuestion.aiEstimate,
        timestamp: Date.now(),
      };
      const updated = [...history, record];
      setHistory(updated);
      saveHistory(updated);
    }

    setView("reveal");
  };

  const handleNextQuestion = async () => {
    const nextIndex = questionIndex + 1;
    if (nextIndex < domainQuestions.length) {
      setQuestionIndex(nextIndex);
      setCurrentQuestion(domainQuestions[nextIndex]);
      setView("estimation");
    } else { handleFinish(); }
  };

  const handleFinish = () => {
    setView("dashboard");
    setCurrentQuestion(null);
    setSelectedDomain(null);
    setDomainQuestions([]);
    setQuestionIndex(0);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 relative">
      <p className="max-w-5xl mx-auto mb-3 text-xs text-center opacity-70">Built-in estimates and supporting claims are static, unverified examples. AI-generated scenarios are fictional. Neither is a scored or resolved forecast. Topics marked AI-generated are sent to AI; avoid confidential details.</p>
      <AnimatePresence mode="wait">
        {view === "dashboard" && (
          <Dashboard key="dashboard" onStart={handleStart} history={history} onClearHistory={handleClearHistory} />
        )}
        {view === "domain_selection" && generationError && <p role="alert" className="max-w-5xl mx-auto p-3 text-red-700 bg-red-50 rounded">{generationError} Choose a static practice topic or try later.</p>}
        {view === "domain_selection" && (
          <DomainSelection 
            key="domain" 
            onSelect={handleDomainSelect} 
            onCustomSelect={handleCustomDomainSelect} 
          />
        )}
        {view === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-[60vh] space-y-6"
          >
            <Loader2 className="w-12 h-12 animate-spin text-orange-600" />
            <h2 className="font-display text-3xl">Generating Questions...</h2>
            <p className="font-sans text-lg opacity-80">Generating fictional practice scenarios with AI.</p>
          </motion.div>
        )}
        {view === "estimation" && currentQuestion && (
          <EstimationRound
            key={`estimation-${currentQuestion.id}`}
            question={currentQuestion}
            onComplete={handleEstimateComplete}
          />
        )}
        {view === "reveal" && currentQuestion && (
          <RevealAndAnalysis
            key={`reveal-${currentQuestion.id}`}
            question={currentQuestion}
            userEstimate={userEstimate}
            userRightRationale={userRightRationale}
            userWrongRationale={userWrongRationale}
            onFinish={handleFinish}
            onNext={handleNextQuestion}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

