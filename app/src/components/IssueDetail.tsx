import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, ChevronDown, ChevronRight, Send, Pencil, Clock, XCircle, Users } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Dialog } from '@astryxdesign/core/Dialog';
import { DialogHeader } from '@astryxdesign/core/Dialog';
import { TextArea } from '@astryxdesign/core/TextArea';
import { Icon } from '@astryxdesign/core/Icon';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import type { Issue } from '../data/issues';
import { STATUS_LABEL } from '../data/issues';
import { TEAMS } from '../data/personas';
import { marketById } from '../data/markets';
import { useStore } from '../state/store';
import { checkClaims } from '../lib/guardrail';
import { eur } from '../lib/format';
import { AgentTag, Confidence, EvidenceCard, MarketChips, Money, RootCauses, StatusText, TierBadge, Timeline } from './ui';
import { SiteLink } from './ui';
import { liveUrl, domainUrl } from '../lib/links';

function Section({ n, title, children, right, collapsed, onToggle }: { n: number; title: string; children: React.ReactNode; right?: React.ReactNode; collapsed?: boolean; onToggle?: () => void }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 18, borderBottom: '1px solid var(--line)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button type="button" onClick={onToggle} style={{ all: 'unset', cursor: onToggle ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: 8 }}>
          {onToggle && (collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />)}
          <span className="eyebrow">{n}. {title}</span>
        </button>
        {right}
      </div>
      {!collapsed && children}
    </section>
  );
}

