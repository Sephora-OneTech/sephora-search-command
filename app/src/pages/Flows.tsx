import { ArrowRight, PlayCircle, Check, Bot, UserCheck, Mail, Ticket, LineChart } from 'lucide-react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { PageHead, Panel, AgentTag } from '../components/ui';
import { FLOWS } from '../data/flows';
import { PERSONAS, personaById, type PersonaId } from '../data/personas';
import { useStore } from '../state/store';

const SCREENS: { id: string; name: string; route: string }[] = [
  { id: 'S01', name: 'Command Center', route: '/command-center' },
  { id: 'S02', name: 'Market page', route: '/markets/fr' },
  { id: 'S03', name: 'Action Queue', route: '/queue' },
  { id: 'S04', name: 'Issue Detail', route: '/issues/ISS-1042' },
  { id: 'S05', name: 'Approvals', route: '/approvals' },
  { id: 'S06', name: 'Global Issues', route: '/global-issues' },
  { id: 'S07', name: 'AI Visibility', route: '/ai-visibility/prompts' },
  { id: 'S08', name: 'Cross-Market Wins', route: '/wins' },
  { id: 'S09', name: 'Brand Scorecards', route: '/brands' },
  { id: 'S10', name: 'Impact Tracker', route: '/impact' },
  { id: 'S11', name: 'My Tasks', route: '/my-tasks' },
  { id: 'S12', name: 'Agent Studio', route: '/studio/agents' },
  { id: 'S13', name: 'Email & Jira', route: '/mock/email-digest' },
];

// persona × screen usage: H = home, ● = primary, ○ = occasional
const USAGE: Record<PersonaId, Record<string, 'H' | 'P' | 'O'>> = {
  P1: { S01: 'H', S02: 'P', S04: 'O', S05: 'P', S06: 'P', S07: 'P', S08: 'P', S10: 'P', S13: 'P' },
  P2: { S03: 'H', S02: 'P', S04: 'P', S05: 'P', S07: 'O', S08: 'P', S13: 'P', S01: 'O' },
  P3: { S11: 'H', S04: 'P', S05: 'O', S13: 'P' },
  P4: { S11: 'H', S04: 'P', S05: 'P' },
  P5: { S06: 'H', S04: 'P', S11: 'P', S13: 'O' },
  P6: { S09: 'H', S07: 'P', S02: 'O' },
  P7: { S12: 'H', S03: 'O', S01: 'O' },
};

const LOOP = [
  { icon: Bot, title: 'Mon 06:00 · Agents run', body: '4 hub agents × 5 skills over 30 BrightEdge accounts', screen: 'S12', agent: true },
  { icon: Mail, title: 'Digest + Jira', body: 'Auto tier: tickets, email, event markers', screen: 'S13', agent: true },
  { icon: UserCheck, title: 'People triage', body: 'Approve, reassign, snooze or reject', screen: 'S03 · S05', agent: false },
  { icon: Ticket, title: 'People fix', body: 'Editor / PIM / Platform ship the change', screen: 'S04 · S11', agent: false },
  { icon: LineChart, title: 'Verify & learn', body: 'Lift measured; feeds next week’s plan', screen: 'S10', agent: true },
];

