import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, Cell } from 'recharts';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { Avatar } from '@astryxdesign/core/Avatar';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Button } from '@astryxdesign/core/Button';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Table, proportional } from '@astryxdesign/core/Table';
import { Banner } from '@astryxdesign/core/Banner';
import { Panel, Kpi, TierBadge, SampleTag, StatusText, AgentTag, Confidence } from '../components/ui';
import { SiteLink } from '../components/ui';
import { useStore } from '../state/store';
import { FR_COMPETITORS, FR_MOVERS, healthColor, healthLabel, hubById, marketById, marketsInHub, type Market } from '../data/markets';
import { AGENTS } from '../data/ops';
import type { Status } from '../data/issues';
import { PROMPT_GROUPS, GAP_PROMPTS, SHIPPED } from '../data/insights';
import { compact, eur, int, signed } from '../lib/format';
import { ChartFrame, C, axisProps, tooltipStyle } from './charts';
import { BrandIcon } from '../components/BrandIcon';
import { domainUrl } from '../lib/links';

const COMPETITORS_BY: Record<string, string[]> = {
  uk: ['Boots', 'Space NK', 'Lookfantastic', 'Cult Beauty'],
  de: ['Douglas', 'Flaconi', 'Notino', 'dm'],
  it: ['Douglas', 'Notino', 'Pinalli', 'Kiko'],
  ME: ['Faces', 'Namshi', 'Boutiqaat', 'Noon'],
  SEA: ['Watsons', 'Lookfantastic', 'Mecca', 'Guardian'],
  LATAM: ['Beleza na Web', 'Liverpool', 'O Boticário', 'Época'],
  EU: ['Douglas', 'Notino', 'Marionnaud', 'Lookfantastic'],
};

const DIRS: Record<string, string[]> = {
  ME: ['/brands/dior/', '/makeup/', '/fragrance/oud/', '/gifts/ramadan/', '/brands/huda-beauty/', '/skincare/'],
  default: ['/search/', '/fragrance/', '/makeup/foundation/', '/brands/rhode/', '/skincare/serums/', '/sephora-collection/'],
};

function hashStr(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; }

function moversFor(m: Market) {
  if (m.id === 'fr') return FR_MOVERS;
  const h = hashStr(m.id);
  const dirs = DIRS[m.hub === 'ME' ? 'ME' : 'default'];
  const scale = Math.max(2000, m.gscClicks / 40);
  return dirs.map((dir, i) => ({ dir, delta: Math.round((((h * (i + 3)) % 200) - 90) / 100 * scale) })).sort((a, b) => a.delta - b.delta);
}

function competitorsFor(m: Market) {
  if (m.id === 'fr') return FR_COMPETITORS;
  const names = COMPETITORS_BY[m.id] ?? COMPETITORS_BY[m.hub] ?? COMPETITORS_BY.EU;
  const h = hashStr(m.id);
  return names.map((name, i) => ({ name, sov: +(4 + ((h * (i + 2)) % 120) / 10).toFixed(1), delta: ((h * (i + 5)) % 60) - 20 }));
}

type IssueRow = { id: string; title: string; type: string; revenue: number; tier: 'auto' | 'approval' | 'human'; status: Status; team: string; confidence: number };
type PromptRow = { group: string; prompts: number; mention: number; citations: number; sentiment: number; delta: number; topUrl: string };

