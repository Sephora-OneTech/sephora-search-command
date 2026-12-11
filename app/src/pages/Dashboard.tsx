import { useMemo } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, PauseCircle, CircleDot, Bot } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer } from 'recharts';
import { Button } from '@astryxdesign/core/Button';
import { PageHead, Kpi, SampleTag, TierBadge, MarketChips } from '../components/ui';
import { BrandIcon } from '../components/BrandIcon';
import { useStore } from '../state/store';
import { HUBS, MARKETS, healthColor, healthLabel, marketById } from '../data/markets';
import { AGENTS, INTEGRATIONS } from '../data/ops';
import { VIS_SERIES, ENGINE_SHARE, LIFT_WEEKLY } from '../data/insights';
import { KANBAN } from '../data/issues';
import { eur, compact } from '../lib/format';
import { ChartFrame, C, axisProps, tooltipStyle, Legend } from './charts';

const STAGE_COLORS: Record<string, string> = {
  proposed: '#cfcfcf', approved: '#9a9a9a', in_jira: '#1f5fbf', in_progress: '#b26b00', live: '#1f6b3a', verified: '#0a0a0a',
};

const STATE_UI = {
  connected: { label: 'Connected', color: 'var(--ok)', Icon: CheckCircle2 },
  partial: { label: 'Partial', color: 'var(--warn)', Icon: CircleDot },
  not_connected: { label: 'Not connected', color: 'var(--risk)', Icon: AlertTriangle },
} as const;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Dashboard() {
  const { persona, scope, issueList, openIssue, pausedAgents } = useStore();

  const markets = useMemo(() => MARKETS.filter(m => (scope.market ? m.id === scope.market : scope.hub ? m.hub === scope.hub : true)), [scope]);
  const inScope = useMemo(() => issueList.filter(i => {
    if (scope.market) return i.marketIds.includes(scope.market);
    if (scope.hub) return i.global ? i.marketIds.some(id => marketById(id)?.hub === scope.hub) : i.hub === scope.hub;
    return true;
  }), [issueList, scope]);
  const open = inScope.filter(i => !['rejected', 'snoozed', 'verified', 'live'].includes(i.status));
  const atStake = open.reduce((s, i) => s + i.revenue, 0);
  const approvals = inScope.filter(i => i.approvalGroup && i.status === 'proposed').length;
  const revenue = markets.reduce((s, m) => s + m.organicRev, 0);
  const aiShare = markets.reduce((s, m) => s + m.aiShare, 0) / Math.max(1, markets.length);
  const clicks = markets.reduce((s, m) => s + m.gscClicks, 0);
  const top = [...open].sort((a, b) => Number(!!b.global) - Number(!!a.global) || b.revenue - a.revenue).slice(0, 5);

  const stages = KANBAN.map(k => ({ ...k, n: inScope.filter(i => i.status === k.id).length }));
  const stageTotal = stages.reduce((s, x) => s + x.n, 0) || 1;

  const scopeLabel = scope.market ? marketById(scope.market)?.name : scope.hub ? `${HUBS.find(h => h.id === scope.hub)?.name} hub` : 'all 30 markets';
  const first = persona.name.split(' ')[0];

  return (
    <div className="page">
      <PageHead
        eyebrow={<>Week 50 · 8–14 Dec 2026 · {scopeLabel} <SampleTag /></>}
        title={`${greeting()}, ${first}`}
        sub={`${open.length} open fixes worth ${eur(atStake)}; ${approvals} waiting for approval. Agents last ran Monday 06:05 GST.`}
        right={<>
          <Button label="Read the weekly digest" variant="secondary" href="#/mock/email-digest" />
          <Button label={`Open ${persona.homeLabel}`} variant="primary" href={`#${persona.homeRoute}`} endContent={<ArrowRight size={16} />} />
        </>}
      />

      <div className="kpi-row cols-4">
        <Kpi label="Organic revenue · 4 wks" value={eur(revenue)} delta="+12% vs prior 4 wks" deltaGood spark={[5, 5.4, 5.2, 5.9, 6.1, 6.4, 6.3, 6.9]} source="Google Analytics via BrightEdge" />
        <Kpi label="Search clicks · 4 wks" value={compact(clicks)} delta="+9% vs prior 4 wks" deltaGood spark={[3, 3.3, 3.1, 3.6, 3.8, 3.7, 4.1, 4.3]} source="Google Search Console via BrightEdge" />
        <Kpi label="AI mention share" value={`${aiShare.toFixed(1)}%`} delta="+1.9 pts in 12 wks" deltaGood spark={VIS_SERIES.map(v => v.Sephora)} source="BrightEdge AI Brand Presence · 7 engines" />
        <Kpi label="At stake this week" value={eur(atStake)} accent foot={`${open.length} open fixes · ${approvals} approvals`} />
      </div>

      <div className="dash-grid">
        <section className="panel span-8">
          <div className="panel-head">
            <h2 className="panel-title">Sephora vs Boots in AI answers · 12 weeks</h2>
            <a className="link" href="#/ai-visibility/competitors" style={{ fontSize: 14 }}>Competitors</a>
          </div>
          <div className="panel-pad">
            <ChartFrame
              height={330}
              extra={<Legend items={[{ label: 'Sephora', color: C.accent }, { label: 'Boots', color: C.ink }, { label: 'Douglas', color: C.grey }]} />}
              columns={['Week', 'Sephora %', 'Boots %', 'Douglas %']}
              rows={VIS_SERIES.map(v => [v.week, v.Sephora, v.Boots, v.Douglas])}
            >
              <ResponsiveContainer>
                <AreaChart data={VIS_SERIES} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gSeph" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={C.accent} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={C.accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={C.line} vertical={false} />
                  <XAxis dataKey="week" {...axisProps} />
                  <YAxis {...axisProps} unit="%" />
                  <RTooltip {...tooltipStyle} />
                  <Area type="monotone" dataKey="Boots" stroke={C.ink} strokeWidth={1.6} fill="transparent" dot={false} />
                  <Area type="monotone" dataKey="Douglas" stroke={C.grey} strokeWidth={1.6} fill="transparent" dot={false} />
                  <Area type="monotone" dataKey="Sephora" stroke={C.accent} strokeWidth={2.6} fill="url(#gSeph)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartFrame>
          </div>
        </section>

        <section className="panel span-4">
          <div className="panel-head">
            <h2 className="panel-title">Share of AI answers by engine</h2>
            <a className="link" href="#/ai-visibility/prompts" style={{ fontSize: 14 }}>Prompts</a>
          </div>
          <div>
            {ENGINE_SHARE.map(e => (
              <div key={e.engine} className="engine-row" title={`Best competitor: ${e.best}%`}>
                <BrandIcon name={e.engine} size={20} />
                <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{e.engine}</span>
                  <span className="label" style={{ fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Leader {e.best}%</span>
                </span>
                <span className="bar-track"><span className="bar-fill" style={{ display: 'block', width: `${(e.Sephora / 14) * 100}%`, background: e.Sephora >= 10 ? C.ink : C.accent }} /></span>
                <span className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{e.Sephora}%</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel span-8">
          <div className="panel-head">
            <h2 className="panel-title">Top fixes by revenue at stake</h2>
            <a className="link" href="#/queue" style={{ fontSize: 14 }}>Action Queue</a>
          </div>
          <div className="row-list">
            {top.length === 0 && <div className="panel-pad meta">Nothing open in this scope. Agents run again Monday.</div>}
            {top.map((i, n) => (
              <button key={i.id} type="button" className="row" onClick={() => openIssue(i.id)}>
                <span className="rank">{n + 1}</span>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.title}</span>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TierBadge tier={i.tier} compact />
                    <MarketChips ids={i.marketIds} max={3} />
                    <span className="label">{i.team}</span>
                  </span>
                </span>
                <span className="money-badge">{eur(i.revenue)}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel span-4">
          <div className="panel-head">
            <h2 className="panel-title">Pipeline · {stageTotal} fixes</h2>
            <a className="link" href="#/impact" style={{ fontSize: 14 }}>Impact</a>
          </div>
          <div className="panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="stage-bar" role="img" aria-label={stages.map(s => `${s.label} ${s.n}`).join(', ')}>
              {stages.filter(s => s.n).map(s => <span key={s.id} style={{ width: `${(s.n / stageTotal) * 100}%`, background: STAGE_COLORS[s.id] }} />)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 16px' }}>
              {stages.map(s => (
                <div key={s.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: STAGE_COLORS[s.id] }} />{s.label}</span>
                  <span className="kpi-value" style={{ fontSize: 24 }}>{s.n}</span>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="label">Measured revenue lift from shipped fixes</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span className="kpi-value pos" style={{ fontSize: 30, color: 'var(--ok)' }}>+{eur(LIFT_WEEKLY[LIFT_WEEKLY.length - 1].cumulative * 1000)}</span>
                <span className="label">since week 39</span>
              </div>
            </div>
          </div>
        </section>

        <section className="panel span-6">
          <div className="panel-head">
            <h2 className="panel-title">Hub health</h2>
            <a className="link" href={`#/markets/${scope.market ?? 'fr'}`} style={{ fontSize: 14 }}>Markets</a>
          </div>
          <div className="row-list">
            {HUBS.map(h => {
              const ms = MARKETS.filter(m => m.hub === h.id);
              const health = Math.round(ms.reduce((s, m) => s + m.health, 0) / ms.length);
              const issues = ms.reduce((s, m) => s + m.openIssues, 0);
              return (
                <a key={h.id} className="row" href={`#/markets/${ms[0].id}`}>
                  <span style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: healthColor(health) }} />
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontWeight: 600 }}>{h.name}</span>
                    <span className="label">{h.count} markets · {h.owner}</span>
                  </span>
                  <span className="label" style={{ width: 120, whiteSpace: "nowrap" }}>{issues} open issues</span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', width: 64 }}>
                    <span className="kpi-value" style={{ fontSize: 22 }}>{health}</span>
                    <span className="label" style={{ fontSize: 12, color: healthColor(health) }}>{healthLabel(health)}</span>
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="panel span-6">
          <div className="panel-head">
            <h2 className="panel-title">Agents · last run Mon 06:05 GST</h2>
            <a className="link" href="#/studio/agents" style={{ fontSize: 14 }}>Agent Studio</a>
          </div>
          <div className="row-list">
            {AGENTS.map(a => {
              const paused = pausedAgents[a.id];
              const st = paused ? { t: 'Paused', c: 'var(--warn)', I: PauseCircle } : a.status === 'error' ? { t: 'Run failed', c: 'var(--risk)', I: AlertTriangle } : a.status === 'running' ? { t: 'Running', c: 'var(--info)', I: CircleDot } : { t: 'Healthy', c: 'var(--ok)', I: CheckCircle2 };
              return (
                <a key={a.id} className="row" href={a.status === 'error' ? '#/studio/runs' : '#/studio/agents'}>
                  <span className="bi bi-tile" style={{ width: 28, height: 28, background: a.kind === 'orchestrator' ? 'var(--accent)' : 'var(--ink)' }}><Bot size={15} /></span>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                    <span style={{ fontWeight: 600 }}>{a.name}</span>
                    <span className="label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.signalsRead.toLocaleString()} signals read · {a.actionsTaken} actions</span>
                  </span>
                  <span className="pill" style={{ color: st.c, background: '#f6f6f6' }}><st.I size={13} />{st.t}</span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="panel span-12">
          <div className="panel-head">
            <h2 className="panel-title">Data and action connections</h2>
            <a className="link" href="#/studio/integrations" style={{ fontSize: 14 }}>Integrations</a>
          </div>
          <div className="panel-pad" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
            {INTEGRATIONS.map(x => {
              const s = STATE_UI[x.state as keyof typeof STATE_UI];
              return (
                <div key={x.name} className="int-tile" title={x.detail}>
                  <BrandIcon name={x.name} size={22} />
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.name}</span>
                    <span className="label" style={{ fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.detail}</span>
                  </span>
                  <span title={s.label} style={{ color: s.color, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 500 }}><s.Icon size={14} />{s.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
