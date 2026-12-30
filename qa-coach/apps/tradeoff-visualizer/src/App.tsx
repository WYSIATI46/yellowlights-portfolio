import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {ArrowRight,ChevronLeft,CheckCircle2,Circle,CircleDot,Info,Lightbulb,Plus,X,SlidersHorizontal,RefreshCw,Printer,Sparkles,Loader2,ArrowLeftRight} from 'lucide-react';
import {callAI} from './aiClient';
import {allocatePercentages,changeWeight,validScore,completeRow,weightedResult,rankOptions,leaderIds,exactScore,distinctNames,nearestLeaderChange,EXAMPLE} from './decisionMath.mjs';

type Item={id:string;name:string};
type Criterion=Item&{weight:number};
type Scores=Record<string,Record<string,number>>;
type Cell={oid:string;cid:string};
const STAGES=['Define the decision','Choose criteria','Assign weights','Score options','Explore tradeoffs'];
const COLORS=['#547b89','#b47b3f','#657a51','#9170a1','#b15556','#5c657b'];
const OPT_COLORS=['#25677d','#b16b2a','#526c43','#895794','#ac4847','#57647b'];
const primary='tv-button tv-primary',secondary='tv-button tv-secondary';
const freshOptions=():Item[]=>[{id:'o1',name:''},{id:'o2',name:''}];
const freshCriteria=():Criterion[]=>[{id:'c1',name:'',weight:50},{id:'c2',name:'',weight:50}];
const totalWeight=(c:Criterion[])=>c.reduce((s,x)=>s+x.weight,0);
const prompts=['What evidence supports your rating of this option on this criterion?','How does it compare with the alternatives, and what remains uncertain?'];
const join=(items:string[])=>items.join(' · ');
function Note({label,children}:{label:string;children:ReactNode}){return <div className="tv-note"><span>{label}</span><p>{children}</p></div>}
function Callout({children}:{children:ReactNode}){return <div className="tv-callout"><Info size={18}/><div>{children}</div></div>}
function WeightControls({criteria,onChange}:{criteria:Criterion[];onChange:(id:string,value:number)=>void}){
 return <div className="tv-weights">{criteria.map((c,i)=><div key={c.id} className="tv-weight">
  <div className="tv-weight-label"><label htmlFor={'weight-'+c.id}><span className="tv-swatch" style={{background:COLORS[i]}}/>{c.name}</label><output>{c.weight}%</output></div>
  <input id={'weight-'+c.id} aria-label={c.name+' weight'} type="range" min={0} max={100} step={1} value={c.weight} onChange={e=>onChange(c.id,Number(e.target.value))} style={{accentColor:COLORS[i]}}/>
 </div>)}<div className="tv-total"><span>Total allocated</span><strong>{totalWeight(criteria)}%</strong></div></div>
}
function ScoreHelp({cell,decision,options,criteria,demo,onClose,onApply}:{cell:Cell;decision:string;options:Item[];criteria:Criterion[];demo:boolean;onClose:()=>void;onApply:(n:number)=>void;key?:string}){
 const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false),live=useRef(true);
 const opt=options.find(o=>o.id===cell.oid)!,crit=criteria.find(c=>c.id===cell.cid)!;
 const [questions,setQuestions]=useState(prompts),[tailored,setTailored]=useState(false),[answer,setAnswer]=useState(''),[suggested,setSuggested]=useState<number|null>(null),[busy,setBusy]=useState(''),[error,setError]=useState('');
 useEffect(()=>{live.current=true;dialog.current?.showModal();return()=>{live.current=false;dialog.current?.close()}},[]);
 async function request(kind:'questions'|'score'){
  if(lock.current||demo)return; lock.current=true;setBusy(kind);setError('');setSuggested(null);
  try{
   if(kind==='questions'){
    const r=await callAI<{questions:string[]}>('tradeoff.questions',{decision:decision.trim(),option:opt.name.trim(),criterion:crit.name.trim(),otherOptions:options.filter(o=>o.id!==opt.id).map(o=>o.name.trim())});
    if(!Array.isArray(r.questions)||r.questions.length<2||r.questions.length>3||!r.questions.every(q=>typeof q==='string'&&q.trim()))throw Error('AI returned incomplete questions.');
    if(live.current){setQuestions(r.questions);setTailored(true)}
   }else{
    const r=await callAI<{score:number|null}>('tradeoff.score',{option:opt.name.trim(),criterion:crit.name.trim(),questions,answer:answer.trim()});
    if(live.current){if(validScore(r.score))setSuggested(r.score);else setError('There is not enough evidence for a meaningful suggestion. Add context or enter your own rating.')}
   }
  }catch(e){if(live.current)setError(e instanceof Error?e.message:'AI is unavailable. Continue with your own rating.')}
  finally{lock.current=false;if(live.current)setBusy('')}
 }
 return <dialog ref={dialog} className="tv-dialog" onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="help-title"><div className="tv-dialog-body">
  <div className="tv-row"><h3 id="help-title">Evaluate this rating</h3><button className="tv-icon" onClick={onClose} aria-label="Close scoring help"><X size={20}/></button></div>
  <Note label={crit.name}>{opt.name}</Note>
  <p className="tv-hint">{tailored?'AI-generated reflection questions':'Self-guided reflection questions'}</p>
  <ol className="tv-list">{questions.map(q=><li key={q}>{q}</li>)}</ol>
  {!demo&&<><p className="tv-hint">Optional AI questions send your decision, option and criterion names to the AI provider. Avoid confidential or identifying details.</p><button className={secondary} disabled={!!busy||tailored} onClick={()=>request('questions')}>{busy==='questions'?<Loader2 className="tv-spin" size={16}/>:<Sparkles size={16}/>} {tailored?'Tailored questions loaded':busy==='questions'?'Generating…':'Generate tailored questions'}</button></>}
  {!demo&&<><label className="tv-label" htmlFor="reflection">Your reasoning or evidence (optional)</label><textarea id="reflection" rows={4} maxLength={3000} value={answer} disabled={!!busy} onChange={e=>{setAnswer(e.target.value);setSuggested(null);setError('')}} placeholder="Consider available evidence and uncertainty."/><p className="tv-hint">Requesting a score sends your reasoning and the questions to the provider. You own the rating.</p><button className={secondary} disabled={!answer.trim()||!!busy} onClick={()=>request('score')}>{busy==='score'?<Loader2 className="tv-spin" size={16}/>:<Sparkles size={16}/>} {busy==='score'?'Evaluating…':'Suggest a score'}</button></>}
  {error&&<p role="alert" className="tv-error">{error}</p>}
  {suggested!==null&&<div className="tv-suggestion"><strong>{suggested}/10</strong><p>Illustrative AI suggestion, not a verified measurement.</p><button className={primary} onClick={()=>onApply(suggested)}>Use suggested rating</button></div>}
  <div className="tv-footer"><button className={secondary} onClick={onClose}>Return to my rating</button></div>
 </div></dialog>
}
function Landscape({options,criteria,scores}:{options:Item[];criteria:Criterion[];scores:Scores;key?:string}){
 const [x,setX]=useState(criteria[0].id),[y,setY]=useState(criteria[1].id);
 const xc=criteria.find(c=>c.id===x)!,yc=criteria.find(c=>c.id===y)!;
 const groups=Object.values(options.reduce((acc,o,i)=>{
  const a=scores[o.id][x],b=scores[o.id][y],key=a+','+b;
  (acc[key]??={a,b,items:[]}).items.push({o,i});return acc;
 },{} as Record<string,{a:number;b:number;items:{o:Item;i:number}[]}>));
 const px=(n:number)=>50+(n-1)/9*440,py=(n:number)=>260-(n-1)/9*226;
 return <section className="tv-section"><h3>Tradeoff landscape</h3><p className="tv-hint">Compare two raw ratings at a time. Higher is more desirable on both axes; other criteria and weights are not reflected here.</p>
  <div className="tv-axis-controls"><label>Horizontal axis<select value={x} onChange={e=>{if(e.target.value===y)setY(x);setX(e.target.value)}}>{criteria.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><button className={secondary} aria-label="Swap chart axes" onClick={()=>{setX(y);setY(x)}}><ArrowLeftRight size={17}/> Swap</button><label>Vertical axis<select value={y} onChange={e=>{if(e.target.value===x)setX(y);setY(e.target.value)}}>{criteria.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
  <div className="tv-plot"><svg viewBox="0 0 530 295" role="img" aria-label={xc.name+' versus '+yc.name+'; coordinate values are listed below'}>
   {[1,3,5,7,10].map(n=><g key={n}><line x1={px(n)} y1={34} x2={px(n)} y2={260} stroke="#dedbd4"/><line x1={50} y1={py(n)} x2={490} y2={py(n)} stroke="#dedbd4"/><text x={px(n)} y={281} textAnchor="middle" fontSize="12" fill="#525b63">{n}</text><text x={36} y={py(n)+4} textAnchor="end" fontSize="12" fill="#525b63">{n}</text></g>)}
   <path d="M50 34V260H490" fill="none" stroke="#646b6d" strokeWidth="1.5"/>
   {groups.map(g=><g key={g.a+','+g.b}><circle cx={px(g.a)} cy={py(g.b)} r={g.items.length>1?13:8} fill={g.items.length>1?'#252525':OPT_COLORS[g.items[0].i]} stroke="white" strokeWidth="2"/>{g.items.length>1&&<text x={px(g.a)} y={py(g.b)+4} textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">{g.items.length}</text>}<title>{g.items.map(z=>z.o.name).join(', ')}: {g.a}, {g.b}</title></g>)}
  </svg></div>
  <div className="tv-coordinates">{options.map((o,i)=><div key={o.id}><span><i className="tv-swatch" style={{background:OPT_COLORS[i]}}/>{o.name}</span><strong>{scores[o.id][x]}, {scores[o.id][y]}</strong></div>)}</div>
  {groups.some(g=>g.items.length>1)&&<p className="tv-hint">Numbered points indicate overlapping options at exactly the same ratings.</p>}
 </section>
}
export default function App(){
 const [step,setStep]=useState(0),[started,setStarted]=useState(false),[demo,setDemo]=useState(false),[decision,setDecision]=useState('');
 const [options,setOptions]=useState<Item[]>(freshOptions),[criteria,setCriteria]=useState<Criterion[]>(freshCriteria),[scores,setScores]=useState<Scores>({});
 const [scenario,setScenario]=useState<Criterion[]|null>(null),[showTotals,setShowTotals]=useState(false),[cell,setCell]=useState<Cell|null>(null);
 const [chosen,setChosen]=useState(''),[reason,setReason]=useState(''),[evidence,setEvidence]=useState(''),[recordKey,setRecordKey]=useState('');
 const [wide,setWide]=useState(()=>window.matchMedia('(min-width: 961px)').matches);
 const heading=useRef<HTMLHeadingElement>(null),nextId=useRef(10);
 const validDecision=!!decision.trim()&&distinctNames(options),validCriteria=distinctNames(criteria);
 const completed=options.reduce((sum,o)=>sum+criteria.filter(c=>validScore(scores[o.id]?.[c.id])).length,0),required=options.length*criteria.length;
 const canResults=validDecision&&validCriteria&&completed===required;
 const baseResults=useMemo(()=>canResults?rankOptions(options,criteria,scores):[],[canResults,options,criteria,scores]);
 const activeCriteria=scenario||criteria;
 const results=useMemo(()=>canResults?rankOptions(options,activeCriteria,scores):[],[canResults,options,activeCriteria,scores]);
 const changes=useMemo(()=>step===5&&canResults?activeCriteria.map(c=>({c,change:nearestLeaderChange(options,activeCriteria,scores,c.id)})):[],[step,canResults,options,activeCriteria,scores]);
 const scenarioChanged=activeCriteria.some((c,i)=>c.weight!==criteria[i]?.weight);
 const changedLeader=leaderIds(baseResults).join('|')!==leaderIds(results).join('|');
 const leads=results.filter(r=>r.points===results[0]?.points);
 const rankKey=JSON.stringify([decision,options,criteria,scores,activeCriteria]);
 const validRecord=!!chosen&&!!reason.trim()&&recordKey===rankKey;
 const nav=useRef({max:1,step:0});nav.current={max:canResults?5:validDecision&&validCriteria?4:validDecision?2:1,step};
 useEffect(()=>{const q=window.matchMedia('(min-width: 961px)');const f=()=>setWide(q.matches);q.addEventListener('change',f);return()=>q.removeEventListener('change',f)},[]);
 useEffect(()=>{window.history.replaceState({...history.state,tvStage:0},'');const onPop=(e:PopStateEvent)=>{const n=e.state?.tvStage;if(Number.isInteger(n)&&n>=0&&n<=5){setCell(null);setStep(Math.min(n,nav.current.max))}};window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop)},[]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})},[step]);
 function go(n:number){if(n>nav.current.max)return;setCell(null);if(n===4)setShowTotals(false);window.history.pushState({...history.state,tvStage:n},'');setStep(n)}
 function start(example:boolean){setStarted(true);setDemo(example);setDecision(example?EXAMPLE.decision:'');setOptions(example?EXAMPLE.options.map(o=>({...o})):freshOptions());setCriteria(example?EXAMPLE.criteria.map(c=>({...c})):freshCriteria());setScores(example?structuredClone(EXAMPLE.scores):{});setScenario(null);setChosen('');setReason('');setEvidence('');setRecordKey('');setShowTotals(false);window.history.pushState({...history.state,tvStage:1},'');setStep(1)}
 function reset(){if(!window.confirm('Start a new session? Your current entries will be cleared.'))return;start(false);setStarted(false);window.history.replaceState({...history.state,tvStage:0},'');setStep(0)}
 function updateOption(id:string,name:string){setOptions(previous=>previous.map(o=>o.id===id?{...o,name}:o));setScenario(null)}
 function removeOption(id:string){setOptions(p=>p.filter(o=>o.id!==id));setScores(p=>{const n={...p};delete n[id];return n});if(chosen===id)setChosen('');setScenario(null)}
 function updateCriterion(id:string,name:string){setCriteria(p=>p.map(c=>c.id===id?{...c,name}:c));setScenario(null)}
 function addCriterion(){const id='c'+nextId.current++;setCriteria(p=>{const share=Math.floor(100/(p.length+1));const weights=allocatePercentages(p.map(c=>c.weight),100-share);return [...p.map((c,i)=>({...c,weight:weights[i]})),{id,name:'',weight:share}]});setScenario(null)}
 function removeCriterion(id:string){setCriteria(p=>{const remain=p.filter(c=>c.id!==id),w=allocatePercentages(remain.map(c=>c.weight));return remain.map((c,i)=>({...c,weight:w[i]}))});setScores(p=>Object.fromEntries(Object.entries(p).map(([oid,row])=>{const n={...(row as Record<string,number>)};delete n[id];return[oid,n]})));setScenario(null)}
 function weight(id:string,value:number){setCriteria(p=>changeWeight(p,id,value));setScenario(null)}
 function rate(oid:string,cid:string,value:string|number){setScores(p=>{const row={...p[oid]};if(value==='')delete row[cid];else row[cid]=Number(value);return{...p,[oid]:row}})}
 function setScenarioWeight(id:string,value:number){setScenario(p=>changeWeight(p||criteria,id,value))}
 const footer=(label:string,next:number,disabled=false)=><footer className="tv-footer"><button className={secondary} onClick={()=>go(step-1)}><ChevronLeft size={17}/>{step===1?'Introduction':'Previous'}</button><button className={primary} disabled={disabled} onClick={()=>go(next)}>{label}<ArrowRight size={17}/></button></footer>;
 const editNotice=Object.keys(scores).length>0&&!demo&&<p className="tv-hint">Changing a name preserves your ratings. Recheck them if the meaning of the decision, option or criterion changes.</p>;
 return <div className="tv-app">
 <header className="tv-header"><a className="tv-gallery" href="/#interactive-artifacts" onClick={e=>{if(started&&!window.confirm('Leave this session? Your current entries will be lost.'))e.preventDefault()}}><ChevronLeft size={16}/> Interactive artifacts</a><h1>Tradeoff Visualizer</h1><div className="tv-header-line"/><p>Make the costs of competing priorities visible.</p></header>
 {step===0?<main className="tv-card tv-single"><h2 ref={heading} tabIndex={-1}>What are you willing to trade off?</h2><p className="tv-intro">When no option is best on every dimension, make your values explicit. Compare alternatives, put your priorities to work, and see what could change your judgment.</p>
 <div className="tv-intro-grid"><div><strong>Structure the choice</strong><p>Define alternatives and criteria, then distribute 100% of your priorities.</p></div><div><strong>Rate the alternatives</strong><p>Evaluate options on a consistent 1–10 scale, based on evidence and judgment.</p></div><div><strong>Stress-test the result</strong><p>Visualize competing strengths and explore how sensitive a ranking is to your weights.</p></div></div>
 <Callout>Weighted scores summarize your assumptions and preferences; they do not establish the objectively best decision. Screen out non-negotiable constraints before scoring.</Callout>
 <div className="tv-actions">{started?<><button className={primary} onClick={()=>go(1)}>Resume session <ArrowRight size={17}/></button><button className={secondary} onClick={reset}>Start a new session</button></>:<><button className={primary} onClick={()=>start(false)}>Start a decision <ArrowRight size={17}/></button><button className={secondary} onClick={()=>start(true)}><Lightbulb size={18}/> Try fictional example</button></>}</div>
 </main>:<div className={step===5?"tv-layout tv-results-layout":"tv-layout"}>
 <aside className="tv-sidebar"><section className="tv-side-card tv-journey-card"><h3>Your journey</h3><ol className="tv-journey">{STAGES.map((s,i)=><li key={s}><button className={step===i+1?'current':''} aria-current={step===i+1?'step':undefined} onClick={()=>go(i+1)} disabled={i+1===step||i+1>nav.current.max||i+1>step+1}>{step===i+1?<CircleDot size={17}/>:step>i+1?<CheckCircle2 size={17}/>:<Circle size={17}/>} {s}</button></li>)}</ol></section>
 <section className="tv-side-card tv-context"><details open={wide}><summary>Decision context</summary><Note label="Decision">{decision.trim()||'Not yet defined'}</Note><Note label="Alternatives">{join(options.map(o=>o.name.trim()).filter(Boolean))||'Not yet defined'}</Note><Note label="Criteria">{join(criteria.map(c=>c.name.trim()).filter(Boolean))||'Not yet defined'}</Note>{step>=3&&<Note label="Ratings recorded">{completed} of {required}</Note>}{step===5&&<Note label="Baseline leader">{join(baseResults.filter(r=>r.points===baseResults[0].points).map(r=>r.name))}</Note>}</details></section></aside>
 <main className="tv-card tv-main"><div className="tv-progress"><progress max={5} value={step} aria-label="Decision progress"/><span>Step {step} of 5</span></div>{demo&&<div className="tv-demo"><Lightbulb size={16}/> Fictional practice scenario · Editable illustrative inputs · No AI requests</div>}
 {step===1&&<><h2 ref={heading} tabIndex={-1}>Define the decision</h2><p className="tv-description">State the choice you face, then name two to six feasible alternatives. Include the status quo if it is a real option.</p>
 <label className="tv-label" htmlFor="decision">What are you deciding?</label><textarea id="decision" rows={2} maxLength={500} value={decision} onChange={e=>setDecision(e.target.value)} placeholder="Which approach should our team choose?"/>
 <h3 className="tv-subhead">Alternatives</h3><div className="tv-fields">{options.map((o,i)=><div className="tv-field-row" key={o.id}><label htmlFor={o.id}>Option {i+1}</label><input id={o.id} maxLength={100} value={o.name} onChange={e=>updateOption(o.id,e.target.value)} placeholder={i===0?'e.g. Keep current approach':'e.g. Adopt a new approach'}/>{options.length>2&&<button className="tv-icon" aria-label={'Remove option '+(i+1)} onClick={()=>removeOption(o.id)}><X size={18}/></button>}</div>)}</div>
 {options.length<6&&<button className={secondary+' tv-add'} onClick={()=>{const id='o'+nextId.current++;setOptions(p=>[...p,{id,name:''}]);setScenario(null)}}><Plus size={16}/> Add alternative</button>}
 {options.every(o=>o.name.trim())&&!distinctNames(options)&&<p className="tv-error" role="alert">Use distinct option names.</p>}
 {editNotice}{footer('Choose criteria',2,!validDecision)}</>}
 {step===2&&<><h2 ref={heading} tabIndex={-1}>Choose criteria</h2><p className="tv-description">What matters for this decision? Name two to six distinct and meaningful criteria. Avoid double-counting closely related values.</p><Callout>Define each criterion so a higher rating always means a better outcome. Use “affordability” instead of “cost”, for example.</Callout>
 <div className="tv-fields">{criteria.map((c,i)=><div className="tv-field-row" key={c.id}><label htmlFor={c.id}>Criterion {i+1}</label><input id={c.id} value={c.name} maxLength={100} onChange={e=>updateCriterion(c.id,e.target.value)} placeholder={i===0?'e.g. Affordability':'e.g. Quality'}/>{criteria.length>2&&<button className="tv-icon" aria-label={'Remove criterion '+(i+1)} onClick={()=>removeCriterion(c.id)}><X size={18}/></button>}</div>)}</div>
 {criteria.length<6&&<button className={secondary+' tv-add'} onClick={addCriterion}><Plus size={16}/> Add criterion</button>}
 {criteria.every(c=>c.name.trim())&&!validCriteria&&<p className="tv-error" role="alert">Use distinct criterion names.</p>}
 {editNotice}{footer('Assign weights',3,!validCriteria)}</>}
 {step===3&&<><h2 ref={heading} tabIndex={-1}>Assign weights</h2><p className="tv-description">Allocate 100% across your criteria. Consider how much a move from a poor to an excellent outcome on each criterion matters relative to the others. Other weights adjust proportionally as you move a slider.</p>
 <WeightControls criteria={criteria} onChange={weight}/><button className={secondary+' tv-add'} onClick={()=>{const w=allocatePercentages(criteria.map(()=>1));setCriteria(p=>p.map((c,i)=>({...c,weight:w[i]})));setScenario(null)}}><RefreshCw size={16}/> Equal weights</button><p className="tv-hint">A 0% criterion does not contribute to the ranking, but can still be explored later.</p>
 {footer('Score options',4)}</>}
 {step===4&&<><h2 ref={heading} tabIndex={-1}>Score the alternatives</h2><p className="tv-description">Rate every alternative from 1 (very poor) to 10 (excellent) for each criterion. Use comparable evidence and scale anchors, not your overall preference.</p>
 <div className="tv-scale"><span><strong>1</strong> Very poor</span><span><strong>5</strong> Moderate</span><span><strong>10</strong> Excellent</span></div>
 <div className="tv-row tv-rating-top"><span role="status">{completed} of {required} ratings complete</span><button className={secondary} aria-pressed={showTotals} onClick={()=>setShowTotals(v=>!v)}>{showTotals?'Hide weighted scores':'Show weighted scores'}</button></div><p className="tv-hint">Totals are hidden by default to reduce anchoring. Use scoring help to reflect on uncertain ratings.</p>
 <div className="tv-score-grid">{criteria.map((c,i)=><section key={c.id} className="tv-score-card"><h3><span className="tv-swatch" style={{background:COLORS[i]}}/>{c.name}<span className="tv-muted">{c.weight}%</span></h3>{options.map(o=><div className="tv-score-row" key={o.id}><label htmlFor={o.id+'-'+c.id}>{o.name}</label><input id={o.id+'-'+c.id} type="number" inputMode="numeric" min={1} max={10} step={1} aria-label={o.name+': '+c.name+' score'} aria-invalid={scores[o.id]?.[c.id]!==undefined&&!validScore(scores[o.id][c.id])} value={scores[o.id]?.[c.id]??''} onChange={e=>rate(o.id,c.id,e.target.value)} placeholder="—"/><button className="tv-icon tv-help" aria-label={'Help scoring '+o.name+' on '+c.name} title="Reflect on this rating" onClick={()=>setCell({oid:o.id,cid:c.id})}><Sparkles size={17}/></button></div>)}</section>)}</div>
 {showTotals&&<div className="tv-section"><h3>Preview weighted totals</h3>{options.map(o=><div className="tv-row tv-mini" key={o.id}><span>{o.name}</span><strong>{completeRow(criteria,scores[o.id])?exactScore(weightedResult(criteria,scores[o.id])!.points)+'/10':'Incomplete'}</strong></div>)}</div>}
 {completed!==required&&<p className="tv-hint">Enter a whole number from 1 to 10 in every cell to reveal results.</p>}{footer('Explore tradeoffs',5,!canResults)}</>}
 {step===5&&canResults&&<><h2 ref={heading} tabIndex={-1}>Explore your tradeoffs</h2><p className="tv-description">The ranking reflects your ratings and weights, not an objective recommendation. Explore alternatives before recording your judgment.</p>
 <div className="tv-dashboard"><div className="tv-dashboard-left"> <section className="tv-leader"><span>{leads.length>1?'Joint leaders':'Highest weighted score'} · {scenarioChanged?'Exploration weights':'Baseline weights'}</span><h3>{join(leads.map(r=>r.name))}</h3><div className="tv-leader-score">{exactScore(results[0].points)} <small>/ 10</small></div>{leads.length===1&&<p>Leads {results[1].name} by {exactScore(results[0].points-results[1].points)} points.</p>}{leads.length>1&&<p>These alternatives have exactly equal weighted scores under the current assumptions.</p>}</section>
 <section className="tv-section"><h3>Weighted score breakdown</h3><p className="tv-hint">Each colored segment is a criterion’s contribution: rating × weight. The full scale is 10 points.</p>
 <div className="tv-bars">{results.map(r=><div key={r.id}><div className="tv-row tv-bar-head"><strong>{r.name}</strong><span>{exactScore(r.points)}/10</span></div><div className="tv-bar-track" aria-label={r.name+' weighted score '+exactScore(r.points)}>{activeCriteria.map((c,i)=><div key={c.id} title={c.name+': '+r.breakdown[c.id].toFixed(2)} style={{width:(r.breakdown[c.id]*10)+'%',background:COLORS[i]}}/>)}</div></div>)}</div>
 <div className="tv-bar-axis"><span>0</span><span>5</span><span>10</span></div><div className="tv-legend">{activeCriteria.map((c,i)=><span key={c.id}><i className="tv-swatch" style={{background:COLORS[i]}}/>{c.name} ({c.weight}%)</span>)}</div>
 <details className="tv-details"><summary>View exact contributions</summary>{results.map(r=><div className="tv-contribution" key={r.id}><strong>{r.name}</strong>{activeCriteria.map(c=><div className="tv-row" key={c.id}><span>{c.name}</span><span>{r.breakdown[c.id].toFixed(2)}</span></div>)}</div>)}</details></section>
</div> <section className="tv-sensitivity"><h3><SlidersHorizontal size={19}/> Sensitivity analysis</h3><p className="tv-hint">Adjust exploratory weights without changing your original baseline. The rankings and tradeoffs update immediately.</p>
 <div className="tv-scenario-status"><Note label="Baseline leader">{join(baseResults.filter(r=>r.points===baseResults[0].points).map(r=>r.name))}</Note><Note label="Exploration leader">{join(leads.map(r=>r.name))}</Note></div>
 {scenarioChanged&&<div className="tv-callout"><Info size={17}/><div>{changedLeader?'The leading option or tie has changed.':'The leading option or tie is unchanged.'} The original weights are preserved.</div></div>}
 <WeightControls criteria={activeCriteria} onChange={setScenarioWeight}/><div className="tv-actions"><button className={secondary} disabled={!scenarioChanged} onClick={()=>setScenario(null)}><RefreshCw size={16}/> Restore baseline</button><button className={secondary} disabled={!scenarioChanged} onClick={()=>{setCriteria(activeCriteria.map(c=>({...c})));setScenario(null)}}>Adopt explored weights</button></div>
</section></div>
 {leads.length===1&&<section className="tv-section"><h3>What you gain and give up</h3><p className="tv-hint">Comparing {results[0].name} with {results[1].name}.</p><div className="tv-differences">{activeCriteria.map(c=>{const d=scores[results[0].id][c.id]-scores[results[1].id][c.id],impact=d*c.weight/100;return <div key={c.id}><span>{c.name}</span><span className={d>0?'tv-positive':d<0?'tv-negative':'tv-muted'}>{d>0?'+':''}{d} rating</span><small>{impact>0?'+':''}{impact.toFixed(2)} weighted pts</small></div>})}</div><p className="tv-hint">A negative rating difference is a sacrifice, even if its current weight is zero.</p></section>}
 <section className="tv-section"><h3>How close is a change in the lead?</h3><p className="tv-hint">Nearest whole-percentage adjustment from the current weights that changes the leading option or tie, with other weights redistributed by the same slider rule. Ratings stay fixed. This is not a probability or global robustness test.</p>
 <div className="tv-thresholds">{changes.map(({c,change})=><div key={c.id}><strong>{c.name}</strong>{change?change.map(z=><span key={z.weight}>{c.weight}% → {z.weight}% ({z.delta>0?'+':''}{z.delta} pp): {join(z.leaders)}</span>):<span>No lead change within 0–100%</span>}</div>)}</div>
 </section>
 <Landscape key={criteria.map(c=>c.id).join(',')} options={options} criteria={criteria} scores={scores}/>
 <section className="tv-section"><h3>Your decision record</h3><p className="tv-hint">Scores inform rather than dictate your decision. Record your choice or defer until you have better evidence.</p>
 <label className="tv-label" htmlFor="choice">Your current judgment</label><select id="choice" value={chosen} onChange={e=>{setChosen(e.target.value);setRecordKey(rankKey)}}><option value="">Choose an alternative or defer</option>{options.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}<option value="defer">Defer pending evidence</option></select>
 <label className="tv-label" htmlFor="reason">Why?</label><textarea id="reason" rows={3} maxLength={1200} value={reason} onChange={e=>{setReason(e.target.value);setRecordKey(rankKey)}} placeholder="What tradeoff are you accepting? Why is it worthwhile?"/>
 <label className="tv-label" htmlFor="evidence">Evidence or next action (optional)</label><textarea id="evidence" rows={2} maxLength={800} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="What would change your mind?"/>
 {chosen&&reason.trim()&&recordKey!==rankKey&&<Callout>Inputs or exploratory weights changed. Update your reasoning or <button className="tv-inline" onClick={()=>setRecordKey(rankKey)}>confirm this judgment still stands</button>.</Callout>}
 </section>
 <div className="tv-print"><h3>Decision inputs and record</h3><Note label="Decision">{decision}</Note><Note label="Scenario">{demo?'Fictional example':'User-entered decision'}</Note><h4>Ratings and baseline / explored weights</h4>{criteria.map((c,i)=><div className="tv-contribution" key={c.id}><strong>{c.name} · {c.weight}% baseline / {activeCriteria[i].weight}% explored</strong>{options.map(o=><div className="tv-row" key={o.id}><span>{o.name}</span><span>{scores[o.id][c.id]}/10</span></div>)}</div>)}<Note label="Judgment">{chosen==='defer'?'Defer pending evidence':options.find(o=>o.id===chosen)?.name}</Note><Note label="Reasoning">{reason}</Note><Note label="Evidence / next action">{evidence||'Not recorded'}</Note></div>
 <footer className="tv-footer"><button className={secondary} onClick={()=>go(4)}><ChevronLeft size={17}/> Previous</button><div className="tv-actions"><button className={secondary} onClick={reset}><RefreshCw size={16}/> New session</button><button className={primary} disabled={!validRecord} onClick={()=>window.print()}><Printer size={17}/> Print / save record</button></div></footer>
 </>}
 </main></div>}
 {cell&&<ScoreHelp key={cell.oid+cell.cid} cell={cell} decision={decision} options={options} criteria={criteria} demo={demo} onClose={()=>setCell(null)} onApply={n=>{rate(cell.oid,cell.cid,n);setCell(null)}}/>}
 </div>
}
