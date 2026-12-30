import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronLeft, Clock, AlertTriangle, Info, Check, Sparkles, Loader2, Printer, RefreshCw, Gauge, ShieldCheck } from 'lucide-react';
import { callAI } from './aiClient';
import { DIMENSIONS, LEVELS, APPROACHES, EXAMPLE, EXAMPLE_QUESTIONS, labelFor, validAnswers, validReview, calculateProfile } from './profile.mjs';

type Stage = 'intro'|'decision'|'assess'|'result'|'override';
type Review = 'idle'|'loading'|'complete'|'error';
type Override = {approach:string; reason:string};
type Ratings = Record<string, number>;
type Contexts = Record<string, string>;

const stages = ['Define decision','Assess dimensions','Calibration'];
const primary = 'ds-button ds-primary', secondary = 'ds-button ds-secondary';
const maxDecision = 2000, maxContext = 850;
const decisionHint = 'Include the choice, the actual deadline if known, and what is at stake.';

function Notice({children, tone='neutral'}:{children:ReactNode,tone?:'neutral'|'warning'}) {
  const Icon=tone==='warning'?AlertTriangle:Info;
  return <div className={'ds-notice '+tone}><Icon size={19} aria-hidden="true"/><div>{children}</div></div>;
}
function ReviewScale({level}:{level:number}) {
  return <div className="ds-scale" aria-label={'Review warranted: '+LEVELS[level]}>
    {LEVELS.map((label,i)=><div className={'ds-segment '+(i===level?'active':'')} key={label}>
      <div className="ds-track">{i===level&&<span><Check size={15}/></span>}</div>
      <div className="ds-segment-label">{label}</div>
    </div>)}
  </div>;
}

