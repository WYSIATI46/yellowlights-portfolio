import React, {useEffect, useState} from 'react';
import {ArrowRight, ArrowLeft, ArrowUp, ArrowDown, BrainCircuit, User, Users, AlertTriangle, CheckCircle2, Download, Plus, X, Printer} from 'lucide-react';
import {scanWorkflow, makePilotPlan, formatPilotPlaybook, createExample} from './pilotPlan.mjs';

type Role = 'human' | 'ai' | 'hybrid';
type Domain = Role | 'unassigned';
type Capability = {id:string; text:string; domain:Domain};
type WorkflowNode = {id:string; type:Role; action:string};
type Risk = {id:string; nodeId:string; type:string; description:string; defaultMitigation:string; mitigationOptions:string[]};
type Brief = {taskName:string; stakes:number; reversibility:number; frequency:number; capabilities:Capability[]; workflow:WorkflowNode[]; owner:string; reviewer:string; success:string; stop:string};

const STAGES = ['Task definition','Capability mapping','Workflow composition','Risk & bias scan','Pilot validation','Playbook'];
const ROLE_LABEL:Record<Domain,string> = {human:'Human',ai:'AI',hybrid:'Joint',unassigned:'Unassigned'};
const ROLES:Role[] = ['human','ai','hybrid'];
const TEMPLATES:Record<string,{title:string;description:string;nodes:WorkflowNode[]}> = {
  supervisor:{title:'Supervisor',description:'AI proposes; human reviews and decides.',nodes:[{id:'s1',type:'ai',action:'Generate options from available evidence'},{id:'s2',type:'human',action:'Verify evidence, review options and make the final decision'}]},
  challenger:{title:'Challenger',description:'Human drafts; AI challenges; human decides.',nodes:[{id:'c1',type:'human',action:'Record an independent preliminary decision and rationale'},{id:'c2',type:'ai',action:'Challenge assumptions and identify missing evidence'},{id:'c3',type:'human',action:'Resolve critiques and make the final decision'}]},
  referee:{title:'Referee',description:'Independent assessments, then joint review.',nodes:[{id:'r1',type:'ai',action:'Produce an assessment without seeing the human judgment'},{id:'r2',type:'human',action:'Record an independent assessment without seeing the AI output'},{id:'r3',type:'hybrid',action:'Compare outputs and resolve discrepancies'},{id:'r4',type:'human',action:'Authorized reviewer approves or escalates the decision'}]},
};
const defaultBrief = ():Brief => ({
  taskName:'', stakes:50, reversibility:50, frequency:50,
  capabilities:['Recognize patterns in data','Weigh ethical and value tradeoffs','Search and synthesize evidence','Apply domain expertise','Check consistency across cases','Interpret contextual nuance'].map((text,i)=>({id:'cap'+i,text,domain:'unassigned'})),
  workflow:TEMPLATES.supervisor.nodes.map(n=>({...n})), owner:'',reviewer:'',success:'',stop:''
});
const roleIcon = (role:Domain) => role==='ai'?<BrainCircuit size={17}/>:role==='hybrid'?<Users size={17}/>:role==='human'?<User size={17}/>:null;
function RoleTag({role}:{role:Domain}) {return <span className={'role-tag '+role}>{roleIcon(role)} {ROLE_LABEL[role]}</span>;}

