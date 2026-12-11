import { useMemo, useState } from 'react';
import { Download, Flag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, ComposedChart, Line, Cell } from 'recharts';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Button } from '@astryxdesign/core/Button';
import { Table, proportional } from '@astryxdesign/core/Table';
import { PageHead, Panel, Kpi, SampleTag, AgentTag } from '../components/ui';
import { useStore } from '../state/store';
import { FUNNEL, LIFT_BY_TYPE, LIFT_BY_MARKET, LIFT_WEEKLY, SHIPPED, BE_EVENTS } from '../data/insights';
import { marketById } from '../data/markets';
import { compact, eur } from '../lib/format';
import { ChartFrame, C, axisProps, tooltipStyle, Legend } from './charts';

type Period = '7d' | '30d' | '90d';
const PERIOD: Record<Period, { lift: number; conf: string; f: number; weeks: number; label: string }> = {
  '7d': { lift: 41000, conf: 'low', f: 0.22, weeks: 2, label: 'Last 7 days' },
  '30d': { lift: 186000, conf: 'medium', f: 1, weeks: 5, label: 'Last 30 days' },
  '90d': { lift: 512000, conf: 'medium', f: 2.7, weeks: 12, label: 'Last 90 days' },
};

type ShipRow = { id: string; fix: string; market: string; type: string; shipped: string; clicks: string; clicksD: number; cites: string; rev: string; revD: number; conf: string };

const pctD = (a: number, b: number) => (a ? Math.round(((b - a) / a) * 100) : 0);

