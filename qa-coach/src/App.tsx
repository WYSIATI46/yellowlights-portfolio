import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Lightbulb, CheckCircle2, Printer, Plus, X, Info, Circle, CircleDot, ChevronDown } from 'lucide-react';
import { requestReview } from './aiClient';
import { STAGES, REFLECTIONS, MAX_OPTIONS, initialData, initialCommitment, newAlternative, namedOptions, nonempty, optionReady, stageIssue, firstIncomplete, choiceIssue, reviewPayload, reviewBodyBytes, UNKNOWN, displayNote, noteStatus, markUnknownOutcomes } from './reasoningModel';
import type { Context, RecordData, Alternative, Commitment } from './reasoningModel';

const DECISION_TYPES=['Career / Professional','Financial / Investment','Relationship / Interpersonal','Product / Design','Business Strategy','Health / Wellness','Education / Learning','Personal Development','Creative Projects','Ethical Dilemmas','Team Management','Public Speaking','Other'];
const STAKES=['Low','Medium','High'];
const primary='coach-button coach-primary';
const secondary='coach-button coach-secondary';
type ReviewStatus='idle'|'loading'|'done'|'skipped'|'error';
type Review={status:ReviewStatus; questions:string[]; error?:string};
const emptyReview:Review={status:'idle',questions:[]};
const HISTORY_KEY='ylReasoningCoachStep';

