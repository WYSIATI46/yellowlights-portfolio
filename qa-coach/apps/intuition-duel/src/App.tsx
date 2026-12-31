import React,{useEffect,useRef,useState} from 'react';
import {Brain,BrainCircuit,Cpu,TrendingUp,Briefcase,Landmark,Users,Globe,HeartPulse,Leaf,Palette,Rocket,Zap,BookOpen,Wheat,Car,Building,Trophy,Sparkles,PlusCircle,ArrowRight,ArrowLeft,Bot,User,History,CheckCircle2,AlertCircle,Loader2,ChevronDown,Target} from 'lucide-react';
import {generateQuestionsForDomain} from './services/aiService';
import {STORAGE_KEY,loadHistory,validHistory,summarizeHistory,summaryCounts,sourceLabel,describeGap,brier,EXAMPLE,EXAMPLE_DRAFT,EXAMPLE_OUTCOME,PRESETS,normalizeGenerated,freshQuestions} from './duelModel.mjs';

type Source='model'|'illustrative'|'legacy';
type Kind='real'|'fictional';
type View='dashboard'|'domain'|'estimate'|'reveal';
type Question={id:string;domain:string;text:string;aiEstimate:number;aiRationale:string;aiReasoningType:string;aiRightRationale:{reason:string}[];aiWrongRationale:{reason:string}[];humanFactors:string[];aiFactors:string[];source:Source;kind?:Kind;resolutionDate?:string;resolutionSource?:string};
type RecordItem={id:string;questionText:string;domain:string;userEstimate:number;aiEstimate:number;timestamp:number;source:Source;kind?:Kind;resolutionDate?:string;resolutionSource?:string;revisedEstimate?:number};
const DOMAINS=[
  {name:'Technology Timelines',icon:Cpu},{name:'Market Trends',icon:TrendingUp},{name:'Career Outcomes',icon:Briefcase},
  {name:'Policy Forecasts',icon:Landmark},{name:'Interpersonal Predictions',icon:Users},{name:'Geopolitics',icon:Globe},
  {name:'Health & Medicine',icon:HeartPulse},{name:'Climate & Environment',icon:Leaf},{name:'Arts & Culture',icon:Palette},
  {name:'Space Exploration',icon:Rocket},{name:'Energy Transitions',icon:Zap},{name:'Education & Learning',icon:BookOpen},
  {name:'Food & Agriculture',icon:Wheat},{name:'Transportation & Mobility',icon:Car},{name:'Urban Planning',icon:Building},
  {name:'Sports & Athletics',icon:Trophy},{name:'Artificial Intelligence',icon:Sparkles}
];
const blank=()=>({estimate:50,forText:'',againstText:''});
const fmt=(n:number)=>Number.isInteger(n)?String(n):n.toFixed(1);
const dateLabel=(date:string)=>new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const referenceName=(q:Question)=>q.source==='model'?'AI':'Illustrative reference';
const typeLabel=(q:Question)=>q.source==='illustrative'?'Prepared fictional case':q.kind==='real'?'Real-world forecast':'Fictional AI scenario';
function Probability({value,onChange,label}:{value:number;onChange:(n:number)=>void;label:string}){
  return <div className="probability"><div className="prob-head"><label htmlFor="estimate-range">{label}</label><strong>{value}<span>%</span></strong></div>
    <input id="estimate-range" aria-label={label} type="range" min="0" max="100" value={value} onChange={e=>onChange(Number(e.target.value))}/>
    <div className="range-labels"><span>0% · Impossible</span><span>50% · Even odds</span><span>100% · Certain</span></div>
    <div className="quick-probs">{[0,25,50,75,100].map(n=><button key={n} type="button" className={value===n?'chosen':''} aria-pressed={value===n} onClick={()=>onChange(n)}>{n}%</button>)}</div>
  </div>;
}
function Comparison({human,reference,source,revision}:{human:number;reference:number;source:Source;revision?:number}){
 const rows=[{label:'You',value:human,color:'human',icon:User},{label:source==='model'?'AI':sourceLabel(source),value:reference,color:'model',icon:Bot},...(revision===undefined?[]:[{label:'Your revision',value:revision,color:'revised',icon:User}])];
 return <div className="comparison" aria-label="Probability comparison"><div className="scale"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>{rows.map(({label,value,color,icon:Icon})=><div key={label} className={'comparison-row '+color}><div className="comparison-label"><span><Icon size={18}/> {label}</span><strong>{value}%</strong></div><div className="track"><div className="fill" style={{width:value+'%'}}/><span className="dot" style={{left:value+'%'}}/></div></div>)}</div>
}
function List({items}:{items:string[]}){return <ul>{items.map((s,i)=><li key={i}>{s}</li>)}</ul>}
function HistoryPanel({history,onClear}:{history:RecordItem[];onClear:()=>void}){
 const [confirm,setConfirm]=useState(false);
 const stats=summarizeHistory(history),c=summaryCounts(history);
 return <div className="dashboard-grid">
  <section className="panel stack"><div className="heading-row"><h2><Brain size={22}/> Meta-insight feed</h2></div>
   {!history.length?<p className="muted">Complete your first duel to see how your estimates compare.</p>:<>
    <div className="metric-grid"><div><span>Duels</span><strong>{stats.count}</strong></div><div><span>Average gap</span><strong>{fmt(stats.avgGap!)} <small>pp</small></strong></div><div><span>Your mean difference</span><strong>{stats.meanDifference!>0?'+':''}{fmt(stats.meanDifference!)} <small>pp</small></strong></div></div>
    <div className="tendency"><span><b>{c.higher}</b> higher</span><span><b>{c.equal}</b> equal</span><span><b>{c.lower}</b> lower</span></div>
    <p className="muted">These describe your estimates relative to their comparison values, not accuracy or calibration. Results are unresolved and may mix different sources.</p>
   </>}
  </section>
  <section className="panel history-panel"><div className="heading-row"><h2><History size={20}/> Past duels</h2>{history.length>0&&<button className="link-btn" onClick={()=>setConfirm(!confirm)}>Reset history</button>}</div>
   {!history.length?<p className="muted">Your completed duels appear here. The guided example is not saved.</p>:<>
    {confirm&&<div className="notice"><p>Remove the saved duels from this browser?</p><div className="actions"><button className="secondary" onClick={()=>setConfirm(false)}>Cancel</button><button className="primary" onClick={()=>{onClear();setConfirm(false)}}>Clear local history</button></div></div>}
    <div className="history-list">{history.slice().reverse().map(r=><details key={r.id}><summary><span>{r.domain}<small>{sourceLabel(r.source)}{r.kind==='real'?' · real-world':''}</small></span><span className="history-gap">{Math.abs(r.userEstimate-r.aiEstimate)} pp <ChevronDown size={15}/></span></summary><p>{r.questionText}</p>{r.resolutionDate&&<p className="muted">Deadline: {dateLabel(r.resolutionDate)} · outcome unverified</p>}<Comparison human={r.userEstimate} reference={r.aiEstimate} revision={r.revisedEstimate} source={r.source}/></details>)}</div>
   </>}
  </section>
 </div>
}
function QuestionHeading({question}:{question:Question}){
 return <div className="question"><span className="eyebrow">{typeLabel(question)}</span><h2>{question.text}</h2>{question.resolutionDate&&<div className="resolution"><strong>Deadline:</strong> {dateLabel(question.resolutionDate)}<span><strong>Suggested resolution source:</strong> {question.resolutionSource} (unverified)</span></div>}</div>
}
export default function App(){
 const [view,setView]=useState<View>('dashboard');
 const [kind,setKind]=useState<Kind>('real');
 const [example,setExample]=useState(false);
 const [custom,setCustom]=useState('');
 const [topic,setTopic]=useState('');
 const [questions,setQuestions]=useState<Question[]>([]);
 const [index,setIndex]=useState(0);
 const [draft,setDraft]=useState(blank);
 const [revision,setRevision]=useState(50);
 const [revisionSaved,setRevisionSaved]=useState<number|undefined>();
 const [reflection,setReflection]=useState('');
 const [history,setHistory]=useState<RecordItem[]>(()=>{try{return loadHistory(localStorage)}catch{return []}});
 const [recordId,setRecordId]=useState<string|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [outcomeRevealed,setOutcomeRevealed]=useState(false);
 const [storageNotice,setStorageNotice]=useState('');
 const requestId=useRef(0),busyRef=useRef(false),lockedRef=useRef(false);
 const title=useRef<HTMLHeadingElement>(null), banner=useRef<HTMLDivElement>(null), controller=useRef<AbortController|null>(null);
 const question=questions[index];
 const reference=question?referenceName(question):'AI';
 const cancel=()=>{requestId.current++;controller.current?.abort();controller.current=null;busyRef.current=false;setBusy(false)};
 useEffect(()=>{window.scrollTo(0,0);if(view!=='dashboard')title.current?.focus({preventScroll:true})},[view,index]);
 useEffect(()=>{if(view==='domain'&&(busy||error))banner.current?.scrollIntoView({block:'nearest'});},[view,busy,error]);
 function persist(next:RecordItem[]){
  const validated=validHistory(next) as RecordItem[];setHistory(validated);
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(validated));setStorageNotice('')}catch{setStorageNotice('Browser storage is unavailable; this duel is kept for the current session only.')}
 }
 function begin(demo:boolean){cancel();setExample(demo);setKind(demo?'fictional':'real');setCustom('');setTopic('');setQuestions([]);setIndex(0);setDraft(blank());setError('');setOutcomeRevealed(false);setView('domain')}
 function dashboard(){cancel();setQuestions([]);setError('');setView('dashboard')}
 function clear(){setHistory([]);try{localStorage.removeItem(STORAGE_KEY)}catch{}}
 function initRound(demo=false){
  lockedRef.current=false;setDraft(demo?{...EXAMPLE_DRAFT}:blank());setRevision(50);setRevisionSaved(undefined);setReflection('');setRecordId(null);setOutcomeRevealed(false);setStorageNotice('');setError('');setView('estimate')
 }
 function openPrepared(q:Question,demo=false){cancel();setTopic(q.domain);setQuestions([q]);setIndex(0);initRound(demo)}
 async function fetchQuestions(domain:string,more=false){
  const name=domain.trim();if(!name||name.length>160||busyRef.current)return;
  busyRef.current=true;setBusy(true);setTopic(name);setError('');
  const token=++requestId.current;const request=new AbortController();controller.current=request;
  try{
   const response=await generateQuestionsForDomain(name,kind,request.signal);
   if(token!==requestId.current)return;
   const raw=normalizeGenerated(response,name,kind) as Question[];
   const past=more?questions.map(q=>q.text):[];
   const items=freshQuestions(raw,past) as Question[];
   if(!items.length)throw new Error('The AI repeated questions from this session. Try again for a fresh set.');
   if(more){const start=questions.length;setQuestions(old=>[...old,...items]);setIndex(start)}else{setQuestions(items);setIndex(0)}
   initRound(false);
  }catch(e){if(token===requestId.current)setError(e instanceof Error?e.message:'AI could not generate questions. Please try again.')}
  finally{if(token===requestId.current){controller.current=null;busyRef.current=false;setBusy(false)}}
 }
 function selectDomain(name:string){
  if(example){openPrepared({...EXAMPLE,source:'illustrative',kind:'fictional'},true);return}
  fetchQuestions(name)
 }
 function lock(){
  if(!question||lockedRef.current)return;
  lockedRef.current=true;setRevision(draft.estimate);setRevisionSaved(undefined);setOutcomeRevealed(false);setView('reveal');
  if(!example){
   const id=typeof crypto.randomUUID==='function'?crypto.randomUUID():`${Date.now()}-${Math.random()}`;
   setRecordId(id);persist([...history,{id,questionText:question.text,domain:question.domain,userEstimate:draft.estimate,aiEstimate:question.aiEstimate,timestamp:Date.now(),source:question.source,kind:question.kind,resolutionDate:question.resolutionDate,resolutionSource:question.resolutionSource}])
  }
 }
 function saveRevision(){
  if(outcomeRevealed)return;
  setRevisionSaved(revision);
  if(recordId&&!example)persist(history.map(r=>r.id===recordId?{...r,revisedEstimate:revision}:r))
 }
 function next(){
  if(busyRef.current||!question)return;
  if(index+1<questions.length){setIndex(index+1);initRound(false)}
  else if(question.source==='model')fetchQuestions(question.domain,true);
  else begin(false)
 }
 const retry=()=>fetchQuestions(topic,view==='reveal');
 const prepared=PRESETS.find(q=>q.domain===topic);
 if(view==='dashboard')return <main className="welcome">
  <div className="brand"><BrainCircuit size={25}/> Yellowlights.ai</div>
  <section className="panel welcome-card"><div className="welcome-title"><h1>AI vs. Human<br/>Intuition Duel</h1><div className="duel-emblem" aria-hidden="true"><div className="duel-human"><User size={30}/></div><span>VS</span><div className="duel-ai"><Bot size={32}/></div></div></div>
   <p className="lead">Pit your intuition against an independent AI estimate. Where do you agree, where do you diverge, and what can both perspectives learn?</p>
   <div className="intro-grid"><div><Target/><h3>Make your call</h3><p>Lock in a probability before seeing the AI's answer.</p></div><div><Bot/><h3>Head-to-head reveal</h3><p>Compare estimates, reasoning and uncertainty.</p></div><div><Brain/><h3>Challenge assumptions</h3><p>Identify where your judgment could change.</p></div></div>
   <div className="actions"><button className="primary" onClick={()=>begin(false)}>Start New Duel <ArrowRight size={19}/></button><button className="secondary" onClick={()=>begin(true)}>Try fictional example</button></div>
   <p className="muted">Agreement isn't accuracy. No winner is declared until an outcome can be independently verified.</p>
  </section><HistoryPanel history={history} onClear={clear}/>
 </main>;
 return <div className="app">
  <header className="topbar"><div className="top-inner"><div className="brand"><BrainCircuit size={22}/> Intuition Duel</div><div className="round-meta">{example?<span className="example-chip">Fictional example</span>:question&&view!=='domain'?<span>{question.domain} · Duel {index+1}</span>:null}<button className="link-btn" onClick={()=>{if(view!=='estimate'||window.confirm('Leave this blind round? Your unlocked estimate will be discarded.'))dashboard()}}>Dashboard</button></div></div></header>
  {view==='domain'&&<main className="domain-page">
    <header className="center-title"><h1 ref={title} tabIndex={-1}>Select a Domain</h1><p>{example?'Follow the same duel flow with a prepared technology case.':'Choose an area to test your intuition against the AI.'}</p></header>
    {example?<div className="example-start"><div className="example-note">Guided fictional example. The facts, reference estimate and outcome are invented for teaching; no AI request is made.</div><button className="domain-card selected-domain" onClick={()=>selectDomain('Technology Timelines')}><span className="domain-icon"><Cpu size={30}/></span><h2>Technology Timelines</h2><p>Northstar product release</p><span className="card-action">Begin example <ArrowRight size={18}/></span></button></div>:<>
     <div className="domain-toolbar"><div className="segmented" role="group" aria-label="Question type"><button aria-pressed={kind==='real'} disabled={busy} onClick={()=>{setKind('real');setError('')}}>Real-world forecasts</button><button aria-pressed={kind==='fictional'} disabled={busy} onClick={()=>{setKind('fictional');setError('')}}>Fictional scenarios</button></div><p className="muted">{kind==='real'?'AI-generated prospective questions, no live research. Outcomes require independent verification.':'AI-generated hypothetical situations with shared fictional facts.'}</p></div>
     {(busy||error)&&<div ref={banner} className={error?'error banner-status':'notice banner-status'} role={error?'alert':'status'}>{busy?<><Loader2 className="spin" size={21}/><div><b>Generating questions for {topic}…</b><p>The AI estimates are prepared before you make yours.</p></div><button className="secondary" onClick={cancel}>Cancel</button></>:<><AlertCircle size={21}/><div><b>Question generation could not finish.</b><p>{error}</p><div className="actions"><button className="secondary" onClick={retry}>Retry {topic}</button>{prepared&&<button className="secondary" onClick={()=>openPrepared({...prepared,source:'illustrative',kind:'fictional'})}>Try prepared case instead</button>}<button className="text-action" onClick={()=>begin(true)}>Try fictional example (no AI)</button></div></div></>}</div>}
     <div className="domain-grid">{DOMAINS.map(({name,icon:Icon})=><button key={name} className={'domain-card '+(busy&&topic===name?'selected-domain':'')} onClick={()=>selectDomain(name)} disabled={busy}><span className="domain-icon"><Icon size={29}/></span><h2>{name}</h2><ArrowRight className="domain-arrow" size={18}/></button>)}
       <form className="domain-card custom-card" onSubmit={e=>{e.preventDefault();selectDomain(custom)}}><span className="domain-icon"><PlusCircle size={29}/></span><h2>Choose Your Own</h2><label className="sr-only" htmlFor="custom-domain">Custom domain</label><input id="custom-domain" value={custom} onChange={e=>setCustom(e.target.value)} placeholder="e.g. Product launches" maxLength={160} disabled={busy}/><button className="primary" disabled={busy||!custom.trim()} type="submit">Generate Questions <ArrowRight size={16}/></button></form>
     </div><p className="muted text-center">Only the selected topic is sent to the AI service. Avoid private or confidential information.</p>
     <details className="offline"><summary>Prepared practice cases (no AI request)</summary><div className="practice-links">{PRESETS.map(p=><button key={p.id} className="secondary" disabled={busy} onClick={()=>openPrepared({...p,source:'illustrative',kind:'fictional'})}>{p.domain}</button>)}</div><p className="muted">These are invented examples with illustrative reference estimates, not live AI forecasts.</p></details>
    </>}
    <div className="actions"><button className="secondary" onClick={dashboard}><ArrowLeft size={18}/> Back to Dashboard</button></div>
  </main>}
  {view==='estimate'&&question&&<main className="duel-page">
    <div className="blind-label"><span className="blind-dot"/> Blind Round Active <span className="blind-divider"/> {question.domain}</div>
    <section className="panel stack forecast-panel"><header><h1 ref={title} tabIndex={-1}>Make your estimate</h1><p className="muted">The {question.source==='model'?'AI estimate':'reference estimate'} is locked and hidden. Make your own judgment first.</p></header>
     {example&&<div className="example-note">The sample forecast and rationale are prefilled. Change them or proceed as shown.</div>}
     <QuestionHeading question={question}/>
     <Probability label="Your Estimate" value={draft.estimate} onChange={estimate=>setDraft(d=>({...d,estimate}))}/>
     <div className="two-col"><label className="field">Why do you think you're right? <span className="muted">(optional)</span><textarea rows={4} value={draft.forText} onChange={e=>setDraft(d=>({...d,forText:e.target.value}))} maxLength={1500} placeholder="What evidence or assumptions support your estimate?"/></label><label className="field">Why might you be wrong? <span className="muted">(optional)</span><textarea rows={4} value={draft.againstText} onChange={e=>setDraft(d=>({...d,againstText:e.target.value}))} maxLength={1500} placeholder="What uncertainty or counterevidence could change it?"/></label></div>
     <button className="primary wide" onClick={lock}>Lock In Estimate <ArrowRight size={18}/></button><p className="muted text-center">Your estimate and reasoning are never sent to the model.</p><button className="link-btn fit" onClick={()=>{if(window.confirm('Change domain? This unlocked forecast will be discarded.'))begin(false)}}><ArrowLeft size={16}/> Select another domain</button>
    </section>
  </main>}
  {view==='reveal'&&question&&<main className="duel-page reveal-page">
   <header className="center-title"><h1 ref={title} tabIndex={-1}>The Reveal</h1><p>{question.source==='model'?'Human intuition vs. AI synthesis':'Human intuition vs. illustrative reference'}</p></header>
   <section className="panel stack reveal-panel"><QuestionHeading question={question}/>
    <div className="head-to-head"><div className="human-score"><span><User size={20}/> You</span><strong>{draft.estimate}<small>%</small></strong></div><div className="versus"><span>VS</span><b>{Math.abs(draft.estimate-question.aiEstimate)} pp</b><small>difference</small></div><div className="ai-score"><span><Bot size={20}/> {reference}</span><strong>{question.aiEstimate}<small>%</small></strong></div></div>
    <Comparison human={draft.estimate} reference={question.aiEstimate} source={question.source} revision={revisionSaved}/>
    <p className="difference-note">{describeGap(draft.estimate,question.aiEstimate)}</p>
    <div className="ai-rationale"><div className="heading-row"><h2><Bot size={20}/> {reference} rationale</h2><span className="reason-tag">{question.aiReasoningType}</span></div><p>{question.aiRationale}</p></div>
    <p className="muted">{question.source==='model'?(question.kind==='real'?'The model generated the question and estimate together, without seeing your forecast. No live sources were checked; the rationale is a provisional judgment, not verified evidence.':'The model generated the fictional facts and estimate together, before seeing your forecast. It is not a controlled comparison.'):'This reference was written for practice, not generated by a live model.'} Neither estimate is a known correct probability.</p>
   </section>
   <section className={'panel stack '+(Math.abs(draft.estimate-question.aiEstimate)>15?'divergence-panel':'')}><header><h2>{Math.abs(draft.estimate-question.aiEstimate)>15?'Large difference in estimates':'Compare perspectives'}</h2><p className="muted">{Math.abs(draft.estimate-question.aiEstimate)>15?'More than 15 percentage points apart (a discussion threshold, not statistical significance). Explore what could explain the gap.':'Even similar estimates may rely on different reasoning.'}</p></header>
    <div className="two-col"><div><h3 className="human-text"><User size={18}/> Context and missing evidence</h3><List items={question.humanFactors}/></div><div><h3 className="model-text"><Bot size={18}/> Assumptions to challenge</h3><List items={question.aiFactors}/></div></div><p className="muted">These questions can help either side. They do not establish human or AI superiority.</p>
   </section>
   <section className="panel stack"><h2>Rationale Comparison</h2><div className="two-col rationale"><div><h3 className="human-text"><User size={18}/> Human rationale</h3><h4>Why you might be right</h4><p className="preserve">{draft.forText.trim()||'Not recorded'}</p><h4>Why you might be wrong</h4><p className="preserve">{draft.againstText.trim()||'Not recorded'}</p></div><div><h3 className="model-text"><Bot size={18}/> {reference} rationale</h3><h4>Why the estimate might be right</h4><List items={question.aiRightRationale.map(x=>x.reason)}/><h4>Why it might be wrong</h4><List items={question.aiWrongRationale.map(x=>x.reason)}/></div></div>
   {!outcomeRevealed&&<details className="optional-revision"><summary>Reconsider your estimate (optional)</summary><div className="stack"><p className="muted">Keep or update your probability based on the reasoning, not simply to agree. Your initial forecast remains locked.</p><Probability label="Revised estimate" value={revision} onChange={setRevision}/><label className="field">What changed your mind, or what evidence would you seek?<textarea rows={3} value={reflection} onChange={e=>setReflection(e.target.value)} maxLength={1500} placeholder="A key assumption or piece of evidence…"/></label><div className="actions"><button className="secondary" onClick={saveRevision}>Apply revision</button>{revisionSaved!==undefined&&<span role="status" className="muted">Revision recorded: {revisionSaved}%</span>}</div></div></details>}
   </section>
   {example?<section className="panel stack"><h2>Fictional outcome and scoring</h2>{!outcomeRevealed?<><p>The invented outcome was set before the duel. Reveal it to learn how forecast scoring actually works.</p><button className="primary fit" onClick={()=>setOutcomeRevealed(true)}>Reveal fictional outcome <ArrowRight size={18}/></button></>:<><div className="notice"><CheckCircle2 size={21}/><div><b>Outcome: No</b><p>{EXAMPLE_OUTCOME.detail}</p></div></div><div className="score-grid">{[{title:'Your initial forecast',value:draft.estimate},{title:'Illustrative reference',value:question.aiEstimate},...(revisionSaved===undefined?[]:[{title:'Your revised forecast',value:revisionSaved}])].map(s=><div key={s.title}><span>{s.title}</span><strong>{brier(s.value,EXAMPLE_OUTCOME.value)!.toFixed(3)}</strong><small>{s.value}% predicted</small></div>)}</div><p><b>Brier score:</b> (forecast probability − outcome)². Lower is better for this one binary outcome.</p><p className="muted">One invented outcome cannot establish calibration or relative human–AI skill. A revision made after the reveal is not an independent estimate.</p></>}</section>:<div className="outcome-note"><b>Outcome unresolved.</b> A comparison is not a score. Calibration and relative performance require many comparable, independently resolved forecasts.</div>}
   {storageNotice&&<div className="notice" role="status">{storageNotice}</div>}
   {busy&&<div className="notice" role="status"><Loader2 className="spin" size={20}/> Generating more questions in {topic}… <button className="secondary" onClick={cancel}>Cancel</button></div>}
   {error&&<div className="error" role="alert"><AlertCircle size={20}/><div><b>Unable to generate another round.</b><p>{error} Your completed duel remains saved.</p><button className="secondary" onClick={retry}>Retry</button></div></div>}
   <div className="actions reveal-actions"><button className="secondary" onClick={dashboard}>Return to Dashboard</button>{!example&&<button className="primary" onClick={next} disabled={busy}>{question.source==='illustrative'?'Select Another Domain':'Next Question'} <ArrowRight size={18}/></button>}{example&&outcomeRevealed&&<button className="primary" onClick={()=>begin(false)}>Start a Live Duel <ArrowRight size={18}/></button>}</div>
  </main>}
 </div>
}