export default function MarketPage() {
  const { marketId = '' } = useParams();
  const nav = useNavigate();
  const { scope, setScope, issueList, openIssue } = useStore();
  const m = marketById(marketId);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    if (m && scope.market !== m.id) setScope({ hub: m.hub, market: m.id });
  }, [m?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const issues = useMemo(() => issueList.filter(i => m && i.marketIds.includes(m.id)).sort((a, b) => b.revenue - a.revenue), [issueList, m]);

  if (!m) {
    return (
      <div className="page">
        <EmptyState title="Market not found" description={`“${marketId}” is not one of the 30 BrightEdge market accounts. The US (sephora.com) is not in BrightEdge scope yet.`} actions={<Button label="Back to France" variant="primary" href="#/markets/fr" />} />
      </div>
    );
  }

  const hub = hubById(m.hub);
  const agent = AGENTS.find(a => a.id === m.hub.toLowerCase());
  const movers = moversFor(m);
  const comps = competitorsFor(m);
  const isME = m.hub === 'ME';
  const local = issues.filter(i => !i.global);
  const technical = issues.filter(i => i.global || i.type === 'Technical');
  const shipped = SHIPPED.filter(s => s.market === m.id);
  const scale = m.id === 'fr' ? 1 : m.promptGroups / 127;
  const prompts: PromptRow[] = PROMPT_GROUPS.map(p => ({ ...p, prompts: Math.max(4, Math.round(p.prompts * scale)), citations: Math.round(p.citations * scale) }));
  const gaps = GAP_PROMPTS.filter(g => g.market === m.id);

  const issueRows: IssueRow[] = local.map(i => ({ id: i.id, title: i.title, type: i.type, revenue: i.revenue, tier: i.tier, status: i.status, team: i.team, confidence: i.confidence }));

  return (
    <div className="page">
      {/* header */}
      <div className="page-head">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span style={{ fontSize: 44, lineHeight: 1 }} aria-hidden>{m.flag}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="eyebrow">Global › {m.hub} › {m.name} {m.real && <SampleTag />}</span>
            <h1 className="display display-xl">{m.name} <span style={{ fontFamily: 'var(--font-family-body)', fontSize: 16, color: 'var(--muted)', fontWeight: 400 }}><a className="link" href={domainUrl(m.domain)} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)' }}>{m.domain}</a></span></h1>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', fontSize: 13 }}>
              <span className="meta">BrightEdge account <b className="mono" style={{ color: 'var(--ink)' }}>{m.beId}</b></span>
              <span className="meta">{hub.name} hub</span>
              <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Avatar name={hub.owner} size="xsm" /> <span className="meta">Owner: <b style={{ color: 'var(--ink)' }}>{hub.owner}</b></span></span>
              <span className="meta">Last agent run: {agent?.lastRun}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <span className="eyebrow">Health score</span>
          <span style={{ fontSize: 34, fontWeight: 650, color: healthColor(m.health) }} className="num">{m.health}</span>
          <span className="meta">{healthLabel(m.health)}</span>
        </div>
      </div>

      {isME && (
        <Banner status="info" title="Shared domain: 6 markets on sephora.me" collapsible={false}
          description={<>Each market has its own BrightEdge account and its own data, split by locale path: UAE uses <span className="mono">/ae-en</span>, KSA <span className="mono">/sa-ar</span>, Bahrain <span className="mono">/bh-en</span>, Qatar <span className="mono">/qa-en</span>, Kuwait <span className="mono">/kw-en</span>, Oman <span className="mono">/om-en</span>.</>}
          endContent={
            <SegmentedControl size="sm" label="ME market" value={m.id} onChange={v => nav(`/markets/${v}`)}>
              {marketsInHub('ME').map(x => <SegmentedControlItem key={x.id} value={x.id} label={`${x.flag} ${x.code}`} />)}
            </SegmentedControl>
          }
        />
      )}

      <TabList value={tab} onChange={setTab} hasDivider>
        <Tab value="overview" label="Overview" />
        <Tab value="issues" label={`Issues (${local.length})`} />
        <Tab value="ai" label="AI Visibility" />
        <Tab value="competitors" label="Competitors" />
        <Tab value="technical" label={`Technical (${technical.length})`} />
        <Tab value="impact" label="Impact" />
      </TabList>

      {tab === 'overview' && (
        <>
          <div className="kpi-row">
            <Kpi label="GSC clicks / mo" value={compact(m.gscClicks)} delta={`${signed(m.gscDelta, '%')} MoM`} deltaGood={m.gscDelta >= 0} source="Google Search Console via BrightEdge" />
            <Kpi label="Organic revenue (Nov)" value={eur(m.organicRev)} delta={`${int(m.orders)} orders`} source="Google Analytics via BrightEdge" />
            <Kpi label="AI mention share" value={`${m.aiShare}%`} delta={`${signed(m.aiShareDelta, ' pts')} WoW`} deltaGood={m.aiShareDelta >= 0} source="BrightEdge AI Brand Presence" />
            <Kpi label="Open issues" value={m.openIssues} delta={`${local.filter(i => i.status === 'proposed').length} awaiting decision`} source="Planner backlog for this market" />
            <Kpi label="AI sentiment" value={`${m.sentiment}%`} delta="positive" deltaGood source="BrightEdge AI Brand Presence" />
          </div>
          <div className="grid-60-40">
            <Panel title="Biggest movers · estimated visits MoM" right={m.id === 'fr' ? <SampleTag /> : <span className="label">generated sample</span>} pad>
              <ChartFrame height={240} columns={['Directory', 'Δ est. visits']} rows={movers.map(x => [x.dir, signed(x.delta)])}>
                <ResponsiveContainer>
                  <BarChart data={movers} layout="vertical" margin={{ left: 40, right: 16 }}>
                    <CartesianGrid stroke="#EFECE8" horizontal={false} />
                    <XAxis type="number" {...axisProps} tickFormatter={v => compact(v)} />
                    <YAxis type="category" dataKey="dir" {...axisProps} width={150} />
                    <RTooltip {...tooltipStyle} formatter={(v) => signed(Number(v))} />
                    <Bar dataKey="delta" radius={[2, 2, 2, 2]}>{movers.map(x => <Cell key={x.dir} fill={x.delta < 0 ? C.accent : C.ok} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartFrame>
            </Panel>
            <Panel title="Competitor strip · share of voice">
              <div className="row-list">
                {comps.map(c => (
                  <div key={c.name} className="row" style={{ cursor: 'default' }}>
                    <span style={{ flex: 1, fontWeight: 600 }}>{c.name}</span>
                    <span className="num">{c.sov}%</span>
                    <span className={`num ${c.delta > 0 ? 'neg' : 'pos'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 2, width: 70, justifyContent: 'flex-end' }} title="Competitor SOV change MoM (up = threat)">
                      {c.delta > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{signed(c.delta, '%')}
                    </span>
                  </div>
                ))}
              </div>
              {m.id === 'fr' && <div className="meta" style={{ padding: '10px 20px', display: 'flex', gap: 6 }}><Info size={14} /> Nocibé SOV +186% MoM · 32 attack, 14 quick-win opportunities · “black friday” is the top attack topic.</div>}
            </Panel>
          </div>
          <Panel title="Top issues in this market" right={<Button size="sm" variant="ghost" label="All issues" onClick={() => setTab('issues')} />}>
            <div className="row-list">
              {local.slice(0, 4).map((i, n) => (
                <button key={i.id} type="button" className="row" onClick={() => openIssue(i.id)}>
                  <span className="rank">{n + 1}</span>
                  <span style={{ flex: 1, fontWeight: 600, fontSize: 13.5 }}>{i.title}</span>
                  <StatusText status={i.status} />
                  <span className="money">{eur(i.revenue)}</span>
                  <TierBadge tier={i.tier} compact />
                </button>
              ))}
              {!local.length && <div style={{ padding: 20 }}><EmptyState isCompact title="No open issues this week" description="The agents will plan again on Monday." /></div>}
            </div>
          </Panel>
        </>
      )}

      {tab === 'issues' && (
        <Panel title={`Issues · ${m.name}`} right={<AgentTag label={`${m.hub} hub`} />}>
          <Table<IssueRow>
            data={issueRows}
            idKey="id"
            hasHover
            emptyState={<EmptyState isCompact title="Nothing for this market this week" description="The agents will plan again on Monday." />}
            columns={[
              { key: 'title', header: 'Issue', width: proportional(3, { minWidth: 280 }), renderCell: r => <a href="#" className="link" onClick={e => { e.preventDefault(); openIssue(r.id); }} style={{ fontWeight: 600 }}>{r.title}</a> },
              { key: 'type', header: 'Type' },
              { key: 'revenue', header: '€ at stake', align: 'end', renderCell: r => <span className="money">{eur(r.revenue)}</span> },
              { key: 'confidence', header: 'Confidence', renderCell: r => <Confidence value={r.confidence} /> },
              { key: 'tier', header: 'Tier', renderCell: r => <TierBadge tier={r.tier} compact /> },
              { key: 'team', header: 'Team' },
              { key: 'status', header: 'Status', renderCell: r => <StatusText status={r.status} /> },
            ]}
          />
        </Panel>
      )}

      {tab === 'ai' && (
        <>
          <div className="kpi-row cols-4">
            <Kpi label="Prompt groups" value={m.promptGroups} source="BrightEdge AI Catalyst" />
            <Kpi label="Tracked prompts" value={int(m.prompts)} source="BrightEdge AI Catalyst" />
            <Kpi label="Cited Sephora URLs" value={m.id === 'fr' ? '997' : int(Math.round(m.prompts * 0.43))} source="AI Brand Presence citations" />
            <Kpi label="URLs with AEO recs" value={m.id === 'fr' ? '14,410' : int(Math.round(m.keywords * 4.1))} source="BrightEdge AEO recommendations" />
          </div>
          <Panel title="Prompt groups" right={m.id === 'fr' ? <SampleTag /> : <span className="label">scaled sample</span>}>
            <Table<PromptRow>
              data={prompts}
              idKey="group"
              hasHover
              density="compact"
              columns={[
                { key: 'group', header: 'Prompt group', width: proportional(1.6, { minWidth: 160 }), renderCell: r => <b>{r.group}</b> },
                { key: 'prompts', header: 'Prompts', align: 'end' },
                { key: 'mention', header: 'Mention %', align: 'end', renderCell: r => `${r.mention}%` },
                { key: 'citations', header: 'Citations', align: 'end' },
                { key: 'sentiment', header: 'Sentiment', align: 'end', renderCell: r => `${r.sentiment}%` },
                { key: 'delta', header: 'Δ week', align: 'end', renderCell: r => <span className={r.delta >= 0 ? 'pos' : 'neg'}>{signed(r.delta, ' pts')}</span> },
                { key: 'topUrl', header: 'Top cited URL', width: proportional(2, { minWidth: 200 }), renderCell: r => <SiteLink url={r.topUrl} /> },
              ]}
            />
          </Panel>
          {gaps.length > 0 && (
            <Panel title="Gap prompts · competitor cited, Sephora not">
              <div className="row-list">
                {gaps.map(g => (
                  <div key={g.prompt} className="row" style={{ cursor: 'default' }}>
                    <span style={{ flex: 1 }}>“{g.prompt}”</span>
                    <span className="chip"><BrandIcon name={g.engine} size={13} />{g.engine}</span>
                    <span className="meta">cited: {g.competitor}</span>
                    <Button size="sm" label="Open fix" onClick={() => openIssue(g.issueId)} />
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </>
      )}

      {tab === 'competitors' && (
        <Panel title="Competitors · share of voice and AI mention" pad>
          <ChartFrame height={260} columns={['Competitor', 'SOV %', 'Δ MoM']} rows={[['Sephora', `${m.aiShare}%`, signed(m.aiShareDelta, ' pts')], ...comps.map(c => [c.name, `${c.sov}%`, signed(c.delta, '%')])]}>
            <ResponsiveContainer>
              <BarChart data={[{ name: 'Sephora', sov: m.aiShare }, ...comps]} margin={{ left: -10, right: 10 }}>
                <CartesianGrid stroke="#EFECE8" vertical={false} />
                <XAxis dataKey="name" {...axisProps} />
                <YAxis {...axisProps} unit="%" />
                <RTooltip {...tooltipStyle} formatter={(v) => `${v}%`} />
                <Bar dataKey="sov" radius={[3, 3, 0, 0]}>{[{ name: 'Sephora' }, ...comps].map(c => <Cell key={c.name} fill={c.name === 'Sephora' ? C.accent : C.grey} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      )}

      {tab === 'technical' && (
        <Panel title="Technical issues touching this market" right={<span className="meta">incl. global template issues</span>}>
          <div className="row-list">
            {technical.map(i => (
              <button key={i.id} type="button" className="row" onClick={() => openIssue(i.id)}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 13.5 }}>{i.global && <span className="chip" style={{ marginRight: 6, height: 18, fontSize: 12 }}>Global · {i.marketIds.length} markets</span>}{i.title}</span>
                  <SiteLink url={i.url} muted inButton />
                </span>
                {i.jiraKey && <span className="chip mono">{i.jiraKey}</span>}
                <StatusText status={i.status} />
                <span className="money">{eur(i.revenue)}</span>
              </button>
            ))}
            {m.id === 'fr' && <div className="meta" style={{ padding: '10px 20px' }}><span className="mono">/shop/parfum-c301/</span>: 0 schema types (competitors have Product, Offer, AggregateRating, ItemList) · LCP 12.2s · INP 389ms <SampleTag /></div>}
            {!technical.length && <div style={{ padding: 20 }}><EmptyState isCompact title="No technical issues" description="Crawl, schema and Core Web Vitals look healthy." /></div>}
          </div>
        </Panel>
      )}

      {tab === 'impact' && (
        <Panel title="Shipped fixes in this market">
          {shipped.length ? (
            <table className="matrix">
              <thead><tr><th>Fix</th><th>Shipped</th><th>GSC clicks</th><th>AI citations</th><th>Revenue</th><th>Confidence</th></tr></thead>
              <tbody>{shipped.map(s => (
                <tr key={s.id}>
                  <td><b>{s.fix}</b></td><td>{s.shipped}</td>
                  <td className="num">{compact(s.clicks[0])} → {compact(s.clicks[1])}</td>
                  <td className="num">{s.cites[0]} → {s.cites[1]}</td>
                  <td className="num">{eur(s.rev[0])} → {eur(s.rev[1])}</td>
                  <td><span className="chip">{s.conf}</span></td>
                </tr>
              ))}</tbody>
            </table>
          ) : <div style={{ padding: 20 }}><EmptyState isCompact title="No measured fixes yet" description="Lift is measured 14 days after a fix goes live." actions={<Button size="sm" label="Open Impact Tracker" href="#/impact" />} /></div>}
        </Panel>
      )}
    </div>
  );
}
