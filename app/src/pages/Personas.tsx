import { useNavigate } from 'react-router-dom';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { ArrowRight, PlayCircle, Clock, Target, Frown } from 'lucide-react';
import { PageHead } from '../components/ui';
import { PERSONAS } from '../data/personas';
import { FLOWS } from '../data/flows';
import { useStore } from '../state/store';

export default function Personas() {
  const { personaId, setPersona, setDemo } = useStore();
  const nav = useNavigate();

  return (
    <div className="page">
      <PageHead
        eyebrow="Demo & UX · 7 personas"
        title="Who uses Search Command"
        sub="The agents do the work and the people decide. Each persona lands on a different home screen. Switch persona here or from the top bar."
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 16 }}>
        {PERSONAS.map(p => {
          const flows = FLOWS.filter(f => f.personas.includes(p.id));
          return (
            <div key={p.id} className={`persona-card ${p.id === personaId ? 'current' : ''}`}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Avatar name={p.name} size="lg" tooltip={false} />
                <div style={{ minWidth: 0 }}>
                  <div className="eyebrow">{p.id}{p.id === personaId ? ' · current' : ''}</div>
                  <div className="display display-md">{p.name}</div>
                  <div className="meta">{p.role}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gap: 8, fontSize: 13, lineHeight: 1.5 }}>
                <div style={{ display: 'flex', gap: 8 }}><Target size={15} style={{ flexShrink: 0, marginTop: 2 }} /><span><b>Goal.</b> {p.goal}</span></div>
                <div style={{ display: 'flex', gap: 8 }}><Frown size={15} style={{ flexShrink: 0, marginTop: 2 }} /><span><b>Pain today.</b> {p.pain}</span></div>
                <div style={{ display: 'flex', gap: 8 }}><Clock size={15} style={{ flexShrink: 0, marginTop: 2 }} /><span><b>Time in tool.</b> {p.timeInTool}</span></div>
              </div>
              <div>
                <div className="label" style={{ marginBottom: 6 }}>Key actions</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{p.actions.map(a => <span key={a} className="chip">{a}</span>)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTop: '1px solid var(--line)', paddingTop: 12, marginTop: 'auto' }}>
                <span className="meta">Lands on <b style={{ color: 'var(--ink)' }}>{p.homeLabel}</b></span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {flows[0] && <Button size="sm" variant="ghost" label={`Flow ${flows.map(f => f.id).join(', ')}`} icon={<Icon icon={PlayCircle} />} onClick={() => setDemo({ flow: flows[0].id, step: 0 })} />}
                  <Button size="sm" variant="primary" label="View as" endContent={<Icon icon={ArrowRight} />} onClick={() => { setPersona(p.id); nav(p.homeRoute); }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
