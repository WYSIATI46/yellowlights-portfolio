import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, CheckCircle2, Circle, CircleDot, Info, Loader2, Printer, Search, Lightbulb } from 'lucide-react';
import { generateReferenceClasses, type ReferenceClass } from './lib/ai';
import { probability, observedSample, weightedForecast, formatPercent, percentagePointChange, contextKey, classKey } from './forecastModel.mjs';
type Chosen = ReferenceClass & {
    origin: 'manual' | 'AI suggestion';
};
const STAGES = ['Define the forecast', 'Choose a reference class', 'Record the evidence', 'Assess the differences', 'Compare forecasts', 'Forecast record'];
const EXAMPLE = { plan: 'A fictional regional logistics team is introducing a new delivery process.', success: 'Reach at least 95% on-time deliveries.', horizon: 'Six months after rollout', initial: '80', title: 'Comparable regional logistics teams introducing delivery-process improvements', successes: '12', total: '30', source: 'Fictional practice dataset: 12 of 30 comparable teams reached 95% on-time deliveries within six months. No real-world claim is made.', limitations: 'The practice data are synthetic; a real dataset would require matching inclusion criteria, dates and definitions.', better: 'A tested routing system may improve delivery reliability.', worse: 'The team has limited experience with the new process.' };
const primary = 'br-button br-primary', secondary = 'br-button br-secondary';
function Field({ label, value, onChange, placeholder, max = 600, rows = 3, optional = false, help }: {
    label: string;
    value: string;
    onChange: (s: string) => void;
    placeholder?: string;
    max?: number;
    rows?: number;
    optional?: boolean;
    help?: string;
}) {
    const id = React.useId();
    return <div className="br-field">
    <label htmlFor={id}>
    {label}
    {optional && <span className="br-optional"> (optional)</span>}
    </label>
    {help && <p id={id + '-help'} className="br-hint">{help}</p>}
    <textarea id={id} aria-describedby={help ? id + '-help' : undefined} aria-required={!optional} value={value} onChange={e => onChange(e.target.value)} rows={rows} maxLength={max} placeholder={placeholder}/>
    {value.length >= max * .85 && <small>{value.length}/{max}</small>}
    </div>;
}
function Note({ label, value }: {
    label: string;
    value: React.ReactNode;
}) {
    return <div className="br-note">
    <span>{label}</span>
    <p>{value || 'Not recorded'}</p>
    </div>;
}
function Compare({ initial, rate, adjusted }: {
    initial: number | null;
    rate: number | null;
    adjusted?: number | null;
}) {
    const rows = [{ label: 'Initial estimate', value: initial, tone: 'inside' }, { label: 'Observed rate', value: rate, tone: 'outside' }, ...(adjusted == null ? [] : [{ label: 'Illustrative blend', value: adjusted, tone: 'blend' }])];
    return <figure className="br-compare" aria-label="Probability comparison on a shared zero to one hundred percent scale">
    <figcaption>Forecast comparison</figcaption>
    <div className="br-axis">
    <span>0%</span>
    <span>25%</span>
    <span>50%</span>
    <span>75%</span>
    <span>100%</span>
    </div>
        {rows.map(r => <div key={r.label} className={'br-chart-row ' + r.tone}>
        <div className="br-chart-label">
        <span>{r.label}</span>
        <strong>{formatPercent(r.value)}</strong>
        </div>
        <div className="br-track" aria-hidden="true">{r.value !== null && <>
            <div className="br-fill" style={{ width: `${r.value}%` }}/>
            <span className="br-marker" style={{ left: `${r.value}%` }}/>
            </>}</div>
        </div>)}
    </figure>;
}
function Next({ children, onClick, disabled = false }: {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
}) {
    return <button className={primary} disabled={disabled} onClick={onClick}>
    {children}
    <ArrowRight size={18}/>
    </button>;
}
function Back({ onClick, disabled = false }: {
    onClick: () => void;
    disabled?: boolean;
}) { return <button className={secondary} disabled={disabled} onClick={onClick}><ChevronLeft size={18}/> Previous</button>; }
export default function App() {
    const [step, setStep] = useState(0), [maxReached, setMaxReached] = useState(0), [demo, setDemo] = useState(false);
    const [plan, setPlan] = useState(''), [success, setSuccess] = useState(''), [horizon, setHorizon] = useState(''), [initialText, setInitialText] = useState('');
    const [committedScope, setCommittedScope] = useState('');
    const [suggestions, setSuggestions] = useState<Chosen[]>([]), [manual, setManual] = useState(''), [choice, setChoice] = useState<'manual' | number>('manual'), [selected, setSelected] = useState<Chosen | null>(null);
    const [busy, setBusy] = useState(false), [error, setError] = useState('');
    const requestLock = useRef(false);
    const [successes, setSuccesses] = useState(''), [total, setTotal] = useState(''), [source, setSource] = useState(''), [limitations, setLimitations] = useState('');
    const [noData, setNoData] = useState(false), [research, setResearch] = useState('');
    const [better, setBetter] = useState(''), [worse, setWorse] = useState(''), [weight, setWeight] = useState(100), [weightReason, setWeightReason] = useState('');
    const [confidence, setConfidence] = useState(''), [nextEvidence, setNextEvidence] = useState('');
    const heading = useRef<HTMLHeadingElement>(null);
    const route = useRef({ cap: 0, step: 0, busy: false, noData: false });
    const requestGeneration = useRef(0);
    const [wide, setWide] = useState(() => window.matchMedia('(min-width: 961px)').matches);
    useEffect(() => { const q = window.matchMedia('(min-width: 961px)'); const fn = () => setWide(q.matches); q.addEventListener('change', fn); return () => q.removeEventListener('change', fn); }, []);
    useEffect(() => {
        window.history.replaceState({ ...window.history.state, brStage: 0 }, '');
        const onPop = (event: PopStateEvent) => {
            const target = event.state?.brStage;
            if (!Number.isInteger(target) || target < 0 || target > 6)
                return;
            const current = route.current;
            // A browser Back can leave an in-flight AI request; ignore its late response.
            if (current.busy && target !== 2) {
                requestGeneration.current++;
                requestLock.current = false;
                setBusy(false);
            }
            const next = Math.min(target, current.cap);
            setStep(current.noData && next > 3 && next < 6 ? 3 : next);
        };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
    useEffect(() => { if (!plan.trim())
        return; const onUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; }; window.addEventListener('beforeunload', onUnload); return () => window.removeEventListener('beforeunload', onUnload); }, [plan]);
    useEffect(() => { if (step > 0) {
        heading.current?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
    } }, [step]);
    const initial = probability(initialText), scope = contextKey(plan, success, horizon), validIntake = Boolean(plan.trim() && success.trim() && horizon.trim() && initial !== null);
    const scopeChanged = Boolean(committedScope && scope !== committedScope), sample = observedSample(successes, total, source), rate = noData ? null : sample?.rate ?? null;
    const adjusted = rate === null || initial === null ? null : weightedForecast(initial, rate, weight);
    const candidate: Chosen | null = choice === 'manual' ? (manual.trim() ? { title: manual.trim(), description: 'User-defined reference class.', origin: 'manual' } : null) : suggestions[choice] ?? null;
    const classChanged = Boolean(selected && candidate && classKey(candidate) !== classKey(selected));
    const validAdjustment = weight === 100 || Boolean(weightReason.trim());
    const classMatches = selected && candidate && classKey(selected) === classKey(candidate);
    const cap = !validIntake || scopeChanged ? 1 : !classMatches ? 2 : noData ? 6 : !sample ? 3 : !validAdjustment ? 4 : 6;
    route.current = { cap: Math.min(maxReached, cap), step, busy, noData };
    function go(target: number) { if (target === step)
        return; window.history.pushState({ ...window.history.state, brStage: target }, ''); setMaxReached(n => Math.max(n, target)); setStep(target); }
    useEffect(() => { setConfidence(''); }, [scope, initial, selected, successes, total, source, limitations, noData, better, worse, weight, weightReason]);
    function clearEvidence() { setSuccesses(''); setTotal(''); setSource(''); setLimitations(''); setNoData(false); setResearch(''); setBetter(''); setWorse(''); setWeight(100); setWeightReason(''); setConfidence(''); setNextEvidence(''); }
    function clearClass() { setSuggestions([]); setManual(''); setChoice('manual'); setSelected(null); setError(''); clearEvidence(); }
    function reset() { setStep(0); setMaxReached(0); window.history.replaceState({ ...window.history.state, brStage: 0 }, ''); setDemo(false); setPlan(''); setSuccess(''); setHorizon(''); setInitialText(''); setCommittedScope(''); clearClass(); }
    function loadExample() { reset(); setDemo(true); setPlan(EXAMPLE.plan); setSuccess(EXAMPLE.success); setHorizon(EXAMPLE.horizon); setInitialText(EXAMPLE.initial); setCommittedScope(contextKey(EXAMPLE.plan, EXAMPLE.success, EXAMPLE.horizon)); setManual(EXAMPLE.title); setSelected({ title: EXAMPLE.title, description: 'User-defined reference class.', origin: 'manual' }); setSuccesses(EXAMPLE.successes); setTotal(EXAMPLE.total); setSource(EXAMPLE.source); setLimitations(EXAMPLE.limitations); setBetter(EXAMPLE.better); setWorse(EXAMPLE.worse); go(1); }
    function commitScope() { if (!validIntake)
        return; if (scopeChanged) {
        clearClass();
        setMaxReached(1);
    } setCommittedScope(scope); go(2); }
    async function suggest() { if (requestLock.current || !validIntake)
        return; requestLock.current = true; const gen = ++requestGeneration.current; setBusy(true); setError(''); try {
        const result = await generateReferenceClasses(`Situation: ${plan.trim()}\nSuccess: ${success.trim()}\nTime horizon: ${horizon.trim()}`);
        if (gen !== requestGeneration.current)
            return;
        setSuggestions(result.map(c => ({ ...c, origin: 'AI suggestion' })));
        setChoice('manual');
    }
    catch (e) {
        if (gen === requestGeneration.current)
            setError(e instanceof Error ? e.message : 'AI suggestions unavailable. Define your own reference class.');
    }
    finally {
        if (gen === requestGeneration.current) {
            requestLock.current = false;
            setBusy(false);
        }
    } }
    function commitClass() { if (!candidate)
        return; if (classChanged) {
        clearEvidence();
        setMaxReached(2);
    } setSelected(candidate); go(3); }
    function editEvidence() { setNoData(false); setMaxReached(n => Math.min(n, 3)); }
    function editAdjustment() { setMaxReached(n => Math.min(n, 4)); }
    function useEvidence() { if (!sample)
        return; setNoData(false); if (noData)
        setMaxReached(3); go(4); }
    function recordUnknown() { setNoData(true); go(6); }
    const moveBack = () => go(step === 6 && noData ? 3 : Math.max(0, step - 1));
    const title = step === 0 ? 'Start with what usually happens' : STAGES[step - 1];
    const countIssue = (successes !== '' || total !== '') && (!/^\d+$/.test(successes.trim()) && successes !== '' || !/^\d+$/.test(total.trim()) && total !== '' || total !== '' && Number(total) < 1 || successes !== '' && total !== '' && Number(successes) > Number(total) || [successes, total].some(v => v !== '' && !Number.isSafeInteger(Number(v))));
    return <div className="br-app">

    <header className="br-header">
    <a className="br-gallery" href="/#interactive-artifacts"><ChevronLeft size={17}/> Interactive artifacts</a>
    <h1>Base Rate Finder</h1>
    <div aria-hidden="true"/>
    <p>Start with the outside view. Then account for what makes your situation different.</p>
    </header>

    <div className={step === 0 ? 'br-single' : 'br-layout'}>

        {step > 0 && <aside className="br-sidebar" aria-label="Forecast context">
        <section className="br-side-card br-journey-card">
        <h3>Your journey</h3>
        <ol className="br-journey">{STAGES.map((s, i) => <li key={s}><button type="button" className={i + 1 === step ? 'current' : ''} aria-current={i + 1 === step ? 'step' : undefined} disabled={busy || i + 1 >= step || (noData && (i === 3 || i === 4))} onClick={() => go(i + 1)}>
            {i + 1 === step ? <CircleDot size={17}/> : i + 1 < step && !(noData && i >= 3) ? <CheckCircle2 size={17}/> : <Circle size={17}/>}
            <span>
            {s}
            {noData && (i === 3 || i === 4) && step === 6 ? ' (skipped)' : ''}
            </span>
            </button></li>)}</ol>
        </section>
        <section className="br-side-card br-context-card"><details open={wide}>
        <summary>Forecast context</summary>
        {demo && <p className="br-demo">Fictional practice example</p>}
        <Note label="Situation" value={plan.trim()}/>
        <Note label="Success" value={success.trim()}/>
        <Note label="Time horizon" value={horizon.trim()}/>
        <Note label="Initial estimate" value={initial === null ? 'Not recorded' : formatPercent(initial)}/>
            {step >= 3 && <>
            <Note label="Reference class" value={selected?.title}/>
            {step >= 4 && <Note label="Observed rate" value={rate === null ? 'Unknown' : `${formatPercent(rate)} (${sample?.successes}/${sample?.total})`}/>}
            </>}
        </details></section>
        </aside>}

    <main className="br-main"><article className="br-card" aria-busy={busy}>

        {step > 0 && <div className="br-progress">
        <span>Stage {step} of {STAGES.length}</span>
        <progress aria-label="Forecast journey progress" max={6} value={step}/>
        </div>}

    <h2 ref={heading} tabIndex={-1}>{title}</h2>

        {step === 0 && <>
        <p className="br-intro">We often forecast using the details of our own plan and overlook how similar situations actually turned out. Build a forecast that starts with comparable evidence, rather than an appealing story.</p>
        <div className="br-intro-grid">
        <div>
        <strong>Inside view</strong>
        <p>Define a measurable outcome and record your own estimate before seeing any data.</p>
        </div>
        <div>
        <strong>Outside view</strong>
        <p>Identify comparable cases and calculate the observed success rate, if evidence exists.</p>
        </div>
        <div>
        <strong>Adjustment</strong>
        <p>Compare views, weigh differences and produce a transparent forecast record.</p>
        </div>
        </div>
        <div className="br-callout">
        <Info size={20}/>
        <p>AI can suggest where to look, but cannot retrieve or verify historical rates here. If you have no data, the tool will record what's unknown rather than invent a baseline.</p>
        </div>
        <div className="br-actions">
        <Next onClick={() => go(1)}>{plan.trim() ? 'Resume forecasting' : 'Start forecasting'}</Next>
        <button className={secondary} onClick={() => { if (!plan.trim() || window.confirm('Load the fictional example? Your current forecast will be replaced.'))
            loadExample(); }}><Lightbulb size={17}/> Try a fictional example</button>
        </div>
        <p className="br-hint">No AI is required. Entries are kept in this session. Only the optional AI request transmits the forecast context; you can also save a local PDF.</p>
        </>}

        {step === 1 && <>
        <p className="br-description">Define the event so the outcome can be checked later. Record your first estimate before looking at the outside view.</p>
        <div className="br-fields">
        <Field label="Situation or plan" value={plan} onChange={setPlan} max={1000} placeholder="e.g., We're introducing a new delivery process."/>
        <Field label="What counts as success?" value={success} onChange={setSuccess} max={600} rows={2} placeholder="e.g., Reach 95% on-time deliveries."/>
        <Field label="By when?" value={horizon} onChange={setHorizon} max={300} rows={2} placeholder="e.g., Within six months of rollout."/>
        <div className="br-field">
        <label htmlFor="initial-estimate">Your initial probability of success (%)</label>
        <input id="initial-estimate" type="number" min="0" max="100" step="any" inputMode="decimal" placeholder="0–100" value={initialText} onChange={e => { setInitialText(e.target.value); if (maxReached > 1)
            setMaxReached(1); }}/>
        <p className="br-hint">0% means impossible; 100% means certain. Use your genuine estimate, not a default. {maxReached >= 3 && 'If you revise it after seeing evidence, it is no longer an independent pre-evidence estimate.'}</p>
        {initialText !== '' && initial === null && <p role="alert" className="br-error">Enter a number from 0 to 100.</p>}
        </div>
        </div>
            {scopeChanged && <div className="br-callout">
            <Info size={18}/>
            <p>Changing the event, success definition or horizon will clear the reference class and dependent evidence. Your initial estimate is retained.</p>
            </div>}
        <div className="br-footer">
        <Back onClick={() => go(0)}/>
        <Next disabled={!validIntake} onClick={commitScope}>Choose a reference class</Next>
        </div>
        </>}

        {step === 2 && <>
        <p className="br-description">Which prior cases are genuinely comparable? A useful class is broad enough to contain evidence but narrow enough to share the same success definition and time horizon.</p>
        <div className="br-callout">
        <Search size={21}/>
        <p>AI-generated classes are search directions, not verified datasets. Only your situation, success definition and horizon are sent for suggestions. Avoid confidential details.</p>
        </div>
        <button className={secondary} disabled={busy} onClick={suggest}>
        {busy ? <Loader2 className="br-spin" size={18}/> : <Search size={18}/>}
        {busy ? 'Finding suggestions…' : suggestions.length ? 'Refresh AI suggestions' : 'Suggest reference classes with AI'}
        </button>
        {busy && <p role="status" className="br-hint">Requesting suggestions. You can choose a class when the request finishes.</p>}
        {error && <div className="br-error-box" role="alert">{error} Your manual option remains available.</div>}
        <fieldset className="br-options" disabled={busy}>
        <legend>Choose one reference class</legend>
            {suggestions.map((s, i) => <label className={'br-option ' + (choice === i ? 'selected' : '')} key={s.title}>
            <input type="radio" name="reference" checked={choice === i} onChange={() => setChoice(i)}/>
            <div>
            <strong>{s.title}</strong>
            <p>{s.description}</p>
            <small>AI suggestion · not verified</small>
            </div>
            </label>)}
        <label className={'br-option ' + (choice === 'manual' ? 'selected' : '')}>
        <input type="radio" name="reference" checked={choice === 'manual'} onChange={() => setChoice('manual')}/>
        <div>
        <strong>Define my own reference class</strong>
        <p>Use a group of similar past cases you can investigate.</p>
        </div>
        </label>
            {choice === 'manual' && <div className="br-field">
            <label htmlFor="manual-class">Reference class name</label>
            <input id="manual-class" value={manual} onChange={e => setManual(e.target.value)} maxLength={160} placeholder="e.g., Regional logistics teams with similar delivery targets"/>
            </div>}
        </fieldset>
        {classChanged && <p className="br-callout">Changing the selected class clears the old evidence and adjustment so they cannot be applied to unrelated cases.</p>}
        <div className="br-footer">
        <Back onClick={moveBack} disabled={busy}/>
        <Next disabled={!candidate || busy} onClick={commitClass}>Record evidence</Next>
        </div>
        </>}

        {step === 3 && <>
        <p className="br-description">Enter observed counts from comparable cases. The numerator must count the same success event over the same horizon as your forecast.</p>
        <div className="br-callout">
        <Info size={20}/>
        <div>
        <strong>{selected?.title}</strong>
        <p>{selected?.description}</p>
        <p className="br-hint">{selected?.origin === 'AI suggestion' ? 'AI-suggested class; independently check comparability.' : 'User-defined class.'}</p>
        </div>
        </div>
        {demo && <p className="br-demo">Practice data only. These counts are fictional.</p>}
        <div className="br-fields">
        <div className="br-two">
        <div className="br-field">
        <label htmlFor="success-count">Successful cases</label>
        <input id="success-count" type="number" min="0" step="1" value={successes} placeholder="e.g., 12" onChange={e => { setSuccesses(e.target.value); editEvidence(); }}/>
        </div>
        <div className="br-field">
        <label htmlFor="total-count">Total comparable cases</label>
        <input id="total-count" type="number" min="1" step="1" value={total} placeholder="e.g., 30" onChange={e => { setTotal(e.target.value); editEvidence(); }}/>
        </div>
        </div>
        {countIssue && <p role="alert" className="br-error">Use whole numbers, with at least one total case and no more successes than total cases.</p>}
        <Field label="Data source and inclusion criteria" value={source} onChange={v => { setSource(v); editEvidence(); }} rows={3} max={1000} placeholder="Dataset or report, dates, included cases, outcome and horizon." help="Record enough detail to find the source again. The tool does not independently verify it."/>
        <Field label="Evidence limitations" value={limitations} onChange={v => { setLimitations(v); editEvidence(); }} max={800} optional placeholder="e.g., Small sample, selection bias, outcome definitions differ."/>
        </div>
            {sample && <div className="br-result outside">
            <span>{demo ? 'Fictional practice rate' : 'Observed rate from supplied data'}</span>
            <strong>{formatPercent(sample.rate)}</strong>
            <p>{sample.successes} of {sample.total} comparable cases succeeded. {sample.total < 30 ? 'Small samples can be especially unstable. ' : ''}An observed sample rate is not automatically a reliable estimate for the wider population.</p>
            </div>}
        <details className="br-help">
        <summary>What if I don't have comparable data?</summary>
        <p>Search internal outcome records, published benchmark datasets or a relevant industry study. Check that unsuccessful cases are included, outcomes match and the observation period is comparable. A guess is not a base rate.</p>
        <Field label="Next evidence to seek" value={research} onChange={setResearch} optional rows={2} max={500} placeholder="e.g., Obtain outcomes for comparable delivery rollouts from operations records."/>
        </details>
        <div className="br-actions"><button className={secondary} onClick={recordUnknown}>Continue without a base rate <ArrowRight size={17}/></button></div>
        <div className="br-footer">
        <Back onClick={moveBack}/>
        <Next disabled={!sample || Boolean(countIssue)} onClick={useEvidence}>Assess the differences</Next>
        </div>
        </>}

        {step === 4 && <>
        <p className="br-description">Start from the observed rate. Consider evidence that your case may perform better or worse. Reason quality matters, not the number of reasons typed.</p>
        <Compare initial={initial} rate={rate}/>
        <div className="br-fields">
        <Field label="Why success may be more likely" value={better} onChange={v => { setBetter(v); editAdjustment(); }} optional max={800} placeholder="What relevant evidence suggests higher odds?"/>
        <Field label="Why success may be less likely" value={worse} onChange={v => { setWorse(v); editAdjustment(); }} optional max={800} placeholder="What relevant evidence, risks or differences suggest lower odds?"/>
        <div className="br-field br-weight">
        <label htmlFor="outside-weight">Weight given to observed rate: {weight}%</label>
        <input id="outside-weight" type="range" min="0" max="100" step="1" value={weight} onChange={e => { setWeight(Number(e.target.value)); editAdjustment(); }}/>
        <div className="br-range-labels">
        <span>0% · all inside view</span>
        <span>100% · all outside view</span>
        </div>
        <p className="br-hint">Starting point: 100% outside view. Move toward your initial estimate only if you can justify doing so. Weighting is a transparent illustration, not a validated forecasting model.</p>
        <div className="br-live" aria-live="polite">Illustrative blend: <strong>{formatPercent(adjusted)}</strong></div>
        </div>
        <Field label="Why this weight?" value={weightReason} onChange={v => { setWeightReason(v); editAdjustment(); }} optional={weight === 100} max={800} rows={3} placeholder="Explain data quality, similarity and the evidence supporting any adjustment."/>
        </div>
        <div className="br-footer">
        <Back onClick={moveBack}/>
        <Next disabled={!validAdjustment || adjusted === null} onClick={() => go(5)}>Compare forecasts</Next>
        </div>
        </>}

        {step === 5 && <>
        <p className="br-description">This is the arithmetic blend of your initial estimate and observed rate using the weight you chose. It is not an AI prediction or a calibrated probability model.</p>
        <div className="br-result blend">
        <span>Illustrative adjusted forecast</span>
        <strong>{formatPercent(adjusted)}</strong>
        <p>{initial !== null && adjusted !== null ? `${percentagePointChange(initial, adjusted)} from your initial estimate` : ''}</p>
        </div>
        <Compare initial={initial} rate={rate} adjusted={adjusted}/>
        <div className="br-callout">
        <Info size={19}/>
        <div>
        <strong>How it was calculated</strong>
        <p>{weight}% × {formatPercent(rate)} + {100 - weight}% × {formatPercent(initial)} = {formatPercent(adjusted)}</p>
        <p className="br-hint">Rounded to one decimal place using the unrounded observed rate. The blend stays between its two inputs; new evidence might justify a different forecast.</p>
        </div>
        </div>
        <div className="br-footer">
        <Back onClick={moveBack}/>
        <Next onClick={() => go(6)}>Review forecast record</Next>
        </div>
        </>}

        {step === 6 && <>
        <div className="br-record-top">
        <p className="br-description">Your forecast record · {new Date().toLocaleDateString()}</p>
        <button className={secondary + ' br-no-print'} onClick={() => window.print()}><Printer size={18}/> Print / save PDF</button>
        </div>
        {demo && <p className="br-demo">Fictional practice example. No real-world data are claimed.</p>}
            {noData ? <div className="br-result unknown">
            <span>Base rate unknown</span>
            <strong>No adjusted forecast</strong>
            <p>Without comparable data, the initial estimate remains an inside-view judgment, not an evidence-based forecast.</p>
            </div> : <div className="br-result blend">
            <span>Illustrative adjusted forecast</span>
            <strong>{formatPercent(adjusted)}</strong>
            <p>Not a calibrated statistical model.</p>
            </div>}
        <Compare initial={initial} rate={rate} adjusted={noData ? null : adjusted}/>
        <section className="br-record-section">
        <h3>Forecast definition</h3>
        <Note label="Situation" value={plan}/>
        <div className="br-two">
        <Note label="Success event" value={success}/>
        <Note label="Time horizon" value={horizon}/>
        </div>
        <Note label="Reference class" value={selected?.title}/>
        <Note label="Class origin and description" value={selected && `${selected.origin} — ${selected.description}`}/>
        </section>
        <section className="br-record-section">
        <h3>Outside-view evidence</h3>
            {noData ? <>
            <Note label="Evidence status" value="No comparable data used; observed rate unknown."/>
            <Note label="Next evidence to seek" value={research}/>
            </> : <>
            <Note label="Observed rate and counts" value={`${formatPercent(rate)} · ${sample?.successes} successful out of ${sample?.total} cases${demo ? ' (fictional)' : ' (user-supplied, not independently verified)'}`}/>
            <Note label="Source and inclusion criteria" value={source}/>
            <Note label="Limitations" value={limitations || 'Not recorded; verify relevance, selection and sample quality.'}/>
            </>}
        </section>
            {!noData && <section className="br-record-section">
            <h3>Adjustment assumptions</h3>
            <div className="br-two">
            <Note label="Why more likely" value={better}/>
            <Note label="Why less likely" value={worse}/>
            </div>
            <Note label="Outside-view weight" value={`${weight}% · inside-view weight ${100 - weight}%`}/>
            <Note label="Weight rationale" value={weightReason || 'Used the observed rate as the starting point without a blend adjustment.'}/>
            <Note label="Calculation" value={`${weight}% × ${formatPercent(rate)} + ${100 - weight}% × ${formatPercent(initial)} = ${formatPercent(adjusted)}`}/>
            </section>}
        <section className="br-record-section">
        <h3>Reflection and next steps</h3>
        <div className="br-no-print">
        <fieldset className="br-confidence">
        <legend>Confidence in the evidence and reasoning (optional)</legend>
            {['Low', 'Moderate', 'High', 'Not enough information'].map(c => <label key={c} className={confidence === c ? 'selected' : ''}>
            <input type="radio" name="confidence" checked={confidence === c} onChange={() => setConfidence(c)}/>
            {c}
            </label>)}
        </fieldset>
        <p className="br-hint">Confidence is your judgment about evidence quality, not another probability of success or a measure of forecast calibration.</p>
        <Field label="What would change your estimate?" value={nextEvidence} onChange={setNextEvidence} optional rows={3} max={800} placeholder="Evidence to obtain or conditions that would trigger a forecast update."/>
        </div>
        <div className="br-print-only">
        <Note label="Confidence in evidence and reasoning" value={confidence}/>
        <Note label="Evidence or trigger for update" value={nextEvidence}/>
        </div>
        </section>
        <details className="br-help br-no-print">
        <summary>The science behind the outside view</summary>
        <p>Reference-class forecasting starts with outcomes for a comparable group, rather than a story about a single case. It can help counter base-rate neglect and the planning fallacy, but relevance, outcome consistency and data quality determine how useful that baseline is. The weighted blend here is an educational aid, not a validated calibration method.</p>
        </details>
        <p className="br-record-footnote">This record documents judgment and uncertainty. It does not verify the source or guarantee an outcome.</p>
        <div className="br-footer br-no-print">
        <Back onClick={moveBack}/>
        <button className={secondary} onClick={() => { if (window.confirm('Start a new forecast? The current session record will be cleared.'))
            reset(); }}>Start new forecast</button>
        </div>
        </>}

    </article></main>

    </div>

    </div>;
}
