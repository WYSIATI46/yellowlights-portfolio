import React, {useEffect,useRef,useState} from 'react';
import {BrainCircuit, ArrowRight, ArrowLeft, Bot, User, BookOpen, History, ChevronDown, AlertCircle, RotateCcw, CheckCircle2, Sparkles} from 'lucide-react';
import {generateQuestionsForDomain} from './services/aiService';
import {STORAGE_KEY,loadHistory,validHistory,summarizeHistory,sourceLabel,describeGap,brier,EXAMPLE,EXAMPLE_DRAFT,EXAMPLE_OUTCOME,PRESETS,normalizeGenerated} from './duelModel.mjs';

type Source='model'|'illustrative'|'legacy';
type Question={id:string;domain:string;text:string;aiEstimate:number;aiReasoningType:string;aiRationale:string;aiRightRationale:{reason:string}[];aiWrongRationale:{reason:string}[];humanFactors:string[];aiFactors:string[];source:Source};
type RecordItem={id:string;questionText:string;domain:string;userEstimate:number;aiEstimate:number;timestamp:number;source:Source;revisedEstimate?:number};
const DOMAINS=['Technology Timelines','Market Trends','Career Outcomes','Policy Forecasts','Interpersonal Predictions','Geopolitics','Health & Medicine','Climate & Environment','Arts & Culture','Space Exploration','Energy Transitions','Education & Learning','Food & Agriculture','Transportation & Mobility','Urban Planning','Sports & Athletics','Artificial Intelligence'];
const STAGES=['Choose a scenario','Independent forecast','Compare reasoning','Reconsider','Duel record'];
const blank=()=>({estimate:50,forText:'',againstText:''});
const fmt=(n:number)=>Number.isInteger(n)?String(n):n.toFixed(1);
const delta=(n:number)=>n===0?'No change':`${n>0?'+':'−'}${Math.abs(n)} pp`;
function Probability({value,onChange,label}:{value:number;onChange:(n:number)=>void;label:string}){
  return <div className="probability"><div className="prob-head"><label htmlFor="estimate-range">{label}</label><strong>{value}<span>%</span></strong></div>
    <input id="estimate-range" aria-label={label} type="range" min="0" max="100" value={value} onChange={e=>onChange(Number(e.target.value))}/>
    <div className="range-labels"><span>0% · Impossible</span><span>50% · Even odds</span><span>100% · Certain</span></div>
    <div className="quick-probs" aria-label="Common probabilities">{[0,25,50,75,100].map(n=><button key={n} className={value===n?'chosen':''} aria-pressed={value===n} onClick={()=>onChange(n)}>{n}%</button>)}</div>
  </div>;
}
function Comparison({human,reference,source,revision}:{human:number;reference:number;source:Source;revision?:number}){
  const rows=[{label:'Your initial estimate',value:human,color:'human'},{label:sourceLabel(source),value:reference,color:'model'},...(revision===undefined?[]:[{label:'Your revised estimate',value:revision,color:'revised'}])];
  return <div className="comparison" aria-label="Probability comparison">
    <div className="scale"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
    {rows.map(r=><div className={'comparison-row '+r.color} key={r.label}><div className="comparison-label"><span>{r.label}</span><strong>{r.value}%</strong></div><div className="track"><div className="fill" style={{width:r.value+'%'}}/><span className="dot" style={{left:r.value+'%'}}/></div></div>)}
  </div>;
}
function List({items}:{items:string[]}){return <ul>{items.map((s,i)=><li key={i}>{s}</li>)}</ul>;}
function HistoryPanel({history,onClear}:{history:RecordItem[];onClear:()=>void}){
  const [confirm,setConfirm]=useState(false);
  const stats=summarizeHistory(history);
  return <section className="panel history-panel"><div className="heading-row"><h2><History size={19}/> Your duel history</h2>{history.length>0&&<button className="link-btn" onClick={()=>setConfirm(!confirm)}>Reset history</button>}</div>
    {!history.length?<p className="muted">Completed practice duels will appear here. The guided example is not saved.</p>:<>
      <div className="metric-grid"><div><span>Completed duels</span><strong>{stats.count}</strong></div><div><span>Mean absolute gap</span><strong>{fmt(stats.avgGap!)} <small>pp</small></strong></div><div><span>Mean signed gap (you − reference)</span><strong>{stats.meanDifference!>0?'+':''}{fmt(stats.meanDifference!)} <small>pp</small></strong></div></div>
      <p className="muted">Descriptive only. These unresolved scenarios use different comparison sources; agreement is not calibration, accuracy, or a personality trait.</p>
      {confirm&&<div className="notice"><p>Remove the saved duels from this browser?</p><div className="actions"><button className="secondary" onClick={()=>setConfirm(false)}>Cancel</button><button className="primary" onClick={()=>{onClear();setConfirm(false)}}>Clear local history</button></div></div>}
      <div className="history-list">{history.slice().reverse().map(r=><details key={r.id}><summary><span>{r.domain}<small>{sourceLabel(r.source)}</small></span><span className="history-gap">{Math.abs(r.userEstimate-r.aiEstimate)} pp gap <ChevronDown size={15}/></span></summary><p>{r.questionText}</p><Comparison human={r.userEstimate} reference={r.aiEstimate} revision={r.revisedEstimate} source={r.source}/></details>)}</div>
    </>}
  </section>
}
export default function App(){
  const [step,setStep]=useState(-1);
  const [example,setExample]=useState(false);
  const [mode,setMode]=useState<'practice'|'live'>('practice');
  const [domain,setDomain]=useState(DOMAINS[0]);
  const [custom,setCustom]=useState('');
  const [questions,setQuestions]=useState<Question[]>([]);
  const [index,setIndex]=useState(0);
  const [draft,setDraft]=useState(blank);
  const [revised,setRevised]=useState(50);
  const [reflection,setReflection]=useState('');
  const [evidence,setEvidence]=useState('');
  const [history,setHistory]=useState<RecordItem[]>(()=>{try{return loadHistory(localStorage)}catch{return []}});
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [saved,setSaved]=useState(false);
  const [saveNotice,setSaveNotice]=useState('');
  const [revealed,setRevealed]=useState(false);
  const requestId=useRef(0);
  const busyRef=useRef(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const question=questions[index];
  const topic=domain==='Custom topic'?custom.trim():domain;
  const preset=PRESETS.find(q=>q.domain===domain);
  const reference=question?sourceLabel(question.source):'Comparison';
  const locked=step>=2;
  useEffect(()=>{window.scrollTo(0,0);if(step>=0)heading.current?.focus({preventScroll:true});},[step,index]);
  function cancelRequest(){requestId.current++;busyRef.current=false;setBusy(false);}
  function start(demo:boolean){cancelRequest();setExample(demo);setMode('practice');setDomain(DOMAINS[0]);setCustom('');setQuestions([]);setIndex(0);setDraft(demo?{...EXAMPLE_DRAFT}:blank());setRevised(50);setReflection('');setEvidence('');setSaved(false);setSaveNotice('');setRevealed(false);setError('');setStep(0);}
  function home(){cancelRequest();setStep(-1);setError('');setQuestions([]);}
  function selectDomain(value:string){
    setDomain(value);setError('');setQuestions([]);setIndex(0);setDraft(blank());
    if(!PRESETS.some(p=>p.domain===value))setMode('live');
  }
  function openQuestions(items:Question[]){
    setQuestions(items);setIndex(0);setDraft(example?{...EXAMPLE_DRAFT}:blank());setError('');setSaved(false);setSaveNotice('');setRevealed(false);setStep(1);
  }
  async function nextScenario(){
    if(busyRef.current||!topic||topic.length>160)return;
    if(questions.length&&index===0){setStep(1);return;}
    if(example){openQuestions([{...EXAMPLE,source:'illustrative'}]);return;}
    if(mode==='practice'&&preset){openQuestions([{...preset,source:'illustrative'}]);return;}
    if(mode!=='live')return;
    busyRef.current=true;setBusy(true);setError('');const token=++requestId.current;
    try{
      const generated=await generateQuestionsForDomain(topic);
      if(token===requestId.current)openQuestions(normalizeGenerated(generated,topic));
    }catch(e){if(token===requestId.current)setError(e instanceof Error?e.message:'AI is unavailable. Try again or choose a prepared scenario.');}
    finally{if(token===requestId.current){busyRef.current=false;setBusy(false);}}
  }
  function lock(){
    const demoUnchanged=example&&draft.estimate===EXAMPLE_DRAFT.estimate&&draft.forText===EXAMPLE_DRAFT.forText&&draft.againstText===EXAMPLE_DRAFT.againstText;
    setRevised(demoUnchanged?60:draft.estimate);
    setReflection(demoUnchanged?'I give more weight to the external approval dependency, without treating the reference probability as a correct answer.':'');
    setEvidence(demoUnchanged?'Confirm the security review turnaround and whether outstanding findings require remediation.':'');
    setStep(2);
  }
  function save(){
    if(saved||example||!question)return;
    const record:RecordItem={id:typeof crypto.randomUUID==='function'?crypto.randomUUID():`${Date.now()}-${Math.random()}`,questionText:question.text,domain:question.domain,source:question.source,userEstimate:draft.estimate,aiEstimate:question.aiEstimate,revisedEstimate:revised,timestamp:Date.now()};
    const next=validHistory([...history,record]);setHistory(next);setSaved(true);
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setSaveNotice('Saved to this browser.');}catch{setSaveNotice('Saved for this session only; browser storage is unavailable.');}
  }
  function nextRound(){setIndex(i=>i+1);setDraft(blank());setRevised(50);setReflection('');setEvidence('');setSaved(false);setSaveNotice('');setRevealed(false);setStep(1);}
  const clear=()=>{setHistory([]);try{localStorage.removeItem(STORAGE_KEY)}catch{}};
  if(step<0)return <main className="welcome">
    <div className="brand"><BrainCircuit size={27}/> Intuition Duel</div>
    <section className="panel welcome-card"><h1>AI vs. Human<br/>Intuition Duel</h1><p className="lead">Make an independent probability estimate. Compare reasoning, not just numbers, and decide what would change your mind.</p>
      <div className="intro-grid"><div><User/><h3>Forecast first</h3><p>Make your judgment before seeing the comparison.</p></div><div><Bot/><h3>Compare fairly</h3><p>Contrast estimates, assumptions and uncertainty.</p></div><div><BookOpen/><h3>Reflect and revise</h3><p>Keep or update your estimate for a reason.</p></div></div>
      <div className="actions"><button className="primary" onClick={()=>start(false)}>Start new duel <ArrowRight size={18}/></button><button className="secondary" onClick={()=>start(true)}>Try fictional example</button></div>
      <p className="muted">A learning exercise, not a test of which intelligence is superior. Use an AI-generated scenario or a prepared practice case.</p>
    </section><HistoryPanel history={history} onClear={clear}/></main>;
  return <div className="app">
    <header className="topbar"><div className="top-inner"><div className="brand"><BrainCircuit size={22}/> Intuition Duel</div><div className="step-label">{example&&<span className="example-chip">Fictional example</span>}<span>Stage {step+1} of {STAGES.length}</span><b>{STAGES[step]}</b></div><button className="link-btn" onClick={()=>{if(step===0||saved||revealed||window.confirm('Leave this duel? Unsaved inputs and the current comparison will be discarded.'))home()}}>Home</button></div><div className="progress"><div style={{width:((step+1)/STAGES.length*100)+'%'}}/></div></header>
    <main className="work-area"><div className="content">
      <header className="stage-title"><h1 tabIndex={-1} ref={heading}>{STAGES[step]}</h1>
        <p>{['Choose a fictional forecasting question or generate new ones for a topic.','Estimate the probability of the stated event before seeing the comparison.','Look for differences in assumptions, evidence and uncertainty.','Revisit your forecast only if the reasoning warrants it.','Review your independent forecast, comparison and final judgment.'][step]}</p>
      </header>
      {example&&<div className="example-note">Guided example • All facts, the reference estimate and the later outcome are invented for teaching. Advance through each stage yourself.</div>}
      {step===0&&<section className="panel stack">
        {example?<><div className="heading-row"><h2>Northstar product release</h2><span className="tag">Prepared case</span></div><p>A fictional technology team must meet a release deadline. You will estimate its chance of success, compare with an illustrative reference, then see a simulated outcome.</p><p className="muted">A sample forecast and rationale are prefilled in the next stage, but you can change them.</p></>:<>
          <label className="field">Topic<select value={domain} onChange={e=>selectDomain(e.target.value)} disabled={busy}>{DOMAINS.map(d=><option key={d}>{d}</option>)}<option>Custom topic</option></select></label>
          {domain==='Custom topic'&&<label className="field">Your topic<input maxLength={160} value={custom} onChange={e=>{setCustom(e.target.value);setQuestions([]);setDraft(blank());setError('');}} placeholder="e.g. Product launch readiness" disabled={busy}/></label>}
          <fieldset className="mode-field"><legend>Comparison method</legend>
            <label className={'mode-card '+(mode==='practice'?'selected':'')}><input type="radio" name="mode" checked={mode==='practice'} disabled={!preset||busy} onChange={()=>{setMode('practice');setQuestions([]);setDraft(blank());setError('')}}/><div><b>Prepared practice case</b><p>{preset?'One curated fictional scenario. Includes an illustrative reference estimate; no AI request.':'Not available for this topic. Choose one of the first five topics for offline practice.'}</p></div></label>
            <label className={'mode-card '+(mode==='live'?'selected':'')}><input type="radio" name="mode" checked={mode==='live'} disabled={busy} onChange={()=>{setMode('live');setQuestions([]);setDraft(blank());setError('')}}/><div><b>AI-generated scenarios</b><p>Three fictional questions with model-generated estimates, fixed before you forecast. Only your topic is sent to the AI service; avoid confidential details.</p></div></label>
          </fieldset>
        </>}
        {busy&&<div role="status" className="notice"><Sparkles size={18}/> Generating fictional scenarios and estimates…</div>}
        {error&&<div role="alert" className="error"><AlertCircle size={18}/><div>{error}<p>Retry or select a prepared practice case. Your progress is unchanged.</p></div></div>}
        <div className="actions"><button className="primary" disabled={busy||!topic||(!example&&mode==='practice'&&!preset)} onClick={nextScenario}>{example||mode==='practice'||questions.length?'Continue to forecast':'Generate scenarios'} <ArrowRight size={17}/></button>{busy&&<button className="secondary" onClick={cancelRequest}>Cancel</button>}</div>
      </section>}
      {step===1&&question&&<section className="panel stack">
        <div className="question"><div className="eyebrow">{question.domain} {questions.length>1?' · Round '+(index+1)+' of '+questions.length:''}</div><h2>{question.text}</h2></div>
        <Probability label="Your initial probability" value={draft.estimate} onChange={estimate=>setDraft(d=>({...d,estimate}))}/>
        <div className="two-col"><label className="field">Evidence for the event <span className="muted">(optional)</span><textarea value={draft.forText} onChange={e=>setDraft(d=>({...d,forText:e.target.value}))} rows={4} maxLength={1500} placeholder="What supports the event happening?"/></label><label className="field">Evidence against the event <span className="muted">(optional)</span><textarea value={draft.againstText} onChange={e=>setDraft(d=>({...d,againstText:e.target.value}))} rows={4} maxLength={1500} placeholder="What might stop it happening?"/></label></div>
        <p className="muted">Your estimate and rationale stay in this browser. The comparison is hidden until you lock in your forecast.</p>
        <div className="actions">{index===0&&<button className="secondary" onClick={()=>setStep(0)}><ArrowLeft size={17}/> Back</button>}<button className="primary" onClick={lock}>Lock estimate & reveal comparison <ArrowRight size={17}/></button></div>
      </section>}
      {step===2&&question&&<>
        <section className="panel stack"><h2>Independent estimates</h2><Comparison human={draft.estimate} reference={question.aiEstimate} source={question.source}/><div className="notice">{describeGap(draft.estimate,question.aiEstimate)}</div><p className="muted">{question.source==='model'?'The model generated the scenario and its estimate together, before seeing your answer. Its reasoning may be incomplete or mistaken. This is not a controlled comparison.':'This reference estimate was written for practice, not produced by a live model or validated against outcomes.'}</p></section>
        <section className="panel stack"><h2>Reasoning side by side</h2><div className="two-col rationale"><div><h3 className="human-text"><User size={18}/> Your reasoning</h3><h4>Evidence for the event</h4><p className="preserve">{draft.forText.trim()||'Not recorded'}</p><h4>Evidence against the event</h4><p className="preserve">{draft.againstText.trim()||'Not recorded'}</p></div><div><h3 className="model-text"><Bot size={18}/> {reference}</h3><p>{question.aiRationale}</p><h4>Reasons supporting the estimate</h4><List items={question.aiRightRationale.map(x=>x.reason)}/><h4>Reasons it may be wrong</h4><List items={question.aiWrongRationale.map(x=>x.reason)}/></div></div></section>
        <section className="panel stack"><h2>Questions to investigate</h2><div className="two-col"><div><h3>Context and missing evidence</h3><List items={question.humanFactors}/></div><div><h3>Assumptions to challenge</h3><List items={question.aiFactors}/></div></div><p className="muted">Both perspectives can miss evidence or over-weight it. These are hypotheses for review, not proven advantages.</p></section>
        <div className="actions"><button className="primary" onClick={()=>setStep(3)}>Reconsider your estimate <ArrowRight size={17}/></button></div>
      </>}
      {step===3&&question&&<section className="panel stack">
        <Comparison human={draft.estimate} reference={question.aiEstimate} source={question.source}/>
        {example&&<p className="muted">The guided case includes a suggested revision if you retained the original example inputs. Adjust it as you see fit.</p>}
        <Probability label="Your final probability" value={revised} onChange={setRevised}/>
        <p className="muted">{delta(revised-draft.estimate)} from your initial forecast. You do not have to move toward the comparison.</p>
        <label className="field">Why did you keep or change your estimate? <span className="muted">(optional)</span><textarea rows={4} maxLength={1500} value={reflection} onChange={e=>setReflection(e.target.value)} placeholder="Which assumption or piece of evidence influenced your judgment?"/></label>
        <label className="field">What new evidence would change your mind? <span className="muted">(optional)</span><textarea rows={3} maxLength={1500} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="Name a specific observation, source, or milestone to check."/></label>
        <div className="actions"><button className="secondary" onClick={()=>setStep(2)}><ArrowLeft size={17}/> Review reasoning</button><button className="primary" onClick={()=>setStep(4)}>Finish comparison <ArrowRight size={17}/></button></div>
      </section>}
      {step===4&&question&&<>
        <section className="panel stack"><div className="heading-row"><h2>Forecast record</h2><span className="tag">{example?'Fictional example':'Outcome unresolved'}</span></div><p className="question-text">{question.text}</p><Comparison human={draft.estimate} reference={question.aiEstimate} source={question.source} revision={revised}/>
          <div className="metric-grid"><div><span>Initial gap</span><strong>{Math.abs(draft.estimate-question.aiEstimate)} <small>pp</small></strong></div><div><span>Revision</span><strong>{delta(revised-draft.estimate)}</strong></div><div><span>Final gap</span><strong>{Math.abs(revised-question.aiEstimate)} <small>pp</small></strong></div></div>
          <div className="two-col rationale"><div><h3>Your initial reasoning</h3><h4>For the event</h4><p className="preserve">{draft.forText.trim()||'Not recorded'}</p><h4>Against the event</h4><p className="preserve">{draft.againstText.trim()||'Not recorded'}</p></div><div><h3>Your judgment update</h3><h4>Reason for keeping or changing</h4><p className="preserve">{reflection.trim()||'Not recorded'}</p><h4>Evidence to seek</h4><p className="preserve">{evidence.trim()||'Not recorded'}</p></div></div>
          <p className="muted">The final forecast was made after seeing the comparison. It is not an independent head-to-head estimate. A smaller gap need not mean a better forecast.</p>
        </section>
        {example?<section className="panel stack"><h2>Outcome and scoring</h2>{!revealed?<><p>In the example, the fictional outcome is fixed in advance and is still hidden. Reveal it to see how probability forecasts can be scored.</p><button className="primary fit" onClick={()=>setRevealed(true)}>Reveal fictional outcome <ArrowRight size={17}/></button></>:<>
          <div className="notice"><CheckCircle2 size={20}/><div><b>Outcome: No</b><p>{EXAMPLE_OUTCOME.detail}</p></div></div>
          <div className="score-grid">{[{title:'Your initial forecast',value:draft.estimate},{title:'Illustrative reference',value:question.aiEstimate},{title:'Your revised forecast',value:revised}].map(s=><div key={s.title}><span>{s.title}</span><strong>{brier(s.value,EXAMPLE_OUTCOME.value)!.toFixed(3)}</strong><small>{s.value}% predicted</small></div>)}</div><p><b>Brier score</b> = (forecast probability − outcome)², with probability as a decimal and outcome as 0 or 1. Lower is better for this outcome.</p><p className="muted">One invented outcome illustrates scoring, not calibration or relative human–AI skill. Calibration requires many comparable resolved forecasts.</p>
        </>}</section>:<section className="panel stack"><h2>What this duel tells you</h2><p>{describeGap(draft.estimate,question.aiEstimate)}</p><p>No event has been independently resolved, so neither forecast can be scored. Repeated, comparable forecasts with verified outcomes would be needed to assess calibration or accuracy.</p></section>}
        <div className="actions">{!saved&&!revealed&&<button className="secondary" onClick={()=>setStep(3)}><ArrowLeft size={17}/> Back to reconsider</button>}{!example&&!saved&&<button className="primary" onClick={save}>Save duel to history <CheckCircle2 size={17}/></button>}{saved&&index+1<questions.length&&<button className="primary" onClick={nextRound}>Next question <ArrowRight size={17}/></button>}{(saved||(example&&revealed))&&<button className={saved&&index+1<questions.length?'secondary':'primary'} onClick={home}>Return to home <ArrowRight size={17}/></button>}</div>
        {saveNotice&&<p role="status" className="notice">{saveNotice}</p>}
      </>}
    </div><aside className="panel summary"><h2>Round summary</h2><div><span>Topic</span><b>{example?'Technology Timelines':topic||'Not selected'}</b></div><div><span>Comparison</span><b>{example?'Illustrative reference':mode==='live'?'AI-generated estimate':'Illustrative reference'}</b></div>{question&&<div><span>Question</span><p className="small">{question.text}</p></div>}{locked&&question&&<div><span>Initial probability</span><b>{draft.estimate}%</b></div>}{locked&&question&&<div><span>{reference}</span><b>{question.aiEstimate}%</b></div>}{step>=4&&<div><span>Revised probability</span><b>{revised}%</b></div>}<p className="muted">The comparison is not ground truth. Judgment improves by checking assumptions against evidence.</p></aside></main>
  </div>;
}
