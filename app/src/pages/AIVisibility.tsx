import { Fragment, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, Wand2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { Table } from '@astryxdesign/core/Table';
import { ENGINES, PROMPT_GROUPS, TOP_CITED, COMPETITOR_BOARD, ENGINE_SHARE, GAP_PROMPTS } from '../data/insights';
import { marketById } from '../data/markets';
import { useStore } from '../state/store';
import { AgentTag, Kpi, MarketChip, PageHead, Panel, SampleTag, Spark } from '../components/ui';
import { SiteLink } from '../components/ui';
import { BrandIcon } from '../components/BrandIcon';

type View = 'chart' | 'table';
function ViewToggle({ value, onChange }: { value: View; onChange: (v: View) => void }) {
  return (
    <span className="seg-mini" role="group" aria-label="Chart or table">
      <button type="button" aria-pressed={value === 'chart'} onClick={() => onChange('chart')}>Chart</button>
      <button type="button" aria-pressed={value === 'table'} onClick={() => onChange('table')}>Table</button>
    </span>
  );
}

const COMPETITORS_FOR: Record<string, string[]> = {
  'Parfum femme': ['Nocibé 14.1%', 'Marionnaud 9.2%', 'Notino 8.8%'],
  'Lèvres · soin': ['Nocibé 18.0%', 'Notino 11.3%', 'Pharmacie Lafayette 7.9%'],
  'Retrait & livraison': ['Nocibé 12.6%', 'Marionnaud 6.1%'],
  'Fond de teint': ['Nocibé 11.0%', 'Notino 10.4%', 'Marionnaud 7.2%'],
  'Black Friday beauté': ['Nocibé 21.4% (+186% SOV)', 'Notino 13.0%', 'Amazon 9.8%'],
};

function EngineFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }} role="group" aria-label="Filter by AI engine">
      <span className="label" style={{ marginRight: 4 }}>Engine</span>
      {['All', ...ENGINES].map(e => (
        <button key={e} type="button" aria-pressed={value === e} onClick={() => onChange(e)}
          className="chip" style={{ cursor: 'pointer', border: '1px solid', borderColor: value === e ? 'var(--ink)' : 'transparent', background: value === e ? 'var(--ink)' : '#fff', boxShadow: value === e ? 'none' : 'inset 0 0 0 1px var(--line)', color: value === e ? '#fff' : 'var(--ink)', font: 'inherit', fontSize: 13, height: 30, padding: '0 11px' }}>
          {e !== 'All' && <span style={{ background: '#fff', borderRadius: 4, display: 'inline-grid', padding: 1 }}><BrandIcon name={e} size={14} /></span>}{e}
        </button>
      ))}
    </div>
  );
}