function Field({label,value,onChange,placeholder,help,description,max=500,rows=3,required=false}: {label:string;value:string;onChange:(v:string)=>void;placeholder?:string;help?:string;description?:string;max?:number;rows?:number;required?:boolean}) {
  const id=React.useId();
  return <div className="field">
    <div className="flex items-center justify-between gap-2 flex-wrap"><label htmlFor={id}>{label}{!required&&<span className="field-optional"> (optional)</span>}</label>
      {help&&<Help label={'About '+label}>{help}</Help>}
    </div>
    {description&&<p className="field-description">{description}</p>}
    <textarea id={id} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} maxLength={max} aria-required={required} className="coach-input" />
    {value.length>=max*.85&&<span className="field-count">{value.length}/{max}</span>}
  </div>;
}
function Help({label='Guidance',children}:{label?:string;children:React.ReactNode}) {
  const [open,setOpen]=useState(false);
  const [hovered,setHovered]=useState(false);
  const id=React.useId();
  return <span className="coach-help" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}>
    <button type="button" onClick={()=>{setOpen(v=>!v);setHovered(false)}} onFocus={()=>setHovered(true)} onBlur={()=>{setHovered(false);setOpen(false)}} onKeyDown={e=>{if(e.key==='Escape'){setHovered(false);setOpen(false)}}} aria-label={label} aria-expanded={open||hovered} aria-controls={id} className="help-button"><Info size={17}/></button>
    {(open||hovered)&&<span id={id} role="tooltip" className="help-content">{children}</span>}
  </span>;
}
function Guidance({children}:{children:React.ReactNode}) {
  return <details className="guidance"><summary><Lightbulb size={16}/> Need help?</summary><p>{children}</p></details>;
}
function Note({label,value,tone}:{label:string;value?:string;tone?:'positive'|'negative'|'neutral'}) {
  const missing=noteStatus(value)!=='recorded';
  return <div className={'note'+(tone?' note--'+(missing?'neutral':tone):'')+(missing?' note--missing':'')}><span>{label}</span><p>{displayNote(value)}</p></div>;
}
function UnknownAction({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}) {
  if(nonempty(value))return null;
  return <button type="button" className="text-action unknown-action" onClick={()=>onChange(UNKNOWN)} aria-label={'Mark '+label+' as insufficient information'}>Mark as insufficient information</button>;
}
function OptionDetails({option, mode='all'}:{option:Alternative;mode?:'all'|number}) {
  return <div className="option-details">
    {(mode==='all'||mode===3)&&<Note label="Assumptions" value={option.assumptions}/>}
    {(mode==='all'||mode===4)&&<div className="evidence-grid"><Note label="Supporting evidence" value={option.support} tone="positive"/><Note label="Contradictory evidence" value={option.contradict} tone="negative"/><Note label="Unknowns" value={option.unknowns} tone="neutral"/></div>}
    {(mode==='all'||mode===5)&&<div className="outcome-grid"><Note label="Favorable" value={option.outcomes.favorable} tone="positive"/><Note label="Plausible" value={option.outcomes.plausible} tone="neutral"/><Note label="Unfavorable" value={option.outcomes.unfavorable} tone="negative"/></div>}
  </div>;
}
function ContextSummary({context,data,step,go,maxReached,completed}:{context:Context;data:RecordData;step:number;go:(step:number)=>void;maxReached:number;completed:number[]}) {
  const options=namedOptions(data);
  const [wide,setWide]=useState(()=>window.matchMedia("(min-width: 961px)").matches);
  useEffect(()=>{const query=window.matchMedia("(min-width: 961px)");const update=()=>setWide(query.matches);query.addEventListener("change",update);return ()=>query.removeEventListener("change",update);},[]);
  return <>
    <nav className="sidebar-card journey-card print:hidden" aria-label="Reasoning stages">
      <details className="sidebar-disclosure" open={wide}>
        <summary><span>Your journey</span><ChevronDown size={16}/></summary>
        <ol className="journey">
          {STAGES.map((s,i)=>{
            const st=i+1, current=step===st, done=completed.includes(st), accessible=st<=maxReached;
            return <li key={st}><button type="button" aria-current={current?'step':undefined} disabled={!accessible} onClick={()=>go(st)} className={current?'current':''}>
              {done&&!current?<CheckCircle2 size={18}/>:current?<CircleDot size={18}/>:<Circle size={18}/>}
              <span>{s.title}</span>{done&&!current&&<span className="sr-only"> completed</span>}
            </button></li>;
          })}
        </ol>
      </details>
    </nav>
    <aside className="sidebar-card context-card print:hidden" aria-label="Decision context">
      <details className="sidebar-disclosure" open={wide}>
        <summary><span>Decision context</span><ChevronDown size={16}/></summary>
        <div className="context-section">
          <Note label="Decision" value={context.decision}/>
          <button type="button" className="text-action" onClick={()=>go(0)}>Edit decision</button>
          {data.goal&&<details className="context-detail" open={step===2}><summary>Goal and criteria</summary><Note label="Goal" value={data.goal}/><Note label="Success criteria" value={data.criteria}/>{data.constraints&&<Note label="Constraints" value={data.constraints}/>}</details>}
          {options.length>0&&<details className="context-detail" open={step===3}><summary>Alternatives ({options.length})</summary><ul>{options.map(o=><li key={o.id}>{o.name}</li>)}</ul></details>}
          {options.some(o=>nonempty(o.assumptions))&&<details className="context-detail"><summary>Assumptions</summary>{options.map(o=><div key={o.id} className="context-option"><strong>{o.name}</strong><Note label="Assumptions" value={o.assumptions}/></div>)}</details>}
          {options.some(o=>[o.support,o.contradict,o.unknowns].some(nonempty))&&<details className="context-detail"><summary>Evidence and unknowns</summary>{options.map(o=><div key={o.id} className="context-option"><strong>{o.name}</strong><Note label="Supports" value={o.support}/><Note label="Challenges" value={o.contradict}/><Note label="Unknowns" value={o.unknowns}/></div>)}</details>}
          {options.some(o=>Object.values(o.outcomes).some(nonempty))&&<details className="context-detail"><summary>Outcomes</summary><Note label="Time horizon" value={data.horizon}/>{options.map(o=><div className="context-option" key={o.id}><strong>{o.name}</strong>{Object.entries(o.outcomes).map(([k,v])=><Note key={k} label={k[0].toUpperCase()+k.slice(1)} value={v}/>)}</div>)}</details>}
          {data.reflections.some(nonempty)&&<details className="context-detail"><summary>Reasoning challenges</summary>{REFLECTIONS.map((p,i)=>data.reflections[i]&&<Note key={p.title} label={p.title} value={data.reflections[i]}/>)}</details>}
        </div>
      </details>
    </aside>
  </>;
}
function AlternativeEditor({data,stage,onChange}:{data:RecordData;stage:3|4|5;onChange:(data:RecordData)=>void}) {
  const options=namedOptions(data);
  const [active,setActive]=useState(options[0]?.id||'');
  const selected=options.find(o=>o.id===active)||options[0];
  const index=options.findIndex(o=>o.id===selected?.id);
  const done=options.filter(o=>optionReady(o,stage)).length;
  if(!selected)return <p>Add alternatives first.</p>;
  function update(patch:Partial<Alternative>){onChange({...data,options:data.options.map(o=>o.id===selected.id?{...o,...patch}:o)});}
  return <div className="space-y-5">
    {stage===5&&<Field label="Common time horizon" value={data.horizon} onChange={v=>onChange({...data,horizon:v})} placeholder="e.g., six months from implementation" max={120} rows={1} required />}
    <div className="alternative-selector">
      <div className="flex items-center justify-between gap-3 flex-wrap"><label htmlFor="active-alternative">Alternative {index+1} of {options.length}</label><span className="text-sm text-gray-600" aria-live="polite">{done}/{options.length} reviewed</span></div>
      <select id="active-alternative" className="coach-input" value={selected.id} onChange={e=>setActive(e.target.value)}>{options.map(o=><option key={o.id} value={o.id}>{optionReady(o,stage)?'✓ ':''}{o.name}</option>)}</select>
      <div className="alternative-progress" aria-label="Alternative progress">{options.map((o,i)=><button key={o.id} type="button" onClick={()=>setActive(o.id)} aria-label={'Alternative '+(i+1)+': '+o.name+(optionReady(o,stage)?', reviewed':'')} aria-pressed={o.id===selected.id} className={o.id===selected.id?'active':''}>{optionReady(o,stage)?<CheckCircle2 size={15}/>:<Circle size={15}/>}<span>{i+1}</span></button>)}</div>
    </div>
    <div className="current-option"><span className="eyebrow">Considering</span><h3>{selected.name}</h3></div>
    {stage===3&&<><Field label="Key assumptions" value={selected.assumptions} onChange={v=>update({assumptions:v})} placeholder="What needs to be true for this approach to work?" help="Focus on the beliefs that matter most. If you cannot identify any, note that explicitly." required max={600} rows={4}/><UnknownAction label="key assumptions" value={selected.assumptions} onChange={v=>update({assumptions:v})}/></>}
    {stage===4&&<>
      <details className="reference-panel"><summary>View this alternative's assumptions</summary><p>{displayNote(selected.assumptions)}</p></details>
      <div className="evidence-editor"><Field label="Supporting evidence" value={selected.support} onChange={v=>update({support:v})} placeholder="What observations or facts support this alternative?" max={600} help="Evidence is information you can point to; expectations are assumptions."/>
        <Field label="Contradictory evidence" value={selected.contradict} onChange={v=>update({contradict:v})} placeholder="What observations or facts challenge this alternative?" max={600} help="Look for counterexamples, weak evidence, or relevant past failures."/>
      </div><Field label="Unknowns and information gaps" value={selected.unknowns} onChange={v=>update({unknowns:v})} placeholder="What would you need to learn or verify?" max={500}/>
      <UnknownAction label="information gaps" value={selected.unknowns} onChange={v=>update({unknowns:v})}/><p className="helper-text">Record at least one observation or unknown per alternative. Leave unobserved evidence blank rather than inventing it.</p>
    </>}
    {stage===5&&<>
      <details className="reference-panel"><summary>View this alternative's reasoning so far</summary><OptionDetails option={selected} mode={3}/><OptionDetails option={selected} mode={4}/></details>
      {([['favorable','Favorable outcome','A realistic favorable result'],['plausible','Plausible outcome','A reasonable central scenario'],['unfavorable','Unfavorable outcome','A realistic downside or failure']] as const).map(([key,label,placeholder])=><Field key={key} label={label} value={selected.outcomes[key]} onChange={v=>update({outcomes:{...selected.outcomes,[key]:v}})} placeholder={placeholder+' within the time horizon'} max={350} required rows={2}/>)}
      {Object.values(selected.outcomes).some(v=>!nonempty(v))&&<button type="button" className="text-action unknown-action" onClick={()=>update({outcomes:markUnknownOutcomes(selected.outcomes)})}>Mark remaining scenarios as insufficient information</button>}
      <p className="helper-text">These are scenarios, not calculated probabilities. If you cannot make a meaningful forecast, mark the missing scenarios as insufficient information. You can edit them later.</p>
    </>}
    <div className="flex justify-between gap-2 flex-wrap">
      <button type="button" className={secondary} disabled={index===0} onClick={()=>setActive(options[index-1].id)}><ChevronLeft size={16}/> Previous alternative</button>
      <button type="button" className={secondary} disabled={index===options.length-1} onClick={()=>setActive(options[index+1].id)}>Next alternative <ChevronRight size={16}/></button>
    </div>
  </div>;
}

