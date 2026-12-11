import { Fragment, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Pause, AlertOctagon, Moon, CheckCircle2, XCircle, MinusCircle, ChevronDown, ChevronRight, ArrowRight, ShieldAlert, Bot, UserCheck, Lock } from 'lucide-react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { Switch } from '@astryxdesign/core/Switch';
import { Banner } from '@astryxdesign/core/Banner';
import { Selector } from '@astryxdesign/core/Selector';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Token } from '@astryxdesign/core/Token';
import { TextInput } from '@astryxdesign/core/TextInput';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { Button } from '@astryxdesign/core/Button';
import { AGENTS, SKILLS, RUNS, ERROR_SERIES, OWNERSHIP, ISSUE_TYPES, AUTONOMY_DEFAULT, CLAIMS_RULES, INTEGRATIONS, type AgentStatus, type IntegrationState } from '../data/ops';
import { CAPACITY, TEAMS, type Team } from '../data/personas';
import { HUBS } from '../data/markets';
import { useStore } from '../state/store';
import { AgentTag, PageHead, Panel, TierBadge } from '../components/ui';
import { BrandIcon } from '../components/BrandIcon';

/* ───────── status pill ───────── */
const STATUS: Record<AgentStatus, { label: string; color: string; bg: string; Icon: typeof Play }> = {
  running: { label: 'Running', color: '#1F7A4D', bg: '#eef6f1', Icon: Play },
  idle: { label: 'Idle', color: '#646464', bg: '#f1f1f1', Icon: Moon },
  paused: { label: 'Paused', color: '#8a5300', bg: '#fdf4e6', Icon: Pause },
  error: { label: 'Error', color: '#B42318', bg: '#fdecec', Icon: AlertOctagon },
};
function StatusPill({ s }: { s: AgentStatus }) {
  const v = STATUS[s];
  return <span className="pill" style={{ background: v.bg, color: v.color }}><v.Icon size={12} />{v.label}</span>;
}

