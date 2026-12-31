import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeft, Brain, Check, ChevronRight, CircleHelp, Gauge, Info, Loader2, Printer, RefreshCw, Sparkles, Target } from 'lucide-react';
import { CartesianGrid, ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ReferenceLine, Tooltip } from 'recharts';
import { callAI } from './aiClient';
import { analyzeRound, brierScore, resolveRecord } from './calibrationSummary.mjs';
import type { Question, Record as ForecastRecord } from './calibrationSummary.mjs';
import { builtInRound, numericalRound, examplePracticeRound, validAIQuestions } from './practiceBank.mjs';

type Stage='intro'|'setup'|'forecast'|'resolve'|'report';
type Mode='mixed'|'numerical'|'ai';
const topics=['All Domains','World Events','Science & Technology','History & Geography','Arts & Culture','Sports & Entertainment','Business & Economics','Nature & Environment'];
const pct=(v:number)=>v.toFixed(1)+'%';
const score=(v:number|null)=>v===null?'—':v.toFixed(3);
const primary='jc-button jc-primary', secondary='jc-button jc-secondary';
const titleFor=(mode:Mode,topic:string)=>mode==='mixed'?'Mixed reasoning':mode==='numerical'?'Numerical estimation':topic;
const presets=[0,10,25,50,75,90,100];
const EXAMPLE=examplePracticeRound();