export default function App(){
  const [step,setStep]=useState(-1);
  const [example,setExample]=useState(false);
  const [brief,setBrief]=useState<Brief>(defaultBrief);
  const [scanned,setScanned]=useState(false);
  const [mitigations,setMitigations]=useState<Record<string,string>>({});
  const [activeRisk,setActiveRisk]=useState<string|null>(null);
  const [custom,setCustom]=useState('');
  const [selected,setSelected]=useState('');
  const [template,setTemplate]=useState('supervisor');
  const [notice,setNotice]=useState('');
  const [confirmTemplate,setConfirmTemplate]=useState<string|null>(null);
  const risks:Risk[]=scanned?scanWorkflow(brief.workflow):[];
  const plan=makePilotPlan({...brief,risks,appliedMitigations:mitigations,example});
  const update=(patch:Partial<Brief>)=>setBrief(b=>({...b,...patch}));
  const start=(fictional:boolean)=>{
    setExample(fictional);setBrief(fictional?createExample():defaultBrief());setTemplate(fictional?'':'supervisor');
    setScanned(false);setMitigations({});setActiveRisk(null);setConfirmTemplate(null);setNotice('');setStep(0);
  };
  useEffect(()=>{window.scrollTo(0,0);setNotice('');setActiveRisk(null);setConfirmTemplate(null);},[step]);
  const changeWorkflow=(workflow:WorkflowNode[],key='')=>{
    update({workflow});setScanned(false);setMitigations({});setTemplate(key);setConfirmTemplate(null);
  };
  const changeCapability=(id:string,patch:Partial<Capability>)=>update({capabilities:brief.capabilities.map(c=>c.id===id?{...c,...patch}:c)});
  const changeNode=(id:string,patch:Partial<WorkflowNode>)=>changeWorkflow(brief.workflow.map(n=>n.id===id?{...n,...patch}:n));
  const reorder=(i:number,delta:number)=>{const j=i+delta;if(j<0||j>=brief.workflow.length)return;const next=[...brief.workflow];[next[i],next[j]]=[next[j],next[i]];changeWorkflow(next);};
  const risk=risks.find(r=>r.id===activeRisk);
  const openRisk=(r:Risk)=>{const value=mitigations[r.id]||r.defaultMitigation;setActiveRisk(r.id);setSelected(r.mitigationOptions.includes(value)?value:'custom');setCustom(r.mitigationOptions.includes(value)?'':value);};
  const saveRisk=()=>{if(!risk)return;const value=(selected==='custom'?custom:selected).trim();if(!value)return;setMitigations(m=>({...m,[risk.id]:value}));setActiveRisk(null);};
  const download=()=>{const url=URL.createObjectURL(new Blob([formatPilotPlaybook(plan)],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='centaur-pilot-playbook.txt';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Playbook download requested.');};
  const ready=step===0?!!brief.taskName.trim():step===1?brief.capabilities.length>0&&brief.capabilities.every(c=>c.text.trim()):step===2?brief.workflow.length>0&&brief.workflow.every(n=>n.action.trim()):step===3?scanned:step===4?[brief.owner,brief.reviewer,brief.success,brief.stop].every(v=>v.trim()):false;
  const actionLabels=['Map capabilities','Compose workflow','Review risks','Plan pilot','Generate playbook'];
  const currentStats=ROLES.map(role=>({role,count:brief.capabilities.filter(c=>c.domain===role).length}));
  const changeTask=(taskName:string)=>update({taskName});
  if(step<0)return <main className="welcome"><div className="welcome-brand"><BrainCircuit size={28}/> Centaur Decision Composer</div><section className="welcome-card">
    <h1>Design a better human–AI decision process.</h1><p className="lead">Decide what humans should own, where AI can help, and how to test the collaboration before relying on it.</p>
    <div className="intro-grid">{[['Map responsibilities','Identify work for humans, AI, or both.'],['Compose & stress-test','Sequence the work and plan safeguards against cognitive risks.'],['Validate','Compare human-only, AI-only and joint approaches in a controlled pilot.']].map(([title,desc])=><div key={title}><h3>{title}</h3><p>{desc}</p></div>)}</div>
    <p className="muted">You'll leave with a proposed pilot playbook, not a simulated performance score.</p>
    <div className="actions"><button className="primary" onClick={()=>start(false)}>Start your own workflow <ArrowRight size={17}/></button><button className="secondary" onClick={()=>start(true)}>Try fictional example</button></div>
  </section></main>;

  return <div className="app">
    <header className="topbar"><div className="topbar-inner"><div className="brand"><BrainCircuit size={21}/><span>Centaur Decision Composer</span></div><div className="stage-label">Stage {step+1} of {STAGES.length} <strong>{STAGES[step]}</strong></div></div><div className="progress"><div style={{width:((step+1)/STAGES.length*100)+'%'}}/></div></header>
    <div className="work-area">
      <main className="stage-content" key={step}>
        {example&&<div className="example-note"><strong>Fictional example</strong> · Example inputs are editable. Advance through each stage to build the playbook.</div>}
        {step===0&&<>
          <StageTitle title="Define the judgment task" desc="Choose a recurring decision where human judgment and AI assistance might complement each other."/>
          <section className="panel stack"><label className="field">Decision task<textarea rows={3} value={brief.taskName} onChange={e=>changeTask(e.target.value)} placeholder="e.g., Prioritize incoming analytics requests for the weekly planning meeting"/></label>
            <p className="muted">Rate the context using your own judgment. These are descriptive ratings, not measured probabilities.</p>
            <Slider label="Stakes" value={brief.stakes} low="Routine / low impact" high="Severe consequences" onChange={stakes=>update({stakes})}/>
            <Slider label="Difficulty of reversal" value={brief.reversibility} low="Easy to undo" high="Nearly irreversible" onChange={reversibility=>update({reversibility})}/>
            <Slider label="Frequency" value={brief.frequency} low="Rarely" high="Very frequently" onChange={frequency=>update({frequency})}/>
          </section>
        </>}
        {step===1&&<>
          <StageTitle title="Map responsibilities" desc="Edit these starting capabilities to fit your task, then choose who should own each one. Joint means both contribute, not that accountability is shared."/>
          <section className="panel stack">
            {brief.capabilities.map((c,i)=><div className="cap-row" key={c.id}><div className="cap-input"><input aria-label={'Capability '+(i+1)} value={c.text} placeholder="Describe a capability" onChange={e=>changeCapability(c.id,{text:e.target.value})}/><button className="icon-button" aria-label={'Remove capability '+(i+1)} onClick={()=>update({capabilities:brief.capabilities.filter(x=>x.id!==c.id)})}><X size={16}/></button></div>
              <div className="role-options" role="group" aria-label={'Responsibility for capability '+(i+1)}>{([...ROLES,'unassigned'] as Domain[]).map(role=><button key={role} aria-pressed={c.domain===role} className={'role-choice '+role+(c.domain===role?' selected':'')} onClick={()=>changeCapability(c.id,{domain:role})}>{ROLE_LABEL[role]}</button>)}</div></div>)}
            <button className="secondary fit" onClick={()=>update({capabilities:[...brief.capabilities,{id:crypto.randomUUID(),text:'',domain:'unassigned'}]})}><Plus size={16}/> Add capability</button>
            {plan.counts.unassigned>0&&<p className="muted">{plan.counts.unassigned} unassigned. You can continue, but resolve these responsibilities before the pilot.</p>}
          </section>
        </>}
        {step===2&&<>
          <StageTitle title="Compose the workflow" desc="Put actions in the order they should happen. Assign an actor to each step and edit the action to match your task."/>
          <div className="template-grid">{Object.entries(TEMPLATES).map(([key,t])=><button key={key} aria-pressed={template===key} className={'template '+(template===key?'chosen':'')} onClick={()=>{if(template!==key)setConfirmTemplate(key);}}><strong>{t.title}</strong><span>{t.description}</span></button>)}</div>
          {confirmTemplate&&<div className="warning stack" role="alert"><p>Replace the current workflow with the {TEMPLATES[confirmTemplate].title} template? Existing workflow edits and safeguards will be cleared.</p><div className="actions"><button className="primary" onClick={()=>changeWorkflow(TEMPLATES[confirmTemplate].nodes.map(n=>({...n})),confirmTemplate)}>Replace workflow</button><button className="secondary" onClick={()=>setConfirmTemplate(null)}>Cancel</button></div></div>}
          <div className="workflow-list">{brief.workflow.map((n,i)=><div className="workflow-item" key={n.id}><div className="sequence"><span>{i+1}</span>{i<brief.workflow.length-1&&<div/>}</div><section className={'node panel '+n.type}><div className="node-top"><RoleTag role={n.type}/><div className="node-tools"><button className="icon-button" aria-label={'Move step '+(i+1)+' up'} disabled={i===0} onClick={()=>reorder(i,-1)}><ArrowUp size={16}/></button><button className="icon-button" aria-label={'Move step '+(i+1)+' down'} disabled={i===brief.workflow.length-1} onClick={()=>reorder(i,1)}><ArrowDown size={16}/></button><button className="icon-button" aria-label={'Remove step '+(i+1)} onClick={()=>changeWorkflow(brief.workflow.filter(x=>x.id!==n.id))}><X size={16}/></button></div></div><label className="field node-action">Action<textarea aria-label={'Step '+(i+1)+' action'} rows={2} value={n.action} onChange={e=>changeNode(n.id,{action:e.target.value})} placeholder="Describe the action"/></label><label className="node-role">Responsible actor<select aria-label={'Step '+(i+1)+' actor'} value={n.type} onChange={e=>changeNode(n.id,{type:e.target.value as Role})}>{ROLES.map(role=><option key={role} value={role}>{ROLE_LABEL[role]}</option>)}</select></label></section></div>)}</div>
          <div className="actions">{ROLES.map(role=><button className="secondary" key={role} onClick={()=>changeWorkflow([...brief.workflow,{id:crypto.randomUUID(),type:role,action:''}])}><Plus size={15}/> Add {ROLE_LABEL[role].toLowerCase()} step</button>)}</div>
          {!ready&&<p className="muted">Include at least one step and describe every action.</p>}
          {brief.workflow.at(-1)?.type==='ai'&&<div className="warning"><AlertTriangle size={17}/> The workflow ends with AI. Define human approval or escalation before consequential actions.</div>}
        </>}
        {step===3&&<>
          <StageTitle title="Review risks and safeguards" desc="Run a rule-based diagnostic on the order of work. Choose a safeguard for each relevant flag, or leave it open for the pilot owner."/>
          <section className="panel stack"><div className="section-heading"><h3>Workflow under review</h3>{!scanned?<button className="primary" onClick={()=>setScanned(true)}>Run diagnostics <ArrowRight size={16}/></button>:<span className="status"><CheckCircle2 size={17}/> Scan complete</span>}</div>
            {brief.workflow.map((n,i)=><div className="mini-step" key={n.id}><strong>{i+1}</strong><RoleTag role={n.type}/><span>{n.action}</span></div>)}
          </section>
          {scanned&&<section className="panel stack" aria-live="polite"><div className="section-heading"><h3>Diagnostic report</h3><span>{plan.counts.planned} of {risks.length} safeguards planned</span></div>
            {risks.length===0?<p className="warning">No rule-based flags. This limited scan cannot establish safety or effectiveness.</p>:risks.map(r=><div key={r.id} className={'risk-card '+(mitigations[r.id]?'planned':'')}><div className="section-heading"><h4><AlertTriangle size={18}/>{r.type}</h4><span className="muted">{r.nodeId==='global'?'Workflow-wide':'Step '+(brief.workflow.findIndex(n=>n.id===r.nodeId)+1)}</span></div><p>{r.description}</p>{mitigations[r.id]&&<p className="planned-copy"><strong>Planned safeguard:</strong> {mitigations[r.id]}</p>}
              {activeRisk===r.id?<div className="risk-form"><fieldset><legend>Choose a safeguard</legend>{r.mitigationOptions.map(option=><label key={option} className="radio-label"><input type="radio" name={'mitigation-'+r.id} checked={selected===option} onChange={()=>setSelected(option)}/>{option}</label>)}<label className="radio-label"><input type="radio" name={'mitigation-'+r.id} checked={selected==='custom'} onChange={()=>setSelected('custom')}/>Custom safeguard</label></fieldset>{selected==='custom'&&<label className="field">Custom safeguard<textarea value={custom} onChange={e=>setCustom(e.target.value)} rows={3}/></label>}<div className="actions"><button className="primary" disabled={selected==='custom'&&!custom.trim()} onClick={saveRisk}>Save planned safeguard</button><button className="secondary" onClick={()=>setActiveRisk(null)}>Cancel</button>{mitigations[r.id]&&<button className="secondary" onClick={()=>{setMitigations(m=>{const next={...m};delete next[r.id];return next;});setActiveRisk(null);}}>Clear safeguard</button>}</div></div>:<button className="secondary fit" onClick={()=>openRisk(r)}>{mitigations[r.id]?'Edit safeguard':'Plan safeguard'}</button>}
            </div>)}
            <p className="muted">Safeguards are proposals, not proven protections. Unplanned flags remain visible in the playbook.</p>
          </section>}
        </>}
        {step===4&&<>
          <StageTitle title="Design the pilot" desc="Test the proposed collaboration against independent baselines before scaling it. Agree on the evidence and stopping conditions first."/>
          <section className="panel stack"><h3>Compare three approaches</h3><div className="comparison">{[['Human only','Current human process'],['AI only','AI output on shadow cases'],['Proposed workflow','Your designed collaboration']].map(([title,desc])=><div key={title}><strong>{title}</strong><p>{desc}</p><span>Not yet tested</span></div>)}</div>
          {!(plan.counts.hybrid||(plan.counts.human&&plan.counts.ai))&&<p className="warning">Your proposed workflow uses only one actor type. Revisit it if you intend to test human–AI collaboration.</p>}
          <ol className="pilot-steps">{plan.approach.map((s:string)=><li key={s}>{s}</li>)}</ol></section>
          <section className="panel stack"><h3>Accountability and decision criteria</h3><div className="two-col"><label className="field">Accountable human owner<input value={brief.owner} onChange={e=>update({owner:e.target.value})} placeholder="e.g., Analytics operations manager"/></label><label className="field">Independent pilot reviewer<input value={brief.reviewer} onChange={e=>update({reviewer:e.target.value})} placeholder="e.g., BI quality lead"/></label></div>
            <label className="field">Success criteria<textarea rows={4} value={brief.success} onChange={e=>update({success:e.target.value})} placeholder="e.g., Match or improve blinded quality ratings; reduce median review time by 20%; no increase in critical errors."/></label>
            <label className="field">Stop or escalation criteria<textarea rows={4} value={brief.stop} onChange={e=>update({stop:e.target.value})} placeholder="e.g., Stop after an unauthorized data exposure or uncorrected critical error."/></label>
          </section>
        </>}
        {step===5&&<article className="panel report stack">
          <div className="section-heading"><div><div className="eyebrow">Proposed pilot playbook{example?' · Fictional example':''}</div><h1>{brief.taskName}</h1></div><div className="actions no-print"><button className="secondary" onClick={download}><Download size={16}/> Download text</button><button className="primary" onClick={()=>window.print()}><Printer size={16}/> Print / PDF</button></div></div>
          <p className="muted">Planning document only. No performance data or validation results yet.</p>
          {notice&&<p role="status" className="muted no-print">{notice}</p>}
          <section><h3>Decision context</h3><div className="report-ratings">{[['Stakes',brief.stakes],['Difficulty of reversal',brief.reversibility],['Frequency',brief.frequency]].map(([label,v])=><div key={label}><span>{label}</span><strong>{v}/100</strong></div>)}</div><p className="muted">Subjective ratings, not probabilities.</p></section>
          <section><h3>Responsibility map</h3>{brief.capabilities.map(c=><div className="report-row" key={c.id}><span>{c.text}</span><RoleTag role={c.domain}/></div>)}</section>
          <section><h3>Proposed workflow</h3>{brief.workflow.map((n,i)=><div className="mini-step" key={n.id}><strong>{i+1}</strong><RoleTag role={n.type}/><span>{n.action}</span></div>)}</section>
          <section><h3>Risk review & safeguards</h3>{plan.risks.length?plan.risks.map((r:any,i:number)=><div className="report-risk" key={i}><strong>{r.type}</strong><p>{r.description}</p><p><strong>{r.planned?'Planned safeguard: ':'Suggested safeguard (not yet selected): '}</strong>{r.mitigation}</p></div>):<p>No flags from the limited rule set. Further review required.</p>}</section>
          <section><h3>Pilot validation</h3><ol className="pilot-steps">{plan.approach.map((s:string)=><li key={s}>{s}</li>)}</ol><dl className="criteria"><dt>Accountable human owner</dt><dd>{brief.owner}</dd><dt>Independent pilot reviewer</dt><dd>{brief.reviewer}</dd><dt>Success criteria</dt><dd>{brief.success}</dd><dt>Stop or escalation criteria</dt><dd>{brief.stop}</dd></dl><p className="muted">Confirm data permissions and document observed results before rollout.</p></section>
        </article>}
      </main>
      {step!==5&&<aside className="summary panel"><h3>Decision brief</h3>{brief.taskName.trim()?<p className="summary-task">{brief.taskName}</p>:<p className="muted">Define your task to begin.</p>}
        {step>=1&&<section><h4>Responsibility map</h4><div className="allocation">{currentStats.map(({role,count})=><div key={role}><RoleTag role={role}/><strong>{count}</strong></div>)}<div><RoleTag role="unassigned"/><strong>{plan.counts.unassigned}</strong></div></div></section>}
        {step>=2&&<section><h4>Workflow</h4><div className="allocation">{ROLES.map(role=><div key={role}><RoleTag role={role}/><strong>{brief.workflow.filter(n=>n.type===role).length}</strong></div>)}</div></section>}
        {step>=3&&<section><h4>Risk review</h4><p>{scanned?risks.length+' flags · '+plan.counts.planned+' safeguards planned':'Diagnostics not yet run'}</p></section>}
        {step>=4&&<section><h4>Pilot status</h4><p>Not yet tested</p></section>}
      </aside>}
    </div>
    <footer className="footer no-print"><div className="footer-inner"><button className="secondary" onClick={()=>setStep(s=>s-1)} disabled={step===0}><ArrowLeft size={16}/> Previous</button>{step===5?<button className="primary" onClick={()=>setStep(-1)}>Start another workflow <ArrowRight size={16}/></button>:<button className="primary" disabled={!ready} onClick={()=>{if(ready)setStep(s=>s+1);}}>{actionLabels[step]} <ArrowRight size={16}/></button>}</div></footer>
  </div>;
}
function StageTitle({title,desc}:{title:string;desc:string}){return <div className="stage-title"><h1>{title}</h1><p>{desc}</p></div>;}
function Slider({label,value,low,high,onChange}:{label:string;value:number;low:string;high:string;onChange:(n:number)=>void}){return <div className="slider"><label><span>{label}</span><strong>{value}/100</strong><input aria-label={label} type="range" min={0} max={100} value={value} onChange={e=>onChange(Number(e.target.value))}/></label><div><span>{low}</span><span>{high}</span></div></div>;}