/* ───────── Agents tab ───────── */
function Agents() {
  const { pausedAgents, togglePause } = useStore();
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {AGENTS.map(a => {
          const paused = !!pausedAgents[a.id];
          const status: AgentStatus = paused ? 'paused' : a.status;
          return (
            <section key={a.id} className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: a.kind === 'orchestrator' ? '3px solid var(--ink)' : status === 'error' ? '3px solid var(--risk)' : undefined }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="eyebrow">{a.kind === 'orchestrator' ? 'Orchestrator' : 'Hub agent'}</span>
                  <span className="display display-md">{a.name}</span>
                  <span className="meta">{a.scope}</span>
                </div>
                <StatusPill s={status} />
              </div>
              <span style={{ fontSize: 13, lineHeight: 1.5 }}>{a.description}</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 12.5 }}>
                <div><div className="label">Last run</div><b>{a.lastRun}</b></div>
                <div><div className="label">Next run</div><b>{paused ? '— paused —' : a.nextRun}</b></div>
                <div><div className="label">Signals read</div><b className="num">{a.signalsRead.toLocaleString('en-GB')}</b></div>
                <div><div className="label">Actions taken</div><b className="num">{a.actionsTaken}</b></div>
                <div><div className="label">Error rate (7 runs)</div><b className={`num ${a.errorRate > 10 ? 'neg' : ''}`}>{a.errorRate}%</b></div>
              </div>
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }} data-demo={a.id === 'latam' ? 'pause-latam' : undefined}>
                <Switch label={paused ? 'Paused · click to resume' : 'Pause agent'} value={paused} onChange={() => togglePause(a.id)} labelSpacing="spread" width="100%" />
              </div>
            </section>
          );
        })}
      </div>

      <Panel title="Shared skills · every hub runs the same pipeline" right={<AgentTag label="5 skills" />}>
        <div className="panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, overflowX: 'auto' }}>
            {SKILLS.map((s, i) => (
              <Fragment key={s.id}>
                <div style={{ flex: '1 0 170px', border: '1px solid var(--line)', borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 6, background: '#fafafa' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="flow-num">{s.n}</span><b>{s.name}</b></div>
                  <span style={{ fontSize: 12.5, lineHeight: 1.45 }}>{s.desc}</span>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto' }}>{s.tools.map(t => <span key={t} className="mono" style={{ fontSize: 10.5, background: '#fff', border: '1px solid var(--line)', borderRadius: 4, padding: '1px 5px' }}>{t}</span>)}</div>
                </div>
                {i < SKILLS.length - 1 && <div className="flow-arrow"><ArrowRight size={18} /></div>}
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px', borderRadius: 8, background: '#FFF6D6', border: '1px solid #EBD27A' }}>
            <ShieldAlert size={18} color="#6e4200" />
            <div style={{ fontSize: 13, color: '#4b3900' }}>
              <b>Human approval gate</b>
              <div>Automatic: Jira tickets, email digests, BrightEdge event markers. Needs approval: any CMS, PIM or feed write.</div>
            </div>
          </div>
          <span className="meta">Verify feeds results back into the Global orchestrator’s next weekly plan.</span>
        </div>
      </Panel>
    </>
  );
}

/* ───────── Runs tab ───────── */
function Runs() {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [open, setOpen] = useState<string | null>('run-5021');
  return (
    <>
      <div data-demo="error-chart">
        <Panel title="Errors per weekly run, by hub" right={
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="pill" style={{ background: '#fdecec', color: 'var(--risk)' }}><AlertOctagon size={12} /> LATAM spike: 6 errors in W50</span>
            <span className="seg-mini" role="group" aria-label="Chart or table">
              <button type="button" aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Chart</button>
              <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
            </span>
          </div>
        }>
          <div className="panel-pad">
            {view === 'chart' ? (
              <div style={{ height: 220 }}>
                <ResponsiveContainer>
                  <LineChart data={ERROR_SERIES} margin={{ top: 8, right: 16 }}>
                    <CartesianGrid vertical={false} stroke="#EFEDEA" />
                    <XAxis dataKey="run" tick={{ fontSize: 12, fill: '#646464' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#646464' }} />
                    <RTooltip />
                    <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
                    <Line dataKey="EU" stroke="#111" strokeWidth={1.5} dot={false} />
                    <Line dataKey="SEA" stroke="#8f8f8f" strokeWidth={1.5} dot={false} />
                    <Line dataKey="ME" stroke="#cfcfcf" strokeWidth={1.5} dot={false} />
                    <Line dataKey="LATAM" stroke="#C8102E" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <table className="matrix">
                <thead><tr><th>Week</th><th>EU</th><th>SEA</th><th>ME</th><th>LATAM</th></tr></thead>
                <tbody>{ERROR_SERIES.map(r => <tr key={r.run}><td>{r.run}</td><td className="num">{r.EU}</td><td className="num">{r.SEA}</td><td className="num">{r.ME}</td><td className={`num ${r.LATAM > 2 ? 'neg' : ''}`}>{r.LATAM}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </Panel>
      </div>

      <Panel title="Run log · week 50">
        <div className="row-list">
          {RUNS.map(r => {
            const a = AGENTS.find(x => x.id === r.agentId)!;
            const isOpen = open === r.id;
            const St = r.status === 'ok' ? CheckCircle2 : r.status === 'partial' ? MinusCircle : XCircle;
            const col = r.status === 'ok' ? 'var(--ok)' : r.status === 'partial' ? 'var(--warn)' : 'var(--risk)';
            return (
              <div key={r.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <button type="button" className="row" style={{ borderBottom: 0 }} onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen}>
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <St size={16} color={col} />
                  <span style={{ fontWeight: 600, minWidth: 170 }}>{a.name}</span>
                  <span className="mono" style={{ color: 'var(--muted)' }}>{r.id}</span>
                  <span className="meta" style={{ flex: 1 }}>{r.started}</span>
                  <span className="cell-state" style={{ color: col, textTransform: 'capitalize' }}>{r.status === 'ok' ? 'Succeeded' : r.status}</span>
                  <span className="label num" style={{ width: 70, textAlign: 'right' }}>{r.duration}</span>
                  <span className="label num" style={{ width: 90, textAlign: 'right' }}>{r.tokens} tokens</span>
                </button>
                {isOpen && (
                  <div style={{ padding: '4px 20px 16px 52px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="timeline">
                      {r.steps.map((s, i) => (
                        <div key={i} className={`tl-item ${s.ok ? 'done' : 'new'}`}>
                          <span className="tl-dot" />
                          <div style={{ display: 'grid', gridTemplateColumns: '80px 260px 1fr 70px', gap: 10, fontSize: 12.5, alignItems: 'baseline' }}>
                            <b>{s.skill}</b>
                            <span className="mono">{s.tool}</span>
                            <span style={{ color: s.ok ? 'inherit' : 'var(--risk)' }}>{s.ok ? '' : '✕ '}{s.result}</span>
                            <span className="label num" style={{ textAlign: 'right' }}>{s.ms.toLocaleString('en-GB')} ms</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {r.errors.length > 0 && (
                      <Banner status="error" title={`${r.errors.length} error${r.errors.length > 1 ? 's' : ''} in this run`} description={r.errors.join(' · ')} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}

/* ───────── Ownership tab ───────── */
const TEAM_OPTIONS = ['Platform', 'Platform ME', 'Content FR/EU', 'Content SEA', 'Content ME', 'Content LATAM', 'SEO EU', 'SEO SEA', 'SEO ME', 'SEO LATAM', 'PIM/Feed', 'Legal'];
function Ownership() {
  const { notify } = useStore();
  const [map, setMap] = useState(OWNERSHIP);
  const set = (hub: string, type: string, team: string) => setMap(m => ({ ...m, [hub]: { ...m[hub], [type]: { ...m[hub][type], team, owner: m[hub][type].owner === '— unassigned —' ? 'Team lead' : m[hub][type].owner } } }));
  return (
    <Panel title="Ownership map · hub × issue type → team, owner, Jira project" right={<Button size="sm" variant="primary" label="Save map" onClick={() => notify('Ownership map saved · Assign skill will use it next run')} />}>
      <div className="scroll-x">
        <table className="matrix">
          <thead><tr><th>Hub</th>{ISSUE_TYPES.map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>
            {HUBS.map(h => (
              <tr key={h.id}>
                <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{h.name}<div className="label">{h.count} markets</div></td>
                {ISSUE_TYPES.map(t => {
                  const cell = map[h.id][t];
                  const unassigned = cell.owner.includes('unassigned');
                  return (
                    <td key={t} style={{ minWidth: 170, background: unassigned ? '#fdf4e6' : undefined, verticalAlign: 'top' }}>
                      <Selector label={`${h.name} ${t} team`} isLabelHidden size="sm" value={cell.team} options={TEAM_OPTIONS} onChange={v => v && set(h.id, t, v)} />
                      <div style={{ fontSize: 12, marginTop: 4, color: unassigned ? 'var(--warn)' : 'var(--muted)', fontWeight: unassigned ? 650 : 400 }}>{unassigned ? '⚠ No owner' : cell.owner} · <span className="mono">{cell.jira}</span></div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel-pad meta" style={{ borderTop: '1px solid var(--line)' }}>Open question for Sephora: who owns the region × issue type → team map? LATAM Feed has no owner yet.</div>
    </Panel>
  );
}

/* ───────── Guardrails tab ───────── */
type TierV = 'auto' | 'approval' | 'human';
function Guardrails() {
  const { notify } = useStore();
  const [tiers, setTiers] = useState(AUTONOMY_DEFAULT);
  const [rules, setRules] = useState(CLAIMS_RULES);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [cap, setCap] = useState<Record<Team, number>>({ ...CAPACITY });
  return (
    <>
      <Panel title="Autonomy per action" right={<span className="label">🤖 Auto · 👤 Needs approval · 🔒 Human only</span>}>
        <div className="row-list">
          {tiers.map((t, i) => (
            <div key={t.action} className="row" style={{ cursor: 'default', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 550, flex: 1 }}>{t.action}</span>
              <TierBadge tier={t.tier} />
              <SegmentedControl label={`Autonomy for ${t.action}`} size="sm" value={t.tier} onChange={v => { setTiers(p => p.map((x, j) => j === i ? { ...x, tier: v as TierV } : x)); notify(`${t.action}: ${v === 'auto' ? 'Auto' : v === 'approval' ? 'Needs approval' : 'Human only'}`); }}>
                <SegmentedControlItem value="auto" label="Auto" icon={<Bot size={13} />} />
                <SegmentedControlItem value="approval" label="Approval" icon={<UserCheck size={13} />} />
                <SegmentedControlItem value="human" label="Human" icon={<Lock size={13} />} />
              </SegmentedControl>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid-60-40">
        <Panel title="Claims rules per jurisdiction · blocked phrases">
          <div className="row-list">
            {rules.map(r => (
              <div key={r.region} style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <b style={{ fontSize: 13 }}>{r.region}</b>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {r.blocked.map(p => <Token key={p} label={p} size="sm" color="red" onRemove={() => setRules(rs => rs.map(x => x.region === r.region ? { ...x, blocked: x.blocked.filter(b => b !== p) } : x))} />)}
                </div>
                <div style={{ display: 'flex', gap: 6, maxWidth: 420 }}>
                  <TextInput label={`Add phrase to ${r.region}`} isLabelHidden size="sm" placeholder="Add blocked phrase…" value={drafts[r.region] ?? ''} onChange={v => setDrafts(d => ({ ...d, [r.region]: v }))}
                    onEnter={() => { const v = (drafts[r.region] ?? '').trim(); if (!v) return; setRules(rs => rs.map(x => x.region === r.region ? { ...x, blocked: [...x.blocked, v] } : x)); setDrafts(d => ({ ...d, [r.region]: '' })); }} />
                  <Button size="sm" label="Add" onClick={() => { const v = (drafts[r.region] ?? '').trim(); if (!v) return; setRules(rs => rs.map(x => x.region === r.region ? { ...x, blocked: [...x.blocked, v] } : x)); setDrafts(d => ({ ...d, [r.region]: '' })); }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Weekly capacity per team" right={<span className="label">Calm by default</span>}>
          <div className="panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {TEAMS.map(t => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ fontWeight: 550 }}>{t}</span>
                <div style={{ width: 130 }}><NumberInput label={`${t} slots per week`} isLabelHidden size="sm" value={cap[t]} onChange={v => setCap(c => ({ ...c, [t]: v }))} /></div>
              </div>
            ))}
            <span className="meta">The planner never assigns more than this per week; the rest stays in the backlog.</span>
            <Button variant="primary" label="Save guardrails" onClick={() => notify('Guardrails saved · applies from next run')} />
          </div>
        </Panel>
      </div>
    </>
  );
}

/* ───────── Integrations tab ───────── */
const ISTATE: Record<IntegrationState, { label: string; color: string; Icon: typeof CheckCircle2 }> = {
  connected: { label: 'Connected', color: '#1F7A4D', Icon: CheckCircle2 },
  partial: { label: 'Partial', color: '#B26B00', Icon: MinusCircle },
  not_connected: { label: 'Not connected', color: '#B42318', Icon: XCircle },
};
function Integrations() {
  const blockers = INTEGRATIONS.filter(i => i.state === 'not_connected');
  return (
    <>
      <Banner status="error" title={`Blockers before we build (${blockers.length + 1})`} collapsible={false}
        description={
          <ul style={{ margin: '4px 0 0', paddingLeft: 18, lineHeight: 1.6 }}>
            <li>No US (sephora.com) account in this BrightEdge login</li>
            {blockers.map(b => <li key={b.name}><b>{b.name}:</b> {b.detail}</li>)}
          </ul>
        } />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
        {INTEGRATIONS.map(i => {
          const s = ISTATE[i.state];
          return (
            <section key={i.name} className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600 }}><BrandIcon name={i.name} size={22} framed />{i.name}</span>
                <span className="chip">{i.kind}</span>
              </div>
              <span className="cell-state" style={{ color: s.color }}><s.Icon size={14} />{s.label}</span>
              <span style={{ fontSize: 13, color: '#333' }}>{i.detail}</span>
            </section>
          );
        })}
      </div>
    </>
  );
}

const TABS = [
  { v: 'agents', l: 'Agents' }, { v: 'runs', l: 'Run Log' }, { v: 'ownership', l: 'Ownership Map' }, { v: 'guardrails', l: 'Autonomy & Guardrails' }, { v: 'integrations', l: 'Integrations' },
];

export default function Studio() {
  const { tab = 'agents' } = useParams();
  return (
    <div className="page">
      <PageHead eyebrow="S12 · Agent Studio" title="Agent Studio" sub="Keep the agents healthy, safe and correctly configured: schedules, autonomy, ownership, guardrails and run logs." />
      <TabList value={tab} onChange={() => {}} hasDivider>
        {TABS.map(t => <Tab key={t.v} value={t.v} label={t.l} href={`#/studio/${t.v}`} />)}
      </TabList>
      {tab === 'agents' && <Agents />}
      {tab === 'runs' && <Runs />}
      {tab === 'ownership' && <Ownership />}
      {tab === 'guardrails' && <Guardrails />}
      {tab === 'integrations' && <Integrations />}
    </div>
  );
}
