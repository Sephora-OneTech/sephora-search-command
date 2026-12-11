import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer } from 'recharts';
import { Selector } from '@astryxdesign/core/Selector';
import { Button } from '@astryxdesign/core/Button';
import { PageHead, Panel, Kpi, TierBadge, SampleTag, AgentTag, MarketChips } from '../components/ui';
import { useStore } from '../state/store';
import { HUBS, MARKETS, US_PLACEHOLDER, healthColor, healthLabel, marketById } from '../data/markets';
import { ACTIVITY } from '../data/ops';
import { VIS_SERIES, ENGINES, ENGINE_SHARE } from '../data/insights';
import { eur } from '../lib/format';
import { ChartFrame, C, axisProps, tooltipStyle, Legend } from './charts';

const SERIES = [
  { key: 'Sephora', color: C.accent, width: 2.6 },
  { key: 'Boots', color: C.ink, width: 1.6 },
  { key: 'Douglas', color: C.grey, width: 1.6 },
  { key: 'Nocibé', color: C.ai, width: 1.6, dashed: true },
  { key: 'Space NK', color: C.light, width: 1.6 },
] as const;

export default function CommandCenter() {
  const nav = useNavigate();
  const { issueList, scope, setScope, openIssue } = useStore();
  const [engine, setEngine] = useState<string>('all');

  const top5 = useMemo(() => {
    const inScope = issueList.filter(i => {
      if (['rejected', 'snoozed', 'verified'].includes(i.status)) return false;
      if (scope.market) return i.marketIds.includes(scope.market);
      if (scope.hub) return i.global ? i.marketIds.some(id => marketById(id)?.hub === scope.hub) : i.hub === scope.hub;
      return true;
    });
    return inScope.sort((a, b) => Number(!!b.global) - Number(!!a.global) || b.revenue - a.revenue).slice(0, 5);
  }, [issueList, scope]);

  const series = useMemo(() => {
    if (engine === 'all') return VIS_SERIES;
    const f = (ENGINE_SHARE.find(e => e.engine === engine)?.Sephora ?? 9.3) / 9.3;
    return VIS_SERIES.map(d => ({ ...d, Sephora: +(d.Sephora * f).toFixed(1) }));
  }, [engine]);

  const hubs = scope.hub ? HUBS.filter(h => h.id === scope.hub) : HUBS;

  return (
    <div className="page">
      <PageHead
        eyebrow={<>Week 50 · 7–13 Dec 2026 <SampleTag /></>}
        title="Command Center"
        sub="The weekly picture across Sephora’s 30 BrightEdge market accounts. Agents do the work; you decide."
        right={
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <CheckCircle2 size={15} color={C.ok} /> Agents last ran: Mon 06:00 GST · <b className="num">29 / 30</b> accounts
            </span>
            <a href="#/studio/runs" className="link" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--risk)' }}>
              <AlertTriangle size={13} /> LATAM run failed: AI Agent Insights not enabled
            </a>
          </div>
        }
      />

      <div className="kpi-row">
        <Kpi label="€ at stake" value="€2.4M" accent delta="↑ €180K vs W49" deltaGood={false} spark={[1.9, 2.0, 2.1, 2.0, 2.2, 2.3, 2.4]} source="GA revenue (via BrightEdge) × citation-gap model · Mon 8 Dec" />
        <Kpi label="AI mention share" value="9.3%" delta="+0.3 pts WoW" deltaGood spark={[8.4, 8.6, 8.7, 8.9, 9.0, 9.0, 9.3]} source="BrightEdge AI Brand Presence · 7 engines · Mon 8 Dec" />
        <Kpi label="Open fixes" value={<>142 <span style={{ fontSize: 14, color: 'var(--ok)' }}>↓18</span></>} delta="Top 10 per team this week" spark={[176, 171, 168, 160, 158, 160, 142]} source="Planner backlog after dedupe and team caps" />
        <Kpi label="Fixes live" value="37" delta="this week · 11 verified" deltaGood spark={[18, 22, 25, 21, 30, 33, 37]} source="Jira status = Done + BrightEdge event logged" />
        <Kpi label="Lift from fixes" value="+€186K" delta="last 30 days · medium conf." deltaGood spark={[40, 62, 81, 104, 131, 160, 186]} source="Verify skill · before/after on GSC + GA, seasonality-adjusted" />
      </div>

      <Panel title={<>Market health heat map <span className="meta" style={{ fontWeight: 400 }}>· colour = health score · click a tile to open the market</span></>}
        right={<div style={{ display: 'flex', gap: 12, fontSize: 12, alignItems: 'center' }}>{[80, 65, 55, 40].map(h => <span key={h} style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><span style={{ width: 10, height: 10, borderRadius: 2, background: healthColor(h) }} />{healthLabel(h)}</span>)}</div>}
        pad>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {hubs.map(h => (
            <div key={h.id} className="heat-hub">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontWeight: 650, fontSize: 13 }}>{h.name} hub <span className="meta">· {h.count} markets · {h.owner}</span></span>
                <button type="button" className="link" style={{ all: 'unset', cursor: 'pointer', fontSize: 12, textDecoration: 'underline', color: 'var(--muted)' }} onClick={() => setScope({ hub: h.id })}>Scope to {h.id}</button>
              </div>
              <div className="heat-grid">
                {MARKETS.filter(m => m.hub === h.id).map(m => (
                  <button key={m.id} type="button" className="heat-tile" style={{ ['--hc' as string]: healthColor(m.health) }}
                    title={`${m.name} · health ${m.health} (${healthLabel(m.health)}) · ${m.domain}`}
                    onClick={() => { setScope({ hub: m.hub, market: m.id }); nav(`/markets/${m.id}`); }}>
                    <span className="h-name">{m.flag} {m.name}</span>
                    <span className="h-score" style={{ color: healthColor(m.health) }}>{m.health}</span>
                    <span className="h-meta">{m.openIssues} open · AI {m.aiShare}%</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!scope.hub && (
            <div className="heat-grid">
              <div className="heat-tile disabled" style={{ ['--hc' as string]: '#cfcfcf' }} aria-disabled>
                <span className="h-name">{US_PLACEHOLDER.flag} {US_PLACEHOLDER.name}</span>
                <span className="h-score" style={{ color: 'var(--muted)' }}>—</span>
                <span className="h-meta">{US_PLACEHOLDER.note}</span>
              </div>
            </div>
          )}
        </div>
      </Panel>

      <div className="grid-60-40">
        <Panel title="Top 5 issues by € at stake" right={<Button size="sm" variant="ghost" label="All global issues" href="#/global-issues" icon={<ArrowRight size={14} />} />}>
          <div className="row-list">
            {top5.map((i, n) => (
              <button key={i.id} type="button" className="row" data-demo={`top-issue-${i.id}`} onClick={() => openIssue(i.id)}>
                <span className="rank">{n + 1}</span>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 13.5 }}>{i.global && <span className="chip" style={{ marginRight: 6, height: 18, fontSize: 12 }}>Global</span>}{i.title}</span>
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    {i.global ? <span className="meta">{i.marketIds.length} markets</span> : <MarketChips ids={i.marketIds} />}
                    <span className="meta">· {i.team} · {i.signal}</span>
                  </span>
                </div>
                <span className="money" style={{ fontSize: 15 }}>{eur(i.revenue)}</span>
                <TierBadge tier={i.tier} compact />
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Agent activity feed" right={<span className="meta">Mon 8 Dec · GST</span>}>
          <div>
            {ACTIVITY.map((a, i) => (
              <div key={i} className="feed-item">
                <span className="feed-time">{a.t}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ color: a.error ? 'var(--risk)' : undefined }}>{a.error && <AlertTriangle size={12} style={{ marginRight: 4, verticalAlign: -1 }} />}{a.text}</span>
                  <span><AgentTag label={a.who} /></span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title={<>AI visibility vs competitors <span className="meta" style={{ fontWeight: 400 }}>· mention share %, 12 weeks</span> <SampleTag /></>} pad>
        <ChartFrame
          height={280}
          extra={<>
            <div style={{ width: 200 }}>
              <Selector label="Engine" isLabelHidden size="sm" value={engine} onChange={v => setEngine(v ?? 'all')} options={[{ value: 'all', label: 'All engines (blend)' }, ...ENGINES.map(e => ({ value: e, label: e }))]} />
            </div>
            <Legend items={SERIES.map(s => ({ label: s.key, color: s.color, dashed: 'dashed' in s }))} />
          </>}
          columns={['Week', ...SERIES.map(s => s.key)]}
          rows={series.map(d => [d.week, ...SERIES.map(s => `${d[s.key]}%`)])}
        >
          <ResponsiveContainer>
            <LineChart data={series} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#EFECE8" vertical={false} />
              <XAxis dataKey="week" {...axisProps} />
              <YAxis {...axisProps} unit="%" />
              <RTooltip {...tooltipStyle} formatter={(v) => `${v}%`} />
              {SERIES.map(s => (
                <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color} strokeWidth={s.width} dot={false} strokeDasharray={'dashed' in s ? '5 4' : undefined} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
        <div className="meta" style={{ marginTop: 8 }}>UK: Sephora 9.3%, Boots 16.8%, Space NK 6.1% · Nocibé FR share of voice +186% MoM · FR AI sentiment 92.1% positive.</div>
      </Panel>
    </div>
  );
}