export default function Impact() {
  const { notify } = useStore();
  const [period, setPeriod] = useState<Period>('30d');
  const P = PERIOD[period];

  const funnel = FUNNEL.map(s => ({ ...s, n: Math.round(s.n * (period === '30d' ? 1 : period === '7d' ? 0.25 : 2.6)) }));
  const weekly = LIFT_WEEKLY.slice(-P.weeks).reduce<{ week: string; lift: number; cumulative: number }[]>((acc, w) => [...acc, { week: w.week, lift: w.lift, cumulative: (acc.at(-1)?.cumulative ?? 0) + w.lift }], []);
  const byType = [...LIFT_BY_TYPE].sort((a, b) => b.median - a.median);
  const byMarket = LIFT_BY_MARKET.map(x => ({ ...x, lift: Math.round(x.lift * P.f) }));
  const rows: ShipRow[] = useMemo(() => SHIPPED.map(s => ({
    id: s.id, fix: s.fix, market: s.market, type: s.type, shipped: s.shipped,
    clicks: `${compact(s.clicks[0])} → ${compact(s.clicks[1])}`, clicksD: pctD(s.clicks[0], s.clicks[1]),
    cites: `${s.cites[0]} → ${s.cites[1]}`,
    rev: `${eur(s.rev[0])} → ${eur(s.rev[1])}`, revD: pctD(s.rev[0], s.rev[1]),
    conf: s.conf,
  })), []);

  const max = funnel[0].n;

  return (
    <div className="page">
      <PageHead
        eyebrow={<>S10 · Proving ROI <SampleTag /></>}
        title="Impact Tracker"
        sub="Every shipped fix is measured by the Verify skill: before/after on GSC, AI citations and GA revenue, with an honest confidence label."
        right={<>
          <span data-demo="impact-filter">
            <SegmentedControl label="Time period" value={period} onChange={v => setPeriod(v as Period)}>
              <SegmentedControlItem value="7d" label="7 days" />
              <SegmentedControlItem value="30d" label="30 days" />
              <SegmentedControlItem value="90d" label="90 days" />
            </SegmentedControl>
          </span>
          <span data-demo="impact-export">
            <Button variant="primary" label="Export for QBR" icon={<Download size={15} />} onClick={() => notify('Exported QBR pack (PDF)')} />
          </span>
        </>}
      />

      <div data-demo="impact-headline" className="panel" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap', background: 'var(--ink)', color: '#fff', borderColor: 'var(--ink)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13, opacity: .7, fontWeight: 600 }}>{P.label} · attributed lift</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 46, lineHeight: 1 }}>+{eur(P.lift)}</span>
          <span style={{ fontSize: 13, opacity: .8 }}>attributed lift ({P.conf} confidence) from {funnel[3].n} measured fixes</span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '6px 28px', fontSize: 13 }}>
          <span style={{ opacity: .65 }}>Median click lift</span><span style={{ opacity: .65 }}>New AI citations</span><span style={{ opacity: .65 }}>Hit rate</span>
          <b style={{ fontSize: 22 }}>+4.6%</b><b style={{ fontSize: 22 }}>+{Math.round(38 * P.f)}</b><b style={{ fontSize: 22 }}>{Math.round((funnel[4].n / funnel[3].n) * 100)}%</b>
        </div>
      </div>

      <div className="grid-2">
        <Panel title="Fix funnel" right={<span className="meta">{P.label}</span>} pad>
          <ChartFrame height={230} columns={['Stage', 'Fixes', '% of recommended']} rows={funnel.map(s => [s.stage, s.n, `${Math.round((s.n / max) * 100)}%`])}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
              {funnel.map((s, i) => (
                <div key={s.stage} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 70px', gap: 12, alignItems: 'center', fontSize: 13 }}>
                  <span style={{ fontWeight: 600 }}>{s.stage}</span>
                  <div style={{ height: 28, background: '#f1f1f1', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${(s.n / max) * 100}%`, height: '100%', background: i === funnel.length - 1 ? C.ok : C.ink, opacity: 1 - i * 0.12, borderRadius: 4 }} />
                  </div>
                  <span className="num" style={{ textAlign: 'right' }}><b>{s.n}</b> <span className="meta">{Math.round((s.n / max) * 100)}%</span></span>
                </div>
              ))}
            </div>
          </ChartFrame>
        </Panel>
        <Panel title="Weekly lift" right={<Legend items={[{ label: 'Weekly €K', color: C.light }, { label: 'Cumulative €K', color: C.accent }]} />} pad>
          <ChartFrame height={230} columns={['Week', 'Lift €K', 'Cumulative €K']} rows={weekly.map(w => [w.week, w.lift, w.cumulative])}>
            <ResponsiveContainer>
              <ComposedChart data={weekly} margin={{ left: -14, right: 8 }}>
                <CartesianGrid stroke="#EFECE8" vertical={false} />
                <XAxis dataKey="week" {...axisProps} />
                <YAxis yAxisId="l" {...axisProps} unit="K" />
                <YAxis yAxisId="r" orientation="right" {...axisProps} unit="K" />
                <RTooltip {...tooltipStyle} formatter={(v) => `€${v}K`} />
                <Bar yAxisId="l" dataKey="lift" fill={C.light} radius={[3, 3, 0, 0]} />
                <Line yAxisId="r" dataKey="cumulative" stroke={C.accent} strokeWidth={2.4} dot={{ r: 3, fill: C.accent }} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      </div>

      <div className="grid-2">
        <Panel title="Median click lift by fix type" pad>
          <ChartFrame height={240} columns={['Fix type', 'Median click lift']} rows={LIFT_BY_TYPE.map(x => [x.type, `+${x.median}%`])}>
            <ResponsiveContainer>
              <BarChart data={byType} layout="vertical" margin={{ left: 20, right: 24 }}>
                <CartesianGrid stroke="#EFECE8" horizontal={false} />
                <XAxis type="number" {...axisProps} unit="%" />
                <YAxis type="category" dataKey="type" {...axisProps} width={100} />
                <RTooltip {...tooltipStyle} formatter={(v) => `+${v}%`} />
                <Bar dataKey="median" radius={[0, 3, 3, 0]}>{byType.map(x => <Cell key={x.type} fill={x.type === 'Schema' ? C.accent : C.ink} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
          <div className="meta" style={{ marginTop: 6 }}>Schema fixes: +6% clicks median. Technical fixes lift more but take longer to ship.</div>
        </Panel>
        <Panel title="Attributed lift by market (€K)" pad>
          <ChartFrame height={240} columns={['Market', 'Lift €K']} rows={byMarket.map(x => [x.market, x.lift])}>
            <ResponsiveContainer>
              <BarChart data={byMarket} margin={{ left: -14, right: 8 }}>
                <CartesianGrid stroke="#EFECE8" vertical={false} />
                <XAxis dataKey="market" {...axisProps} />
                <YAxis {...axisProps} />
                <RTooltip {...tooltipStyle} formatter={(v) => `€${v}K`} />
                <Bar dataKey="lift" fill={C.ink} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      </div>

      <Panel title="Shipped fixes · before / after" right={<AgentTag label="Measured by Verify skill" />}>
        <Table<ShipRow>
          data={rows}
          idKey="id"
          hasHover
          columns={[
            { key: 'fix', header: 'Fix', width: proportional(2.2, { minWidth: 220 }), renderCell: r => <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b>{r.fix}</b><span className="mono" style={{ color: 'var(--muted)' }}>{r.id}</span></div> },
            { key: 'market', header: 'Market', renderCell: r => { const m = marketById(r.market); return <span className="chip">{m?.flag} {m?.code}</span>; } },
            { key: 'type', header: 'Type' },
            { key: 'shipped', header: 'Shipped' },
            { key: 'clicks', header: 'GSC clicks', width: proportional(1.4, { minWidth: 170 }), renderCell: r => <span className="num">{r.clicks} <span className={r.clicksD >= 0 ? 'pos' : 'neg'}>({r.clicksD >= 0 ? '+' : ''}{r.clicksD}%)</span></span> },
            { key: 'cites', header: 'AI citations', renderCell: r => <span className="num">{r.cites}</span> },
            { key: 'rev', header: 'Revenue', width: proportional(1.6, { minWidth: 190 }), renderCell: r => <span className="num">{r.rev} <span className={r.revD >= 0 ? 'pos' : 'neg'}>({r.revD >= 0 ? '+' : ''}{r.revD}%)</span></span> },
            { key: 'conf', header: 'Confidence', width: proportional(1.2, { minWidth: 150 }), renderCell: r => <span className="chip" style={{ background: r.conf === 'High' ? '#eef6f1' : r.conf.startsWith('Noisy') || r.conf.startsWith('Low') ? '#fdf4e6' : undefined, color: r.conf === 'High' ? '#1F7A4D' : r.conf.startsWith('Noisy') || r.conf.startsWith('Low') ? '#8a5300' : undefined }}>{r.conf}</span> },
          ]}
        />
      </Panel>

      <Panel title="BrightEdge annotation timeline" right={<span className="meta">Events created by the agents so BrightEdge charts show when each fix went live</span>} pad>
        <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${BE_EVENTS.length}, 1fr)`, gap: 12, paddingTop: 18 }}>
          <div style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 2, background: 'var(--line)' }} />
          {BE_EVENTS.map(e => (
            <div key={e.date + e.label} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ width: 14, height: 14, borderRadius: 14, background: 'var(--ink)', border: '3px solid var(--paper)', boxShadow: '0 0 0 1px var(--ink)' }} />
              <span className="label num" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><Flag size={11} /> {e.date}</span>
              <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{e.label}</span>
              <AgentTag label={e.by} />
            </div>
          ))}
        </div>
      </Panel>

      <div className="kpi-row cols-4">
        <Kpi label="Recommended → shipped" value={`${Math.round((funnel[2].n / funnel[0].n) * 100)}%`} source="Funnel, selected period" />
        <Kpi label="Avg. time to ship" value="9.4 days" delta="−2.1 days vs Q3" deltaGood source="Jira created → Done" />
        <Kpi label="Rejected by humans" value="11%" delta="reasons fed back to agents" source="Reject reasons in Approvals" />
        <Kpi label="Agent cost / € lift" value="€0.004" delta="tokens + BrightEdge API" deltaGood source="Run log tokens × price" />
      </div>
    </div>
  );
}
