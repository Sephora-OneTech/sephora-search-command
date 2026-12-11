import { useEffect, useMemo, useState } from 'react';
import { CheckCheck, Timer } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { TextArea } from '@astryxdesign/core/TextArea';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Icon } from '@astryxdesign/core/Icon';
import { useStore, useScopedIssues } from '../state/store';
import type { Issue } from '../data/issues';
import { marketById } from '../data/markets';
import { AgentTag, PageHead, TierBadge, Confidence } from '../components/ui';
import { IssueDetail } from '../components/IssueDetail';
import { eur } from '../lib/format';
import { PreviewStateBody, PreviewStateSwitch, type PreviewState } from './Queue';

const GROUPS = ['Content changes', 'Attribute writes', 'Feed writes', 'Global tickets', 'Claims (legal)'] as const;

function Sla({ hours }: { hours?: number }) {
  if (hours === undefined) return null;
  const urgent = hours < 24;
  return (
    <span className="label num" style={{ color: urgent ? 'var(--risk)' : 'var(--muted)', fontWeight: urgent ? 650 : 400, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <Timer size={12} /> SLA {hours}h left
    </span>
  );
}

function useIsMobile() {
  const [m, setM] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const fn = () => setM(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return m;
}

const lowRisk = (i: Issue) => i.tier === 'approval' && i.guardrail.status === 'ok' && i.confidence >= 75;

export default function Approvals() {
  const { approve, reject, openIssue } = useStore();
  const scoped = useScopedIssues();
  const isMobile = useIsMobile();
  const [preview, setPreview] = useState<PreviewState>('data');
  const [current, setCurrent] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');

  const items = useMemo(() => scoped.filter(i => i.approvalGroup && i.status === 'proposed'), [scoped]);
  const ordered = useMemo(
    () => GROUPS.flatMap(g => items.filter(i => i.approvalGroup === g).sort((a, b) => (a.slaHours ?? 99) - (b.slaHours ?? 99))),
    [items],
  );
  const lowRiskItems = ordered.filter(lowRisk);

  // keep a valid selection
  useEffect(() => {
    if (!ordered.length) { setCurrent(null); return; }
    if (!current || !ordered.some(i => i.id === current)) setCurrent(ordered[0].id);
  }, [ordered, current]);

  const cur = ordered.find(i => i.id === current);

  // keyboard: J/K move, A approve, E edit, R reject
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable="true"], [role="dialog"]') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (!ordered.length) return;
      const idx = Math.max(0, ordered.findIndex(i => i.id === current));
      const k = e.key.toLowerCase();
      if (k === 'j') { setCurrent(ordered[Math.min(ordered.length - 1, idx + 1)].id); e.preventDefault(); }
      else if (k === 'k') { setCurrent(ordered[Math.max(0, idx - 1)].id); e.preventDefault(); }
      else if (k === 'a' && cur) { if (cur.guardrail.status === 'ok') approve(cur.id); e.preventDefault(); }
      else if (k === 'e' && cur) { openIssue(cur.id); e.preventDefault(); }
      else if (k === 'r' && cur) { setRejectOpen(true); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ordered, current, cur, approve, openIssue]);

  const total = items.reduce((s, i) => s + i.revenue, 0);

  const list = (
    <div className="split-list" role="listbox" aria-label="Approvals">
      {GROUPS.map(g => {
        const gi = ordered.filter(i => i.approvalGroup === g);
        if (!gi.length) return null;
        return (
          <div key={g}>
            <div className="group-head"><span>{g}</span><span className="num">{gi.length}</span></div>
            {gi.map(i => {
              const m = marketById(i.marketIds[0]);
              return (
                <button
                  key={i.id}
                  type="button"
                  role="option"
                  aria-selected={i.id === current}
                  className={`row ${i.id === current ? 'active' : ''}`}
                  style={{ flexDirection: 'column', alignItems: 'stretch', gap: 5 }}
                  onClick={() => { setCurrent(i.id); if (isMobile) openIssue(i.id); }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <span className="money">{eur(i.revenue)}</span>
                    <Sla hours={i.slaHours} />
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.3 }}>{i.title}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TierBadge tier={i.tier} compact />
                    <span className="label">{i.global ? `${i.marketIds.length} markets` : `${m?.flag} ${m?.code}`} · {i.team}</span>
                    {i.guardrail.status === 'warn' && <span className="pill tier-approval">⚠ Claim</span>}
                  </div>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <PageHead
        eyebrow="S05 · Approvals Inbox"
        title="Waiting for your decision"
        sub={<><b>{items.length} items</b> · <span className="money">{eur(total)}</span> at stake · agents may not write to CMS, PIM or feeds without a person’s approval</>}
        right={
          <>
            <PreviewStateSwitch value={preview} onChange={setPreview} />
            <Button variant="primary" label={`Approve all low-risk (${lowRiskItems.length})`} icon={<Icon icon={CheckCheck} />} isDisabled={!lowRiskItems.length} onClick={() => setConfirmOpen(true)} />
          </>
        }
      />

      <div className="hide-mobile meta" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <span>Keyboard:</span>
        <span><span className="kbd">J</span> / <span className="kbd">K</span> move</span>
        <span><span className="kbd">A</span> approve</span>
        <span><span className="kbd">E</span> edit</span>
        <span><span className="kbd">R</span> reject</span>
      </div>

      <PreviewStateBody
        state={preview}
        skeleton={<div className="panel split"><div className="split-list" style={{ padding: 16, display: 'grid', gap: 10 }}>{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} index={i} height={70} />)}</div><div className="split-pane" style={{ padding: 20, display: 'grid', gap: 12 }}><Skeleton height={40} /><Skeleton height={160} index={1} /><Skeleton height={220} index={2} /></div></div>}
        empty={<div className="panel panel-pad"><EmptyState title="Inbox zero" description="Nothing is waiting for a decision. New items arrive after Monday’s 06:00 agent run." /></div>}
      >
        {ordered.length === 0 ? (
          <div className="panel panel-pad"><EmptyState title="Inbox zero" description="Nothing is waiting for a decision in this scope. New items arrive after Monday’s 06:00 agent run." /></div>
        ) : (
          <div className="panel split" style={{ overflow: 'hidden' }}>
            {list}
            <div className="split-pane" style={{ padding: '20px 24px' }}>
              {cur ? (
                <>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                    <span className="eyebrow">{cur.approvalGroup}</span>
                    <AgentTag label={`Proposed by ${cur.agent}`} />
                    <Sla hours={cur.slaHours} />
                  </div>
                  <IssueDetail issue={cur} />
                </>
              ) : <EmptyState title="Select an item" isCompact />}
            </div>
          </div>
        )}
      </PreviewStateBody>

      <Dialog isOpen={confirmOpen} onOpenChange={setConfirmOpen} width={560} purpose="form">
        <DialogHeader title={`Approve ${lowRiskItems.length} low-risk items?`} subtitle="Low-risk = needs approval, guardrail passed, confidence ≥ 75%. Each goes to Jira." onOpenChange={setConfirmOpen} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: '8px 16px 16px' }}>
          {lowRiskItems.map(i => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ fontWeight: 600, fontSize: 13.5 }}>{i.title}</span>
                <span className="label">{i.id} · {i.approvalGroup} · <Confidence value={i.confidence} /></span>
              </div>
              <span className="money">{eur(i.revenue)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
            <Button label="Cancel" variant="ghost" onClick={() => setConfirmOpen(false)} />
            <Button label={`Approve ${lowRiskItems.length} & send to Jira`} variant="primary" onClick={() => { lowRiskItems.forEach(i => approve(i.id)); setConfirmOpen(false); }} />
          </div>
        </div>
      </Dialog>

      <Dialog isOpen={rejectOpen} onOpenChange={setRejectOpen} width={460} purpose="form">
        <DialogHeader title="Reject this fix" subtitle={cur?.title} onOpenChange={setRejectOpen} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
          <TextArea label="Reason (required)" value={reason} onChange={setReason} isRequired placeholder="Your reason trains the agent’s next plan" />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button label="Cancel" variant="ghost" onClick={() => setRejectOpen(false)} />
            <Button label="Reject" variant="destructive" isDisabled={!reason.trim() || !cur} onClick={() => { if (cur) reject(cur.id, reason.trim()); setRejectOpen(false); setReason(''); }} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