export default function Flows() {
  const { setDemo, demo } = useStore();

  return (
    <div className="page">
      <PageHead
        eyebrow="Demo & UX · user flows"
        title="How people move through the platform"
        sub="The weekly loop, who uses which screen, and the five demo flows (A–E). Click any step to jump into the guided demo at that point."
        right={<Button variant="primary" label="Play all flows" icon={<Icon icon={PlayCircle} />} onClick={() => setDemo({ flow: 'A', step: 0 })} />}
      />

      {/* weekly loop */}
      <Panel title="The weekly loop: agents do the work, people decide" right={<span className="meta">Automatic: Jira, email, events · Needs approval: any CMS, PIM or feed write</span>}>
        <div style={{ display: 'flex', alignItems: 'stretch', padding: 20, gap: 0, overflowX: 'auto' }}>
          {LOOP.map(s => (
            <div key={s.title} style={{ display: 'contents' }}>
              <div style={{ flex: '1 0 150px', display: 'flex', flexDirection: 'column', gap: 8, padding: 14, borderRadius: 10, border: '1px solid var(--line)', background: s.agent ? '#fafafa' : 'var(--paper)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <s.icon size={18} color={s.agent ? '#C8102E' : '#0a0a0a'} />
                  {s.agent ? <AgentTag /> : <span className="pill tier-approval"><UserCheck size={12} />Human</span>}
                </div>
                <div style={{ fontWeight: 650, fontSize: 14 }}>{s.title}</div>
                <div className="meta" style={{ fontSize: 12.5 }}>{s.body}</div>
                <div className="flow-screen" style={{ marginTop: 'auto' }}>{s.screen}</div>
              </div>
              <div className="flow-arrow"><ArrowRight size={18} /></div>
            </div>
          ))}
          <div style={{ flex: '0 0 80px', display: 'grid', placeItems: 'center', textAlign: 'center' }} className="meta">↺ next Monday’s plan</div>
        </div>
      </Panel>

      {/* flows A–E */}
      <Panel title="Key user flows (clickable paths)" right={<span className="meta">{FLOWS.reduce((s, f) => s + f.steps.length, 0)} steps across 5 flows</span>}>
        {FLOWS.map(f => (
          <div key={f.id} className="flow-lane">
            <div className="flow-who">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="rank" style={{ width: 26, height: 26, fontSize: 13 }}>{f.id}</span>
                <span style={{ fontWeight: 650 }}>{f.name}</span>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {f.personas.map(pid => <Avatar key={pid} name={personaById(pid).name} size="sm" tooltip={`${pid} · ${personaById(pid).name}`} />)}
              </div>
              <div className="meta">{f.who} · {f.duration}</div>
              <div style={{ fontSize: 12.5, display: 'flex', gap: 6 }}><Check size={14} color="#1F7A4D" style={{ flexShrink: 0, marginTop: 2 }} />{f.outcome}</div>
              <div style={{ marginTop: 4 }}>
                <Button size="sm" variant={demo?.flow === f.id ? 'primary' : 'secondary'} label={demo?.flow === f.id ? 'Playing…' : 'Play flow'} icon={<Icon icon={PlayCircle} />} onClick={() => setDemo({ flow: f.id, step: 0 })} />
              </div>
            </div>
            <div className="flow-steps">
              {f.steps.map((s, i) => (
                <div key={i} style={{ display: 'contents' }}>
                  <button type="button" className="flow-step" onClick={() => setDemo({ flow: f.id, step: i })} style={demo?.flow === f.id && demo.step === i ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 1px var(--accent)' } : undefined}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="flow-num">{i + 1}</span>
                      <span className="flow-screen">{s.screen}</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{s.title}</div>
                    <div className="meta" style={{ fontSize: 12 }}>{s.body}</div>
                    {s.persona && <div className="label" style={{ marginTop: 'auto' }}>as {personaById(s.persona).name}</div>}
                  </button>
                  {i < f.steps.length - 1 && <div className="flow-arrow"><ArrowRight size={16} /></div>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </Panel>

      {/* persona × screen matrix */}
      <Panel title="Persona × screen map" right={<span className="meta"><b>H</b> home · ● primary · ○ occasional</span>}>
        <div className="scroll-x">
          <table className="matrix">
            <thead>
              <tr>
                <th style={{ minWidth: 200 }}>Persona</th>
                {SCREENS.map(s => <th key={s.id} style={{ textAlign: 'center' }} title={s.name}><a className="plain" href={`#${s.route}`}>{s.id}</a></th>)}
              </tr>
            </thead>
            <tbody>
              {PERSONAS.map(p => (
                <tr key={p.id}>
                  <td><b>{p.id}</b> · {p.short}</td>
                  {SCREENS.map(s => {
                    const u = USAGE[p.id][s.id];
                    return (
                      <td key={s.id} style={{ textAlign: 'center', background: u === 'H' ? '#111' : undefined, color: u === 'H' ? '#fff' : undefined, fontWeight: 700 }}>
                        {u === 'H' ? 'H' : u === 'P' ? '●' : u === 'O' ? <span style={{ color: '#8f8f8f' }}>○</span> : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="label">Screen</td>
                {SCREENS.map(s => <td key={s.id} className="label" style={{ textAlign: 'center', fontSize: 10.5, lineHeight: 1.2 }}>{s.name}</td>)}
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </div>
  );
}
