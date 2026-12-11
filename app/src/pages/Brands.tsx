import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, Mail, ArrowLeft, ImageOff, FileQuestion, Scale, Palette } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { Banner } from '@astryxdesign/core/Banner';
import { Selector } from '@astryxdesign/core/Selector';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { BRANDS, type Brand } from '../data/insights';
import { marketById } from '../data/markets';
import { useStore } from '../state/store';
import { AgentTag, Kpi, PageHead, Panel, SampleTag, Spark } from '../components/ui';

type View = 'chart' | 'table';

function gapIcon(item: string) {
  if (/image|asset/i.test(item)) return ImageOff;
  if (/faq/i.test(item)) return FileQuestion;
  if (/claim|legal/i.test(item)) return Scale;
  if (/shade/i.test(item)) return Palette;
  return FileQuestion;
}

function BrandGrid() {
  return (
    <div className="page">
      <PageHead eyebrow="S09 · Brand Scorecards" title="Brand scorecards" sub="One-page AI visibility and content-gap report per brand, ready for joint business planning." right={<SampleTag />} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {BRANDS.map(b => {
          const trend = [b.share - b.shareDelta, b.share - b.shareDelta * 0.7, b.share - b.shareDelta * 0.4, b.share - b.shareDelta * 0.15, b.share];
          return (
            <a key={b.slug} href={`#/brands/${b.slug}`} className="persona-card" style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="display display-md">{b.name}</span>
                <Spark data={trend} color={b.shareDelta >= 0 ? '#1F7A4D' : '#B42318'} />
              </div>
              <div style={{ display: 'flex', gap: 20 }}>
                <div><div className="eyebrow">AI share</div><div className="num" style={{ fontSize: 22, fontWeight: 650 }}>{b.share}%</div></div>
                <div><div className="eyebrow">Δ pts</div><div className={`num ${b.shareDelta >= 0 ? 'pos' : 'neg'}`} style={{ fontSize: 22, fontWeight: 650 }}>{b.shareDelta > 0 ? '+' : '−'}{Math.abs(b.shareDelta)}</div></div>
                <div><div className="eyebrow">Mentions</div><div className="num" style={{ fontSize: 22, fontWeight: 650 }}>{b.mentions}</div></div>
              </div>
              <span className="meta">{b.gaps.reduce((s, g) => s + g.count, 0)} content gaps on Sephora pages · {b.markets.length} markets</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function Scorecard({ brand }: { brand: Brand }) {
  const nav = useNavigate();
  const { notify, persona } = useStore();
  const [view, setView] = useState<View>('chart');
  const [reqOpen, setReqOpen] = useState(false);
  const openGaps = brand.gaps.filter(g => g.count > 0);
  const [email, setEmail] = useState('');
  const [to, setTo] = useState('');

  const openRequest = () => {
    setTo(`partnerships@${brand.slug.replace(/-/g, '')}.com`);
    setEmail(
`Hi ${brand.name} team,

Ahead of our next joint business review, our AI visibility data shows ${brand.name} at ${brand.share}% share of AI mentions on Sephora (${brand.shareDelta > 0 ? '+' : '−'}${Math.abs(brand.shareDelta)} pts).

To close the content gaps on Sephora product pages, could you share:
${openGaps.map(g => `• ${g.item} (${g.count} items)`).join('\n')}

Approved claims and shade data help AI engines cite Sephora pages for your products.

Thank you,
${persona.name}
Brand Partnerships, Sephora`);
    setReqOpen(true);
  };

  const chartData = brand.markets.map(m => ({ market: marketById(m.id)?.code ?? m.id, name: marketById(m.id)?.name ?? m.id, share: m.share, delta: m.delta }));

  return (
    <div className="page">
      <PageHead
        eyebrow={<a href="#/brands" className="plain" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><ArrowLeft size={12} /> S09 · Brand Scorecards</a>}
        title={brand.name}
        sub="AI visibility and content-gap scorecard · last 30 days · all tracked markets"
        right={
          <>
            <div style={{ width: 220 }}>
              <Selector label="Brand" isLabelHidden size="md" value={brand.slug} onChange={v => v && nav(`/brands/${v}`)} options={BRANDS.map(b => ({ value: b.slug, label: b.name }))} />
            </div>
            <Button label="Export PDF" icon={<Icon icon={Download} />} onClick={() => notify(`Exported ${brand.name} scorecard (brand-safe PDF)`)} />
            <Button variant="primary" label="Request assets from brand" icon={<Icon icon={Mail} />} onClick={openRequest} />
          </>
        }
      />
      <Banner status="info" title="Brand-safe view: competitor brand data hidden on export." description="Exports and brand emails show only this brand’s data and Sephora’s own pages." />

      <div className="kpi-row cols-4">
        <Kpi label="AI mentions" value={brand.mentions} foot={<SampleTag />} source="BrightEdge AI Cube · 8 Dec 2026" />
        <Kpi label="Share of AI mentions" value={`${brand.share}%`} delta={`${brand.shareDelta > 0 ? '+' : '−'}${Math.abs(brand.shareDelta)} pts vs last month`} deltaGood={brand.shareDelta >= 0} />
        <Kpi label="Sentiment" value={`${brand.sentiment}%`} foot="positive" />
        <Kpi label="Content gaps" value={brand.gaps.reduce((s, g) => s + g.count, 0)} foot={`${openGaps.length} gap types`} accent />
      </div>

      <div className="grid-2">
        <Panel title="Top prompts mentioning the brand">
          <div className="row-list">
            {brand.topPrompts.map((p, i) => (
              <div className="row" key={p} style={{ cursor: 'default' }}>
                <span className="rank">{i + 1}</span>
                <span style={{ flex: 1, fontWeight: 550 }}>“{p}”</span>
                <span className="label">ChatGPT · AI Overviews</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Content gaps on Sephora PDPs" right={<AgentTag label="Found by agents" />}>
          <div className="row-list">
            {brand.gaps.map(g => {
              const G = gapIcon(g.item);
              return (
                <div className="row" key={g.item} style={{ cursor: 'default' }}>
                  <G size={16} color={g.count ? '#B26B00' : '#1F7A4D'} />
                  <span style={{ flex: 1 }}>{g.item}</span>
                  {g.count ? <span className="chip num">{g.count} items</span> : <span className="cell-state pos">✓ Fixed</span>}
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <Panel title="Missing assets to request" right={<span className="label">Feeds the “Request assets” email</span>}>
        <div className="panel-pad" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['Lifestyle images (1200px+)', 'Approved claims list per market', 'Shade data (hex + undertone)', 'FAQ answers (EN/FR/AR)', 'Ingredient lists (INCI)'].map(a => <span key={a} className="chip">{a}</span>)}
        </div>
      </Panel>

      <Panel title="Market comparison · AI mention share" right={
        <span className="seg-mini" role="group" aria-label="Chart or table">
          <button type="button" aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Chart</button>
          <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
        </span>
      }>
        <div className="panel-pad">
          {view === 'chart' ? (
            <div style={{ height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 16, right: 10 }}>
                  <CartesianGrid vertical={false} stroke="#EFEDEA" />
                  <XAxis dataKey="market" tick={{ fontSize: 12, fill: '#111' }} />
                  <YAxis unit="%" tick={{ fontSize: 12, fill: '#646464' }} />
                  <RTooltip formatter={(v) => `${v}%`} labelFormatter={(l) => chartData.find(d => d.market === l)?.name ?? l} />
                  <Bar dataKey="share" radius={[3, 3, 0, 0]} label={{ position: 'top', fontSize: 12, fill: '#111', formatter: (v: unknown) => `${v}%` }}>
                    {chartData.map(d => <Cell key={d.market} fill={d.delta >= 0 ? '#111' : '#C8102E'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="label" style={{ display: 'flex', gap: 14 }}><span>■ <span style={{ color: '#111' }}>growing</span></span><span style={{ color: '#C8102E' }}>■ declining</span></div>
            </div>
          ) : (
            <table className="matrix">
              <thead><tr><th>Market</th><th style={{ textAlign: 'right' }}>AI share</th><th style={{ textAlign: 'right' }}>Δ pts</th></tr></thead>
              <tbody>{chartData.map(d => <tr key={d.market}><td>{d.name}</td><td className="num" style={{ textAlign: 'right' }}>{d.share}%</td><td className={`num ${d.delta >= 0 ? 'pos' : 'neg'}`} style={{ textAlign: 'right' }}>{d.delta > 0 ? '+' : ''}{d.delta}</td></tr>)}</tbody>
            </table>
          )}
        </div>
      </Panel>

      <Dialog isOpen={reqOpen} onOpenChange={setReqOpen} width={600} purpose="form">
        <DialogHeader title={`Request assets from ${brand.name}`} subtitle="Prefilled by the agent · brand-safe (no competitor data)" onOpenChange={setReqOpen} />
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <TextInput label="To" value={to} onChange={setTo} />
          <TextInput label="Subject" value={`${brand.name} × Sephora: assets to lift AI visibility`} onChange={() => {}} isReadOnly />
          <TextArea label="Message" value={email} onChange={setEmail} rows={12} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button label="Cancel" variant="ghost" onClick={() => setReqOpen(false)} />
            <Button label="Send request" variant="primary" icon={<Icon icon={Mail} />} onClick={() => { setReqOpen(false); notify(`Asset request sent to ${brand.name}`); }} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default function Brands() {
  const { brand } = useParams();
  const b = brand ? BRANDS.find(x => x.slug === brand) : undefined;
  return b ? <Scorecard brand={b} /> : <BrandGrid />;
}