export default function App(){
  const [stage,setStage]=useState<Stage>('intro');
  const [mode,setMode]=useState<Mode>('mixed');
  const [length,setLength]=useState(10);
  const [topic,setTopic]=useState(topics[0]);
  const [custom,setCustom]=useState('');
  const [questions,setQuestions]=useState<Question[]>([]);
  const [records,setRecords]=useState<ForecastRecord[]>([]);
  const [index,setIndex]=useState(0);
  const [probability,setProbability]=useState<number|null>(null);
  const [reasoning,setReasoning]=useState('');
  const [actual,setActual]=useState<boolean|null>(null);
  const [evidence,setEvidence]=useState('');
  const [sample,setSample]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [lessonLoading,setLessonLoading]=useState(false);
  const [lesson,setLesson]=useState('');
  const [lessonError,setLessonError]=useState('');
  const request=useRef(0);
  const heading=useRef<HTMLHeadingElement>(null);
  const previous=useRef('');
  const q=questions[index];
  const result=analyzeRound(records);
  const validResolution=actual!==null&&evidence.trim().length>0;
  const roundTitle=sample?'Fictional practice round':titleFor(mode,topic==='Custom topic'?custom.trim():topic);
  const currentStage=stage==='setup'?0:stage==='forecast'||stage==='resolve'?1:2;
  const targetLength=questions.length;
  const resolvedCount=records.length;
  const displayProbability=probability??50;

  useEffect(()=>{
    const key=stage+':'+index;
    if(previous.current&&previous.current!==key){window.scrollTo({top:0,behavior:'instant'});heading.current?.focus({preventScroll:true});}
    previous.current=key;
  },[stage,index]);

  function clearQuestion(preset:number|null=null){setProbability(preset);setReasoning('');setActual(null);setEvidence('');}
  function reset(next:Stage='intro'){
    request.current++;setLoading(false);setError('');setLesson('');setLessonError('');setLessonLoading(false);
    setQuestions([]);setRecords([]);setIndex(0);clearQuestion();setSample(false);setStage(next);
  }
  function demo(){
    reset('setup');setMode('mixed');setLength(EXAMPLE.length);setSample(true);
  }
  async function start(){
    if(loading)return;
    if(sample){
      setQuestions(EXAMPLE.map(item=>item.question));setRecords([]);setIndex(0);clearQuestion(EXAMPLE[0].probability);setStage('forecast');return;
    }
    const domain=topic==='Custom topic'?custom.trim():topic;
    if(mode==='ai'&&!domain)return;
    const id=++request.current;
    setError('');setLoading(true);
    try{
      let batch:Question[];
      if(mode==='mixed')batch=builtInRound(length);
      else if(mode==='numerical')batch=numericalRound(length);
      else {
        const response=await callAI<{questions:unknown}>('judgment.practice',{domain});
        if(!validAIQuestions(response.questions))throw new Error('AI returned an incomplete set of questions. Try again or choose built-in practice.');
        batch=response.questions.map((item,i)=>({...item,id:'ai-'+i,domain,verified:false}));
      }
      if(request.current!==id)return;
      setQuestions(batch);setRecords([]);setSample(false);setIndex(0);clearQuestion();setLesson('');setLessonError('');setStage('forecast');
    }catch(e){if(id===request.current)setError(e instanceof Error?e.message:'Could not prepare a round. Try built-in practice.');}
    finally{if(id===request.current)setLoading(false);}
  }
  function lock(){
    if(probability===null||!q||stage!=='forecast')return;
    setStage('resolve');
  }
  function next(skip=false){
    if(!q||probability===null||stage!=='resolve'||(!q.verified&&!skip&&!validResolution))return;
    const record=resolveRecord(q,probability,reasoning,skip?null:actual,skip?'':evidence);
    setRecords(prev=>[...prev.filter(r=>r.id!==record.id),record]);
    if(index+1>=questions.length){setStage('report');}
    else {setIndex(i=>i+1);clearQuestion(sample?EXAMPLE[index+1].probability:null);setStage('forecast');}
  }
  function endEarly(){
    if(sample){reset();return;}
    if(records.length===0&&stage!=='resolve'){reset('setup');return;}
    if(stage==='resolve'&&q&&probability!==null){
      const record=resolveRecord(q,probability,reasoning,actual,evidence);
      setRecords(prev=>[...prev.filter(r=>r.id!==record.id),record]);
    }
    setStage('report');
  }
  async function requestLesson(){
    if(lessonLoading||sample||!result.summary)return;
    const id=++request.current;setLessonLoading(true);setLesson('');setLessonError('');
    try{
      const response=await callAI<{lesson:string}>('judgment.lesson',{domain:roundTitle,focus:result.summary.identicalConfidence?'confidence_variation':'evidence_calibration'});
      if(typeof response.lesson!=='string'||!response.lesson.trim()||response.lesson.length>750)throw new Error('AI returned an incomplete exercise.');
      if(id===request.current)setLesson(response.lesson);
    }catch(e){if(id===request.current)setLessonError(e instanceof Error?e.message:'AI coaching is unavailable.');}
    finally{if(id===request.current)setLessonLoading(false);}
  }
  const currentScoring=q?.verified?q.isTrue:validResolution?actual:null;
  const canFinish=records.length>0||stage==='resolve';

  return <main className="jc-shell">
    <header className="jc-header jc-no-print"><div className="jc-brand"><Gauge size={25} strokeWidth={1.7}/><span>The Judgment Calibrator</span></div>{stage==='report'&&<button className="jc-text-button" onClick={()=>reset()}><RefreshCw size={15}/> Start over</button>}</header>
    {stage==='intro' ? <section className="jc-card jc-intro">
      <div className="jc-intro-main"><p className="jc-eyebrow">Judgment under uncertainty</p><h1 ref={heading} tabIndex={-1}>How well does your confidence match reality?</h1>
        <p className="jc-lede">Practice assigning probabilities to statements, resolve the outcomes, then see how your predictions compare with what actually happened.</p>
        <div className="jc-actions"><button className={primary} onClick={()=>reset('setup')}>Start practice <ArrowRight size={18}/></button><button className={secondary} onClick={demo}>Try fictional example <ArrowRight size={18}/></button></div>
      </div>
      <div className="jc-intro-grid"><div><Brain size={24}/><h3>Make a prediction</h3><p>Estimate the chance that a statement is true, from zero to one hundred percent.</p></div><div><Target size={24}/><h3>Resolve the outcome</h3><p>Lock your estimate before you reveal the answer. Only resolved statements are scored.</p></div><div><Gauge size={24}/><h3>Inspect your calibration</h3><p>See a reliability chart, Brier score, and practical guidance for your next round.</p></div></div>
    </section> : <>
      <nav className="jc-steps jc-no-print" aria-label="Practice stages">{['Choose practice','Forecast & resolve','Calibration report'].map((label,i)=><div key={label} className={'jc-step '+(i===currentStage?'current':i<currentStage?'done':'')} aria-current={i===currentStage?'step':undefined}><span>{i<currentStage?<Check size={15}/>:i+1}</span><strong>{label}</strong></div>)}</nav>
      {stage==='setup'&& <section className="jc-card jc-setup">
        <button className="jc-text-button" onClick={()=>reset()}><ArrowLeft size={16}/> Back</button>
        <h1 ref={heading} tabIndex={-1}>Choose your practice</h1>
        {sample&&<span className="jc-tag jc-sample">Fictional example</span>}
        <p className="jc-lede">{sample?'The practice type and round length are prefilled. Begin the round, then lock and resolve each example prediction to see how the report is built.':'Start with resolved questions, or explore a topic of your choice with AI.'}</p>
        <div className="jc-mode-grid" role="group" aria-label="Practice type">
          {([{id:'mixed',name:'Mixed reasoning',icon:Brain,description:'Probability, logic and numerical judgment. Built-in answer keys.',sub:'Ready to score'},
            {id:'numerical',name:'Numerical estimation',icon:Target,description:'Fresh estimation problems with calculable outcomes.',sub:'Ready to score'},
            {id:'ai',name:'AI topic practice',icon:Sparkles,description:'Generate statements in a topic you choose. Verify answers yourself.',sub:'Independent verification required'}] as const).map(m=><button key={m.id} type="button" className={'jc-mode '+(mode===m.id?'selected':'')} aria-pressed={mode===m.id} disabled={loading||(sample&&m.id!=='mixed')} onClick={()=>{setMode(m.id);setError('');}}><m.icon size={23}/><strong>{m.name}</strong><span>{m.description}</span><small>{m.sub}</small>{mode===m.id&&<Check className="jc-mode-check" size={19}/>}</button>)}
        </div>
        {mode==='ai'?<div className="jc-setup-panel"><label htmlFor="topic">Topic</label><select id="topic" value={topic} disabled={loading} onChange={e=>{setTopic(e.target.value);setError('');}}>{[...topics,'Custom topic'].map(t=><option key={t}>{t}</option>)}</select>
          {topic==='Custom topic'&&<><label htmlFor="custom">Custom topic</label><input id="custom" value={custom} maxLength={160} placeholder="e.g. American economic history" disabled={loading} onChange={e=>setCustom(e.target.value)}/></>}
          <p className="jc-muted">10 AI-generated statements. Only the topic is sent to AI. Suggested answers are not verified.</p></div>:<div className="jc-setup-panel"><label>Round length</label><div className="jc-segment" role="group" aria-label="Round length">{[5,10].map(n=><button type="button" key={n} aria-pressed={length===n} className={length===n?'selected':''} disabled={sample&&n!==EXAMPLE.length} onClick={()=>setLength(n)}>{n} questions {n===5?'· Warm-up':'· Full round'}</button>)}</div><p className="jc-muted">No AI required. A small round is practice, not a reliable estimate of your long-term calibration.</p></div>}
        {error&&<div role="alert" className="jc-notice warning"><Info size={19}/><div>{error}</div></div>}
        <div className="jc-actions"><button className={primary} disabled={loading||(mode==='ai'&&topic==='Custom topic'&&!custom.trim())} onClick={start}>{loading?<><Loader2 size={18} className="jc-spin"/> Preparing questions…</>:<>Begin round <ArrowRight size={18}/></>}</button>{loading&&<button className={secondary} onClick={()=>{request.current++;setLoading(false);}}>Cancel</button>}{sample&&<button className={secondary} onClick={()=>reset('setup')}>Switch to my own practice</button>}</div>
      </section>}
      {(stage==='forecast'||stage==='resolve')&&q&&<div className="jc-layout">
        <section className="jc-card jc-question">
          <div className="jc-question-meta"><p className="jc-eyebrow">Question {index+1} of {questions.length}</p><span className="jc-tag">{q.domain}</span></div>{sample&&<span className="jc-tag jc-sample">Fictional example</span>}
          {stage==='forecast'?<>
            <h1 ref={heading} tabIndex={-1}>{q.text}</h1>
            <div className="jc-probability"><div><label htmlFor="probability">Probability the statement is true</label><p className="jc-muted">{sample?'A sample probability is prefilled. Keep it or adjust it before locking the prediction.':'Estimate from 0% (certain false) to 100% (certain true).'}</p></div><strong aria-live="polite">{probability===null?'—':probability+'%'}</strong></div>
            <input id="probability" className="jc-range" type="range" min={0} max={100} step={1} value={displayProbability} onChange={e=>setProbability(Number(e.target.value))} aria-valuetext={probability===null?'Not yet selected':probability+' percent true'}/>
            <div className="jc-range-labels"><span>Certain false</span><span>Unsure</span><span>Certain true</span></div>
            <div className="jc-presets" role="group" aria-label="Probability shortcuts">{presets.map(p=><button key={p} type="button" aria-pressed={probability===p} onClick={()=>setProbability(p)}>{p}%</button>)}</div>
            <label className="jc-field-label" htmlFor="reason">Reasoning <span>(optional)</span></label><textarea id="reason" rows={3} maxLength={800} value={reasoning} onChange={e=>setReasoning(e.target.value)} placeholder="What evidence or assumption influenced your estimate?"/>
            <button className={primary+' jc-full'} disabled={probability===null} onClick={lock}>Lock in prediction <ArrowRight size={18}/></button>
          </>:<>
            <h1 ref={heading} tabIndex={-1}>Resolve your prediction</h1><p className="jc-statement">{q.text}</p>
            <div className="jc-metric-pair"><div><small>Your prediction</small><strong>{probability}%</strong><span>Probability true</span></div><div><small>{q.verified?'Resolved answer':'Unverified AI suggestion'}</small><strong className={q.isTrue?'jc-true':'jc-false'}>{q.isTrue?'True':'False'}</strong><span>{q.verified?'Built-in answer key':'Not yet scored'}</span></div></div>
            {reasoning.trim()&&<div className="jc-reason"><strong>Your reasoning</strong><p>{reasoning.trim()}</p></div>}
            <div className="jc-explanation"><div className="jc-row"><Info size={19}/><h3>{q.verified?'Why this is the answer':'AI explanation (not independent evidence)'}</h3></div><p>{q.explanation??q.aiReasoning}</p></div>
            {!q.verified&&<div className="jc-verify"><h3>Independently resolve the statement</h3><p>Check a reliable independent source, then select the outcome and record your evidence. You can skip scoring if uncertain.</p>
              <div className="jc-segment" role="group" aria-label="Verified outcome">{[true,false].map(v=><button key={String(v)} className={actual===v?'selected':''} aria-pressed={actual===v} onClick={()=>setActual(v)}>{v?'True':'False'}</button>)}</div>
              <label htmlFor="evidence">Source or evidence you checked</label><textarea id="evidence" rows={2} maxLength={500} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="e.g. official source, page title, or calculation"/>
            </div>}
            {currentScoring!==null&&probability!==null&&<div className="jc-score-strip"><div><span>Forecast error (Brier score)</span><small>Lower is better. A 50% prediction always scores 0.250.</small></div><strong>{score(brierScore(probability,currentScoring))}</strong></div>}
            <div className="jc-actions">{q.verified||validResolution?<button className={primary} onClick={()=>next()}>{index===questions.length-1?'View calibration report':'Record & next question'} <ChevronRight size={18}/></button>:<button className={primary} disabled>Record resolved outcome <ChevronRight size={18}/></button>}{!q.verified&&<button className={secondary} onClick={()=>next(true)}>{index===questions.length-1?'Skip score & view report':'Skip scoring & continue'}</button>}</div>
          </>}
        </section>
        <aside className="jc-card jc-sidebar"><p className="jc-eyebrow">This practice round</p><h2>{roundTitle}</h2><div className="jc-row jc-between"><span>Completed</span><strong>{resolvedCount} of {questions.length}</strong></div><div className="jc-progress" role="progressbar" aria-label="Questions completed" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={resolvedCount}><span style={{width:(resolvedCount/questions.length*100)+'%'}}/></div><div className="jc-side-stat"><span>Scored</span><strong>{result.scored}</strong></div><div className="jc-side-stat"><span>Unscored</span><strong>{result.unscored}</strong></div><hr/><p className="jc-muted"><strong>Calibration is a pattern, not one answer.</strong> Choose the probability you genuinely believe, rather than trying to maximize the score after the fact.</p><p className="jc-muted">This round stays in your current browser session. Refreshing clears it.</p><button className="jc-text-button" onClick={endEarly}>{sample?'Exit fictional example':canFinish?'Finish early & view report':'Cancel round'} <ChevronRight size={15}/></button></aside>
      </div>}
      {stage==='report'&&<section className="jc-card jc-report">
        <div className="jc-report-heading"><div>{sample&&<span className="jc-tag jc-sample">Fictional example · not your results</span>}<h1 ref={heading} tabIndex={-1}>Calibration report</h1><p className="jc-lede">{roundTitle} · {records.length} of {targetLength} statements completed{!sample&&records.length<targetLength?' (partial round)':''}</p></div><button className={secondary+' jc-no-print'} onClick={()=>window.print()}><Printer size={17}/> Print / save PDF</button></div>
        <div className="jc-report-metrics">
          <div><small>Mean Brier score</small><strong>{score(result.brier)}</strong><span>0 is perfect · 0.250 is the 50% reference</span></div>
          <div><small>Resolved forecasts</small><strong>{result.scored}<span> / {records.length}</span></strong><span>{result.unscored} unscored · excluded from calculations</span></div>
          <div><small>Mean probability true</small><strong>{result.summary?pct(result.summary.meanConfidence):'—'}</strong><span>Actual true frequency: {result.summary?pct(result.summary.trueFrequency):'—'}</span></div>
        </div>
        {result.summary?<div className="jc-chart-layout"><div className="jc-chart-card"><h2>Reliability curve</h2><p>Each point groups forecasts with similar probabilities.</p><p className="jc-y-axis">Observed true frequency</p><div className="jc-chart" aria-label="Calibration chart: observed true frequency versus mean predicted probability"><ResponsiveContainer width="100%" height="100%" initialDimension={{width:300,height:250}}><ScatterChart margin={{top:12,right:16,bottom:10,left:1}}><CartesianGrid stroke="#e5e2dc" strokeDasharray="3 3"/><XAxis type="number" dataKey="confidence" name="Mean probability true" domain={[0,100]} ticks={[0,25,50,75,100]} tickFormatter={v=>v+'%'}/><YAxis type="number" dataKey="frequency" name="Observed true frequency" domain={[0,100]} ticks={[0,25,50,75,100]} tickFormatter={v=>v+'%'} width={44}/><ReferenceLine segment={[{x:0,y:0},{x:100,y:100}]} stroke="#8a8780" strokeDasharray="5 5" strokeWidth={1.5}/><Tooltip cursor={false} content={({active,payload}:any)=>{const p=payload?.[0]?.payload;return active&&p?<div className="jc-tooltip"><strong>{p.count} {p.count===1?'forecast':'forecasts'}</strong><p>Mean estimate: {pct(p.confidence)}</p><p>True outcomes: {p.trueCount}/{p.count} ({pct(p.frequency)})</p></div>:null;}}/><Scatter data={result.points} fill="#b88013" isAnimationActive={false}/></ScatterChart></ResponsiveContainer></div><p className="jc-x-axis">Mean predicted probability true</p><div className="jc-chart-legend"><span><i className="jc-dot"/> Observed group</span><span><i className="jc-dash"/> Perfect calibration</span></div><p className="jc-muted">Above diagonal: probabilities too low in that group. Below: probabilities too high. With few forecasts, both can occur by chance.</p></div>
          <div className="jc-chart-card"><h2>What your results show</h2><p>Observed outcomes compared with estimates.</p><div className="jc-bars"><div><span>Mean predicted probability</span><strong>{pct(result.summary.meanConfidence)}</strong></div><div className="jc-bar"><i style={{width:result.summary.meanConfidence+'%'}}/></div><div><span>Observed true frequency</span><strong>{pct(result.summary.trueFrequency)}</strong></div><div className="jc-bar observed"><i style={{width:result.summary.trueFrequency+'%'}}/></div></div>
            <p>{Math.abs(result.gap??0)<0.05?'The overall averages match. This alone does not establish calibration.':`Your mean probability was ${Math.abs(result.gap??0).toFixed(1)} percentage points ${(result.gap??0)>0?'higher':'lower'} than the observed true frequency. This is an aggregate gap, not proof of a bias.`}</p><p className="jc-muted">{result.summary.identicalConfidence?'You used the same probability for every scored forecast. Try varying estimates according to evidence strength.':'Compare each probability group, not just the overall averages. Accurate discrimination and calibration both matter.'}</p></div></div>:<div className="jc-notice warning"><CircleHelp size={21}/><div><strong>No resolved forecasts yet</strong><p>Unverified statements are excluded from the score and chart. Try built-in practice or resolve AI statements using independent evidence.</p></div></div>}
        {result.points.length>0&&<div className="jc-table-wrap"><h2>Probability groups</h2><table className="jc-table"><thead><tr><th>Probability range</th><th>Forecasts</th><th>Mean estimate</th><th>True outcomes</th></tr></thead><tbody>{result.points.map(p=><tr key={p.range}><td>{p.range}</td><td>{p.count}</td><td>{pct(p.confidence)}</td><td>{p.trueCount}/{p.count} ({pct(p.frequency)})</td></tr>)}</tbody></table></div>}
        <div className="jc-notice"><Info size={20}/><div><strong>Interpret with care</strong><p>Calibration is about probabilities across many independently resolved predictions. A small or repeated question set is not a diagnosis or a measure of real-world forecasting skill. The Brier score combines accuracy and confidence; fewer errors and better-assigned probabilities lower it.</p></div></div>
        <div className="jc-review"><h2>Review your forecasts</h2><p className="jc-muted">Select a statement to review your reasoning and resolution. Each row shows the probability true, outcome, and Brier score.</p>{records.length===0?<p className="jc-muted">No forecasts recorded.</p>:records.map((r,i)=><details key={r.id} className="jc-review-item"><summary><span className="jc-review-number"><ChevronRight size={13}/>{i+1}</span><strong>{r.text}</strong><span>{r.confidence}%</span><span className={r.actual===null?'jc-muted':r.actual?'jc-true':'jc-false'}>{r.actual===null?'Unscored':r.actual?'True':'False'}</span><span>{r.actual===null?'—':score(brierScore(r.confidence,r.actual))}</span></summary><div className="jc-review-detail"><p><strong>{r.origin==='built-in'?'Answer key':('AI suggested '+(r.suggested?'true':'false')+' (unverified)')}:</strong> {r.explanation}</p>{r.source&&<p><strong>Resolution source:</strong> {r.source}</p>}{r.reasoning&&<p><strong>Your reasoning:</strong> {r.reasoning}</p>}</div></details>)}</div>
        {result.summary&&!sample&&<div className="jc-coach jc-no-print"><div><h2>Next practice step</h2><p>Select a new set of independently resolved questions. Before each prediction, ask yourself what evidence would make you lower or raise the probability.</p>{lesson&&<p className="jc-explanation">{lesson}</p>}{lessonError&&<p role="alert" className="jc-muted">{lessonError} Your results are unchanged.</p>}</div><button className={secondary} disabled={lessonLoading} onClick={requestLesson}>{lessonLoading?<Loader2 className="jc-spin" size={17}/>:<Sparkles size={17}/>} {lessonLoading?'Preparing…':lesson?'Regenerate exercise':'Optional AI exercise'}</button><p className="jc-muted">AI receives only the topic and practice focus, not your statements or scores.</p></div>}
        <div className="jc-actions jc-no-print"><button className={primary} onClick={()=>reset('setup')}>{sample?'Start my own round':'Start another round'} <ArrowRight size={18}/></button></div>
      </section>}
    </>}
  </main>;
}