export default function App() {
  const [stage,setStage] = useState<Stage>('intro');
  const [question,setQuestion] = useState(0);
  const [decision,setDecision] = useState('');
  const [answers,setAnswers] = useState<Ratings>({});
  const [contexts,setContexts] = useState<Contexts>({});
  const [fictional,setFictional] = useState(false);
  const [review,setReview] = useState<Review>('idle');
  const [aiQuestions,setAIQuestions] = useState<string[]>([]);
  const [reviewError,setReviewError] = useState('');
  const [override,setOverride] = useState<Override|null>(null);
  const [chosen,setChosen] = useState('');
  const [reason,setReason] = useState('');
  const [recordDate,setRecordDate] = useState('');
  const [editing,setEditing] = useState(false);
  const request = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef('');
  const complete = validAnswers(answers);
  const count = DIMENSIONS.filter(d=>!!answers[d.id]).length;
  const q = DIMENSIONS[question];
  const profile = complete ? calculateProfile(answers) : null;
  const stageIndex = stage==='decision'?0:stage==='assess'?1:2;

  useEffect(()=>{
    const key=stage+(stage==='assess'?question:'');
    if(previous.current && previous.current!==key) {
      window.scrollTo({top:0,behavior:'instant'});
      heading.current?.focus({preventScroll:true});
    }
    previous.current=key;
  },[stage,question]);

  function invalidate() {
    request.current++;
    setReview('idle');setAIQuestions([]);setReviewError('');setOverride(null);setChosen('');setReason('');setRecordDate('');
    setFictional(false);
  }
  function reset(target:Stage='intro') {
    invalidate();setDecision('');setAnswers({});setContexts({});setQuestion(0);setEditing(false);setStage(target);
  }
  function startExample() {
    invalidate();
    setDecision(EXAMPLE.decision);setAnswers({...EXAMPLE.answers});setContexts({...EXAMPLE.contexts});
    setFictional(true);setQuestion(0);setRecordDate(new Date().toLocaleDateString());setEditing(false);setStage('result');
  }
  function showResult(){
    if(!complete || !decision.trim())return;
    if(!recordDate) setRecordDate(new Date().toLocaleDateString());
    setEditing(false);setStage('result');
  }
  function editDimension(index:number) {
    setEditing(stage==='result'||editing);setQuestion(index);setStage('assess');
  }
  function changeDecision(value:string) {
    if(decision!==value){invalidate();setDecision(value);}
  }
  function changeRating(id:string,value:number) {
    if(answers[id]!==value){invalidate();setAnswers(a=>({...a,[id]:value}));}
  }
  function changeContext(id:string,value:string){
    if((contexts[id]||'')!==value){invalidate();setContexts(c=>({...c,[id]:value}));}
  }
  async function getReview(){
    if(!complete||review==='loading'||fictional||!decision.trim())return;
    const id=++request.current;
    setReview('loading');setAIQuestions([]);setReviewError('');
    try{
      const payload={decision:decision.trim(),answers:Object.fromEntries(DIMENSIONS.map(d=>[d.id,answers[d.id]])),contexts:Object.fromEntries(DIMENSIONS.map(d=>[d.id,(contexts[d.id]||'').trim()]))};
      const result=await callAI<{questions:string[]}>('decision-speed.profile',payload);
      if(!validReview(result))throw new Error('Invalid review');
      if(id===request.current){setAIQuestions(result.questions.map(q=>q.trim()));setReview('complete');}
    }catch(error){if(id===request.current){setReview('error');setReviewError(error instanceof Error && error.message!=='Invalid review'?error.message:'AI returned an incomplete review.');}}
  }
  function openOverride(){
    if(!profile)return;
    setChosen(override?.approach||'');setReason(override?.reason||'');setStage('override');
  }
  function saveOverride(){
    if(!profile||!APPROACHES.includes(chosen)||chosen===profile.approach||!reason.trim())return;
    setOverride({approach:chosen,reason:reason.trim()});setStage('result');
  }
  function sidebar(){
    return <aside className="ds-sidebar" aria-label="Calibration context">
      <div className="ds-side-section"><div className="ds-eyebrow">Your decision</div>{decision.trim().length>280?<><p className="ds-wrap">{decision.trim().slice(0,280)}…</p><details className="ds-side-details"><summary>Full decision</summary><p className="ds-wrap">{decision.trim()}</p></details></>:<p className="ds-wrap">{decision.trim()||'Not yet defined'}</p>}{fictional&&<span className="ds-tag">Fictional example</span>}</div>
      <div className="ds-side-section"><div className="ds-row"><span className="ds-eyebrow">Dimensions assessed</span><strong>{count} of 6</strong></div><div className="ds-progress" role="progressbar" aria-label="Dimensions assessed" aria-valuemin={0} aria-valuemax={6} aria-valuenow={count}><span style={{width:(count/6*100)+'%'}}/></div>
        <div className="ds-dimension-list">{DIMENSIONS.map((d,i)=><button type="button" key={d.id} className={'ds-side-item '+(stage==='assess'&&i===question?'current':'')} disabled={!decision.trim()||(!answers[d.id]&&i!==question)} onClick={()=>editDimension(i)} aria-current={stage==='assess'&&i===question?'step':undefined}><span className="ds-side-icon">{answers[d.id]?<Check size={14}/>:i+1}</span><span><strong>{d.title}</strong><small>{answers[d.id]?labelFor(d.id,answers[d.id]):'Not yet rated'}</small></span></button>)}</div>
      </div>
      <p className="ds-small">Review effort and available time are evaluated separately. More analysis is not always better.</p>
    </aside>;
  }

  return <main className="ds-shell">
    <header className="ds-header ds-no-print"><div className="ds-brand"><Gauge size={25} strokeWidth={1.6}/><span>Decision Speed Calibrator</span></div>{stage!=='intro'&&<button className="ds-text-button" onClick={()=>reset()}><RefreshCw size={15}/> Start over</button>}</header>
    {stage==='intro'?<section className="ds-card ds-intro">
      <div className="ds-intro-copy"><span className="ds-eyebrow">Judgment under uncertainty</span><h1 ref={heading} tabIndex={-1}>How much thinking does this decision deserve?</h1>
      <p className="ds-lede">Match the depth of your deliberation to the consequences, evidence, and time you actually have. Avoid both rushing consequential choices and overthinking reversible ones.</p>
      <div className="ds-actions"><button className={primary} onClick={()=>reset('decision')}>Start calibration <ArrowRight size={18}/></button><button className={secondary} onClick={startExample}>Try fictional example <ArrowRight size={17}/></button></div></div>
      <div className="ds-intro-grid">
        <div><Gauge size={23}/><h3>Assess the choice</h3><p>Rate six dimensions, from reversibility to emotional activation.</p></div>
        <div><Clock size={23}/><h3>Match effort to time</h3><p>See what level of review is warranted and adapt it to your deadline.</p></div>
        <div><ShieldCheck size={23}/><h3>Choose your next step</h3><p>Get practical checks, optional AI questions and a shareable decision record.</p></div>
      </div><p className="ds-small">The calibration is a transparent decision aid, not a validated assessment or prediction of decision quality. The fictional example uses no live AI.</p>
    </section>:<>
      <nav className="ds-stages ds-no-print" aria-label="Calibration stages">{stages.map((label,i)=><button type="button" key={label} disabled={i>stageIndex||i===stageIndex} aria-current={i===stageIndex?'step':undefined} className={i===stageIndex?'active':i<stageIndex?'done':''} onClick={()=>{if(i===0){setEditing(stageIndex===2);setStage('decision');}else if(i===1){setEditing(stageIndex===2);setQuestion(0);setStage('assess');}}}><span>{i<stageIndex?<Check size={15}/>:i+1}</span>{label}</button>)}</nav>
      {stage==='decision'&&<div className="ds-layout"><section className="ds-card">
        <h1 ref={heading} tabIndex={-1}>Define the decision</h1><p className="ds-lede">Describe the specific choice you need to make. {decisionHint}</p>
        <label className="ds-label" htmlFor="decision">What decision are you facing?</label><textarea id="decision" rows={6} maxLength={maxDecision} value={decision} onChange={e=>changeDecision(e.target.value)} placeholder="e.g., Should our team commit to the new platform now or run a pilot first?"/><div className="ds-count">{decision.length.toLocaleString()} / {maxDecision.toLocaleString()}</div>
        <div className="ds-nav"><button className="ds-text-button" onClick={()=>editing&&complete&&decision.trim()?showResult():setStage('intro')}><ChevronLeft size={18}/> Back</button><button className={primary} disabled={!decision.trim()} onClick={()=>{setQuestion(0);setStage('assess');}}>Assess dimensions <ArrowRight size={18}/></button></div>
      </section>{sidebar()}</div>}
      {stage==='assess'&&<div className="ds-layout"><section className="ds-card">
        <div className="ds-row ds-question-meta"><span className="ds-eyebrow">Dimension {question+1} of 6</span><span className="ds-small">{count} answered</span></div>
        <h1 ref={heading} tabIndex={-1}>{q.title}</h1><p className="ds-lede">{q.prompt}</p>
        <div role="group" aria-label={q.title} className="ds-options">{q.options.map((option,i)=>option&&<button type="button" className={'ds-option '+(answers[q.id]===i+1?'selected':'')} key={i} aria-pressed={answers[q.id]===i+1} onClick={()=>changeRating(q.id,i+1)}><span className="ds-option-indicator">{answers[q.id]===i+1?<Check size={16}/>:<span/>}</span><span><strong>{option[0]}</strong><small>{option[1]}</small></span></button>)}</div>
        <label className="ds-label ds-context-label" htmlFor="context">Additional context <span>(optional)</span></label><textarea id="context" rows={3} maxLength={maxContext} value={contexts[q.id]||''} onChange={e=>changeContext(q.id,e.target.value)} placeholder="What explains this rating?"/><div className="ds-count">{(contexts[q.id]||'').length} / {maxContext}</div>
        <div className="ds-nav"><button className="ds-text-button" onClick={()=>question===0?setStage('decision'):setQuestion(question-1)}><ChevronLeft size={18}/> Back</button><div className="ds-actions">{complete&&question<5&&<button className={secondary} onClick={showResult}>View calibration</button>}<button className={primary} disabled={!answers[q.id]||(question===5&&!complete)} onClick={()=>question===5?showResult():setQuestion(question+1)}>{question===5?'View calibration':'Next dimension'} <ArrowRight size={17}/></button></div></div>
      </section>{sidebar()}</div>}
      {stage==='result'&&profile&&<article className="ds-card ds-result" aria-label="Decision speed record">
        <div className="ds-result-top"><div><div className="ds-eyebrow">Decision speed calibration</div><h1 ref={heading} tabIndex={-1}>{profile.title}</h1><p className="ds-lede ds-wrap">{decision}</p></div><div className="ds-record-meta">{fictional&&<span className="ds-tag">Fictional example</span>}<span>{recordDate}</span></div></div>
        <div className="ds-summary-grid">
          <section className="ds-subcard"><div className="ds-eyebrow"><Gauge size={17}/> Review warranted</div><h2>{LEVELS[profile.level]}</h2><ReviewScale level={profile.level}/><p className="ds-small">Based on consequences, reversibility, evidence gaps and familiarity.</p></section>
          <section className="ds-subcard"><div className="ds-eyebrow"><Clock size={17}/> Time available</div><h2>{profile.timeLabel}</h2><p>{profile.urgent?'A compressed deadline calls for prioritization, not necessarily less care.':'Use the time available only where further analysis could change the action.'}</p><div className="ds-time-strip" aria-hidden="true">{[1,2,3,4,5].map(i=><span key={i} className={i<=answers.time?'filled':''}/>)}</div><div className="ds-row ds-small"><span>Short deadline</span><span>Longer window</span></div></section>
        </div>
        <div className="ds-guidance"><h2>Recommended approach</h2><p>{profile.description}</p>{profile.warnings.map(w=><Notice key={w} tone="warning">{w}</Notice>)}<h3>Before committing</h3><ol className="ds-checklist">{profile.steps.map((s,i)=><li key={s}><span>{i+1}</span>{s}</li>)}</ol><div className="ds-technique"><strong>Suggested technique</strong><span>{profile.tool}</span></div></div>
        <section className="ds-section"><div className="ds-row ds-section-heading"><h2>What drove this calibration?</h2><button className="ds-text-button ds-no-print" onClick={()=>editDimension(0)}>Review ratings <ArrowRight size={15}/></button></div>
          <div className="ds-factor-grid">{DIMENSIONS.map((d,i)=><div className="ds-factor" key={d.id}><div className="ds-row"><strong>{d.title}</strong><button className="ds-text-button ds-no-print" onClick={()=>editDimension(i)} aria-label={'Edit '+d.title}>Edit</button></div><div className="ds-rating"><span>{labelFor(d.id,answers[d.id])}</span><div className="ds-rating-dots" aria-hidden="true">{[1,2,3,4,5].map(n=><span key={n} className={n<=answers[d.id]?'filled':''}/>)}</div></div>{contexts[d.id]?.trim()&&<p className="ds-small ds-wrap">{contexts[d.id]}</p>}</div>)}</div>
          <ul className="ds-drivers">{profile.drivers.map(d=><li key={d.id}>{d.text}</li>)}</ul>
          <details className="ds-method"><summary>How the review level is calculated</summary><div><p>Illustrative rubric, not a validated psychometric scale. The four review ratings are summed and mapped from 0 to 100: (sum − 4) ÷ 16 × 100. The base here is {profile.base.toFixed(1)}. High stakes or difficult reversal set a minimum of 60; severe stakes or nearly impossible reversal set a minimum of 80; large information or expertise gaps set a minimum of 35.</p><p>Adjusted rubric score: {profile.score.toFixed(1)}. Review bands: 0–&lt;25 quick, 25–&lt;50 focused, 50–&lt;75 structured, 75–100 thorough. Time and emotion influence the recommended approach and cautions, not the score. The score is not a probability, prescription or measure of ability.</p></div></details>
        </section>
        <section className="ds-section ds-ai"><div className="ds-row ds-section-heading"><h2><Sparkles size={21}/> Context review</h2>{fictional&&<span className="ds-tag">Illustrative questions</span>}{!fictional&&review==='complete'&&<span className="ds-tag">AI-generated questions</span>}</div>
          <p className="ds-small">Consider questions that could change your decision, deadline, or safeguards. These are not new evidence and do not change the rubric.</p>
          {(fictional||review==='complete')?<ul className="ds-review">{(fictional?EXAMPLE_QUESTIONS:aiQuestions).map(x=><li key={x}>{x}</li>)}</ul>:<div className="ds-no-print">
            {review==='error'&&<Notice tone="warning">{reviewError||'AI review is unavailable.'} Your calibration is unaffected.</Notice>}
            <p className="ds-small">Optional AI review sends your decision, ratings and context to the AI provider. Avoid confidential or identifying details. The calibration above works without AI.</p>
            <button className={secondary} disabled={review==='loading'} onClick={getReview}>{review==='loading'?<><Loader2 className="ds-spin" size={17}/> Generating questions…</>:<><Sparkles size={17}/>{review==='error'?'Retry AI context review':'Generate AI context review'}</>}</button>
            <div role="status" className="ds-sr-only">{review==='loading'?'AI context review in progress':review==='error'?'AI review unavailable':''}</div>
          </div>}
          {!fictional&&review!=='complete'&&<p className="ds-print-only ds-small">No AI review included.</p>}
        </section>
        <section className="ds-section ds-override"><div className="ds-row ds-section-heading"><h2>Your judgment</h2><button className="ds-text-button ds-no-print" onClick={openOverride}>{override?'Edit override':'Choose a different approach'} <ArrowRight size={15}/></button></div>
          {override?<><p><strong>Chosen approach:</strong> {override.approach}</p><p className="ds-wrap">{override.reason}</p><p className="ds-small">The original calibration is retained. This records your reasoning, not a revised rubric score.</p><button className="ds-text-button ds-no-print" onClick={()=>{setOverride(null);setChosen('');setReason('');}}>Remove override</button></>:<p className="ds-small">You can choose a different pace when context or constraints warrant it. Record why so you can revisit that judgment later.</p>}
        </section>
        <p className="ds-footnote">Illustrative decision aid based on your self-reported ratings, not a validated assessment or substitute for relevant expertise. Do not use it to delay urgent safety-critical action.</p>
        <div className="ds-nav ds-no-print"><button className={secondary} onClick={()=>editDimension(0)}><ChevronLeft size={17}/> Review ratings</button><button className={primary} onClick={()=>window.print()}><Printer size={17}/> Print / save PDF</button></div>
      </article>}
      {stage==='override'&&profile&&<div className="ds-layout"><section className="ds-card">
        <h1 ref={heading} tabIndex={-1}>Record your chosen approach</h1><p className="ds-lede">The rubric suggests <strong>{profile.approach.toLowerCase()}</strong>. You may have other context that changes how much time or effort you should spend.</p>
        {profile.warnings.map(w=><Notice key={w} tone="warning">{w}</Notice>)}
        <div role="group" aria-label="Choose your approach" className="ds-options">{APPROACHES.filter(a=>a!==profile.approach).map(a=><button type="button" key={a} className={'ds-option compact '+(chosen===a?'selected':'')} aria-pressed={chosen===a} onClick={()=>setChosen(a)}><span className="ds-option-indicator">{chosen===a?<Check size={16}/>:<span/>}</span><strong>{a}</strong></button>)}</div>
        <label className="ds-label ds-context-label" htmlFor="reason">Why is this approach more appropriate?</label><textarea id="reason" rows={4} maxLength={maxDecision} value={reason} placeholder="Describe the trade-off, constraint or evidence that justifies a different pace." onChange={e=>setReason(e.target.value)}/><div className="ds-count">{reason.length} / {maxDecision}</div>
        <div className="ds-nav"><button className="ds-text-button" onClick={()=>setStage('result')}><ChevronLeft size={18}/> Cancel</button><button className={primary} disabled={!chosen||!reason.trim()} onClick={saveOverride}>Record my judgment <Check size={18}/></button></div>
      </section>{sidebar()}</div>}
    </>}
  </main>;
}
