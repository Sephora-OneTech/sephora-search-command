import { useMemo, useState, type ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Banner } from '@astryxdesign/core/Banner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { TextArea } from '@astryxdesign/core/TextArea';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Icon } from '@astryxdesign/core/Icon';
import { useStore, useScopedIssues } from '../state/store';
import { KANBAN, type Issue, type Status } from '../data/issues';
import { CAPACITY, TEAMS, type Team } from '../data/personas';
import { HUBS, MARKETS, hubById, marketById, type HubId } from '../data/markets';
import { CapacityBar, IssueCard, PageHead } from '../components/ui';
import { eur } from '../lib/format';

/* ── Shared "preview state" switch (used by Queue, Approvals) ── */
export type PreviewState = 'data' | 'loading' | 'empty' | 'error' | 'stale';

export function PreviewStateSwitch({ value, onChange }: { value: PreviewState; onChange: (v: PreviewState) => void }) {
  return (
    <SegmentedControl size="sm" label="Preview state" value={value} onChange={v => onChange(v as PreviewState)}>
      <SegmentedControlItem value="data" label="Data" />
      <SegmentedControlItem value="loading" label="Loading" />
      <SegmentedControlItem value="empty" label="Empty" />
      <SegmentedControlItem value="error" label="Error" />
      <SegmentedControlItem value="stale" label="Stale" />
    </SegmentedControl>
  );
}

export function PreviewStateBody({ state, empty, children, skeleton }: { state: PreviewState; empty: ReactNode; children: ReactNode; skeleton?: ReactNode }) {
  if (state === 'loading') {
    return <>{skeleton ?? (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {Array.from({ length: 9 }, (_, i) => <Skeleton key={i} index={i} height={118} />)}
      </div>
    )}</>;
  }
  if (state === 'empty') return <>{empty}</>;
  if (state === 'error') {
    return (
      <div className="panel panel-pad">
        <EmptyState
          title="BrightEdge data not available for this account"
          description="AI Agent Insights not enabled for account 334595. The agent could not read AI citations, so no fixes were planned for this scope."
          actions={<Button label="Open Integrations" href="#/studio/integrations" />}
        />
      </div>
    );
  }
  return (
    <>
      {state === 'stale' && (
        <Banner status="warning" title="Data from week 49; agent run failed Mon" description="Showing last week’s plan. The LATAM hub run failed at 06:03 (AI Agent Insights not enabled)." endContent={<Button size="sm" label="View run log" href="#/studio/runs" />} />
      )}
      {children}
    </>
  );
}

const COL_FOR: Partial<Record<Status, Status>> = { ready: 'in_progress' };
const colOf = (i: Issue): Status => COL_FOR[i.status] ?? i.status;

