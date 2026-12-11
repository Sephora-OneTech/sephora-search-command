import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useStore } from '../state/store';
import { FLOWS } from '../data/flows';
import { personaById } from '../data/personas';

/** Floating guided-demo panel: walks Flows A–E, switching persona/scope/route and highlighting the next click. */
export function GuidedDemo() {
  const { demo, setDemo, setPersona, setScope, openIssue, personaId } = useStore();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const lastApplied = useRef<string>('');

  const flow = demo ? FLOWS.find(f => f.id === demo.flow)! : null;
  const step = flow && demo ? flow.steps[demo.step] : null;

  // apply step side-effects once per step
  useEffect(() => {
    if (!flow || !step || !demo) return;
    const key = `${flow.id}-${demo.step}`;
    if (lastApplied.current === key) return;
    lastApplied.current = key;
    if (step.persona && step.persona !== personaId) setPersona(step.persona);
    if (step.scope) setTimeout(() => setScope(step.scope === 'global' ? {} : step.scope as object), 0);
    if (step.route && step.route !== pathname) nav(step.route);
    if (step.openIssue !== undefined) setTimeout(() => openIssue(step.openIssue ?? null), 50);
  }, [flow, step, demo]); // eslint-disable-line react-hooks/exhaustive-deps

  // highlight target
  useEffect(() => {
    if (!step?.target) return;
    let el: Element | null = null;
    const t = window.setInterval(() => {
      const found = document.querySelector(step.target!);
      if (found && found !== el) {
        el?.classList.remove('demo-target');
        el = found;
        el.classList.add('demo-target');
        (el as HTMLElement).scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }, 300);
    return () => { window.clearInterval(t); el?.classList.remove('demo-target'); };
  }, [step, pathname]);

  useEffect(() => { if (!demo) lastApplied.current = ''; }, [demo]);

  if (!demo || !flow || !step) return null;
  const last = demo.step === flow.steps.length - 1;
  const p = step.persona ? personaById(step.persona) : null;

  return (
    <aside className="demo-panel" role="dialog" aria-label="Guided demo">
      <div className="stripe-rule" />
      <div className="demo-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {FLOWS.map(f => (
              <button key={f.id} type="button" onClick={() => setDemo({ flow: f.id, step: 0 })}
                style={{ all: 'unset', cursor: 'pointer', width: 24, height: 24, borderRadius: 6, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700, background: f.id === flow.id ? '#fff' : 'rgba(255,255,255,.12)', color: f.id === flow.id ? '#111' : '#fff' }}
                aria-label={`Flow ${f.id}: ${f.name}`}>{f.id}</button>
            ))}
          </div>
          <button type="button" onClick={() => setDemo(null)} style={{ all: 'unset', cursor: 'pointer', color: '#fff', opacity: .7 }} aria-label="Close demo"><X size={18} /></button>
        </div>
        <div>
          <div style={{ fontSize: 13, opacity: .65 }}>Flow {flow.id} · {flow.who} · {flow.duration}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 19, marginTop: 2 }}>{flow.name}</div>
        </div>
        <div className="demo-steps">{flow.steps.map((_, i) => <span key={i} className={i <= demo.step ? 'on' : ''} />)}</div>
        <div>
          <div style={{ fontSize: 12, opacity: .7 }}>Step {demo.step + 1} of {flow.steps.length} · {step.screen}{p ? ` · as ${p.name}` : ''}</div>
          <div style={{ fontWeight: 650, fontSize: 15, marginTop: 4 }}>{step.title}</div>
          <div style={{ fontSize: 13, opacity: .85, marginTop: 4, lineHeight: 1.5 }}>{step.body}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
          <button className="demo-btn ghost" type="button" disabled={demo.step === 0} onClick={() => setDemo({ ...demo, step: demo.step - 1 })} style={{ opacity: demo.step === 0 ? .4 : 1 }}>Back</button>
          {last ? (
            <button className="demo-btn" type="button" onClick={() => {
              const idx = FLOWS.findIndex(f => f.id === flow.id);
              const next = FLOWS[idx + 1];
              setDemo(next ? { flow: next.id, step: 0 } : null);
            }}>{flow.id === 'E' ? 'Finish' : `Next flow →`}</button>
          ) : (
            <button className="demo-btn" type="button" onClick={() => setDemo({ ...demo, step: demo.step + 1 })}>Next step →</button>
          )}
        </div>
        <div style={{ fontSize: 11.5, opacity: .55 }}>Tip: do the highlighted action yourself, or press Next.</div>
      </div>
    </aside>
  );
}