function Prompts({ engine }: { engine: string }) {
  const [open, setOpen] = useState<string | null>('Lèvres · soin');
  const { openIssue } = useStore();
  const factor = engine === 'All' ? 1 : 0.8 + (engine.length % 5) * 0.1;
  return (
    <>
      <div className="kpi-row cols-4">
        <Kpi label="Prompt groups · FR" value="127" foot={<SampleTag />} />
        <Kpi label="Tracked prompts" value="2,291" foot="across 7 engines" />
        <Kpi label="Cited Sephora URLs" value="997" delta="+41 vs W49" deltaGood />
        <Kpi label="Sentiment" value="92.1%" foot="positive · FR" source="BrightEdge AI Brand Presence · 8 Dec 2026" />
      </div>
      <Panel title={`Prompt groups · sephora.fr${engine !== 'All' ? ` · ${engine}` : ''}`} right={<span className="label">Click a row to drill in</span>}>
        <div className="scroll-x">
          <table className="matrix">
            <thead>
              <tr><th style={{ width: 28 }} /><th>Prompt group</th><th style={{ textAlign: 'right' }}>Prompts</th><th style={{ textAlign: 'right' }}>Mention %</th><th style={{ textAlign: 'right' }}>Citations</th><th style={{ textAlign: 'right' }}>Sentiment</th><th style={{ textAlign: 'right' }}>Week Δ</th></tr>
            </thead>
            <tbody>
              {PROMPT_GROUPS.map(g => {
                const isOpen = open === g.group;
                const mention = +(g.mention * factor).toFixed(1);
                return (
                  <Fragment key={g.group}>
                    <tr onClick={() => setOpen(isOpen ? null : g.group)} style={{ cursor: 'pointer', background: isOpen ? '#fafafa' : undefined }}>
                      <td>{isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</td>
                      <td style={{ fontWeight: 600 }}>{g.group}</td>
                      <td className="num" style={{ textAlign: 'right' }}>{g.prompts}</td>
                      <td className="num" style={{ textAlign: 'right' }}>{mention}%</td>
                      <td className="num" style={{ textAlign: 'right' }}>{g.citations}</td>
                      <td className="num" style={{ textAlign: 'right' }}>{g.sentiment}%</td>
                      <td className={`num ${g.delta >= 0 ? 'pos' : 'neg'}`} style={{ textAlign: 'right' }}>{g.delta > 0 ? '+' : g.delta < 0 ? '−' : ''}{Math.abs(g.delta)} pts</td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td />
                        <td colSpan={6} style={{ background: '#fafafa' }}>
                          <div className="grid-2" style={{ gap: 16, padding: '4px 0 8px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <span className="eyebrow">Sephora URL cited most</span>
                              <SiteLink url={g.topUrl} label={`sephora.fr${g.topUrl}`} />
                              <span className="meta">{g.citations} citations across {engine === 'All' ? '7 engines' : engine}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <span className="eyebrow">Competitors in the same answers</span>
                              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {(COMPETITORS_FOR[g.group] ?? ['Nocibé 9.4%', 'Notino 7.1%']).map(c => <span key={c} className="chip">{c}</span>)}
                              </div>
                              {g.delta < 0 && (
                                <div>
                                  <Button size="sm" label="Create fix" icon={<Icon icon={Wand2} />} onClick={() => openIssue(g.group === 'Lèvres · soin' ? 'ISS-2001' : g.group === 'Retrait & livraison' ? 'ISS-2002' : 'ISS-2003')} />
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

type CiteRow = { url: string; from: number; to: number; trend: number[]; change: number };

function Citations() {
  const rows: CiteRow[] = TOP_CITED.map(c => ({ ...c, change: c.to - c.from })).sort((a, b) => b.change - a.change);
  const top = rows[0];
  return (
    <>
      <section className="panel panel-pad" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 240 }}>
          <span className="eyebrow">Biggest citation gain · 6 weeks</span>
          <span className="display display-lg">Rhode brand page: {top.from} → {top.to} cited prompts</span>
          <span className="meta"><SiteLink url={top.url} label={`sephora.fr${top.url}`} muted /> · after FAQ + Product schema shipped 28 Oct <SampleTag /></span>
        </div>
        <Spark data={top.trend} w={220} h={56} color="#1F7A4D" />
      </section>
      <Panel title="Sephora pages AI engines cite most" right={<span className="label">Cited prompts, last 7 weeks</span>}>
        <Table<CiteRow>
          data={rows}
          idKey="url"
          hasHover
          columns={[
            { key: 'url', header: 'Page', renderCell: r => <SiteLink url={r.url} label={`sephora.fr${r.url}`} bold={r.url === top.url} /> },
            { key: 'from', header: 'W44', align: 'end', renderCell: r => <span className="num">{r.from}</span> },
            { key: 'to', header: 'W50', align: 'end', renderCell: r => <span className="num" style={{ fontWeight: 600 }}>{r.to}</span> },
            { key: 'change', header: 'Change', align: 'end', renderCell: r => <span className={`num ${r.change >= 0 ? 'pos' : 'neg'}`}>{r.change > 0 ? '+' : r.change < 0 ? '−' : ''}{Math.abs(r.change)}</span> },
            { key: 'trend', header: 'Trend', renderCell: r => <Spark data={r.trend} color={r.change >= 0 ? '#1F7A4D' : '#B42318'} /> },
          ]}
        />
      </Panel>
    </>
  );
}

function Competitors({ engine }: { engine: string }) {
  const [view, setView] = useState<View>('chart');
  const { openIssue } = useStore();
  const gaps = GAP_PROMPTS.filter(g => engine === 'All' || g.engine === engine);
  return (
    <>
      <div className="grid-2">
        <Panel title="AI mention-share leaderboard" right={<ViewToggle value={view} onChange={setView} />}>
          <div className="panel-pad">
            {view === 'chart' ? (
              <div style={{ height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={COMPETITOR_BOARD} layout="vertical" margin={{ left: 10, right: 30 }}>
                    <CartesianGrid horizontal={false} stroke="#EFEDEA" />
                    <XAxis type="number" unit="%" tick={{ fontSize: 12, fill: '#646464' }} />
                    <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12, fill: '#111' }} />
                    <RTooltip formatter={(v) => `${v}%`} />
                    <Bar dataKey="share" radius={[0, 3, 3, 0]} label={{ position: 'right', fontSize: 12, fill: '#111', formatter: (v: unknown) => `${v}%` }}>
                      {COMPETITOR_BOARD.map(c => <Cell key={c.name} fill={c.self ? '#C8102E' : '#cfcfcf'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <table className="matrix">
                <thead><tr><th>Retailer</th><th>Main markets</th><th style={{ textAlign: 'right' }}>Share</th><th style={{ textAlign: 'right' }}>Δ wk</th></tr></thead>
                <tbody>{COMPETITOR_BOARD.map(c => <tr key={c.name}><td style={{ fontWeight: c.self ? 700 : 400 }}>{c.name}</td><td>{c.market}</td><td className="num" style={{ textAlign: 'right' }}>{c.share}%</td><td className={`num ${c.delta >= 0 ? 'pos' : 'neg'}`} style={{ textAlign: 'right' }}>{c.delta > 0 ? '+' : ''}{c.delta}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </Panel>
        <Panel title="Sephora share by engine" right={<span className="label">vs best competitor</span>}>
          <div className="row-list">
            {ENGINE_SHARE.map(e => (
              <div key={e.engine} className="row" style={{ cursor: 'default', opacity: engine === 'All' || engine === e.engine ? 1 : 0.4 }}>
                <span style={{ width: 130, fontWeight: 600, fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 8 }}><BrandIcon name={e.engine} size={16} />{e.engine}</span>
                <span style={{ flex: 1, height: 8, background: '#ebe8e4', borderRadius: 4, overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: `${(e.Sephora / 20) * 100}%`, background: '#C8102E' }} />
                </span>
                <span className="num" style={{ width: 48, textAlign: 'right', fontWeight: 600 }}>{e.Sephora}%</span>
                <span className="label" style={{ width: 110, textAlign: 'right' }}>{e.best}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title={`Gap prompts · competitor cited, Sephora not (${gaps.length})`} right={<AgentTag label="Found by hub agents" />}>
        <div className="row-list">
          {gaps.map(g => (
            <div key={g.prompt} className="row" style={{ cursor: 'default' }}>
              <MarketChip id={g.market} />
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontWeight: 600, fontSize: 13.5 }} dir="auto">“{g.prompt}”</span>
                <span className="meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><BrandIcon name={g.engine} size={14} />{g.engine} cites <b style={{ color: 'var(--ink)' }}>{g.competitor}</b> · {marketById(g.market)?.domain}</span>
              </div>
              <Button size="sm" label="Create fix" icon={<Icon icon={Wand2} />} onClick={() => openIssue(g.issueId)} />
            </div>
          ))}
          {!gaps.length && <div className="panel-pad meta">No gap prompts for {engine} this week.</div>}
        </div>
      </Panel>
    </>
  );
}

export default function AIVisibility() {
  const { tab = 'prompts' } = useParams();
  const [engine, setEngine] = useState('All');
  return (
    <div className="page">
      <PageHead eyebrow="S07 · AI Visibility" title="How AI engines talk about Sephora" sub="Mentions, citations and competitor gaps across ChatGPT, Perplexity, Google AI Overviews, Gemini, AI Mode, Copilot and Claude." right={<SampleTag />} />
      <TabList value={tab} onChange={() => {}} hasDivider>
        <Tab value="prompts" label="Prompts & Topics" href="#/ai-visibility/prompts" />
        <Tab value="citations" label="Citations" href="#/ai-visibility/citations" />
        <Tab value="competitors" label="Competitors" href="#/ai-visibility/competitors" />
      </TabList>
      {tab !== 'citations' && <EngineFilter value={engine} onChange={setEngine} />}
      {tab === 'prompts' && <Prompts engine={engine} />}
      {tab === 'citations' && <Citations />}
      {tab === 'competitors' && <Competitors engine={engine} />}
    </div>
  );
}