export default function Queue() {
  const { scope, setScope, moveIssue, notify, openIssue, approve, reassign, snooze, reject, pausedAgents } = useStore();
  const scoped = useScopedIssues();
  const [team, setTeam] = useState<'all' | Team>('all');
  const [groupByTeam, setGroupByTeam] = useState(false);
  const [preview, setPreview] = useState<PreviewState>('data');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');

  const visible = useMemo(
    () => scoped
      .filter(i => !['snoozed', 'rejected'].includes(i.status))
      .filter(i => team === 'all' || i.team === team)
      .sort((a, b) => b.revenue - a.revenue),
    [scoped, team],
  );

  const scopeName = scope.market ? marketById(scope.market)!.name : scope.hub ? hubById(scope.hub).id : 'Global';
  const totalAtStake = visible.reduce((s, i) => s + i.revenue, 0);
  const proposedCount = visible.filter(i => i.status === 'proposed').length;

  const used = (t: Team) => scoped.filter(i => i.team === t && !['verified', 'snoozed', 'rejected'].includes(i.status)).length;

  const scopeValue = scope.market ? `m:${scope.market}` : scope.hub ? `h:${scope.hub}` : 'global';
  const scopeOptions = [
    { value: 'global', label: 'All hubs' },
    ...HUBS.map(h => ({ value: `h:${h.id}`, label: `${h.name} hub` })),
    { type: 'divider' as const },
    ...MARKETS.map(m => ({ value: `m:${m.id}`, label: `${m.flag} ${m.name}` })),
  ];
  const onScope = (v: string | null) => {
    if (!v || v === 'global') return setScope({});
    if (v.startsWith('h:')) return setScope({ hub: v.slice(2) as HubId });
    const m = marketById(v.slice(2))!;
    setScope({ hub: m.hub, market: m.id });
  };

  const toggleSel = (id: string, v: boolean) => setSelected(s => { const n = new Set(s); if (v) n.add(id); else n.delete(id); return n; });

  const onDrop = (col: Status, e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(null);
    const id = e.dataTransfer.getData('text/plain');
    const issue = visible.find(i => i.id === id);
    if (!issue || colOf(issue) === col) return;
    moveIssue(id, col);
    notify(`${id} moved to ${KANBAN.find(k => k.id === col)!.label}`);
  };

  const bulk = (fn: (id: string) => void) => { selected.forEach(fn); setSelected(new Set()); };

  const board = (issues: Issue[], keyPrefix = '') => (
    <div className="kanban">
      {KANBAN.map(col => {
        const items = issues.filter(i => colOf(i) === col.id);
        const shown = items.slice(0, 10);
        const k = keyPrefix + col.id;
        return (
          <div
            key={col.id}
            className={`kcol ${dragOver === k ? 'drop' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(k); }}
            onDragLeave={() => setDragOver(d => (d === k ? null : d))}
            onDrop={e => onDrop(col.id, e)}
            aria-label={`${col.label} column`}
          >
            <div className="kcol-head">
              <span>{col.label}</span>
              <span className="num" style={{ fontWeight: 500 }}>{items.length}</span>
            </div>
            {shown.map(i => (
              <IssueCard key={i.id} issue={i} draggable selected={selected.has(i.id)} onSelect={v => toggleSel(i.id, v)} onOpen={() => openIssue(i.id)} />
            ))}
            {items.length > 10 && <span className="label" style={{ padding: 4 }}>+{items.length - 10} more (top 10 shown)</span>}
            {items.length === 0 && <span className="label" style={{ padding: '8px 4px', textAlign: 'center' }}>Drop cards here</span>}
          </div>
        );
      })}
    </div>
  );

  const capTeams = TEAMS.filter(t => team === 'all' || t === team);
  const capLabel = scope.market ? marketById(scope.market)!.code : scope.hub ?? 'Global';

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <PageHead
        eyebrow={`S03 · Action Queue · Week 50 · 7–13 Dec 2026${pausedAgents.latam && scope.hub === 'LATAM' ? ' · agent paused' : ''}`}
        title={`This week’s plan · ${scopeName}`}
        sub={<>The agent planned <b>{visible.length} items</b> worth <span className="money">{eur(totalAtStake)}</span> at stake, sized to each team’s capacity. {proposedCount} need a decision.</>}
        right={<PreviewStateSwitch value={preview} onChange={setPreview} />}
      />

      <div className="panel" style={{ padding: '14px 20px', display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-end' }}>
        <div style={{ width: 200 }}>
          <Selector label="Hub / market" size="sm" value={scopeValue} onChange={onScope} options={scopeOptions} hasSearch />
        </div>
        <div style={{ width: 170 }}>
          <Selector label="Team" size="sm" value={team} onChange={v => setTeam((v ?? 'all') as 'all' | Team)} options={[{ value: 'all', label: 'All teams' }, ...TEAMS.map(t => ({ value: t, label: t }))]} />
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginLeft: 'auto' }}>
          <SegmentedControl size="sm" label="Layout" value={groupByTeam ? 'team' : 'flat'} onChange={v => setGroupByTeam(v === 'team')}>
            <SegmentedControlItem value="flat" label="Board" />
            <SegmentedControlItem value="team" label="Swimlanes by team" />
          </SegmentedControl>
          <a className="link" href="#/queue" onClick={e => { e.preventDefault(); notify('Backlog: 64 more items ranked below this week’s cap'); }}>Backlog: 64 more</a>
        </div>
        <div style={{ flexBasis: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 24, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
          {capTeams.map(t => <CapacityBar key={t} team={`${t} ${capLabel}`} used={used(t)} cap={CAPACITY[t]} />)}
        </div>
      </div>

      {selected.size > 0 && (
        <div className="panel" style={{ padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', position: 'sticky', top: 8, zIndex: 5, boxShadow: '0 6px 18px rgba(0,0,0,.08)' }}>
          <b>{selected.size} selected</b>
          <Button size="sm" variant="primary" label="Approve" onClick={() => bulk(id => approve(id))} />
          <DropdownMenu button={{ label: 'Reassign', size: 'sm' }} items={TEAMS.map(t => ({ label: t, onClick: () => bulk(id => reassign(id, t)) }))} />
          <Button size="sm" label="Snooze" onClick={() => bulk(id => snooze(id))} />
          <Button size="sm" variant="ghost" label="Reject" onClick={() => setRejectOpen(true)} />
          <Button size="sm" variant="ghost" label="Clear" onClick={() => setSelected(new Set())} />
        </div>
      )}

      <PreviewStateBody
        state={preview}
        skeleton={<div className="kanban">{KANBAN.map((c, i) => <div key={c.id} className="kcol"><div className="kcol-head">{c.label}</div><Skeleton index={i} height={130} /><Skeleton index={i + 1} height={130} /></div>)}</div>}
        empty={<div className="panel panel-pad"><EmptyState icon={<Icon icon={Inbox} />} title="Nothing planned for this scope" description="The agents found no fixes above the revenue threshold this week. They will plan again on Monday at 06:00." /></div>}
      >
        {visible.length === 0 ? (
          <div className="panel panel-pad"><EmptyState title="No items match these filters" description="Try another team or widen the market scope." actions={<Button label="Show all teams" onClick={() => setTeam('all')} />} /></div>
        ) : groupByTeam ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {TEAMS.filter(t => visible.some(i => i.team === t)).map(t => (
              <section key={t} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <h2 className="display display-md">{t}</h2>
                  <CapacityBar team={`${t} ${capLabel}`} used={used(t)} cap={CAPACITY[t]} />
                </div>
                {board(visible.filter(i => i.team === t), t)}
              </section>
            ))}
          </div>
        ) : board(visible)}
        <div className="meta">Drag a card between columns · click to open the agent’s reasoning · Shift / ⌘-click to bulk-select · default sort: € at stake</div>
      </PreviewStateBody>

      <Dialog isOpen={rejectOpen} onOpenChange={setRejectOpen} width={460} purpose="form">
        <DialogHeader title={`Reject ${selected.size} items`} subtitle="Your reason trains the agent’s next plan." onOpenChange={setRejectOpen} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
          <TextArea label="Reason (required)" value={reason} onChange={setReason} isRequired placeholder="e.g. Already covered by the Q1 redesign" />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button label="Cancel" variant="ghost" onClick={() => setRejectOpen(false)} />
            <Button label="Reject" variant="destructive" isDisabled={!reason.trim()} onClick={() => { bulk(id => reject(id, reason.trim())); setRejectOpen(false); setReason(''); }} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