/** Highlight risky claims in read-only text */
function Highlighted({ text, hits }: { text: string; hits: string[] }) {
  if (!hits.length) return <>{text}</>;
  const re = new RegExp(`(${hits.map(h => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return <>{text.split(re).map((part, i) => (hits.some(h => h.toLowerCase() === part.toLowerCase()) ? <mark key={i} className="hl-warn">{part}</mark> : <span key={i}>{part}</span>))}</>;
}

export function IssueDetail({ issue, editorMode, onClose }: { issue: Issue; editorMode?: boolean; onClose?: () => void }) {
  const { approve, reassign, snooze, reject, editorApprove, createEpic, persona } = useStore();
  const [editing, setEditing] = useState(!!editorMode);
  const [draft, setDraft] = useState(issue.fix.proposed);
  const [evidenceOpen, setEvidenceOpen] = useState(!editorMode);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');

  useEffect(() => { setDraft(issue.fix.proposed); setEditing(!!editorMode); setEvidenceOpen(!editorMode); }, [issue.id, editorMode]); // eslint-disable-line

  const check = useMemo(() => checkClaims(draft, issue.hub), [draft, issue.hub]);
  const guardOk = issue.fix.kind === 'copy' ? check.ok : issue.guardrail.status === 'ok';
  const m = marketById(issue.marketIds[0]);
  const decided = !['proposed', 'approved'].includes(issue.status) || (issue.status === 'approved' && !editorMode);
  const isGlobal = !!issue.global;

  const header = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="mono" style={{ color: 'var(--muted)' }}>{issue.id}</span>
        <TierBadge tier={issue.tier} />
        <StatusText status={issue.status} />
        {issue.jiraKey && <span className="chip mono">{issue.jiraKey}</span>}
      </div>
      <h2 className="display display-lg" style={{ fontSize: 22 }}>{issue.title}</h2>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <Money value={issue.revenue} />
        <Confidence value={issue.confidence} showLabel />
        {isGlobal ? <MarketChips ids={issue.marketIds} max={8} /> : <a className="chip" href={m ? domainUrl(m.domain) : undefined} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }} title={`Open ${m?.domain}`}>{m?.flag} {m?.domain}</a>}
      </div>
      <MetadataList columns={3} label={{ position: 'top' }}>
        <MetadataListItem label="Page">{liveUrl(issue.url) ? <SiteLink url={issue.url} label={issue.page} /> : issue.page}</MetadataListItem>
        <MetadataListItem label="Owner team">{issue.team}</MetadataListItem>
        <MetadataListItem label="Due">{issue.due}</MetadataListItem>
      </MetadataList>
      <SiteLink url={issue.url} muted />
    </div>
  );

  const guardrail = (
    <div data-demo="guardrail">
      {guardOk ? (
        <div className="guard ok"><CheckCircle2 size={16} /> <div><b>No unapproved claims ({check.region})</b>{issue.guardrail.notes.filter(n => !n.includes('needs legal')).map(n => <div key={n} style={{ fontSize: 12 }}>{n}</div>)}</div></div>
      ) : (
        <div className="guard warn"><AlertTriangle size={16} /> <div><b>{issue.fix.kind === 'copy' ? check.hits.map(h => `“${h}”`).join(', ') : ''} needs legal approval</b><div style={{ fontSize: 12 }}>{check.region} claims rules. Rewrite the line or route to Legal.</div></div></div>
      )}
    </div>
  );

  const diff = (
    <div className="diff" data-demo="editor">
      <div className="diff-col">
        <div className="diff-head">Current (live)</div>
        <div className={`diff-body ${issue.fix.kind !== 'copy' ? 'mono' : ''}`}><span className="diff-del">{issue.fix.current}</span></div>
      </div>
      <div className="diff-col">
        <div className="diff-head"><span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>Proposed <AgentTag label="Agent draft" /></span>{editing && <span className="label">Editing</span>}</div>
        {editing ? (
          <textarea aria-label="Proposed fix" value={draft} onChange={e => setDraft(e.target.value)} rows={9} className={issue.fix.kind !== 'copy' ? 'mono' : ''} />
        ) : (
          <div className={`diff-body ${issue.fix.kind !== 'copy' ? 'mono' : ''}`}><span className="diff-add"><Highlighted text={draft} hits={check.hits} /></span></div>
        )}
      </div>
    </div>
  );

  const actions = editorMode ? (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {issue.status === 'ready' ? (
        <span className="guard ok" style={{ padding: '6px 10px' }}><CheckCircle2 size={15} /> Ready to publish</span>
      ) : (
        <span data-demo="editor-approve"><Button variant="primary" label="Approve" icon={<Icon icon={CheckCircle2} />} isDisabled={!check.ok} tooltip={check.ok ? undefined : 'Fix the flagged claim first'} onClick={() => editorApprove(issue.id, draft)} /></span>
      )}
      <Button label="Reassign" variant="ghost" icon={<Icon icon={Users} />} onClick={() => reassign(issue.id, 'Legal')} />
    </div>
  ) : isGlobal && issue.status === 'proposed' ? (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <span data-demo="create-epic"><Button variant="primary" label={`Create 1 Jira epic → Platform (instead of ${issue.marketIds.length} tickets)`} icon={<Icon icon={Send} />} onClick={() => createEpic(issue.id)} /></span>
      <Button label="Snooze" variant="ghost" icon={<Icon icon={Clock} />} onClick={() => snooze(issue.id)} />
    </div>
  ) : (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      <span data-demo="approve-btn">
        <Button variant="primary" label={issue.tier === 'human' ? 'Approve & create ticket' : 'Approve & send to Jira'} icon={<Icon icon={Send} />} isDisabled={decided || !guardOk} tooltip={!guardOk ? 'Guardrail: needs legal approval' : decided ? `Already ${STATUS_LABEL[issue.status]}` : undefined} onClick={() => { approve(issue.id, editing ? { edited: draft } : undefined); }} />
      </span>
      {!editing && <Button label="Edit then approve" icon={<Icon icon={Pencil} />} isDisabled={decided} onClick={() => setEditing(true)} />}
      <span data-demo="reassign">
        <DropdownMenu button={{ label: `Reassign · ${issue.team}`, icon: <Icon icon={Users} />, variant: 'secondary', isDisabled: decided }} items={TEAMS.map(t => ({ label: t, description: t === issue.team ? 'Current owner' : undefined, onClick: () => reassign(issue.id, t) }))} />
      </span>
      <Button label="Snooze" variant="ghost" icon={<Icon icon={Clock} />} isDisabled={decided} onClick={() => snooze(issue.id)} />
      <Button label="Reject" variant="ghost" icon={<Icon icon={XCircle} />} isDisabled={decided} onClick={() => setRejectOpen(true)} />
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {header}
      <div style={{ position: 'sticky', top: 0, zIndex: 3, background: 'var(--paper)', padding: '10px 0', borderBottom: '1px solid var(--line)', borderTop: '1px solid var(--line)' }}>{actions}</div>

      {editorMode ? (
        <>
          <Section n={1} title={`Proposed fix · ${issue.fix.label}`}>{diff}{guardrail}</Section>
          <Section n={2} title="What the agent found" right={<AgentTag />}><p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{issue.summary}</p></Section>
          <Section n={3} title={`Evidence (${issue.evidence.length} signals)`} collapsed={!evidenceOpen} onToggle={() => setEvidenceOpen(o => !o)}>
            <div style={{ display: 'grid', gap: 10 }}>{issue.evidence.map((e, i) => <EvidenceCard key={i} ev={e} />)}</div>
          </Section>
        </>
      ) : (
        <>
          <Section n={1} title="What the agent found" right={<AgentTag />}><p style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{issue.summary}</p></Section>
          <Section n={2} title={`Evidence (${issue.evidence.length} signals)`} collapsed={!evidenceOpen} onToggle={() => setEvidenceOpen(o => !o)}>
            <div style={{ display: 'grid', gap: 10 }}>{issue.evidence.map((e, i) => <EvidenceCard key={i} ev={e} />)}</div>
          </Section>
          <Section n={3} title="Probable root cause" right={<span className="label">AI-search causes are probabilistic</span>}><RootCauses causes={issue.rootCauses} /></Section>
          <Section n={4} title={`Proposed fix · ${issue.fix.label}`} right={issue.release ? <span className="chip">Suspected release {issue.release}</span> : undefined}>{diff}</Section>
          <Section n={5} title="Guardrail check">{guardrail}</Section>
        </>
      )}
      <Section n={editorMode ? 4 : 6} title="Timeline"><Timeline events={issue.timeline} /></Section>
      <div className="meta">Viewing as {persona.name} · {eur(issue.revenue)} estimated from GA revenue × citation gap model</div>
      {onClose && <div><Button label="Close" variant="ghost" onClick={onClose} /></div>}

      <Dialog isOpen={rejectOpen} onOpenChange={setRejectOpen} width={460} purpose="form">
        <DialogHeader title="Reject this fix" subtitle="Your reason trains the agent’s next plan." onOpenChange={setRejectOpen} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
          <TextArea label="Reason (required)" value={reason} onChange={setReason} placeholder="e.g. Brand asked us not to change this copy" isRequired />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button label="Cancel" variant="ghost" onClick={() => setRejectOpen(false)} />
            <Button label="Reject" variant="destructive" isDisabled={!reason.trim()} onClick={() => { reject(issue.id, reason.trim()); setRejectOpen(false); setReason(''); }} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
