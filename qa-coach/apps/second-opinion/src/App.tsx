import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronLeft, CheckCircle2, Circle, CircleDot, Info, Loader2, Printer, Lightbulb, RefreshCw } from 'lucide-react';
import { generatePerspectives, generateSynthesis, type Perspective, type Synthesis } from './lib/ai';
import { LENSES, EXAMPLE_STANCE, EXAMPLE_LENSES, canonicalLenses, contextKey, validStance, validLenses, practicePerspectives, memoKey } from './opinionModel.mjs';

const STAGES = ['State your position','Choose perspectives','Consider challenges','Decision record'];
type Origin = 'AI-generated' | 'Fictional example' | 'Self-guided';
type Analysis = {key:string;origin:Origin;items:Perspective[]};
const positions = ['Retain my position','Revise my position','Defer pending evidence'];
const primary='so-button so-primary', secondary='so-button so-secondary';

function Note({label,children}:{label:string;children:ReactNode}) {
 return <div className="so-note"><span>{label}</span><p>{children||'Not recorded'}</p></div>;
}
function Previous({onClick,disabled=false}:{onClick:()=>void;disabled?:boolean}) {
 return <button className={secondary} onClick={onClick} disabled={disabled}><ChevronLeft size={17}/> Previous</button>;
}
function Next({children,onClick,disabled=false}:{children:ReactNode;onClick:()=>void;disabled?:boolean}) {
 return <button className={primary} onClick={onClick} disabled={disabled}>{children}<ArrowRight size={17}/></button>;
}
export default function App() {
 const [step,setStep]=useState(0), [demo,setDemo]=useState(false);
 const [stance,setStance]=useState(''), [lenses,setLenses]=useState<string[]>([]);
 const [analysis,setAnalysis]=useState<Analysis|null>(null);
 const [reflections,setReflections]=useState<Record<string,string>>({});
 const [lensIndex,setLensIndex]=useState(0);
 const [suggestion,setSuggestion]=useState<{key:string;value:Synthesis}|null>(null);
 const [position,setPosition]=useState(''), [decision,setDecision]=useState(''), [evidence,setEvidence]=useState('');
 const [busy,setBusy]=useState(false), [error,setError]=useState('');
 const [started,setStarted]=useState(false), [reachedRecord,setReachedRecord]=useState(false), [recordDirty,setRecordDirty]=useState(false);
 const [wide,setWide]=useState(()=>window.matchMedia('(min-width: 961px)').matches);
 useEffect(()=>{const q=window.matchMedia('(min-width: 961px)');const change=()=>setWide(q.matches);q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 const lock=useRef(false), heading=useRef<HTMLHeadingElement>(null);
 // Browser speech recognition is optional; never show an unsupported control.
 const speech=useRef<any>(null), listeningRef=useRef(false);
 const [canSpeak,setCanSpeak]=useState(false), [listening,setListening]=useState(false), [speechError,setSpeechError]=useState('');
 const key=contextKey(stance,lenses,demo);
 const current=analysis?.key===key?analysis:null;
 const active=current?.items[lensIndex];
 const reviewKey=current?memoKey(stance,current.items,reflections):'';
 const review=suggestion?.key===reviewKey?suggestion.value:null;
 const reflected=current?.items.filter(p=>(reflections[p.lens]||'').trim()).length||0;
 const words=stance.trim().split(/\s+/).filter(Boolean).length;
 const hasRecord=!!(position&&decision.trim()&&!recordDirty);
 const nav=useRef({step:0,canChoose:false,canChallenge:false,canRecord:false});
 nav.current={step,canChoose:validStance(stance),canChallenge:!!current,canRecord:!!current&&reachedRecord};
 function navigate(n:number){window.history.pushState({...window.history.state,soStage:n},'');setStep(n);if(n===4)setReachedRecord(true);}
 useEffect(()=>{
  window.history.replaceState({...window.history.state,soStage:0},'');
  const onPop=(event:PopStateEvent)=>{
   const requested=event.state?.soStage;
   if(!Number.isInteger(requested)||requested<0||requested>4)return;
   const state=nav.current;
   if(lock.current){window.history.pushState({...window.history.state,soStage:state.step},'');return;}
   const max=state.canRecord?4:state.canChallenge?3:state.canChoose?2:1;
   const n=Math.min(requested,max);
   stopSpeech();setError('');setStep(n);
   if(n!==requested)window.history.replaceState({...window.history.state,soStage:n},'');
  };
  window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop);
 },[]);
 useEffect(()=>{
  const recognitionType=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!recognitionType)return;
  const r=new recognitionType();
  r.continuous=true;r.interimResults=false;
  r.onresult=(event:any)=>{
   if(!listeningRef.current)return;
   const transcript=Array.from({length:event.results.length-event.resultIndex},(_,i)=>event.results[event.resultIndex+i]).filter((x:any)=>x.isFinal).map((x:any)=>x[0].transcript).join(' ');
   if(transcript){setStance(previous=>(previous+' '+transcript).trim().slice(0,1800));setDemo(false);}
  };
  r.onerror=()=>{listeningRef.current=false;setListening(false);setSpeechError('Voice input could not start or continue. You can type your position instead.');};
  r.onend=()=>{listeningRef.current=false;setListening(false);};
  speech.current=r;setCanSpeak(true);
  return()=>{listeningRef.current=false;r.onresult=null;r.onend=null;r.onerror=null;try{r.abort()}catch{} speech.current=null;};
 },[]);
 function stopSpeech(){if(listeningRef.current){listeningRef.current=false;setListening(false);try{speech.current?.abort()}catch{}}}
 function toggleSpeech(){setSpeechError('');if(listeningRef.current){stopSpeech();return;}try{listeningRef.current=true;speech.current?.start();setListening(true);}catch{listeningRef.current=false;setListening(false);setSpeechError('Voice input is unavailable. Please type your position instead.');}}
 function go(n:number){if(lock.current||busy)return;stopSpeech();setError('');navigate(n);}
 useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[step,lensIndex]);
 function clearRecord(){setRecordDirty(false);setPosition('');setDecision('');setEvidence('');setSuggestion(null);}
 function start(example:boolean){
  setStarted(true);setReachedRecord(false);setDemo(example);setStance(example?EXAMPLE_STANCE:'');setLenses(example?[...EXAMPLE_LENSES]:[]);setAnalysis(null);setReflections({});setLensIndex(0);clearRecord();go(1);
 }
 function toggleLens(name:string){
  if(lock.current)return;
  setLenses(prev=>prev.includes(name)?prev.filter(x=>x!==name):prev.length===4?prev:canonicalLenses([...prev,name]));
  setError('');
 }
 function adopt(items:Perspective[],origin:Origin){
  setAnalysis({key,items,origin});setReflections({});clearRecord();setReachedRecord(false);setLensIndex(0);navigate(3);
 }
 async function generate(origin:Origin){
  if(lock.current||!validStance(stance)||!validLenses(lenses))return;
  if(current&&current.origin===origin){go(3);return;}
  setError('');
  if(origin!=='AI-generated'){adopt(practicePerspectives(lenses,origin==='Fictional example'),origin);return;}
  lock.current=true;setBusy(true);
  try{adopt(await generatePerspectives(stance,lenses),origin);}
  catch(e){setError(e instanceof Error?e.message:'AI perspectives are unavailable. Your position is preserved.');}
  finally{lock.current=false;setBusy(false);}
 }
 async function getReview(){
  if(lock.current||!current||current.origin==='Fictional example'||review)return;
  setError('');lock.current=true;setBusy(true);
  try{const value=await generateSynthesis(stance,current.items,reflections);setSuggestion({key:reviewKey,value});}
  catch(e){setError(e instanceof Error?e.message:'AI review is unavailable. Your decision record is preserved.');}
  finally{lock.current=false;setBusy(false);}
 }
 function updateReflection(lens:string,value:string){if((reflections[lens]||'')!==value&&(position||decision.trim()))setRecordDirty(true);setReflections(prev=>({...prev,[lens]:value}));setSuggestion(null);}
 function reset(){if(lock.current)return;if(!window.confirm('Start a new session? Your current entries will be cleared.'))return;stopSpeech();setStarted(false);setReachedRecord(false);setDemo(false);setStance('');setLenses([]);setAnalysis(null);setReflections({});clearRecord();setLensIndex(0);go(0);}
 const progress=step>0&&<div className="so-progress"><progress max={4} value={step} aria-label="Simulation progress"/><span>Step {step} of 4</span></div>;
 const demoBanner=demo&&<div className="so-demo"><Lightbulb size={16}/> Fictional practice scenario · No AI requests are made.</div>;
 return <div className="so-app">
  <header className="so-header">
   <a className="so-gallery" href="/#interactive-artifacts" onClick={e=>{if(busy||(started&&!window.confirm('Leave this session? Unprinted entries will be lost.')))e.preventDefault();}}><ChevronLeft size={16}/> Interactive artifacts</a>
   <h1>Second Opinion Simulator</h1><div className="so-header-line"/>
   <p>Challenge your thinking before you commit.</p>
  </header>
  {step===0?<main className="so-single so-card">
    <h2 ref={heading} tabIndex={-1}>What if you’re wrong?</h2>
    <p className="so-intro">A structured way to stress-test a decision, belief, or plan through contrasting perspectives before deciding what to do.</p>
    <div className="so-intro-grid">
     <div><strong>State your position</strong><p>Capture what you think and why before hearing alternatives.</p></div>
     <div><strong>Challenge your reasoning</strong><p>Review objections, questions, and evidence that could weaken each objection.</p></div>
     <div><strong>Reconsider and record</strong><p>Retain, revise, or defer your position. The decision remains yours.</p></div>
    </div>
    <div className="so-callout"><Info size={19}/><div>Simulated perspectives are reasoning prompts, not independently researched advice or actual experts. Use them to identify evidence worth investigating.</div></div>
    <div className="so-actions">{started?<><Next onClick={()=>go(1)}>Resume simulation</Next><button className={secondary} onClick={reset}>Start a new session</button></>:<><Next onClick={()=>start(false)}>Start simulation</Next><button className={secondary} onClick={()=>start(true)}><Lightbulb size={18}/> Try fictional example</button></>}</div>
  </main>:<div className="so-layout">
   <aside className="so-sidebar">
    <section className="so-side-card so-journey-card"><h3>Your journey</h3><ol className="so-journey">{STAGES.map((label,i)=><li key={label}><button className={step===i+1?'current':''} aria-current={step===i+1?'step':undefined} disabled={busy||i+1===step||(i+1>step&&!(i+1===2&&validStance(stance))&&!(current&&i+1===3)&&!(current&&i+1===4&&reachedRecord))} onClick={()=>go(i+1)}>{step===i+1?<CircleDot size={17}/>:step>i+1?<CheckCircle2 size={17}/>:<Circle size={17}/>} {label}</button></li>)}</ol></section>
    <section className="so-side-card so-context"><details open={wide}><summary>Session context</summary>
     <Note label="Original position">{stance.trim()||'Not yet recorded'}</Note>
     {lenses.length>0&&<Note label="Selected perspectives">{canonicalLenses(lenses).map(n=>LENSES.find(l=>l.name===n)?.short).join(' · ')}</Note>}
     {current&&<Note label="Reflections recorded">{reflected} of {current.items.length}</Note>}
     {position&&current&&<Note label="Your current judgment">{position}</Note>}
    </details></section>
   </aside>
   <main className="so-card so-main" aria-busy={busy}>
    {progress}{demoBanner}
    {step===1&&<>
      <h2 ref={heading} tabIndex={-1}>State your position</h2>
      <p className="so-description">Describe what you currently believe or intend to do, why, and what evidence or assumptions support it. Be specific about the decision and what is at stake.</p>
      <label className="so-label" htmlFor="stance">Your original position</label>
      <textarea id="stance" rows={7} maxLength={1800} value={stance} onChange={e=>{setStance(e.target.value);if(demo&&e.target.value!==EXAMPLE_STANCE)setDemo(false);}} placeholder="I think our team should… because… My main assumptions are…" aria-describedby="stance-hint"/>
      <div className="so-field-meta"><span id="stance-hint">{words} words · at least 10 required; 50+ recommended.</span><span>{stance.length}/1800</span></div>
      {canSpeak&&<div className="so-actions"><button className={secondary} onClick={toggleSpeech} aria-pressed={listening}>{listening?'Stop voice input':'Use voice input'}</button><span className="so-hint">Browser voice input may use a speech service.</span></div>}
      {speechError&&<p className="so-error" role="alert">{speechError}</p>}
      {!demo&&<p className="so-hint">Avoid confidential or identifying details if you plan to request AI perspectives.</p>}
      {analysis&&!current&&<div className="so-callout"><Info size={18}/><div>Your position or lens selection changed. Your earlier review is retained if you revert; generating a new review will replace its challenges, reflections and decision record.</div></div>}
      <footer className="so-footer"><button className={secondary} onClick={()=>go(0)}><ChevronLeft size={17}/> Introduction</button><Next disabled={!validStance(stance)} onClick={()=>go(2)}>Choose perspectives</Next></footer>
    </>}
    {step===2&&<>
      <h2 ref={heading} tabIndex={-1}>Choose perspectives</h2>
      <p className="so-description">Select 2–4 lenses that bring different kinds of scrutiny to your position. Choose at least one that may challenge your strongest assumption.</p>
      <p className="so-selection" role="status">{lenses.length} of 4 selected {lenses.length<2?'· choose at least 2':''}</p>
      <fieldset className="so-lens-grid" disabled={busy}><legend className="so-sr-only">Analytical perspectives</legend>
      {LENSES.map(l=><label key={l.name} className={'so-lens '+(lenses.includes(l.name)?'selected':'')+(lenses.length===4&&!lenses.includes(l.name)?' limited':'')}><input type="checkbox" checked={lenses.includes(l.name)} disabled={lenses.length===4&&!lenses.includes(l.name)} onChange={()=>toggleLens(l.name)}/><span><strong>{l.short}</strong><span>{l.desc}</span></span></label>)}</fieldset>
      {analysis&&!current&&<div className="so-callout"><Info size={18}/><div>Generating a new review will replace the earlier challenges, reflections and decision record because your inputs changed.</div></div>}
      {!demo&&<p className="so-hint">AI generation sends your original position and selected lenses to the AI provider. Self-guided questions do not require an AI request.</p>}
      {error&&<div className="so-error-box" role="alert">{error}</div>}
      <footer className="so-footer"><Previous onClick={()=>go(1)} disabled={busy}/><div className="so-action-group">
       {current?<Next onClick={()=>go(3)}>Resume challenges</Next>:demo?<Next disabled={!validLenses(lenses)} onClick={()=>generate('Fictional example')}>Explore example challenges</Next>:<>
        <button className={secondary} disabled={busy||!validLenses(lenses)} onClick={()=>generate('Self-guided')}>Use self-guided questions</button>
        <button className={primary} disabled={busy||!validLenses(lenses)} onClick={()=>generate('AI-generated')}>{busy?<><Loader2 className="so-spin" size={17}/> Generating…</>:<>Generate AI perspectives <ArrowRight size={17}/></>}</button>
       </>}
      </div></footer>
    </>}
    {step===3&&current&&active&&<>
      <h2 ref={heading} tabIndex={-1}>Consider the challenges</h2>
      <p className="so-description">Reflect on each concern. You can respond, acknowledge uncertainty, or leave a question unresolved. The aim is not to win an argument.</p>
      <div className="so-lens-nav" aria-label="Choose a perspective">{current.items.map((p,i)=><button key={p.lens} disabled={busy} className={'so-lens-tab '+(i===lensIndex?'active':'')} aria-pressed={i===lensIndex} onClick={()=>setLensIndex(i)}>{(reflections[p.lens]||'').trim()?<CheckCircle2 size={15}/>:<Circle size={15}/>} {LENSES.find(l=>l.name===p.lens)?.short}</button>)}</div>
      <article className="so-challenge">
       <div className="so-challenge-top"><span>{current.origin} · {lensIndex+1} of {current.items.length}</span><h3>{active.lens}</h3></div>
       <div className="so-challenge-body">
        <Note label={current.origin==='Self-guided'?'Consider this concern':'Potential objection'}>{active.objection}</Note>
        <div className="so-pivot"><span>Question to consider</span><p>{active.question}</p></div>
        <Note label="What could weaken this objection?">{active.falsification}</Note>
        <label className="so-label" htmlFor="reflection">Your reflection <span className="so-optional">(optional)</span></label>
        <textarea id="reflection" rows={4} maxLength={600} value={reflections[active.lens]||''} onChange={e=>updateReflection(active.lens,e.target.value)} placeholder="What is valid in this concern? What evidence would resolve it? How might your position change?"/>
        <div className="so-field-meta"><span>Unanswered concerns remain unresolved.</span><span>{(reflections[active.lens]||'').length}/600</span></div>
       </div>
      </article>
      <footer className="so-footer"><Previous onClick={()=>lensIndex>0?setLensIndex(lensIndex-1):go(2)}/><Next onClick={()=>lensIndex+1<current.items.length?setLensIndex(lensIndex+1):go(4)}>{lensIndex+1<current.items.length?'Next perspective':'Reconsider your position'}</Next></footer>
    </>}
    {step===4&&current&&<>
      <h2 ref={heading} tabIndex={-1}>Decision record</h2>
      <p className="so-description">Your original position has been challenged by {current.items.length} perspectives; {reflected} have a written reflection. Would you retain, revise or defer it? An unresolved question is a valid outcome.</p>
      <div className="so-record-section"><h3>Review your original thinking</h3><Note label="Original position">{stance}</Note>
       <details className="so-disclosure"><summary>Review all challenges and your reflections</summary>{current.items.map(p=><div key={p.lens} className="so-review-item"><strong>{p.lens}</strong><Note label="Concern">{p.objection}</Note><Note label="Question">{p.question}</Note><Note label="What could weaken it">{p.falsification}</Note><Note label="Your reflection">{reflections[p.lens]?.trim()||'Not recorded; unresolved'}</Note></div>)}</details>
      </div>
      <section className={"so-record-section so-ai-review"+(!review&&current.origin!=='Fictional example'?' so-no-review':'')}>
       <h3>{current.origin==='Fictional example'?'Illustrative refinement':'Optional AI second opinion'}</h3>
       {current.origin==='Fictional example'?<><p className="so-hint">A prewritten example, not an AI assessment of your responses.</p><p>A possible revision is to run a short, representative pilot with explicit productivity, quality, and privacy criteria before company-wide rollout. This preserves the possibility of expansion if the evidence supports it.</p><p className="so-hint">Open questions: representative participation, net productivity, and measurable success thresholds.</p></>:review?<><p className="so-hint">AI suggestion, not your decision or verified evidence.</p><Note label="Possible refined position">{review.refinedStance}</Note><h4>Outstanding concerns or evidence checks</h4><ul>{review.vulnerabilities.map(v=><li key={v}>{v}</li>)}</ul></>:<><p className="so-hint">If useful, ask AI for a possible refinement and unresolved evidence checks. This sends your position, challenges, and reflections to the provider. You can finish without it.</p><button className={secondary} disabled={busy} onClick={getReview}>{busy?<><Loader2 size={17} className="so-spin"/> Reviewing…</>:<>Request AI review <ArrowRight size={17}/></>}</button></>}
       {error&&<div className="so-error-box" role="alert">{error}</div>}
      </section>
      <section className="so-record-section">
       <h3>Your judgment</h3>
       <fieldset disabled={busy} className="so-positions"><legend>What is your position now?</legend>{positions.map(p=><label key={p} className={position===p?'selected':''}><input type="radio" name="position" value={p} checked={position===p} onChange={()=>{setPosition(p);setRecordDirty(false);}}/>{p}</label>)}</fieldset>
       <label className="so-label" htmlFor="decision">Your final reasoning or next decision</label><textarea id="decision" rows={4} maxLength={1800} value={decision} disabled={busy} onChange={e=>{setDecision(e.target.value);setRecordDirty(false);}} placeholder="What changed, what did not, and why?"/>
       <label className="so-label" htmlFor="evidence">Evidence to seek or next action <span className="so-optional">(optional)</span></label><textarea id="evidence" rows={2} maxLength={900} value={evidence} disabled={busy} onChange={e=>setEvidence(e.target.value)} placeholder="What would you test, investigate, or monitor?"/>
       {recordDirty&&<div className="so-callout"><Info size={18}/><div>Your reflections changed since you recorded your conclusion. Revise your judgment or <button className="so-inline-button" onClick={()=>setRecordDirty(false)}>confirm it still stands</button>.</div></div>}
       <p className="so-hint">{hasRecord?'Your decision record is ready to print or save.':'Choose a position and record your reasoning to complete the decision record.'}</p>
      </section>
      <div className="so-print"><h3>All challenges and reflections</h3>{current.items.map(p=><div key={p.lens}><strong>{p.lens} ({current.origin})</strong><Note label="Concern">{p.objection}</Note><Note label="Question">{p.question}</Note><Note label="Evidence that could weaken it">{p.falsification}</Note><Note label="Your reflection">{reflections[p.lens]?.trim()||'Not recorded; unresolved'}</Note></div>)}<h3>Your decision</h3><Note label="Position">{position}</Note><Note label="Reasoning">{decision}</Note><Note label="Next action / evidence">{evidence}</Note></div>
      <footer className="so-footer"><Previous disabled={busy} onClick={()=>go(3)}/><div className="so-action-group"><button className={secondary} onClick={reset} disabled={busy}><RefreshCw size={16}/> New session</button><button className={primary} disabled={!hasRecord||busy} onClick={()=>window.print()}><Printer size={17}/> Print / save record</button></div></footer>
    </>}
   </main>
  </div>}
 </div>;
}
