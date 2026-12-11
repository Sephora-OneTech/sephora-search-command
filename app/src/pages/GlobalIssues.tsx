import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CircleDashed, Loader2, Ban, GitCommit, Ticket } from 'lucide-react';
import { Table, proportional, pixel } from '@astryxdesign/core/Table';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { PageHead, Panel, MarketChips, StatusText, TierBadge, AgentTag, Confidence } from '../components/ui';
import { useStore } from '../state/store';
import { GLOBAL_ISSUES, ROLLOUT, type Rollout, type Status, type Tier } from '../data/issues';
import { marketById } from '../data/markets';
import { eur } from '../lib/format';
import { domainUrl } from '../lib/links';

type Row = { id: string; title: string; type: string; marketIds: string[]; revenue: number; team: string; jiraKey: string; status: Status; tier: Tier };

const ROLL: Record<Rollout, { label: string; color: string; Icon: typeof CheckCircle2 }> = {
  fixed: { label: 'Fixed', color: '#1F7A4D', Icon: CheckCircle2 },
  in_progress: { label: 'In progress', color: '#B26B00', Icon: Loader2 },
  not_started: { label: 'Not started', color: '#646464', Icon: CircleDashed },
  blocked: { label: 'Blocked', color: '#B42318', Icon: Ban },
};

const TYPES = ['All', 'Technical', 'Content', 'AEO', 'Feed'];
type PreviewState = 'data' | 'loading' | 'empty' | 'error' | 'stale';