export default function App(){
  // -1 welcome, 0 intake, 1–7 reasoning, 8 snapshot
  const [step,setStep]=useState(-1);
  const [context,setContext]=useState<Context>({decision:'',type:'',customType:'',stakes:''});
  const [data,setData]=useState<RecordData>(initialData);
  const [commit,setCommit]=useState<Commitment>(initialCommitment);
  const [review,setReview]=useState<Review>(emptyReview);
  const [requestPending,setRequestPending]=useState(false);
  const [maxReached,setMaxReached]=useState(0);
  const [visited,setVisited]=useState<number[]>([]);
  const [completed,setCompleted]=useState<number[]>([]);
  const [revisionNotice,setRevisionNotice]=useState('');
  const [removeId,setRemoveId]=useState<string|null>(null);
  const sequence=useRef(3);
  const generation=useRef(0);
  const inFlight=useRef(false);
  const headingRef=useRef<HTMLHeadingElement>(null);
  const route=useRef({maxReached:0,step:-1,validThrough:0});
  const inputValid=nonempty(context.decision)&&!!context.type&&!!context.stakes;
  const incomplete=firstIncomplete(data);
  const validThrough=inputValid?(incomplete??7):0;
  route.current={maxReached,step,validThrough};
  function go(target:number){
    if(target===step)return;
    const cap=Math.min(maxReached,validThrough);
    // A finished snapshot is reachable only from the explicit finalization button.
    if(target>cap&&target!==-1)return;
    window.history.pushState({...window.history.state,[HISTORY_KEY]:target},'');
    setStep(target);
  }
  function advance(target:number){
    setMaxReached(v=>Math.max(v,target));
    window.history.pushState({...window.history.state,[HISTORY_KEY]:target},'');
    setStep(target);
  }
  useEffect(()=>{
    window.history.replaceState({...window.history.state,[HISTORY_KEY]:-1},'');
    const handlePop=(e:PopStateEvent)=>{
      const target=e.state?.[HISTORY_KEY];
      if(!Number.isInteger(target)||target< -1||target>8)return;
      const {maxReached,validThrough}=route.current;
      const cap=Math.min(maxReached,validThrough===7&&maxReached===8?8:validThrough);
      setStep(Math.max(-1,Math.min(target,cap)));
    };
    window.addEventListener('popstate',handlePop);
    return ()=>window.removeEventListener('popstate',handlePop);
  },[]);
  useEffect(()=>{
    setVisited(old=>old.includes(step)?old:[...old,step]);
    window.scrollTo(0,0);
    headingRef.current?.focus({preventScroll:true});
  },[step]);
  const dirty=!!context.decision.trim()||namedOptions(data).length>0;
  useEffect(()=>{
    if(!dirty)return;
    const prevent=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',prevent);
    return ()=>window.removeEventListener('beforeunload',prevent);
  },[dirty]);
  function invalidateReview(from:number){
    generation.current++;
    setReview(emptyReview);
    setCommit(old=>old.choice?{...old,choice:''}:old);
    setCompleted(old=>old.filter(n=>n<from));
    setMaxReached(v=>Math.min(v,from));
    if(visited.some(n=>n>from))setRevisionNotice('Earlier entries changed. Your later notes are preserved; review the remaining stages before finalizing.');
  }
  function changeData(d:RecordData){setData(d);invalidateReview(step);}
  function changeContext(c:Context){setContext(c);invalidateReview(0);}
  function changeCommit(c:Commitment){setCommit(c);setMaxReached(v=>Math.min(v,7));}
  function markAndNext(){
    if(step>=1&&step<=6&&stageIssue(data,step))return;
    if(step>=1)setCompleted(old=>old.includes(step)?old:[...old,step]);
    if(step===6)setRevisionNotice('');
    advance(step+1);
  }
  async function generateReview(){
    if(inFlight.current||incomplete!==null||reviewBodyBytes(context,data)>12000)return;
    inFlight.current=true;
    setRequestPending(true);
    const token=++generation.current;
    setReview({status:'loading',questions:[]});
    const payload=reviewPayload(context,data);
    try{
      const questions=await requestReview(payload.context,payload.data);
      if(generation.current===token)setReview({status:'done',questions});
    }catch(error){
      if(generation.current===token)setReview({status:'error',questions:[],error:error instanceof Error?error.message:'AI review is temporarily unavailable.'});
    }finally{
      inFlight.current=false;
      setRequestPending(false);
    }
  }
  function skipReview(){generation.current++;setReview({status:'skipped',questions:[]});}
  const options=namedOptions(data);
  const stage=step>=1&&step<=7?STAGES[step-1]:null;
  const issue=step>=1&&step<=6?stageIssue(data,step):'';
  const canFinalize=incomplete===null&&['done','skipped','error'].includes(review.status)&&!choiceIssue(commit,data);
  const choiceName=commit.choice==='defer'?'Defer the decision / gather more information':options.find(o=>o.id===commit.choice)?.name||'Not selected';
  const selectedRemove=data.options.find(o=>o.id===removeId);
  const reviewTooLong=reviewBodyBytes(context,data)>12000;

  return <div className="coach-app">
    <header className="coach-header"><a href="/#interactive-artifacts" className="back-to-gallery print:hidden"><ChevronLeft size={16}/> Interactive artifacts</a><h1>Guided Reasoning Coach</h1><div aria-hidden="true"/></header>
    <main className={step>=1&&step<=7?'coach-layout':'coach-single'}>
      {step>=1&&step<=7&&<ContextSummary context={context} data={data} step={step} go={go} maxReached={Math.min(maxReached,validThrough)} completed={completed}/>}
      <section className="coach-workspace">
        {step>=1&&step<=7&&<div className="stage-progress print:hidden"><span>Stage {step} of 7</span><div role="progressbar" aria-valuemin={1} aria-valuemax={7} aria-valuenow={step} aria-label="Reasoning journey progress">{STAGES.map((_,i)=><span key={i} className={i<step?'filled':''}/>)}</div></div>}
        <div className="coach-panel">
          {step===-1&&<>
            <h2 tabIndex={-1} ref={headingRef}>Think a decision through.</h2>
            <p className="intro">Explore realistic alternatives, test assumptions and weigh evidence before you choose a direction.</p>
            <p className="helper-text">You'll build a Reasoning Snapshot that records your thinking and what remains uncertain. Optional AI questions can challenge your reasoning before you decide.</p>
            <div className="welcome-journey" aria-label="Seven stages">{STAGES.map((s,i)=><div key={s.title}><span>{i+1}</span>{s.title}</div>)}</div>
            <div className="coach-footer"><span/><button className={primary} onClick={()=>advance(0)}>Begin <ChevronRight size={18}/></button></div>
          </>}
          {step===0&&<>
            <h2 tabIndex={-1} ref={headingRef}>What decision are you facing?</h2><p className="stage-description">Describe a specific choice or problem you want to work through.</p>
            <Field label="The decision" value={context.decision} onChange={decision=>changeContext({...context,decision})} placeholder="e.g., How should our team allocate a limited budget across competing projects?" max={1200} required rows={4}/>
            <fieldset className="space-y-3 mt-6"><legend className="field-label">Category <span className="field-optional">(select one)</span></legend><div className="chips">{DECISION_TYPES.map(type=><button key={type} className={context.type===type?'selected':''} aria-pressed={context.type===type} onClick={()=>changeContext({...context,type})}>{type}</button>)}</div>
              {context.type==='Other'&&<Field label="Custom category" value={context.customType} onChange={customType=>changeContext({...context,customType})} placeholder="Enter a category, or keep Other" max={100} rows={1}/>}
            </fieldset>
            <fieldset className="space-y-3 mt-6"><legend className="field-label">Stakes <Help label="What are stakes?">Consider the consequences of an unfavorable decision, including cost, impact and reversibility.</Help></legend><div className="chips">{STAKES.map(stakes=><button key={stakes} aria-pressed={context.stakes===stakes} className={context.stakes===stakes?'selected':''} onClick={()=>changeContext({...context,stakes})}>{stakes}</button>)}</div></fieldset>
            <div className="privacy-note">Your entries stay in this page unless you choose AI review. Avoid entering confidential or personally identifying information. Print your snapshot to keep a copy.</div>
            <div className="coach-footer"><button className={secondary} onClick={()=>go(-1)}><ChevronLeft size={18}/> Previous</button><button disabled={!inputValid} className={primary} onClick={()=>advance(1)}>Begin reasoning <ChevronRight size={18}/></button></div>
          </>}
          {stage&&<>
            <h2 tabIndex={-1} ref={headingRef}>{stage.title}</h2><p className="stage-description">{stage.description}</p>
            {revisionNotice&&<div className="revision-notice" role="status">{revisionNotice}</div>}
            {step===1&&<div className="space-y-5"><Field label="Your goal" value={data.goal} onChange={goal=>changeData({...data,goal})} placeholder="What are you trying to achieve?" max={600} required/><Field label="Success criteria" value={data.criteria} onChange={criteria=>changeData({...data,criteria})} placeholder="How will you know an alternative has achieved the goal?" max={600} required/><Field label="Constraints and tradeoffs" value={data.constraints} onChange={constraints=>changeData({...data,constraints})} placeholder="Time, resources, non-negotiables, competing priorities…" max={600}/></div>}
            {step===2&&<div className="space-y-3">
              {data.options.map((o,i)=><div className="option-row" key={o.id}><label htmlFor={'name-'+o.id}>Alternative {i+1}{i>=2&&<span className="field-optional"> (optional)</span>}</label><div className="flex items-center gap-2"><input id={'name-'+o.id} className="coach-input flex-1 min-w-0" value={o.name} maxLength={180} placeholder={i===0?'e.g., Keep the current approach':i===1?'e.g., Try a different approach':'Another distinct course of action'} onChange={e=>changeData({...data,options:data.options.map(x=>x.id===o.id?{...x,name:e.target.value}:x)})}/>
                {data.options.length>2&&<button title="Remove alternative" aria-label={'Remove alternative '+(i+1)} className="icon-action" onClick={()=>{if(nonempty(o.name)||nonempty(o.assumptions)||[o.support,o.contradict,o.unknowns,...Object.values(o.outcomes)].some(nonempty))setRemoveId(o.id);else changeData({...data,options:data.options.filter(x=>x.id!==o.id)})}}><X size={18}/></button>}</div></div>)}
              {selectedRemove&&<div className="revision-notice" role="alert"><p>Remove “{selectedRemove.name||'this alternative'}” and all notes attached to it?</p><div className="flex gap-2 mt-3"><button className={secondary} onClick={()=>setRemoveId(null)}>Cancel</button><button className={primary} onClick={()=>{changeData({...data,options:data.options.filter(o=>o.id!==selectedRemove.id)});if(commit.choice===selectedRemove.id)setCommit(initialCommitment());setRemoveId(null)}}>Remove alternative</button></div></div>}
              <button className={secondary} disabled={data.options.length>=MAX_OPTIONS} onClick={()=>changeData({...data,options:[...data.options,newAlternative('option-'+(++sequence.current))]})}><Plus size={16}/> Add alternative</button>
              <p className="helper-text">Use at least two distinct alternatives; consider a third where it is meaningful. Compare them on the same goal. You can add up to {MAX_OPTIONS}.</p>
            </div>}
            {(step===3||step===4||step===5)&&<AlternativeEditor key={step} stage={step} data={data} onChange={changeData}/>}
            {step===6&&<div className="space-y-6">{REFLECTIONS.map((p,i)=><Field key={p.title} label={p.title} value={data.reflections[i]} onChange={v=>changeData({...data,reflections:data.reflections.map((x,j)=>i===j?v:x)})} description={p.question} placeholder="Write a brief reflection…" help={p.hint} max={600} rows={3}/>)}<p className="helper-text">Answer at least one question that is relevant to this decision. You don't need to claim a bias is present.</p></div>}
            {step===7&&<>
              <Comparison context={context} data={data}/>
              <div className="review-section">
                <div className="flex items-center gap-2"><Lightbulb size={21} className="text-amber-700"/><h3>Challenge your reasoning with AI</h3></div>
                <p className="helper-text">Optional. AI reads only the reasoning you've entered so far, not a selected choice, and asks questions rather than deciding for you. Missing information is a gap to investigate, not evidence against an alternative. It may miss important gaps. Do not send confidential or identifying information.</p>
                {reviewTooLong&&<div role="alert" className="revision-notice">This record exceeds the AI review size limit. Shorten earlier entries or continue without AI. Your notes will remain available.</div>}
                {review.status==='loading'&&<div role="status" className="review-status"><span className="spinner"/> Reviewing your reasoning… <button className="text-action" onClick={skipReview}>Continue without AI</button></div>}
                {review.status==='error'&&<div role="alert" className="revision-notice"><strong>AI review unavailable</strong><p>{review.error} You can still make a decision and save your snapshot.</p></div>}
                {review.status==='done'&&<><p className="eyebrow mt-4">AI-generated questions</p><ol className="ai-questions">{review.questions.map(q=><li key={q}>{q}</li>)}</ol><p className="helper-text">Consider revisiting any earlier stage if these questions reveal a gap. Editing the reasoning clears this review so it cannot silently become stale.</p></>}
                {review.status==='skipped'&&<p className="helper-text" role="status">AI review skipped. You can make your own decision.</p>}
                {review.status!=='loading'&&review.status!=='done'&&<div className="flex flex-wrap gap-2 mt-4"><button className={primary} disabled={reviewTooLong||requestPending} onClick={generateReview}>{requestPending?'Previous request finishing…':review.status==='error'?'Retry AI review':'Generate AI questions'}</button>{review.status!=='skipped'&&<button className={secondary} onClick={skipReview}>Continue without AI</button>}</div>}
              </div>
              {['done','skipped','error'].includes(review.status)&&<div className="decision-form">
                <h3>Your decision and next step</h3><p className="helper-text">Make a provisional choice now, or defer if you need more information.</p>
                <label htmlFor="final-choice" className="field-label">Choose a direction</label>
                <select id="final-choice" value={commit.choice} className="coach-input" onChange={e=>changeCommit({...commit,choice:e.target.value})}><option value="">Select an alternative or defer</option>{options.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}<option value="defer">Defer / gather more information</option></select>
                <Field label="Why this direction?" value={commit.rationale} onChange={rationale=>changeCommit({...commit,rationale})} placeholder="How does this address the goal and evidence?" max={600} required/>
                <Field label="First concrete action" value={commit.action} onChange={action=>changeCommit({...commit,action})} placeholder="What will you do next, and when?" max={600} required/>
                <Field label="When to reconsider" value={commit.reconsider} onChange={reconsider=>changeCommit({...commit,reconsider})} placeholder="What evidence, deadline or condition would make you revisit this choice?" max={600} required/>
              </div>}
            </>}
            <Guidance>{stage.help}</Guidance>
            <div className="coach-footer">
              <button className={secondary} onClick={()=>go(step-1)}><ChevronLeft size={18}/> Previous</button>
              <div className="footer-next">{(issue||(step===7&&['done','skipped','error'].includes(review.status)&&choiceIssue(commit,data)))&&<span className="validation-note">{issue||choiceIssue(commit,data)}</span>}
                {step<7?<button className={primary} disabled={!!issue} onClick={markAndNext}>Next <ChevronRight size={18}/></button>:<button className={primary} disabled={!canFinalize} onClick={()=>{setCompleted(old=>[...new Set([...old,7])]);advance(8)}}>View reasoning snapshot <ChevronRight size={18}/></button>}
              </div>
            </div>
          </>}
          {step===8&&<>
            <div className="flex flex-wrap justify-between items-start gap-4"><div><h2 tabIndex={-1} ref={headingRef}>Reasoning Snapshot</h2><p className="helper-text">Your decision record • {new Date().toLocaleDateString()}</p></div><button className={secondary+' print:hidden'} onClick={()=>window.print()}><Printer size={18}/> Print / save PDF</button></div>
            <div className="snapshot-choice"><span className="eyebrow">Selected direction</span><h3>{choiceName}</h3><Note label="Rationale" value={commit.rationale}/><Note label="First concrete action" value={commit.action}/><Note label="Reconsider when" value={commit.reconsider}/></div>
            <Comparison context={context} data={data} expanded/>
            <section className="snapshot-section"><h3>AI review</h3>{review.status==='done'?<><p className="helper-text">AI-generated questions, not verified facts or recommendations.</p><ol className="ai-questions">{review.questions.map(q=><li key={q}>{q}</li>)}</ol></>:<p className="helper-text">{review.status==='error'?'AI review was unavailable.':'AI review was not requested.'}</p>}</section>
            <p className="privacy-note">A reasoning snapshot documents your judgment; it does not guarantee the outcome.</p>
            <div className="coach-footer print:hidden"><button className={secondary} onClick={()=>go(7)}><ChevronLeft size={18}/> Previous</button><button className={secondary} onClick={()=>go(0)}>Edit decision context</button></div>
          </>}
        </div>
      </section>
    </main>
  </div>;
}
function Comparison({context,data,expanded=false}:{context:Context;data:RecordData;expanded?:boolean}){
  return <section className="comparison">
    <div className="comparison-context"><Note label="Decision" value={context.decision}/><div className="flex flex-wrap gap-2"><span className="context-pill">{context.type==='Other'?(context.customType||'Other'):context.type}</span><span className="context-pill">{context.stakes} stakes</span></div>
      <Note label="Goal" value={data.goal}/><Note label="Success criteria" value={data.criteria}/><Note label="Constraints" value={data.constraints}/><Note label="Common time horizon" value={data.horizon}/>
    </div>
    <h3 className="mt-6 mb-3">Compare alternatives</h3>
    <div className="comparison-list">{namedOptions(data).map(o=>expanded?<section key={o.id} className="comparison-option"><h4 className="snapshot-alternative">{o.name}</h4><OptionDetails option={o}/></section>:<details key={o.id} className="comparison-option" open><summary>{o.name}<ChevronDown size={18}/></summary><OptionDetails option={o}/></details>)}</div>
    <section className="comparison-option mt-3"><h4 className="snapshot-alternative">Reasoning challenges</h4><div className="option-details">{REFLECTIONS.map((p,i)=>data.reflections[i]&&<Note key={p.title} label={p.title} value={data.reflections[i]}/>)}</div></section>
  </section>;
}
