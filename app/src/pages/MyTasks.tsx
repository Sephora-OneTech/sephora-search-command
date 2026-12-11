import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Banner } from '@astryxdesign/core/Banner';
import { useStore } from '../state/store';
import type { Issue } from '../data/issues';
import { marketById } from '../data/markets';
import { PageHead, StatusText, TierBadge, AgentTag } from '../components/ui';
import { eur } from '../lib/format';

export default function MyTasks() {
  const { issueList, persona, openIssue, approve } = useStore();
  const [p4Filter, setP4Filter] = useState<'attr' | 'all'>('attr');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const tasks: Issue[] = useMemo(() => {
    let list: Issue[];
    if (persona.id === 'P3') list = issueList.filter(i => i.assignee === 'P3');
    else if (persona.id === 'P4') list = issueList.filter(i => i.assignee === 'P4' || (i.team === 'PIM/Feed' && i.status === 'proposed')).filter(i => p4Filter === 'all' || i.type === 'Attribute');
    else if (persona.id === 'P5') list = issueList.filter(i => i.team === 'Platform');
    else list = issueList.filter(i => i.approvalGroup && i.status === 'proposed');
    return list.filter(i => i.status !== 'rejected').sort((a, b) => b.revenue - a.revenue);
  }, [issueList, persona.id, p4Filter]);

  const open = tasks.filter(i => !['ready', 'verified', 'live', 'snoozed'].includes(i.status));
  const done = tasks.filter(i => ['ready', 'verified', 'live'].includes(i.status));
  const bulkable = (i: Issue) => persona.id === 'P4' && i.status === 'proposed' && (i.type === 'Attribute' || i.type === 'Feed');
  const toggle = (id: string, v: boolean) => setSelected(s => { const n = new Set(s); if (v) n.add(id); else n.delete(id); return n; });

  const hint = ['P3', 'P4', 'P5'].includes(persona.id)
    ? null
    : <Banner status="info" title={`My Tasks is built for editors, PIM and platform engineers`} description={`As ${persona.short}, you see every item waiting for approval. Switch persona to P3, P4 or P5 for a personal list.`} />;

  const row = (i: Issue) => {
    const m = marketById(i.marketIds[0]);
    return (
      <div key={i.id} style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--line)' }}>
        {persona.id === 'P4' && (
          <div style={{ paddingLeft: 16 }}>
            <CheckboxInput label={`Select ${i.id}`} isLabelHidden value={selected.has(i.id)} isDisabled={!bulkable(i)} onChange={v => toggle(i.id, v)} />
          </div>
        )}
        <button type="button" className="row" data-issue={i.id} style={{ borderBottom: 0, flexWrap: 'wrap', rowGap: 6 }} onClick={() => openIssue(i.id)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 260px', minWidth: 0 }}>
            <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>{i.title}</span>
            <span className="label">{i.global ? `${i.marketIds.length} markets` : `${m?.flag} ${m?.domain}`} · {i.page}</span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="chip">{i.type === 'Attribute' ? 'Attribute gap' : i.type}</span>
              <TierBadge tier={i.tier} compact />
              {i.jiraKey && <span className="chip mono">{i.jiraKey}</span>}
              {i.guardrail.status === 'warn' && i.status !== 'ready' && <span className="pill tier-approval">⚠ Claim check</span>}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '0 0 auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <span className="money">{eur(i.revenue)}</span>
              <span className="label">Due {i.due}</span>
            </div>
            <div style={{ width: 120 }}><StatusText status={i.status} /></div>
            <ChevronRight size={16} color="var(--muted)" />
          </div>
        </button>
      </div>
    );
  };

  return (
    <div className="page" style={{ maxWidth: 1040 }}>
      <PageHead
        eyebrow={`S11 · My Tasks · ${persona.name}`}
        title={persona.id === 'P4' ? 'Attribute gaps' : persona.id === 'P5' ? 'Platform work' : 'My tasks'}
        sub={<>{open.length} open · {eur(open.reduce((s, i) => s + i.revenue, 0))} at stake · opened from Jira or email links too</>}
        right={persona.id === 'P4' ? (
          <SegmentedControl size="sm" label="Filter" value={p4Filter} onChange={v => setP4Filter(v as 'attr' | 'all')}>
            <SegmentedControlItem value="attr" label="Attribute gap" />
            <SegmentedControlItem value="all" label="All PIM / feed" />
          </SegmentedControl>
        ) : undefined}
      />
      {hint}

      {persona.id === 'P4' && selected.size > 0 && (
        <div className="panel" style={{ padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <b>{selected.size} attribute fixes selected</b>
          <span className="label">Writes go to PIM / Productsup after approval</span>
          <span style={{ flex: 1 }} />
          <Button size="sm" variant="primary" label={`Bulk-approve ${selected.size}`} onClick={() => { selected.forEach(id => approve(id)); setSelected(new Set()); }} />
          <Button size="sm" variant="ghost" label="Clear" onClick={() => setSelected(new Set())} />
        </div>
      )}

      {open.length === 0 ? (
        <div className="panel panel-pad">
          <EmptyState title="Nothing for you this week 🎉" description="The agents will plan again on Monday." />
        </div>
      ) : (
        <section className="panel" style={{ overflow: 'hidden' }}>
          <div className="panel-head"><h2 className="panel-title">To do</h2><AgentTag label="Planned by agents" /></div>
          {open.map(row)}
        </section>
      )}

      {done.length > 0 && (
        <section className="panel" style={{ overflow: 'hidden' }}>
          <div className="panel-head"><h2 className="panel-title">Done this week</h2><span className="label">{done.length}</span></div>
          {done.map(row)}
        </section>
      )}
    </div>
  );
}