export default function GlobalIssues() {
  const { issues, persona, openIssue, scope } = useStore();
  const isP5 = persona.id === 'P5';
  const [type, setType] = useState(isP5 ? 'Technical' : 'All');
  const [selected, setSelected] = useState('GLB-403');
  const [preview, setPreview] = useState<PreviewState>('data');
  useEffect(() => { if (isP5) setType('Technical'); }, [isP5]);

  const globals = GLOBAL_ISSUES.map(g => issues[g.id] ?? g);
  const rows: Row[] = useMemo(() => globals
    .filter(i => type === 'All' || i.type === type)
    .filter(i => !scope.hub || i.marketIds.some(id => marketById(id)?.hub === scope.hub))
    .sort((a, b) => b.revenue - a.revenue)
    .map(i => ({ id: i.id, title: i.title, type: i.type, marketIds: i.marketIds, revenue: i.revenue, team: i.team, jiraKey: i.jiraKey ?? '', status: i.status, tier: i.tier })),
  [globals, type, scope.hub]); // eslint-disable-line react-hooks/exhaustive-deps

  const sel = issues[selected] ?? globals[0];
  const rollout = ROLLOUT[sel.id] ?? {};
  const counts = Object.values(rollout).reduce<Record<string, number>>((acc, s) => ({ ...acc, [s]: (acc[s] ?? 0) + 1 }), {});
  const total = Object.keys(rollout).length;
  const effective = (s: Rollout): Rollout => (sel.id === 'GLB-403' && sel.jiraKey && s === 'not_started' ? 'in_progress' : s);

  const table = (
    <Table<Row>
      data={preview === 'empty' ? [] : rows}
      idKey="id"
      hasHover
      emptyState={<EmptyState isCompact title="No global issues this week 🎉" description="The planner found no issue repeating across markets. Agents plan again on Monday." />}
      columns={[
        { key: 'title', header: 'Issue', width: proportional(2.4, { minWidth: 240 }), renderCell: r => (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '2px 0' }}>
            <a href="#" className="link" style={{ fontWeight: 600 }} onClick={e => { e.preventDefault(); setSelected(r.id); openIssue(r.id); }}>{r.title}</a>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span className="mono" style={{ color: 'var(--muted)' }}>{r.id}</span><TierBadge tier={r.tier} compact />
              <button type="button" className="link" onClick={() => setSelected(r.id)} style={{ all: 'unset', cursor: 'pointer', fontSize: 12, color: r.id === selected ? 'var(--ink)' : 'var(--muted)', textDecoration: 'underline' }}>{r.id === selected ? 'Showing rollout ↓' : 'Show rollout'}</button>
            </span>
          </div>
        ) },
        { key: 'type', header: 'Type', width: pixel(96), renderCell: r => <span className="chip">{r.type}</span> },
        { key: 'marketIds', header: 'Markets affected', width: proportional(1.2, { minWidth: 170 }), renderCell: r => <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><b className="num">{r.marketIds.length} {r.marketIds.length === 1 ? 'market' : 'markets'}</b><MarketChips ids={r.marketIds} max={4} /></div> },
        { key: 'revenue', header: '€ at stake', width: pixel(110), align: 'end', renderCell: r => <span className="money">{eur(r.revenue)}</span> },
        { key: 'team', header: 'Owner team', width: pixel(110) },
        { key: 'jiraKey', header: 'Jira epic', width: pixel(150), renderCell: r => r.jiraKey ? <span className="chip mono"><Ticket size={12} /> {r.jiraKey}</span> : <span className="meta">— not created</span> },
        { key: 'status', header: 'Status', width: pixel(120), renderCell: r => <StatusText status={r.status} /> },
      ]}
    />
  );

  return (
    <div className="page">
      <PageHead
        eyebrow="S06 · deduped across markets by the Global orchestrator"
        title="Global Issues"
        sub="Fix once, not 30 times: issues the planner merged across markets into one ticket."
        right={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="label">Preview state</span>
            <SegmentedControl size="sm" label="Preview state" value={preview} onChange={v => setPreview(v as PreviewState)}>
              <SegmentedControlItem value="data" label="Data" />
              <SegmentedControlItem value="loading" label="Loading" />
              <SegmentedControlItem value="empty" label="Empty" />
              <SegmentedControlItem value="error" label="Error" />
              <SegmentedControlItem value="stale" label="Stale" />
            </SegmentedControl>
          </div>
        }
      />

      {preview === 'stale' && <Banner status="warning" title="Data from week 49; agent run failed Mon" description="The LATAM hub run failed, so BR and MX rows may be out of date." />}

      <Panel>
        <div style={{ padding: '8px 20px 0' }}>
          <TabList value={type} onChange={setType}>
            {TYPES.map(t => <Tab key={t} value={t} label={t === 'All' ? `All (${globals.length})` : `${t} (${globals.filter(g => g.type === t).length})`} />)}
          </TabList>
        </div>
        {preview === 'loading' ? (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[0, 1, 2, 3].map(i => <div key={i} style={{ display: 'flex', gap: 16 }}><Skeleton height={36} width="40%" index={i} /><Skeleton height={36} width="12%" index={i} /><Skeleton height={36} width="20%" index={i} /><Skeleton height={36} width="14%" index={i} /></div>)}
          </div>
        ) : preview === 'error' ? (
          <div style={{ padding: 20 }}>
            <EmptyState title="BrightEdge data not available for this account" description="AI Agent Insights not enabled. The agents could not read AI citations for accounts 334595 (BR) and 334596 (MX)." actions={<Button label="Open Integrations" href="#/studio/integrations" />} />
          </div>
        ) : table}
      </Panel>

      {preview === 'data' && (
        <Panel
          id="rollout"
          title={<>Market rollout · <span style={{ fontWeight: 400 }}>{sel.title}</span></>}
          right={<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{sel.jiraKey && <span className="chip mono"><Ticket size={12} /> Epic {sel.jiraKey} → {sel.team}</span>}<AgentTag label="Merged by orchestrator" /></div>}
        >
          <div data-demo="rollout-matrix" style={{ display: 'grid', gridTemplateColumns: isP5 && sel.release ? '1fr 320px' : '1fr', gap: 0 }}>
            <div>
              <div style={{ display: 'flex', gap: 16, padding: '12px 20px', borderBottom: '1px solid var(--line)', flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="meta"><b className="num" style={{ color: 'var(--ink)' }}>{counts.fixed ?? 0} / {total}</b> markets fixed</span>
                {(Object.keys(ROLL) as Rollout[]).map(k => <span key={k} className="cell-state" style={{ color: ROLL[k].color }}>{(() => { const I = ROLL[k].Icon; return <I size={13} />; })()}{ROLL[k].label} · {Object.values(rollout).filter(s => effective(s) === k).length}</span>)}
                <span style={{ flex: 1 }} />
                <Confidence value={sel.confidence} showLabel />
              </div>
              <div className="scroll-x" style={{ maxHeight: 420, overflowY: 'auto' }}>
                <table className="matrix">
                  <thead><tr><th>Market</th><th>Hub</th><th>Domain</th><th>Fixed?</th><th>Ticket</th></tr></thead>
                  <tbody>
                    {Object.entries(rollout).map(([mid, s0]) => {
                      const s = effective(s0); const m = marketById(mid); const R = ROLL[s];
                      return (
                        <tr key={mid}>
                          <td><b>{m?.flag} {m?.name}</b></td>
                          <td className="meta">{m?.hub}</td>
                          <td className="mono">{m && <a className="link" href={domainUrl(m.domain)} target="_blank" rel="noopener noreferrer">{m.domain}</a>}</td>
                          <td><span className="cell-state" style={{ color: R.color }}><R.Icon size={13} />{R.label}</span></td>
                          <td className="mono" style={{ color: 'var(--muted)' }}>{sel.jiraKey ? `${sel.jiraKey}-${mid.toUpperCase()}` : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {isP5 && sel.release && (
              <aside style={{ borderLeft: '1px solid var(--line)', padding: 20, display: 'flex', flexDirection: 'column', gap: 12, background: '#fafafa' }}>
                <span className="eyebrow">Suspected release</span>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <GitCommit size={20} />
                  <span className="display display-lg">Release {sel.release}</span>
                </div>
                <span style={{ fontSize: 13, lineHeight: 1.5 }}>
                  {sel.id === 'GLB-403'
                    ? 'Shipped 3 Dec 2026. Added WAF bot rule 1187, which blocks user agents matching /bot|crawler/ except Googlebot and Bingbot. The 403s start within 2 hours of the deploy in all 12 markets.'
                    : 'Template change in this release matches the first detection date.'}
                </span>
                <span className="meta">Probable cause · {sel.rootCauses[0]?.pct}% confidence: {sel.rootCauses[0]?.label}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="eyebrow">Jira</span>
                  {sel.jiraKey ? <span className="chip mono" style={{ alignSelf: 'flex-start' }}><Ticket size={12} /> {sel.jiraKey} · epic · {sel.marketIds.length} sub-tasks</span> : <span className="meta">Epic not created yet. Ask the Global head to approve.</span>}
                </div>
                <Button label="Open issue detail" onClick={() => openIssue(sel.id)} />
              </aside>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}
